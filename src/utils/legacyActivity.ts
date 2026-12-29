import type { Account } from '../api/auth'
import type { Draft } from '../api/community'

// 只供原标签页中的旧版预览恢复使用。新发布内容和互动直接保存在服务器。
const key = 'interview-planet:activity'
type Preview = Draft & { id: string; author: string; cover?: { src?: string } }
interface LegacyActivity {
  userId: number
  posts: Preview[]
  likes: string[]
  favorites: string[]
}

export function readLegacy(account: Account): LegacyActivity | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null') as LegacyActivity | null
    if (
      saved?.userId === account.id &&
      Array.isArray(saved.posts) &&
      saved.posts.every((post) => post.author === account.name && /^local-\d+$/.test(post.id)) &&
      Array.isArray(saved.likes) &&
      Array.isArray(saved.favorites)
    )
      return saved
  } catch {
    // 浏览器禁用存储时，仍可正常使用后端功能。
  }
}

export function updateLegacy(saved: LegacyActivity) {
  try {
    if (!saved.posts.length && !saved.likes.length && !saved.favorites.length) {
      sessionStorage.removeItem(key)
    } else {
      sessionStorage.setItem(key, JSON.stringify(saved))
    }
  } catch {
    // 本地预览的清理不影响已经完成的发布。
  }
}

export function legacyCover(post: Preview) {
  const src = post.cover?.src
  if (typeof src !== 'string') return
  const match = /^data:(image\/(webp|jpeg|png));base64,/.exec(src)
  if (!match) return
  try {
    const bytes = Uint8Array.from(atob(src.slice(match[0].length)), (char) => char.charCodeAt(0))
    return new File([bytes], '旧版封面.' + match[2], { type: match[1] })
  } catch {
    return
  }
}

export function publishedPreview(account: Account, oldId: string, newId: string) {
  const saved = readLegacy(account)
  if (!saved) return
  saved.posts = saved.posts.filter((post) => post.id !== oldId)
  for (const kind of ['likes', 'favorites'] as const) {
    saved[kind] = saved[kind].map((id) => (id === oldId ? newId : id))
  }
  updateLegacy(saved)
}
