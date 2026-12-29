import { once } from 'node:events'
import express from 'express'
import { createAuthApi } from './auth.js'

export async function serve(file = ':memory:') {
  const api = createAuthApi(file)
  const app = express()
  app.use('/api', api.app)
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port

  async function request(
    route,
    params,
    cookie = '',
    headers = {},
    method = params ? 'POST' : 'GET',
  ) {
    const path = route.startsWith('/') ? route : '/auth/' + route
    const upload = params instanceof globalThis.FormData
    const response = await globalThis.fetch(origin + '/api' + path, {
      method,
      headers: {
        ...(!upload && params ? { 'Content-Type': 'application/json' } : {}),
        origin,
        cookie,
        ...headers,
      },
      body: upload ? params : JSON.stringify(params),
    })
    const setCookie = response.headers.get('set-cookie') || ''
    const image = response.headers.get('content-type') === 'image/webp'
    return {
      status: response.status,
      setCookie,
      cookie: setCookie.split(';')[0],
      data:
        response.status === 204
          ? null
          : image
            ? await response.arrayBuffer()
            : await response.json(),
    }
  }
  async function close() {
    await new Promise((resolve) => server.close(resolve))
    api.close()
  }
  return { request, close }
}
