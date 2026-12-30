import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { asLibraryPost, mergeFeed, selectFeed } from '../src/data/feed.ts'
import { URL } from 'node:url'

const data = JSON.parse(
  readFileSync(new URL('../src/data/interviewLibrary.json', import.meta.url), 'utf8'),
)

test('面经库快照格式完整，过滤规则没有失效', () => {
  assert.ok(data.rows.length > 0)
  assert.equal(data.rows.length, data.imported)
  assert.ok(data.total >= data.imported)
  const ids = new Set()
  for (const article of data.rows) {
    assert.match(article.id, /^\d+$/)
    assert.equal(ids.has(article.id), false)
    ids.add(article.id)
    assert.ok(article.title.length >= 5 && article.title.length <= 48)
    assert.ok(article.content.length >= 200)
    assert.ok(article.creator.trim())
    assert.ok(!/面试\s*面试/.test(article.title + '\n' + article.content))
    assert.ok(Number.isInteger(article.avatar) && article.avatar >= 0 && article.avatar < 9)
    assert.ok(Number.isInteger(article.views) && article.views >= 0)
    assert.ok(Number.isInteger(article.likes) && article.likes >= 0)
    assert.match(article.createdAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
  }
})

test('推荐交替显示来源，关键词覆盖全文，最新与热门在同一份结果里排序', () => {
  const plaza = {
    id: '1',
    title: '前端开发',
    company: '星球',
    type: '校招',
    job: '前端开发',
    author: '林',
    summary: 'Vue',
    sections: [],
    views: 3,
    minutesAgo: 1,
  }
  const library = asLibraryPost({
    ...data.rows[0],
    id: '1',
    title: '星球前端',
    creator: '张',
    content: '社招' + 'x'.repeat(220) + 'Vue',
    views: 5,
  })
  const feed = mergeFeed(
    [plaza, { ...plaza, id: '2', title: '开发笔记', views: 1, minutesAgo: 2 }],
    [library],
  )
  const ids = (filters) => selectFeed(feed, filters).map((p) => p.id)
  assert.deepEqual(ids({ q: '星球 vue' }), ['1', 'library-1', '2'])
  assert.deepEqual(ids({ source: 'plaza' }), ['1', '2'])
  assert.deepEqual(ids({ source: 'library' }), ['library-1'])
  assert.deepEqual(ids({ type: '社招', job: '前端开发' }), ['library-1'])
  assert.deepEqual(ids({ sort: 'hot' }), ['library-1', '1', '2'])
  assert.deepEqual(ids({ sort: 'latest' }), ['1', '2', 'library-1'])
  assert.deepEqual(ids({ q: '星球 张' }), ['library-1'])
  assert.deepEqual(ids({ q: '不存在的面经' }), [])
  assert.deepEqual(ids({}), ['1', 'library-1', '2'])
})
