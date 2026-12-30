import type { Account } from './auth'
import type { Interview } from '../data/interviews'
import { request } from '../utils/request'

export type Reaction = 'likes' | 'favorites'
export type Viewer = Account & Record<Reaction, string[]>
export type Draft = Pick<Interview, 'title' | 'company' | 'job' | 'type' | 'summary'>
export type Counts = Record<string, Record<Reaction, number>>

interface Community {
  demo?: { nicknames: string[]; persistent: boolean }
  user: Viewer | null
  posts: Interview[]
  counts: Counts
}

export async function getCommunity() {
  const { data } = await request.get<Community>('/community')
  return data
}

function asUser(userId: number) {
  return { headers: { 'X-Planet-User': String(userId) } }
}

export async function setReaction(userId: number, id: string, kind: Reaction, active: boolean) {
  const { data } = await request.post<{ count: number }>(
    '/reactions',
    { id, kind, active },
    asUser(userId),
  )
  return data.count
}

export async function publish(userId: number, draft: Draft, cover: File) {
  const form = new FormData()
  for (const [field, value] of Object.entries(draft)) form.append(field, value)
  form.append('cover', cover)
  const { data } = await request.post<{ post: Interview }>('/posts', form, {
    ...asUser(userId),
    timeout: 60000,
  })
  return data.post
}

export async function deletePost(userId: number, id: string) {
  const { status } = await request.delete('/posts/' + encodeURIComponent(id), {
    ...asUser(userId),
    // 另一标签页可能已经删除这篇面经，本页同样需要移除过期内容。
    validateStatus: (code) => code === 204 || code === 404,
  })
  return status === 204
}

export async function uploadAvatar(userId: number, avatar: File) {
  const form = new FormData()
  form.append('avatar', avatar)
  const { data } = await request.post<{ avatar: string }>('/profile/avatar', form, {
    ...asUser(userId),
    timeout: 60000,
  })
  return data.avatar
}
