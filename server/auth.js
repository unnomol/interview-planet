import { createHash, randomBytes, randomInt } from 'node:crypto'
import process from 'node:process'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { parse } from 'cookie'
import { Algorithm, hash, hashSync, verify } from '@node-rs/argon2'
import { openDatabase } from './db.js'
import { mountCommunity } from './community.js'

const passwordOptions = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
}
const sessionCookie = 'planet_sid'
const sessionSeconds = 7 * 24 * 60 * 60
const digest = (token) => createHash('sha256').update(token).digest('hex')

function authLimit(limit, skipSuccessfulRequests) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: '操作过于频繁，请稍后再试' },
  })
}

function readCredentials(req, res, next) {
  const { username, password } = req.body ?? {}
  const name = typeof username === 'string' ? username.trim().normalize('NFKC') : ''
  if (!/^[\p{L}\p{N}_-]{2,14}$/u.test(name)) {
    return res
      .status(400)
      .json({ message: '用户名需为 2–14 个字，可用中文、字母、数字、下划线和短横线' })
  }
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128 ||
    !password.trim()
  ) {
    return res.status(400).json({ message: '请输入 8–128 位密码，不能全为空格' })
  }
  res.locals.credentials = { name, key: name.toLowerCase(), password }
  next()
}

export function createAuthApi(filename) {
  const db = openDatabase(filename)
  const app = express()
  app.disable('x-powered-by')
  app.disable('etag')
  const placeholderHash = hashSync(randomBytes(32), passwordOptions)
  const origin = process.env.PLANET_ORIGIN
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    path: '/api',
    secure: origin?.startsWith('https://') ?? false,
  }

  const createUser = db.prepare(`
    INSERT INTO users (username, username_key, password_hash, avatar)
    VALUES (?, ?, ?, ?) ON CONFLICT(username_key) DO NOTHING
    RETURNING id, username AS name, avatar
  `)
  const findUser = db.prepare(
    'SELECT id, username AS name, COALESCE(avatar_url, avatar) AS avatar, password_hash FROM users WHERE username_key = ?',
  )
  const addSession = db.prepare(
    'INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?, ?, unixepoch() + ?)',
  )
  const removeSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?')
  const prune = db.prepare('DELETE FROM sessions WHERE expires_at <= unixepoch()')
  const getProfile = db.prepare(`
    SELECT u.id, u.username AS name, COALESCE(u.avatar_url, u.avatar) AS avatar
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > unixepoch()
  `)
  prune.run()

  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    res.set('X-Content-Type-Options', 'nosniff')
    const expectedOrigin = origin || req.protocol + '://' + req.get('host')
    if (
      (req.get('origin') && req.get('origin') !== expectedOrigin) ||
      ['cross-site', 'same-site'].includes(req.get('sec-fetch-site'))
    ) {
      return res.status(403).json({ message: '请从本站页面发起请求' })
    }
    const token = parse(req.headers.cookie || '')[sessionCookie]
    res.locals.sessionHash = token ? digest(token) : null
    next()
  })
  app.use(
    ['/auth', '/reactions'],
    (req, res, next) => {
      if (req.method === 'POST' && !req.is('application/json')) {
        return res.status(415).json({ message: '请发送 JSON 格式的数据' })
      }
      next()
    },
    express.json({ limit: '8kb' }),
  )

  // 建立新会话时撤销当前浏览器的旧会话，其他设备的会话保持不变。
  function signIn(res, getUser, status) {
    const token = randomBytes(32).toString('base64url')
    let user
    db.exec('BEGIN IMMEDIATE')
    try {
      user = getUser()
      if (user) {
        prune.run()
        removeSession.run(res.locals.sessionHash)
        addSession.run(digest(token), user.id, sessionSeconds)
      }
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    if (!user) return res.status(409).json({ message: '这个用户名已被注册，请换一个或直接登录' })
    res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: sessionSeconds * 1000 })
    return res.status(status).json({ user })
  }

  app.post('/auth/register', authLimit(12, false), readCredentials, async (req, res) => {
    const { name, key, password } = res.locals.credentials
    const encoded = await hash(password, passwordOptions)
    signIn(res, () => createUser.get(name, key, encoded, randomInt(9)), 201)
  })

  app.post('/auth/login', authLimit(10, true), readCredentials, async (req, res) => {
    const { key, password } = res.locals.credentials
    const account = findUser.get(key)
    const matched = await verify(account?.password_hash ?? placeholderHash, password)
    if (!account || !matched) return res.status(401).json({ message: '用户名或密码错误' })
    const { id, name, avatar } = account
    signIn(res, () => ({ id, name, avatar }), 200)
  })

  function currentUser(res) {
    const key = res.locals.sessionHash
    const user = key ? getProfile.get(key) : null
    if (key && !user) res.clearCookie(sessionCookie, cookieOptions)
    return user ?? null
  }

  app.get('/auth/me', (req, res) => {
    res.json({ user: currentUser(res) })
  })

  app.post('/auth/logout', (req, res) => {
    removeSession.run(res.locals.sessionHash)
    res.clearCookie(sessionCookie, cookieOptions)
    res.status(204).end()
  })

  mountCommunity(app, db, currentUser)

  app.use((req, res) => res.status(404).json({ message: '接口不存在' }))
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.type === 'entity.too.large') return res.status(413).json({ message: '请求内容过长' })
    if (error.status === 400) return res.status(400).json({ message: '请求格式不正确' })
    process.stderr.write('面试星球服务异常 ' + (error.code || error.name) + '\n')
    res.status(500).json({ message: '服务暂时不可用，请稍后再试' })
  })
  return { app, close: () => db.close() }
}
