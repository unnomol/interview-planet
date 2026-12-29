import { randomUUID } from 'node:crypto'
import { unlinkSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import multer from 'multer'
import sharp from 'sharp'
import { imageLimitMB, imageTypes } from '../src/data/catalog.js'

const maxBytes = imageLimitMB * 1024 * 1024
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fileSize: maxBytes + 1,
    fields: 5,
    fieldSize: 16 * 1024,
    parts: 7,
  },
})

export function photo(field) {
  const read = upload.single(field)
  return (req, res, next) => {
    if (!req.is('multipart/form-data')) return res.status(415).json({ message: '请上传图片文件' })
    read(req, res, (error) => {
      if (error?.code === 'LIMIT_FILE_SIZE' || req.file?.size > maxBytes) {
        return res.status(413).json({ message: '图片不能超过 ' + imageLimitMB + ' MB' })
      }
      if (error || !req.file || !imageTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ message: '请选择一张 JPG、PNG 或 WebP 图片' })
      }
      next()
    })
  }
}

const mediaName = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.webp$/

export function serveImages(app, root, db) {
  const hasPost = db.prepare('SELECT 1 FROM posts WHERE cover_url = ?')
  app.get('/media/:group/:name', (req, res, next) => {
    const { group, name } = req.params
    if (!['posts', 'avatars'].includes(group) || !mediaName.test(name)) return next()
    if (group === 'posts' && !hasPost.get('/api/media/posts/' + name)) return next()
    res.set('Cache-Control', group === 'posts' ? 'private, no-cache' : 'private, max-age=86400')
    res.sendFile(name, { root: join(root, group) }, (error) => {
      if (error?.status === 404) return next()
      if (error) next(error)
    })
  })
}

async function encode(file, group) {
  const image = sharp(file.buffer, { limitInputPixels: 64_000_000 })
  const meta = await image.metadata()
  if ('image/' + meta.format !== file.mimetype) throw new Error('图片格式与文件类型不符')
  image.rotate()
  if (group === 'avatars') {
    image.resize(320, 320, { fit: 'cover', position: 'centre' })
  } else {
    image.resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
  }
  return image.webp({ quality: 86 }).toBuffer()
}

function removeImage(path) {
  try {
    unlinkSync(path)
    return true
  } catch (error) {
    if (error.code === 'ENOENT') return true
    process.stderr.write('清理图片失败 ' + error.code + '\n')
    return false
  }
}

export function removeUpload(root, group, url) {
  const prefix = '/api/media/' + group + '/'
  if (!url?.startsWith(prefix)) return false
  const name = url.slice(prefix.length)
  return mediaName.test(name) && removeImage(join(root, group, name))
}

export async function saveImage(root, group, file, commit) {
  const bytes = await encode(file, group).catch(() => null)
  if (!bytes) return null
  const name = randomUUID() + '.webp'
  const directory = join(root, group)
  const path = join(directory, name)
  const url = '/api/media/' + group + '/' + name
  await mkdir(directory, { recursive: true })
  // 先落盘再关联数据库。数据库写入失败时只回收本次创建的文件。
  let result
  try {
    await writeFile(path, bytes, { flag: 'wx', flush: true })
    result = commit(url)
  } catch (error) {
    if (error.code !== 'EEXIST') removeImage(path)
    throw error
  }
  if (group === 'avatars' && result.previousAvatar) {
    removeUpload(root, group, result.previousAvatar)
  }
  return { url, ...result }
}
