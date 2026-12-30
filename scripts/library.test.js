import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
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
