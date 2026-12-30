import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import process from 'node:process'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import library from '../src/data/interviewLibrary.json' with { type: 'json' }
import { serve } from './test-service.js'

const alice = { username: '面经作者', password: randomBytes(16).toString('hex') }
const bob = { username: '读者同学', password: randomBytes(16).toString('hex') }
const jpg = readFileSync('src/assets/posts/tencent-sign.jpg')
const draft = {
  title: '腾讯前端面试记录',
  company: '腾讯',
  job: '前端开发',
  type: '校招',
  summary: '第一轮\n浏览器是如何渲染页面的？',
}
function upload(field, fields = {}, bytes = jpg, type = 'image/jpeg') {
  const form = new globalThis.FormData()
  for (const [name, value] of Object.entries(fields)) form.append(name, value)
  form.append(field, new globalThis.Blob([bytes], { type }), '实拍.jpg')
  return form
}

async function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'planet-community-'))
  const file = join(directory, 'test.sqlite')
  let api = await serve(file)
  t.after(async () => {
    await api.close()
    assert.equal(dirname(directory), resolve(tmpdir()))
    rmSync(directory, { recursive: true, force: true })
  })
  return {
    directory,
    file,
    request: (...args) => api.request(...args),
    async restart() {
      await api.close()
      api = await serve(file)
    },
  }
}

test('公开发帖，账号私有的收藏和喜欢，退出、服务重启、重新登录后恢复图文和头像', async (t) => {
  const { request, restart, directory, file } = await fixture(t)
  const first = await request('register', alice)
  const author = first.cookie
  const created = await request('/posts', upload('cover', draft), author)
  assert.equal(created.status, 201)
  const post = created.data.post
  assert.equal(post.author, alice.username)
  assert.equal(post.summary, draft.summary)
  assert.match(post.cover.src, /^\/api\/media\/posts\/[\da-f-]+\.webp$/)
  const cover = await request(post.cover.src.slice(4))
  assert.equal(cover.status, 200)
  const saved = readFileSync(join(directory, 'uploads', post.cover.src.slice('/api/media/'.length)))
  assert.deepEqual(new Uint8Array(cover.data), new Uint8Array(saved))
  assert.equal((await sharp(saved).metadata()).format, 'webp')

  const changed = await request('/profile/avatar', upload('avatar'), author)
  assert.equal(changed.status, 200)
  const avatar = changed.data.avatar
  assert.match(avatar, /^\/api\/media\/avatars\/[\da-f-]+\.webp$/)
  assert.equal((await request('me', undefined, author)).data.user.avatar, avatar)
  const guest = (await request('/community')).data
  assert.equal(guest.user, null)
  assert.deepEqual(guest.posts, [{ ...post, avatar }])

  const react = (kind, active, cookie = author, id = post.id) =>
    request('/reactions', { id, kind, active }, cookie)
  for (const kind of ['likes', 'favorites']) {
    assert.equal((await react(kind, true)).data.count, 1)
    assert.equal((await react(kind, true)).data.count, 1)
    assert.equal((await react(kind, true, author, '1')).data.count, 1)
  }
  const other = (await request('register', bob)).cookie
  const reader = (await request('/community', undefined, other)).data
  assert.deepEqual(reader.user.favorites, [])
  assert.deepEqual(reader.user.likes, [])
  assert.equal(reader.posts[0].avatar, avatar)
  assert.equal((await react('likes', true, other)).data.count, 2)
  assert.equal((await react('favorites', false, other)).data.count, 1)
  assert.deepEqual((await request('/community')).data.counts[post.id], { likes: 2, favorites: 1 })

  await request('logout', {}, author)
  assert.equal((await request('/community', undefined, author)).data.user, null)
  assert.equal((await react('likes', false)).status, 401)
  await restart()
  const loggedIn = await request('login', alice)
  assert.equal(loggedIn.data.user.avatar, avatar)
  const restored = (await request('/community', undefined, loggedIn.cookie)).data
  assert.deepEqual(restored.user.likes, ['1', post.id])
  assert.deepEqual(restored.user.favorites, ['1', post.id])
  assert.equal(restored.posts[0].authorId, first.data.user.id)
  assert.equal(restored.posts[0].cover.src, post.cover.src)
  assert.deepEqual((await request(post.cover.src.slice(4))).data, cover.data)
  const info = await sharp((await request(avatar.slice(4))).data).metadata()
  assert.equal(info.width, 320)
  assert.equal(info.height, 320)
  const newer = await request('/profile/avatar', upload('avatar'), loggedIn.cookie)
  assert.notEqual(newer.data.avatar, avatar)
  assert.equal((await request(avatar.slice(4))).status, 404)
  assert.equal((await request('/community')).data.posts[0].avatar, newer.data.avatar)
  assert.equal(readdirSync(join(directory, 'uploads/avatars')).length, 1)
  assert.equal((await react('favorites', false, loggedIn.cookie)).data.count, 0)
  assert.equal((await react('likes', false, loggedIn.cookie)).data.count, 1)
  assert.equal((await react('likes', false, loggedIn.cookie)).data.count, 1)
  await restart()
  const updated = (await request('/community', undefined, loggedIn.cookie)).data
  assert.deepEqual(updated.user.favorites, ['1'])
  assert.deepEqual(updated.user.likes, ['1'])
  assert.deepEqual((await request('/community', undefined, other)).data.user.likes, [post.id])
  const db = new DatabaseSync(file, { readOnly: true })
  try {
    assert.equal(
      db.prepare('SELECT cover_url FROM posts WHERE id = ?').get(post.id).cover_url,
      post.cover.src,
    )
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), [])
  } finally {
    db.close()
  }
})

