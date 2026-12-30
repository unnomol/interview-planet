<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Flame,
  Heart,
  Search,
  Sparkles,
  X,
} from '@lucide/vue'
import ExploreAside from '../components/ExploreAside.vue'
import UserAvatar from '../components/UserAvatar.vue'
import { excerpt, library } from '../data/library'
import { compactCount, formatDate } from '../utils/display'

const pageSize = 10
const route = useRoute()
const router = useRouter()
const sorts = [
  { value: '', label: '推荐', icon: Sparkles },
  { value: 'latest', label: '最新', icon: Clock3 },
  { value: 'hot', label: '热门', icon: Flame },
]
const query = computed(() => String(route.query.q || ''))
const currentSort = computed(() => String(route.query.sort || ''))
const input = ref(query.value)
watch(query, (value) => {
  input.value = value
})

const indexed = library.rows.map((article) => ({
  article,
  text: [article.title, article.creator, article.content].join('\n').toLowerCase(),
}))
const terms = computed(() => query.value.toLowerCase().split(/\s+/).filter(Boolean))
const filtered = computed(() =>
  indexed
    .filter(({ text }) => terms.value.every((word) => text.includes(word)))
    .map(({ article }) => article),
)
const sorted = computed(() => {
  const list = [...filtered.value]
  if (currentSort.value === 'latest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  if (currentSort.value === 'hot') list.sort((a, b) => b.views - a.views || b.likes - a.likes)
  return list
})
const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / pageSize)))
const currentPage = computed(() => {
  const page = Number(route.query.page)
  return Number.isInteger(page) && page > 0 ? Math.min(page, totalPages.value) : 1
})
const visible = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return sorted.value.slice(start, start + pageSize)
})

function update(params: LocationQueryRaw) {
  router.replace({ query: { ...route.query, ...params } })
}
function search(value: string) {
  input.value = value.trim()
  update({ q: input.value || undefined, page: undefined })
}
function changeSort(value: string) {
  update({ sort: value || undefined, page: undefined })
}
function changePage(page: number) {
  update({ page: page > 1 ? String(page) : undefined })
}
</script>

<template>
  <div class="library-page">
    <section class="library-top panel">
      <div class="intro">
        <span class="eyebrow"><BookOpenText :size="16" aria-hidden="true" />INTERVIEW LIBRARY</span>
        <h1>面经库</h1>
        <p>
          已从接口返回的 {{ library.total }} 条数据中，整理出 {{ library.imported }}
          篇有完整正文、无明显乱码的面经。内容来自传智教育面经项目，适合用来查找题目和面试复盘。
        </p>
      </div>
      <div class="source">
        <span>数据来源</span>
        <a :href="library.source.url" target="_blank" rel="noopener noreferrer">{{
          library.source.name
        }}</a>
        <span>已整理 {{ formatDate(library.importedAt) }}</span>
      </div>
    </section>

    <div class="layout">
      <section class="feed" aria-label="面经库文章列表">
        <div class="panel toolbar">
          <form class="search" role="search" @submit.prevent="search(input)">
            <Search :size="19" aria-hidden="true" />
            <input
              v-model="input"
              type="text"
              placeholder="搜索标题、正文或作者"
              aria-label="搜索面经库"
              maxlength="80"
            />
            <button
              v-if="input"
              type="button"
              class="clear"
              aria-label="清空搜索"
              @click="search('')"
            >
              <X :size="16" aria-hidden="true" />
            </button>
            <button type="submit" class="primary">搜索</button>
          </form>
          <div class="sorts" role="group" aria-label="排序">
            <button
              v-for="sort in sorts"
              :key="sort.value"
              type="button"
              :class="{ active: currentSort === sort.value }"
              :aria-pressed="currentSort === sort.value"
              @click="changeSort(sort.value)"
            >
              <component :is="sort.icon" :size="16" aria-hidden="true" />{{ sort.label }}
            </button>
          </div>
        </div>

        <p class="result-count" role="status">
          <template v-if="query">“{{ query }}” 的搜索结果 · {{ sorted.length }} 篇</template>
          <template v-else>共 {{ sorted.length }} 篇面经</template>
        </p>

        <article v-for="article in visible" :key="article.id" class="article panel">
          <div class="meta">
            <UserAvatar :index="article.avatar" :size="29" />
            <strong>{{ article.creator }}</strong>
            <span class="dot" aria-hidden="true"></span>
            <span class="date">{{ formatDate(article.createdAt) }}</span>
            <span class="source-tag">面经库</span>
          </div>
          <h2>
            <RouterLink :to="{ name: 'library-detail', params: { id: article.id } }">{{
              article.title
            }}</RouterLink>
          </h2>
          <p class="excerpt">{{ excerpt(article) }}</p>
          <div class="stats">
            <span :title="article.views + ' 次浏览'"
              ><Eye :size="16" aria-hidden="true" />{{ compactCount(article.views) }} 浏览</span
            >
            <span :title="article.likes + ' 个赞'"
              ><Heart :size="16" aria-hidden="true" />{{ compactCount(article.likes) }} 点赞</span
            >
            <span class="original">原文 #{{ article.id }}</span>
          </div>
        </article>

        <div v-if="!sorted.length" class="empty panel">
          <p>没有找到符合条件的面经</p>
          <button v-if="query" type="button" @click="search('')">清空搜索</button>
        </div>

        <nav v-if="sorted.length" class="pager" aria-label="面经库分页">
          <button
            type="button"
            :disabled="currentPage <= 1"
            aria-label="上一页"
            @click="changePage(currentPage - 1)"
          >
            <ChevronLeft :size="17" aria-hidden="true" />上一页
          </button>
          <span
            >第 <strong>{{ currentPage }}</strong> / {{ totalPages }} 页</span
          >
          <button
            type="button"
            :disabled="currentPage >= totalPages"
            aria-label="下一页"
            @click="changePage(currentPage + 1)"
          >
            下一页<ChevronRight :size="17" aria-hidden="true" />
          </button>
        </nav>
      </section>

      <ExploreAside />
    </div>
  </div>
