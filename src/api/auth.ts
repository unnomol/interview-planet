import { isAxiosError } from 'axios'
import { request } from '../utils/request'

export interface Account {
  id: number
  name: string
  avatar: number | string
}

export async function authenticate(mode: 'register' | 'login', username: string, password: string) {
  const { data } = await request.post<{ user: Account }>('/auth/' + mode, { username, password })
  return data.user
}

export async function endSession() {
  await request.post('/auth/logout', {})
}

export function authError(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }
  return '暂时无法连接服务，请稍后再试'
}