test('游客、账号已切换、无效帖子、无效图片不会写入数据', async (t) => {
  const { directory, request } = await fixture(t)
  for (const path of ['/reactions', '/posts', '/profile/avatar']) {
    assert.equal((await request(path, {})).status, 401)
  }
  const { cookie, data } = await request('register', alice)
  const action = { id: '1', kind: 'favorites', active: true }
  assert.equal(
    (await request('/reactions', action, cookie, { 'X-Planet-User': '300' })).status,
    409,
  )
  assert.equal((await request('/reactions', { ...action, id: '999' }, cookie)).status, 404)
  assert.equal((await request('/reactions', { ...action, kind: 'unknown' }, cookie)).status, 400)
  assert.equal(
    (await request('/posts', upload('cover', { ...draft, title: '  ' }), cookie)).status,
    400,
  )
  assert.equal((await request('/posts', upload('cover', draft, '坏图片'), cookie)).status, 400)
  assert.equal(
    (await request('/profile/avatar', upload('avatar', {}, jpg, 'image/png'), cookie)).status,
    400,
  )
  const tooBig = new Uint8Array(12 * 1024 * 1024 + 1)
  assert.equal((await request('/profile/avatar', upload('avatar', {}, tooBig), cookie)).status, 413)
  const community = (await request('/community', undefined, cookie)).data
  assert.equal(community.user.avatar, data.user.avatar)
  assert.deepEqual(community.posts, [])
  assert.deepEqual(community.counts, {})
  assert.equal(existsSync(join(directory, 'uploads')), false)
})

test('已有用户库升级后保留账号、默认头像和会话', async (t) => {
  const { file, restart, request } = await fixture(t)
  const user = await request('register', alice)
  const db = new DatabaseSync(file)
  try {
    db.exec('DROP TABLE reactions; DROP TABLE posts; ALTER TABLE users DROP COLUMN avatar_url;')
  } finally {
    db.close()
  }
  await restart()
  assert.deepEqual((await request('me', undefined, user.cookie)).data, user.data)
  assert.deepEqual((await request('login', alice)).data, user.data)
  assert.equal((await request('/posts', upload('cover', draft), user.cookie)).status, 201)
})

test('数据库无法提交时清理新文件，保留先前成功保存的图片', async (t) => {
  const { request, directory, file } = await fixture(t)
  const { cookie } = await request('register', alice)
  const { data } = await request('/profile/avatar', upload('avatar'), cookie)
  const db = new DatabaseSync(file)
  try {
    db.exec(`
      CREATE TRIGGER fail_avatar BEFORE UPDATE OF avatar_url ON users
      BEGIN SELECT RAISE(ABORT, 'test failure'); END;
      CREATE TRIGGER fail_post BEFORE INSERT ON posts
      BEGIN SELECT RAISE(ABORT, 'test failure'); END;
    `)
  } finally {
    db.close()
  }
  const failures = t.mock.method(process.stderr, 'write', () => true)
  assert.equal((await request('/profile/avatar', upload('avatar'), cookie)).status, 500)
  assert.equal((await request('/posts', upload('cover', draft), cookie)).status, 500)
  failures.mock.restore()
  assert.equal(failures.mock.callCount(), 2)
  for (const call of failures.mock.calls) assert.match(call.arguments[0], /ERR_SQLITE_ERROR/)
  assert.equal((await request('me', undefined, cookie)).data.user.avatar, data.avatar)
  assert.equal((await request(data.avatar.slice(4))).status, 200)
  assert.equal(readdirSync(join(directory, 'uploads/avatars')).length, 1)
  assert.equal(readdirSync(join(directory, 'uploads/posts')).length, 0)
})