</template>

<style scoped>
.library-page {
  padding-bottom: 2px;
}
.library-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 28px;
  padding: 34px 36px 30px;
  margin-bottom: 22px;
  background:
    radial-gradient(ellipse 70% 360px at top right, #7567d421, transparent), var(--surface);
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #b6adff;
  font:
    600 11px 'Segoe UI',
    sans-serif;
  letter-spacing: 2.4px;
}
h1 {
  font-size: clamp(31px, 3.2vw, 40px);
  margin: 9px 0 11px;
  letter-spacing: 0.5px;
}
.intro p {
  max-width: 700px;
  color: var(--body);
  line-height: 1.85;
  font-size: 14.5px;
}
.source {
  display: grid;
  gap: 6px;
  flex: none;
  max-width: 270px;
  text-align: right;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}
.source a {
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: var(--line);
}
.source a:hover {
  text-decoration-color: currentColor;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px 22px;
  padding: 13px 16px;
  margin-bottom: 11px;
}
.search {
  display: flex;
  align-items: center;
  flex: 1 1 280px;
  gap: 9px;
  min-width: 0;
  height: 45px;
  padding: 4px 5px 4px 13px;
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--input);
}
.search:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--tint);
}
.search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font-size: 14px;
}
.clear {
  padding: 6px;
  color: var(--muted);
}
.clear:hover {
  color: var(--primary);
}
.search .primary {
  flex: none;
  height: 35px;
  padding: 0 18px;
  font-size: 14px;
  border-radius: 8px;
}
.sorts {
  display: flex;
  align-items: center;
  flex: none;
  gap: 22px;
}
.sorts button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-block: 7px;
  color: var(--body);
  font-size: 14px;
}
.sorts button:hover,
.sorts button.active {
  color: var(--primary);
}
.sorts button.active {
  font-weight: 700;
}
.sorts button.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 26px;
  height: 2px;
  border-radius: 3px;
  background: linear-gradient(90deg, #a785ff, #829aff);
  transform: translateX(-50%);
  box-shadow: 0 0 10px #966bff73;
}
.result-count {
  color: #cfc6ff;
  padding: 4px 4px 13px;
  font-size: 13.5px;
}
.article {
  position: relative;
  padding: 18px 22px 15px;
  overflow-wrap: anywhere;
  transition:
    border-color var(--speed),
    background-color var(--speed);
}
.article:hover,
.article:focus-within {
  border-color: #48426a;
  background-color: #161928;
}
.article + .article {
  margin-top: 12px;
}
.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  color: #d5d9ed;
  font-size: 13px;
}
.meta strong {
  font-weight: 500;
}
.meta .date {
  color: var(--muted);
}
.meta .dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #636d8d;
}
.source-tag {
  margin-left: auto;
  padding: 0 8px;
  color: #beacff;
  background: #9070fc21;
  border-radius: 6px;
  font-size: 12px;
  line-height: 23px;
}
h2 {
  margin: 10px 0 6px;
  font-size: 18.5px;
  line-height: 1.55;
  font-weight: 700;
  text-wrap: pretty;
}
h2 a::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: var(--radius);
}
h2 a:hover {
  color: #bdb1ff;
}
h2 a:focus-visible {
  outline: none;
}
h2 a:focus-visible::after {
  outline: 3px solid var(--primary);
  outline-offset: 3px;
}
.excerpt {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #abb3cc;
  font-size: 14px;
  line-height: 1.75;
}
.stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 11px;
  color: var(--muted);
  font-size: 12.5px;
}
.stats span {
  display: flex;
  align-items: center;
  gap: 5px;
}
.stats .original {
  margin-left: auto;
}
.empty {
  margin-top: 15px;
}
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-top: 19px;
  color: var(--muted);
  font-size: 13.5px;
}
.pager strong {
  color: var(--primary);
}
.pager button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 35px;
  padding: 0 12px;
  color: var(--body);
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface);
}
.pager button:hover:not(:disabled) {
  border-color: #5a517a;
  color: var(--text);
}
@media (max-width: 1120px) {
  .library-top {
    padding-inline: 27px;
  }
  .sorts {
    gap: 17px;
  }
}
@media (max-width: 1020px) {
  .library-top {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }
  .source {
    max-width: none;
    text-align: left;
  }
}
</style>
