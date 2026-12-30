import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import test from 'node:test'
import { authenticate, endSession, getCommunity, setReaction } from '../src/api/demo.ts'

const testPassword = () => randomBytes(16).toString('hex')

test('演示版拒绝无效密码，退出后须用原密码重新登录', async () => {
  const password = testPassword()
  const nickname = '星球访客A'
  assert.equal((await getCommunity()).user, null)
  for (const invalid of ['', 'short', '        ', 'a'.repeat(129)]) {
    await assert.rejects(authenticate('register', nickname, invalid), /演示密码/)
  }
  await assert.rejects(authenticate('login', nickname, password), /请先注册/)
  const account = await authenticate('register', nickname, password)
  const session = await getCommunity()
  assert.deepEqual(session.user, { ...account, likes: [], favorites: [] })
  assert.deepEqual(session.demo.nicknames, [nickname])
  assert.ok(!JSON.stringify(session).includes(password))
  assert.ok(!('proof' in session.user))
  await assert.rejects(authenticate('register', '星球访客a', testPassword()), /已注册/)
  await endSession()
  await assert.rejects(setReaction(account.id, '1', 'likes', true), /登录已失效/)
  await assert.rejects(authenticate('login', nickname, testPassword()), /密码不正确/)
  assert.equal((await getCommunity()).user, null)
  assert.deepEqual(await authenticate('login', nickname, password), account)
  await endSession()
})

test('切换体验账号须验证密码，喜欢和收藏按账号保留', async () => {
  const password = testPassword()
  const first = await authenticate('register', '测试一号', password)
  await setReaction(first.id, '1', 'likes', true)
  await setReaction(first.id, '2', 'favorites', true)
  await setReaction(first.id, 'library-40977', 'likes', true)
  await setReaction(first.id, 'library-40977', 'favorites', true)
  const second = await authenticate('register', '测试二号', testPassword())
  await assert.rejects(authenticate('login', first.name, testPassword()), /密码不正确/)
  assert.deepEqual((await getCommunity()).user, { ...second, likes: [], favorites: [] })
  await assert.rejects(setReaction(first.id, '1', 'likes', false), /已切换/)
  assert.equal(await setReaction(second.id, '1', 'likes', true), 2)
  await setReaction(second.id, '3', 'favorites', true)
  await authenticate('login', first.name, password)
  assert.deepEqual((await getCommunity()).user, {
    ...first,
    likes: ['library-40977', '1'],
    favorites: ['library-40977', '2'],
  })
  await endSession()
})
