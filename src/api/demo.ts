import type { Counts, Draft, Reaction, Viewer } from './community'
import type { Interview } from '../data/interviews'

type DemoPost = Draft & { id: string; photo: string; created: number }
type DemoState = Pick<Viewer, 'avatar' | Reaction> & { posts: DemoPost[] }

const author = { id: 1, name: '体验用户' }
const initial = (): DemoState => ({ avatar: 4, posts: [], likes: [], favorites: [] })
let connection: Promise<IDBDatabase | null> | undefined
let temporary: DemoState | undefined

function database() {
  connection ??= new Promise<IDBDatabase | null>((resolve) => {
    const request = indexedDB.open('interview-planet-pages-v1', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('demo')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => resolve(null)
  }).catch(() => null)
  return connection
}

// 读写在同一事务中完成。浏览器禁用 IndexedDB 时仍能临时体验。
async function withState<T>(run: (state: DemoState) => T, readOnly = false): Promise<T> {
  const db = await database()
  if (!db) return run((temporary ??= initial()))
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('demo', readOnly ? 'readonly' : 'readwrite')
    const store = tx.objectStore('demo')
    const request = store.get('local')
    let result: T
    request.onsuccess = () => {
      const state: DemoState = request.result ?? initial()
      result = run(state)
      if (!readOnly) store.put(state, 'local')
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error)
  })
}

function asInterview(saved: DemoPost, avatar: Viewer['avatar']): Interview {
  const { created, photo, ...post } = saved
  return {
    ...post,
    cover: { src: photo, alt: post.company + '面经封面' },
    shortTitle: post.title,
    authorId: author.id,
    author: author.name,
    avatar,
    minutesAgo: Math.max(0, Math.floor((Date.now() - created) / 60000)),
    views: 0,
    likes: 0,
    favorites: 0,
    sections: [],
  }
}

export async function getCommunity() {
  return withState((state) => {
    const { avatar, likes, favorites } = state
    const counts: Counts = {}
    for (const kind of ['likes', 'favorites'] as const) {
      for (const id of state[kind]) {
        counts[id] ??= { likes: 0, favorites: 0 }
        counts[id][kind] = 1
      }
    }
    return {
      user: { ...author, avatar, likes: [...likes], favorites: [...favorites] },
      posts: state.posts.map((post) => asInterview(post, avatar)),
      counts,
    }
  }, true)
}

export async function setReaction(_userId: number, id: string, kind: Reaction, active: boolean) {
  return withState((state) => {
    state[kind] = state[kind].filter((item) => item !== id)
    if (active) state[kind].unshift(id)
    return Number(active)
  })
}

async function photoData(file: File, avatar = false) {
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const { width, height } = image
    const scale = Math.min(1, 1440 / Math.max(width, height))
    canvas.width = avatar ? 320 : Math.max(1, Math.round(width * scale))
    canvas.height = avatar ? 320 : Math.max(1, Math.round(height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('图片处理失败')
    const side = Math.min(width, height)
    if (avatar) {
      context.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, 320, 320)
    } else {
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }
    return canvas.toDataURL('image/webp', 0.86)
  } finally {
    image.close()
  }
}

export async function publish(_userId: number, draft: Draft, cover: File) {
  const photo = await photoData(cover)
  const post = { ...draft, id: 'demo-' + crypto.randomUUID(), created: Date.now(), photo }
  return withState((state) => {
    state.posts.unshift(post)
    return asInterview(post, state.avatar)
  })
}

export async function deletePost(_userId: number, id: string) {
  return withState((state) => {
    const index = state.posts.findIndex((post) => post.id === id)
    if (index < 0) return false
    state.posts.splice(index, 1)
    state.favorites = state.favorites.filter((item) => item !== id)
    state.likes = state.likes.filter((item) => item !== id)
    return true
  })
}

export async function uploadAvatar(_userId: number, file: File) {
  const src = await photoData(file, true)
  return withState((state) => {
    state.avatar = src
    return src
  })
}
