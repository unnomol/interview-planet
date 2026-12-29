import axios from 'axios'

// 同源请求由浏览器携带 HttpOnly 会话 Cookie。
export const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})
