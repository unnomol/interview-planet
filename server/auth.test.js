import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { DatabaseSync } from 'node:sqlite'
import { serve } from './test-service.js'

const credentials = { username: '星球Tester', password: randomBytes(20).toString('hex') }

test('注册、自动登录、退出和重新登录', async (t) => {
  const { request, close } = await serve()
  t.after(close)
  assert.deepEqual((await request('me')).data, { user: null })
  const created = await request('register', credentials)
  assert.equal(created.status, 201)
  assert.deepEqual(Object.keys(created.data.user).sort(), ['avatar', 'id', 'name'])
  assert.equal(created.data.user.name, credentials.username)
  assert.match(created.setCookie, /HttpOnly/i)
  assert.match(created.setCookie, /SameSite=Lax/i)
  const session = await request('me', undefined, created.cookie)
  assert.deepEqual(session.data, created.data)
  const logout = await request('logout', {}, created.cookie)
  assert.equal(logout.status, 204)
  assert.deepEqual((await request('me', undefined, created.cookie)).data, { user: null })
  const loggedIn = await request('login', credentials)
  assert.equal(loggedIn.status, 200)
  assert.deepEqual(loggedIn.data, created.data)
  assert.notEqual(loggedIn.cookie, created.cookie)
})

test('数据库唯一约束和登录失败提示', async (t) => {
  const { request, close } = await serve()
  t.after(close)
  const same = { ...credentials, username: '  星球TESTER ' }
  const first = await request('register', credentials)
  const duplicate = await request('register', same)
  assert.equal(first.status, 201)
  assert.equal(duplicate.status, 409)
  assert.equal(duplicate.cookie, '')
  const wrong = await request('login', { ...same, password: randomBytes(16).toString('hex') })
  const unknown = await request('login', { ...credentials, username: '尚未注册' })
  assert.equal(wrong.status, 401)
  assert.equal(unknown.status, 401)
  assert.equal(wrong.data.message, unknown.data.message)
  assert.equal(wrong.cookie, '')
  assert.deepEqual((await request('login', same)).data, first.data)
})

test('服务端校验用户名和密码，拒绝无效注册', async (t) => {
  const { request, close } = await serve()
  t.after(close)
  for (const invalid of [
    {},
    { username: 'A' },
    { username: '含 空格' },
    { password: '短密码' },
    { password: ' '.repeat(10) },
    { password: 'x'.repeat(129) },
  ]) {
    const response = await request(
      'register',
      Object.keys(invalid).length ? { ...credentials, ...invalid } : {},
    )
    assert.equal(response.status, 400)
    assert.equal(response.cookie, '')
  }
})

test('磁盘持久化、密码哈希和会话过期', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'planet-test-'))
  const file = join(directory, 'test.sqlite')
  let service = await serve(file)
  t.after(async () => {
    await service.close()
    for (const suffix of ['', '-wal', '-shm']) rmSync(file + suffix, { force: true })
    rmdirSync(directory)
  })
  const created = await service.request('register', credentials)
  assert.equal(created.status, 201)
  await service.close()
  service = await serve(file)
  assert.deepEqual((await service.request('me', undefined, created.cookie)).data, created.data)
  const db = new DatabaseSync(file)
  try {
    const { password_hash } = db.prepare('SELECT password_hash FROM users').get()
    assert.match(password_hash, /^\$argon2id\$/)
    assert.ok(!password_hash.includes(credentials.password))
    db.exec('UPDATE sessions SET expires_at = 0')
  } finally {
    db.close()
  }
  assert.deepEqual((await service.request('me', undefined, created.cookie)).data, { user: null })
  assert.deepEqual((await service.request('login', credentials)).data, created.data)
})