test('只有作者可删除面经，删除会清理封面和所有账号的相关互动，旧链接不再复用', async (t) => {
  const { request, restart, directory } = await fixture(t)
  const author = await request('register', alice)
  const reader = await request('register', bob)
  const publish = async (cookie) =>
    (await request('/posts', upload('cover', draft), cookie)).data.post
  const keep = await publish(reader.cookie)
  const post = await publish(author.cookie)
  const cover = post.cover.src.slice(4)
  const filename = join(directory, 'uploads', post.cover.src.slice('/api/media/'.length))
  const remove = (id, cookie, headers) =>
    request('/posts/' + id, undefined, cookie, headers, 'DELETE')
  const getData = async (cookie) => (await request('/community', undefined, cookie)).data

  for (const { cookie } of [author, reader]) {
    for (const kind of ['likes', 'favorites']) {
      for (const id of [keep.id, post.id]) {
        assert.equal((await request('/reactions', { id, kind, active: true }, cookie)).status, 200)
      }
    }
  }
  assert.equal((await remove(post.id)).status, 401)
  assert.equal((await remove('bad-id', author.cookie)).status, 400)
  assert.equal((await remove('1', author.cookie)).status, 403)
  assert.equal((await remove(post.id, reader.cookie)).status, 403)
  assert.equal(
    (await remove(post.id, author.cookie, { 'X-Planet-User': String(reader.data.user.id) })).status,
    409,
  )
  assert.equal((await request(cover)).status, 200)
  assert.deepEqual((await getData()).counts[post.id], { likes: 2, favorites: 2 })

  assert.equal((await remove(post.id, author.cookie)).status, 204)
  assert.equal((await remove(post.id, author.cookie)).status, 404)
  assert.equal((await request(cover)).status, 404)
  assert.equal(existsSync(filename), false)
  assert.equal((await request(keep.cover.src.slice(4))).status, 200)
  assert.deepEqual(
    (await getData()).posts.map((item) => item.id),
    [keep.id],
  )
  for (const { cookie } of [author, reader]) {
    const data = await getData(cookie)
    assert.deepEqual(data.user.favorites, [keep.id])
    assert.deepEqual(data.user.likes, [keep.id])
    assert.deepEqual(data.counts, { [keep.id]: { likes: 2, favorites: 2 } })
  }
  await restart()
  const next = await publish(author.cookie)
  assert.ok(Number(next.id) > Number(post.id))
  assert.equal((await remove(post.id, author.cookie)).status, 404)
  assert.deepEqual(
    (await getData()).posts.map((item) => item.id),
    [next.id, keep.id],
  )
})

test('删除事务失败时保留原帖和封面，提交后若服务中断则重启补清理', async (t) => {
  const { request, file, restart, directory } = await fixture(t)
  const { cookie } = await request('register', alice)
  const { post } = (await request('/posts', upload('cover', draft), cookie)).data
  const cover = post.cover.src.slice(4)
  const filename = join(directory, 'uploads', post.cover.src.slice('/api/media/'.length))
  const db = new DatabaseSync(file)
  try {
    db.exec(`
      CREATE TRIGGER fail_delete BEFORE DELETE ON posts
      BEGIN SELECT RAISE(ABORT, 'test failure'); END;
    `)
    const failures = t.mock.method(process.stderr, 'write', () => true)
    const failed = await request('/posts/' + post.id, undefined, cookie, {}, 'DELETE')
    failures.mock.restore()
    assert.equal(failed.status, 500)
    assert.equal((await request(cover)).status, 200)
    assert.equal(db.prepare('SELECT count(*) AS n FROM deleted_posts').get().n, 0)

    // 模拟数据库已提交但进程尚未来得及清理图片。
    db.exec('DROP TRIGGER fail_delete')
    db.prepare('DELETE FROM posts WHERE id = ?').run(post.id)
    assert.equal(existsSync(filename), true)
    assert.equal((await request(cover)).status, 404)
  } finally {
    db.close()
  }
  await restart()
  assert.equal(existsSync(filename), false)
  assert.deepEqual((await request('/community')).data.posts, [])
})

test('广场和面经库互动共用时间顺序，保留账号隔离并校验收录编号', async (t) => {
  const { request, restart } = await fixture(t)
  const first = (await request('register', alice)).cookie
  const second = (await request('register', bob)).cookie
  const article = 'library-' + library.rows[0].id
  const react = (id, cookie, kind = 'likes', active = true) =>
    request('/reactions', { id, kind, active }, cookie)
  assert.equal((await react(article)).status, 401)
  assert.equal((await react('library-99999999', first)).status, 404)
  assert.equal((await react('library-bad-id', first)).status, 400)
  assert.equal((await react('2', first)).data.count, 1)
  assert.equal((await react(article, first)).data.count, 1)
  assert.equal((await react('1', first)).data.count, 1)
  assert.equal((await react(article, first)).data.count, 1)
  assert.equal((await react(article, first, 'favorites')).data.count, 1)
  assert.equal((await react(article, second)).data.count, 2)
  assert.deepEqual((await request('/community', undefined, second)).data.user.favorites, [])
  await request('logout', {}, first)
  await restart()
  const returned = (await request('login', alice)).cookie
  const { user, counts } = (await request('/community', undefined, returned)).data
  assert.deepEqual(user.likes, ['1', article, '2'])
  assert.deepEqual(user.favorites, [article])
  assert.deepEqual(counts[article], { likes: 2, favorites: 1 })
  assert.equal((await react(article, returned, 'likes', false)).data.count, 1)
  assert.deepEqual((await request('/community', undefined, returned)).data.user.likes, ['1', '2'])
})
