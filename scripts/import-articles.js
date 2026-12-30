/* global fetch, AbortSignal */
import { writeFileSync } from 'node:fs'
import { URL, URLSearchParams, fileURLToPath } from 'node:url'
import process from 'node:process'

// 接口文档：https://s.apifox.cn/apidoc/docs-site/934563/api-20384521
const origin = (process.env.INTERVIEW_API_BASE || 'https://interview-api-t.itheima.net').replace(
  /\/$/,
  '',
)
const output = new URL('../src/data/interviewLibrary.json', import.meta.url)
const pageSize = 100

const entities = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  middot: '·',
  times: '×',
  copy: '©',
  reg: '®',
  trade: '™',
}

function decodeEntities(value) {
  return value.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const code =
        entity[1].toLowerCase() === 'x'
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    return entities[entity.toLowerCase()] ?? match
  })
}

function plainText(value) {
  return decodeEntities(
    String(value ?? '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|section|article|h[1-6]|tr|blockquote|pre)>/gi, '\n')
      .replace(/<li\b[^>]*>/gi, '• ')
      .replace(/<[^>]*>/g, ' '),
  )
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\u00a0/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t\f\v]+/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function cleanText(value) {
  return plainText(value)
    .replace(/\?{2,}/g, '')
    .replace(/^\?+\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function count(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.trunc(number)) : 0
}

function avatarIndex(seed) {
  let hash = 0
  for (const character of seed) hash = (hash * 31 + character.codePointAt(0)) >>> 0
  return hash % 9
}

function readableAt(value) {
  const text = String(value ?? '').trim()
  const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(text)
  return match ? `${match[1]}T${match[2]}:${match[3]}:${match[4]}` : ''
}

function quality(article) {
  const title = cleanText(article.stem).replace(/\s+/g, ' ')
  const content = cleanText(article.content)
  const creator = String(article.creator ?? '')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const createdAt = readableAt(article.createdAt)

  if (!title || !content || !creator || !createdAt) return null
  if (title.length < 5 || title.length > 48 || content.length < 200) return null
  if (/面试\s*面试/.test(title + '\n' + content)) return null
  if (/[\uFFFD]|\?{2,}|(.)\1{4,}|undefined|null|\d{3,}$/i.test(title)) return null
  if (/[\uFFFD]|\?{2,}/.test(creator)) return null
  if (
    /^(?:admin\d*|test\w*|usertest\w*|aaaaaa\w*|sujiehao|123456|undefined|null)$/i.test(creator)
  ) {
    return null
  }
  if (!/面经|面试|实习|校招|社招|工程师|开发|前端|后端|Java|产品|设计|算法|测试/.test(title)) {
    return null
  }
  if (/[\uFFFD]/.test(content) || !/面试|面经|offer/i.test(content)) return null

  return {
    id: String(article.id),
    title,
    content,
    createdAt,
    creator: creator || '匿名用户',
    avatar: avatarIndex(String(article.id) || creator),
    views: count(article.views),
    likes: count(article.likeCount),
  }
}

async function requestJson(path, options = {}) {
  const response = await fetch(origin + path, {
    ...options,
    headers: { Accept: 'application/json', ...options.headers },
    signal: AbortSignal.timeout(30_000),
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(
      '接口请求失败（' + response.status + '）：' + (payload?.message || response.statusText),
    )
  }
  if (payload?.code !== 10000) {
    throw new Error('接口返回异常（' + payload?.code + '）：' + (payload?.message || ''))
  }
  return payload.data
}

async function login() {
  if (process.env.INTERVIEW_API_TOKEN) return process.env.INTERVIEW_API_TOKEN
  const username = process.env.INTERVIEW_API_USERNAME
  const password = process.env.INTERVIEW_API_PASSWORD
  if (!username || !password) {
    throw new Error(
      '请设置 INTERVIEW_API_USERNAME 和 INTERVIEW_API_PASSWORD，或直接设置 INTERVIEW_API_TOKEN。',
    )
  }
  const data = await requestJson('/h5/user/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!data?.token) throw new Error('登录成功但没有返回 token')
  return data.token
}

async function listArticles(token) {
  const articles = []
  const seen = new Set()
  const headers = { Authorization: 'Bearer ' + token }
  let page = 1
  let pageTotal = 1
  let total = 0
  do {
    const query = new URLSearchParams({
      current: String(page),
      pageSize: String(pageSize),
      sorter: 'weight_desc',
    })
    const data = await requestJson('/h5/interview/query?' + query, { headers })
    if (!Array.isArray(data?.rows)) throw new Error('接口没有返回文章列表')
    total = Number(data.total) || total
    for (const row of data.rows) {
      const id = String(row.id)
      if (seen.has(id)) continue
      seen.add(id)
      articles.push(row)
    }
    pageTotal = Math.max(1, Number(data.pageTotal) || 1)
    process.stdout.write(`已获取第 ${page}/${pageTotal} 页，当前 ${articles.length} 条\n`)
    page++
  } while (page <= pageTotal)
  return { rows: articles, total }
}

async function main() {
  const token = await login()
  const { rows, total } = await listArticles(token)
  const articles = rows.map(quality).filter(Boolean)
  const uniqueTitles = new Set()
  const imported = articles.filter((article) => {
    const key = article.title.toLowerCase()
    if (uniqueTitles.has(key)) return false
    uniqueTitles.add(key)
    return true
  })

  const data = {
    source: {
      name: '传智教育面经项目 h5 接口',
      url: 'https://s.apifox.cn/apidoc/docs-site/934563/api-20384521',
      endpoint: origin + '/h5/interview/query',
    },
    importedAt: new Date().toISOString(),
    total,
    imported: imported.length,
    rows: imported,
  }
  writeFileSync(output, JSON.stringify(data, null, 2) + '\n', 'utf8')
  process.stdout.write(
    `接口共 ${data.total} 篇，筛除测试、重复和正文不完整的条目后导入 ${imported.length} 篇\n`,
  )
  process.stdout.write('已写入 ' + fileURLToPath(output) + '\n')
}

main().catch((error) => {
  process.stderr.write(error.message + '\n')
  process.exitCode = 1
})
