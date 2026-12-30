import { computed, ref, shallowRef } from 'vue'
import type { LibraryData } from '../data/library'
import { asLibraryPost, mergeFeed, type FeedPost } from '../data/feed'
import { defineStore } from 'pinia'
import { interviews, type Interview } from '../data/interviews'
import { authenticate, endSession } from '../api/auth'
import type { Counts, Draft, Reaction, Viewer } from '../api/community'
import * as server from '../api/community'
import * as demo from '../api/demo'
import { isDemo } from '../config'

const { deletePost, getCommunity, publish, setReaction, uploadAvatar } = isDemo ? demo : server

export const useCommunityStore = defineStore('community', () => {
  // 只有展示收录文章的页面需要下载全文。列表渲染前由路由等待首次加载。
  const library = shallowRef<LibraryData>()
  async function loadLibrary() {
    if (!library.value) library.value = (await import('../data/library')).library
  }
  const imported = computed(() => library.value?.rows.map(asLibraryPost) ?? [])
  const viewer = ref<Viewer | null>(null)
  const ready = ref(false)
  const demoNicknames = ref<string[]>([])
  const persistent = ref(true)
  const published = ref<Interview[]>([])
  const counts = ref<Counts>({})

  // 每次从原始示例计数和服务端增量计算，避免登录或重复刷新时累加。
  function withCounts<T extends FeedPost>(post: T): T {
    const totals = counts.value[post.id]
    if (!totals) return post
    return {
      ...post,
      likes: post.likes + totals.likes,
      favorites: post.favorites + totals.favorites,
    }
  }
  const posts = computed(() => [...published.value, ...interviews].map(withCounts))
  const libraryPosts = computed(() => imported.value.map(withCounts))
  const feed = computed(() => mergeFeed(posts.value, libraryPosts.value))
  const byId = computed(() => new Map(feed.value.map((post) => [post.id, post])))
  const user = computed(() => {
    const profile = viewer.value
    if (!profile) return null
    return { ...profile, posts: posts.value.filter((post) => post.authorId === profile.id) }
  })

  let revision = 0
  async function refreshSession() {
    const current = ++revision
    const data = await getCommunity()
    if (current !== revision) return
    viewer.value = data.user
    if (data.demo) {
      demoNicknames.value = data.demo.nicknames
      persistent.value = data.demo.persistent
    }
    published.value = data.posts
    counts.value = data.counts
    ready.value = true
  }

  async function signIn(mode: 'login' | 'register', name: string, password: string) {
    const signInAccount = isDemo ? demo.authenticate : authenticate
    const account = await signInAccount(mode, name, password)
    revision++
    viewer.value = { ...account, likes: [], favorites: [] }
    // 登录跳转前由路由守卫加载这个账号的互动列表。
    ready.value = false
  }

  async function logout() {
    if (isDemo) await demo.endSession()
    else await endSession()
    revision++
    viewer.value = null
  }

  async function toggle(kind: Reaction, id: string) {
    const profile = viewer.value
    if (!profile) return
    const active = !profile[kind].includes(id)
    const count = await setReaction(profile.id, id, kind, active)
    if (viewer.value?.id !== profile.id || !byId.value.has(id)) return
    revision++
    const list = viewer.value[kind].filter((item) => item !== id)
    viewer.value[kind] = active ? [id, ...list] : list
    const totals = counts.value[id] ?? { likes: 0, favorites: 0 }
    counts.value[id] = { ...totals, [kind]: count }
    return active
  }

  async function write(draft: Draft, cover: File) {
    const profile = viewer.value
    if (!profile) return
    const post = await publish(profile.id, draft, cover)
    if (viewer.value?.id !== profile.id) return
    revision++
    published.value = [post, ...published.value.filter((item) => item.id !== post.id)]
    return post.id
  }

  async function removePost(post: Interview) {
    const profile = viewer.value
    if (!profile || profile.id !== post.authorId) return
    const { id } = post
    const deleted = await deletePost(profile.id, id)
    if (viewer.value?.id !== profile.id) return
    revision++
    published.value = published.value.filter((item) => item.id !== id)
    delete counts.value[id]
    for (const kind of ['likes', 'favorites'] as const) {
      viewer.value[kind] = viewer.value[kind].filter((item) => item !== id)
    }
    return deleted
  }

  async function changeAvatar(file: File) {
    const profile = viewer.value
    if (!profile) return
    const avatar = await uploadAvatar(profile.id, file)
    if (viewer.value?.id !== profile.id) return
    revision++
    viewer.value.avatar = avatar
    for (const post of published.value) {
      if (post.authorId === profile.id) post.avatar = avatar
    }
  }

  return {
    user,
    posts,
    library,
    loadLibrary,
    libraryPosts,
    feed,
    byId,
    ready,
    demoNicknames,
    persistent,
    refreshSession,
    signIn,
    logout,
    toggle,
    write,
    removePost,
    changeAvatar,
  }
})
