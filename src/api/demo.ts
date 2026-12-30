import type { Account } from './auth'
import type { Counts, Draft, Reaction, Viewer } from './community'
import type { Interview } from '../data/interviews'

type DemoPost = Draft & { id: string; photo: string; created: number; authorId: number }
type LocalAccount = Viewer & { proof?: { salt: string; hash: string } }
interface DemoState {
  accounts: LocalAccount[]
  activeId: number | null
  posts: DemoPost[]
}
type OldDemo = Pick<Viewer, 'avatar' | Reaction> & { posts: Omit<DemoPost, 'authorId'>[] }

export class DemoError extends Error {}
export class ExpiredSessionError extends DemoError {}

function restore(value?: DemoState | OldDemo): DemoState {
  if (!value) return { accounts: [], activeId: null, posts: [] }
  if ('accounts' in value) return value
  // 原单人演示版中的内容留给原昵称，注册同名账号时设置首次演示密码。
  const { posts, avatar, likes, favorites } = value
  return {
    accounts: [{ id: 1, name: '体验用户', avatar, likes, favorites }],
    activeId: null,
    posts: posts.map((post) => ({ ...post, authorId: 1 })),
  }
}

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
  if (!db) return run((temporary ??= restore()))
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('demo', readOnly ? 'readonly' : 'readwrite')
    const store = tx.objectStore('demo')
    const request = store.get('local')
    let result: T
    request.onsuccess = () => {
      try {
        const state = restore(request.result)
        result = run(state)
        if (!readOnly) store.put(state, 'local')
      } catch (error) {
        reject(error)
        tx.abort()
      }
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error)
  })
}

function requireUser(state: DemoState, id: number) {
  const user = state.accounts.find((account) => account.id === id)
  if (state.activeId === null) throw new ExpiredSessionError('登录已失效，请重新登录')
  if (!user || state.activeId !== id) throw new DemoError('本机账号已切换，请刷新后重试')
  return user
}

// 仅在页面内计算演示密码的校验值，不发送网络请求。
async function passwordHash(password: string, salt: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256' },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

export async function authenticate(
  mode: 'login' | 'register',
  nickname: string,
  password: string,
): Promise<Account> {
  const name = nickname.trim().normalize('NFKC')
  if (!/^[\p{L}\p{N}_-]{2,14}$/u.test(name)) throw new DemoError('请输入 2–14 个字的本机昵称')
  if (!password.trim() || password.length < 8 || password.length > 128) {
    throw new DemoError('请输入 8–128 位演示密码，不能全为空格')
  }
  const find = (state: DemoState) =>
    state.accounts.find((account) => account.name.toLowerCase() === name.toLowerCase())
  const registering = mode === 'register'
  const existing = await withState((state) => find(state), true)
  if (!registering && existing && !existing.proof) {
    throw new DemoError('请先用原昵称「体验用户」注册并设置演示密码，原有内容将保留')
  }
  if (registering && existing?.proof) throw new DemoError('本机已注册这个昵称，请直接登录')
  if (!registering && !existing) throw new DemoError('当前浏览器没有这个昵称，请先注册')

  // 异步计算放在事务外，写入时再次核对账号，避免多个标签页同时注册。
  const salt = existing?.proof?.salt ?? crypto.randomUUID()
  const hash = await passwordHash(password, salt)
  return withState((state) => {
    let account = find(state)
    if (registering) {
      if (account?.proof) throw new DemoError('本机已注册这个昵称，请直接登录')
      if (!account) {
        const id = state.accounts.length + 1
        account = { id, name, avatar: (id + 3) % 9, likes: [], favorites: [] }
        state.accounts.push(account)
      }
      account.proof = { salt, hash }
    } else if (!account || account.proof?.salt !== salt || account.proof.hash !== hash) {
      throw new DemoError('演示密码不正确，请重新输入')
    }
    state.activeId = account.id
    return { id: account.id, name: account.name, avatar: account.avatar }
  })
}

export async function endSession() {
  await withState((state) => {
    state.activeId = null
  })
}

function asInterview(saved: DemoPost, author: Account): Interview {
  const { created, photo, ...post } = saved
  return {
    ...post,
    cover: { src: photo, alt: post.company + '面经封面' },
    shortTitle: post.title,
    author: author.name,
    avatar: author.avatar,
    minutesAgo: Math.max(0, Math.floor((Date.now() - created) / 60000)),
    views: 0,
    likes: 0,
    favorites: 0,
    sections: [],
  }
}

export async function getCommunity() {
  return withState((state) => {
    const authors = new Map(state.accounts.map((account) => [account.id, account]))
    const counts: Counts = {}
    let user: Viewer | null = null
    for (const account of state.accounts) {
      const { id, name, avatar, likes, favorites } = account
      if (id === state.activeId)
        user = { id, name, avatar, likes: [...likes], favorites: [...favorites] }
      for (const kind of ['likes', 'favorites'] as const) {
        for (const postId of account[kind]) {
          counts[postId] ??= { likes: 0, favorites: 0 }
          counts[postId][kind]++
        }
      }
    }
    return {
      user,
      demo: {
        nicknames: state.accounts.map((account) => account.name),
        persistent: !temporary,
      },
      posts: state.posts.map((post) => asInterview(post, authors.get(post.authorId)!)),
      counts,
    }
  }, true)
}

export async function setReaction(userId: number, id: string, kind: Reaction, active: boolean) {
  return withState((state) => {
    const user = requireUser(state, userId)
    if (id.startsWith('demo-') && !state.posts.some((post) => post.id === id)) {
      throw new DemoError('这篇面经已被删除')
    }
    user[kind] = user[kind].filter((item) => item !== id)
    if (active) user[kind].unshift(id)
    return state.accounts.filter((account) => account[kind].includes(id)).length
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

export async function publish(userId: number, draft: Draft, cover: File) {
  const photo = await photoData(cover)
  const post = {
    ...draft,
    id: 'demo-' + crypto.randomUUID(),
    created: Date.now(),
    photo,
    authorId: userId,
  }
  return withState((state) => {
    const author = requireUser(state, userId)
    state.posts.unshift(post)
    return asInterview(post, author)
  })
}

export async function deletePost(userId: number, id: string) {
  return withState((state) => {
    requireUser(state, userId)
    const index = state.posts.findIndex((post) => post.id === id)
    if (index < 0) return false
    if (state.posts[index].authorId !== userId) throw new DemoError('只能删除自己发布的面经')
    state.posts.splice(index, 1)
    for (const account of state.accounts) {
      account.favorites = account.favorites.filter((item) => item !== id)
      account.likes = account.likes.filter((item) => item !== id)
    }
    return true
  })
}

export async function uploadAvatar(userId: number, file: File) {
  const src = await photoData(file, true)
  return withState((state) => {
    requireUser(state, userId).avatar = src
    return src
  })
}
