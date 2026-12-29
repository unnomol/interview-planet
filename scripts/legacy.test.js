import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import {
  readLegacy,
  legacyCover,
  publishedPreview,
  updateLegacy,
} from '../src/utils/legacyActivity.ts'

test('旧版预览只向原账号展示，发布后保留与新帖子对应的待导入记录', async (t) => {
  const key = 'interview-planet:activity'
  const account = { id: 9, name: '原作者' }
  const cover = readFileSync('src/assets/posts/tencent-sign.jpg')
  const preview = {
    id: 'local-1234',
    author: account.name,
    title: '旧版测试',
    cover: { src: 'data:image/jpeg;base64,' + cover.toString('base64') },
  }
  const data = { userId: account.id, posts: [preview], likes: [preview.id, '2'], favorites: ['1'] }
  const storage = new Map([[key, JSON.stringify(data)]])
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original)
    else delete globalThis.sessionStorage
  })

  assert.equal(readLegacy({ ...account, id: 8 }), undefined)
  assert.deepEqual(readLegacy(account), data)
  assert.equal(legacyCover({}), undefined)
  assert.equal(legacyCover({ cover: { src: '非照片' } }), undefined)
  assert.deepEqual(new Uint8Array(await legacyCover(preview).arrayBuffer()), new Uint8Array(cover))
  publishedPreview(account, preview.id, '11')
  const remaining = readLegacy(account)
  assert.deepEqual(remaining.posts, [])
  assert.deepEqual(remaining.likes, ['11', '2'])
  assert.deepEqual(remaining.favorites, ['1'])
  updateLegacy({ ...remaining, likes: [], favorites: [] })
  assert.equal(storage.has(key), false)
})
