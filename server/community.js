import { dirname, resolve } from 'node:path'
import process from 'node:process'
import library from '../src/data/interviewLibrary.json' with { type: 'json' }
import { jobs, types } from '../src/data/catalog.js'
import { photo, removeUpload, saveImage, serveImages } from './images.js'

const libraryIds = new Set(library.rows.map(({ id }) => 'library-' + id))

function validPostId(id) {
  return typeof id === 'string' && /^[1-9]\d{0,14}$/.test(id)
}

function trimmed(value, limit) {
  const text = typeof value === 'string' ? value.trim().replace(/\r\n?/g, '\n') : ''
  return text.length <= limit ? text : ''
}

function formatPost(row) {
  const { coverUrl, ...post } = row
  return {
    ...post,
    shortTitle: post.title,
    cover: { src: coverUrl, alt: post.company + '面经封面' },
    sections: [],
    views: 0,
    likes: 0,
    favorites: 0,
  }
}

export function mountCommunity(app, db, currentUser) {
  const root = resolve(dirname(db.location() ?? 'server/data/planet.sqlite'), 'uploads')
  serveImages(app, root, db)

  // 若上次退出时文件仍在占用，重启后继续清理。清理完成后不再保存图片地址。
  const finishCleanup = db.prepare('UPDATE deleted_posts SET pending_cover = NULL WHERE id = ?')
  function cleanupCover(id, url) {
    if (!removeUpload(root, 'posts', url)) return
    try {
      finishCleanup.run(id)
    } catch (error) {
      // 帖子和图片均已删除，未完成的清理标记会在下次启动时重试。
      process.stderr.write('更新封面清理记录失败 ' + error.code + '\n')
    }
  }
  const pending = db.prepare(
    'SELECT id, pending_cover FROM deleted_posts WHERE pending_cover IS NOT NULL',
  )
  for (const row of pending.all()) cleanupCover(row.id, row.pending_cover)

  function requireUser(req, res, next) {
    const user = currentUser(res)
    if (!user) return res.status(401).json({ message: '请登录后再操作' })
    // 其他标签页切换账号时，拒绝用新账号提交旧页面的内容。
    const expected = req.get('X-Planet-User')
    if (expected && expected !== String(user.id)) {
      return res.status(409).json({ message: '登录账号已变更，请刷新后重试' })
    }
    res.locals.user = user
    next()
  }

  const postQuery = `
    SELECT CAST(p.id AS TEXT) AS id, p.author_id AS authorId, u.username AS author,
      COALESCE(u.avatar_url, u.avatar) AS avatar, p.title, p.company, p.job, p.type, p.summary,
      p.cover_url AS coverUrl, MAX(0, (unixepoch() - p.created_at) / 60) AS minutesAgo
    FROM posts p JOIN users u ON p.author_id = u.id
  `
  const allPosts = db.prepare(postQuery + ' ORDER BY p.id DESC')
  const onePost = db.prepare(postQuery + ' WHERE p.id = ?')
  const activity = db.prepare(`
    SELECT CAST(post_id AS TEXT) AS id, kind, id AS position FROM reactions WHERE user_id = ?
    UNION ALL
    SELECT post_id, kind, id FROM library_reactions WHERE user_id = ?
    ORDER BY position DESC
  `)
  const totals = db.prepare(`
    SELECT post_id, SUM(kind = 'likes') AS likes, SUM(kind = 'favorites') AS favorites
    FROM reactions GROUP BY post_id
    UNION ALL
    SELECT post_id, SUM(kind = 'likes'), SUM(kind = 'favorites')
    FROM library_reactions GROUP BY post_id
  `)
  app.get('/community', (req, res) => {
    const user = currentUser(res)
    if (user) {
      user.likes = []
      user.favorites = []
      for (const { kind, id } of activity.all(user.id, user.id)) {
        if (validPostId(id) || libraryIds.has(id)) user[kind].push(id)
      }
    }
    const counts = Object.fromEntries(
      totals.all().map(({ post_id, likes, favorites }) => [post_id, { likes, favorites }]),
    )
    res.json({ user, posts: allPosts.all().map(formatPost), counts })
  })

  const insert = db.prepare(`
    -- 同时考虑已删除编号，避免删掉最新帖后旧链接指向下一篇新帖。
    INSERT INTO posts(id, author_id, title, company, job, type, summary, cover_url)
    VALUES (MAX((SELECT MAX(id) FROM posts), COALESCE((SELECT MAX(id) FROM deleted_posts), 0)) + 1,
      ?, ?, ?, ?, ?, ?, ?)
  `)
  app.post('/posts', requireUser, photo('cover'), async (req, res) => {
    const title = trimmed(req.body.title, 48)
    const company = trimmed(req.body.company, 10)
    const summary = trimmed(req.body.summary, 4000)
    const { job, type } = req.body
    if (!title || !company || !summary || !jobs.includes(job) || !types.includes(type)) {
      return res.status(400).json({ message: '请检查标题、公司、岗位、招聘类型和面试经历' })
    }
    const result = await saveImage(root, 'posts', req.file, (url) => {
      const { lastInsertRowid } = insert.run(
        res.locals.user.id,
        title,
        company,
        job,
        type,
        summary,
        url,
      )
      return { id: lastInsertRowid }
    })
    if (!result) return res.status(400).json({ message: '封面无法读取，请换一张照片' })
    res.status(201).json({ post: formatPost(onePost.get(result.id)) })
  })

  const exists = db.prepare('SELECT 1 FROM posts WHERE id = ?')
  const deleteOwnPost = db.prepare(
    'DELETE FROM posts WHERE id = ? AND author_id = ? RETURNING cover_url',
  )
  app.delete('/posts/:id', requireUser, (req, res) => {
    const { id } = req.params
    if (!validPostId(id)) return res.status(400).json({ message: '面经编号无效' })
    const deleted = deleteOwnPost.get(id, res.locals.user.id)
    if (!deleted) {
      if (!exists.get(id)) return res.status(404).json({ message: '这篇面经已不存在' })
      return res.status(403).json({ message: '只能删除自己发布的面经' })
    }
    cleanupCover(id, deleted.cover_url)
    res.status(204).end()
  })

  // 在同一条写语句里分配两张表共用的顺序号，保证个人页按最近操作排序。
  function reactionQueries(table) {
    return {
      add: db.prepare(`
        INSERT INTO ${table} (id, user_id, post_id, kind)
        VALUES (MAX(COALESCE((SELECT MAX(id) FROM reactions), 0),
                    COALESCE((SELECT MAX(id) FROM library_reactions), 0)) + 1, ?, ?, ?)
        ON CONFLICT(user_id, post_id, kind) DO NOTHING
      `),
      remove: db.prepare(`DELETE FROM ${table} WHERE user_id = ? AND post_id = ? AND kind = ?`),
      total: db.prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE post_id = ? AND kind = ?`),
    }
  }
  const plazaActions = reactionQueries('reactions')
  const libraryActions = reactionQueries('library_reactions')
  app.post('/reactions', requireUser, (req, res) => {
    const { id, kind, active } = req.body ?? {}
    const imported = typeof id === 'string' && /^library-\d+$/.test(id)
    if (
      (!validPostId(id) && !imported) ||
      !['likes', 'favorites'].includes(kind) ||
      typeof active !== 'boolean'
    ) {
      return res.status(400).json({ message: '请指定帖子和操作' })
    }
    if (imported ? !libraryIds.has(id) : !exists.get(id)) {
      return res.status(404).json({ message: '这篇面经不存在' })
    }
    const actions = imported ? libraryActions : plazaActions
    const action = active ? actions.add : actions.remove
    action.run(res.locals.user.id, id, kind)
    res.json(actions.total.get(id, kind))
  })

  const oldAvatar = db.prepare('SELECT avatar_url FROM users WHERE id = ?')
  const updateAvatar = db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?')
  app.post('/profile/avatar', requireUser, photo('avatar'), async (req, res) => {
    const { id } = res.locals.user
    const result = await saveImage(root, 'avatars', req.file, (url) => {
      const previousAvatar = oldAvatar.get(id).avatar_url
      updateAvatar.run(url, id)
      return { previousAvatar }
    })
    if (!result) return res.status(400).json({ message: '头像无法读取，请换一张照片' })
    res.json({ avatar: result.url })
  })
}
