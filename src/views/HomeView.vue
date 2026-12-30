<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import {
  ChevronDown,
  Search,
  X,
  TrendingUp,
  Sparkles,
  Clock3,
  Flame,
  BriefcaseBusiness,
  Layers3,
  LibraryBig,
  ChartNoAxesColumnIncreasing,
  ArrowUp,
} from '@lucide/vue'
import { useCommunityStore } from '../stores/community'
import { jobs, types } from '../data/catalog'
import { selectFeed } from '../data/feed'
import InterviewFeed from '../components/InterviewFeed.vue'
import ExploreAside from '../components/ExploreAside.vue'

const route = useRoute()
const router = useRouter()
const store = useCommunityStore()
const sorts = [
  { value: '', label: '推荐', icon: Sparkles },
  { value: 'latest', label: '最新', icon: Clock3 },
  { value: 'hot', label: '热门', icon: Flame },
]
const hotSearch = ['字节跳动', '前端开发', 'Java', '产品经理']
const query = computed(() => String(route.query.q || ''))
const input = ref(query.value)
watch(query, (value) => {
  input.value = value
})

function update(params: LocationQueryRaw) {
  router.replace({ query: { ...route.query, page: undefined, ...params } })
}
function search(value: string) {
  input.value = value.trim()
  update({ q: input.value || undefined, job: undefined, type: undefined })
}
function changeFilter(key: 'job' | 'type' | 'source', event: Event) {
  const value = (event.target as HTMLSelectElement).value
  update({ [key]: value || undefined })
}
const showRank = ref(false)
const filters = computed(() => ({
  q: query.value,
  sort: String(route.query.sort || ''),
  source: String(route.query.source || ''),
  job: String(route.query.job || ''),
  type: String(route.query.type || ''),
}))
const results = computed(() => selectFeed(store.feed, filters.value))
const pageSize = 10
const pageCount = computed(() => Math.max(1, Math.ceil(results.value.length / pageSize)))
// 兼容旧面经库分页链接。跳页后仍能继续向下加载。
const page = computed(() =>
  Math.min(pageCount.value, Math.max(1, Math.floor(Number(route.query.page)) || 1)),
)
const key = computed(() => JSON.stringify([filters.value, page.value]))
const saved = window.history.state?.feed
const limit = ref<number>(saved?.key === key.value ? saved.limit : pageSize)
const offset = computed(() => (page.value - 1) * pageSize)
const visible = computed(() => results.value.slice(offset.value, offset.value + limit.value))
const hasMore = computed(() => offset.value + limit.value < results.value.length)
const nextPage = ref<HTMLElement>()
let observer: IntersectionObserver | undefined

function loadMore() {
  if (!hasMore.value || route.name !== 'home') return
  limit.value += pageSize
  // 与当前历史记录绑定，回退时先渲染原有条数，再由路由恢复滚动位置。
  const feed = { key: key.value, limit: limit.value }
  window.history.replaceState({ ...window.history.state, feed }, '')
}

watch(key, () => {
  if (route.name !== 'home') return
  limit.value = pageSize
  showRank.value = false
  window.history.replaceState({ ...window.history.state, feed: undefined }, '')
})
watch(nextPage, (current, previous) => {
  if (previous) observer?.unobserve(previous)
  if (current) observer?.observe(current)
})
onMounted(() => {
  if (!('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) loadMore()
    },
    { rootMargin: '0px 0px 280px' },
  )
  if (nextPage.value) observer.observe(nextPage.value)
})
onBeforeUnmount(() => observer?.disconnect())
function toTop() {
  document.getElementById('page-content')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0 })
}
function jump(event: Event) {
  const page = Number((event.target as HTMLSelectElement).value)
  update({ page: page > 1 ? String(page) : undefined })
}
</script>
<template>
  <section class="hero">
    <img
      class="sky"
      src="../assets/orbit.webp"
      width="2172"
      height="724"
      alt=""
      fetchpriority="high"
    />
    <div class="container hero-content">
      <div class="eyebrow" aria-hidden="true">
        <svg viewBox="0 0 64 16" width="64" height="16">
          <path d="M0 8H45" stroke="currentColor" />
          <path d="M54 0Q55 7 62 8Q55 9 54 16Q53 9 46 8Q53 7 54 0" fill="currentColor" />
        </svg>
        INTERVIEW PLANET
      </div>
      <h1>下一站，心动 <em>Offer</em></h1>
      <form class="search-box" role="search" @submit.prevent="search(input)">
        <Search aria-hidden="true" :size="21" :stroke-width="2.2" />
        <input
          v-model="input"
          type="text"
          enterkeyhint="search"
          placeholder="搜索公司、岗位或面试关键词"
          aria-label="搜索面经"
          maxlength="80"
        />
        <button v-if="input" type="button" aria-label="清空搜索" class="clear" @click="search('')">
          <X :size="17" />
        </button>
        <button class="primary" type="submit">搜索</button>
      </form>
      <div class="keywords">
        <span><TrendingUp :size="16" aria-hidden="true" />热搜</span>
        <button v-for="word in hotSearch" :key="word" @click="search(word)">{{ word }}</button>
      </div>
    </div>
  </section>
  <div class="container layout">
    <section class="feed" aria-label="面经列表">
      <div class="toolbar">
        <div class="tabs" role="group" aria-label="排序">
          <button
            v-for="sort in sorts"
            :key="sort.value"
            :class="{ active: (route.query.sort || '') === sort.value }"
            :aria-pressed="(route.query.sort || '') === sort.value"
            @click="update({ sort: sort.value || undefined })"
          >
            <component :is="sort.icon" :size="18" aria-hidden="true" />{{ sort.label }}
          </button>
        </div>
        <button
          class="rank-toggle"
          :aria-expanded="showRank"
          aria-controls="home-aside"
          @click="showRank = !showRank"
        >
          <ChartNoAxesColumnIncreasing :size="17" aria-hidden="true" />热榜<ChevronDown
            :size="14"
            aria-hidden="true"
          />
        </button>
        <div class="filters">
          <label :class="{ selected: filters.source }">
            <LibraryBig :size="15" aria-hidden="true" />
            <select
              aria-label="来源"
              :value="filters.source"
              @change="changeFilter('source', $event)"
            >
              <option value="">全部来源</option>
              <option value="plaza">广场</option>
              <option value="library">面经库</option>
            </select>
            <ChevronDown aria-hidden="true" :size="15" />
          </label>
          <label :class="{ selected: filters.job }"
            ><BriefcaseBusiness :size="15" aria-hidden="true" />
            <select
              aria-label="岗位"
              :value="route.query.job || ''"
              @change="changeFilter('job', $event)"
            >
              <option value="">全部岗位</option>
              <option v-for="job in jobs" :key="job">{{ job }}</option>
            </select>
            <ChevronDown aria-hidden="true" :size="15" />
          </label>
          <label :class="{ selected: filters.type }"
            ><Layers3 :size="15" aria-hidden="true" />
            <select
              aria-label="招聘类型"
              :value="route.query.type || ''"
              @change="changeFilter('type', $event)"
            >
              <option value="">招聘类型</option>
              <option v-for="type in types" :key="type">{{ type }}</option>
            </select>
            <ChevronDown aria-hidden="true" :size="15" />
          </label>
        </div>
      </div>
      <div v-if="filters.source === 'library' && store.library" class="library-note">
        <a :href="store.library.source.url" target="_blank" rel="noopener noreferrer"
          >面经库 · 收录 {{ store.library.imported }} 篇</a
        >
        <select v-if="pageCount > 1" aria-label="面经库跳页" :value="page" @change="jump">
          <option v-for="n in pageCount" :key="n" :value="n">从第 {{ n }} 页开始</option>
        </select>
      </div>
      <div v-if="query" class="results" role="status">
        <span>“{{ query }}” 的搜索结果 · {{ results.length }} 篇</span>
        <button @click="search('')">清除搜索<X :size="15" /></button>
      </div>
      <div class="entries">
        <InterviewFeed :posts="visible">
          <p>没找到符合条件的面经</p>
          <RouterLink to="/">清空筛选，查看全部面经</RouterLink>
        </InterviewFeed>
        <div v-if="results.length" class="continuation">
          <button v-if="hasMore" ref="nextPage" @click="loadMore">
            加载更多面经<ChevronDown aria-hidden="true" :size="16" />
          </button>
          <span v-else role="status">已到底 · 共 {{ results.length }} 篇</span>
          <button @click="toTop"><ArrowUp aria-hidden="true" :size="16" />回到顶部</button>
        </div>
      </div>
    </section>
    <ExploreAside id="home-aside" :class="{ expanded: showRank }" />
  </div>
</template>
<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  height: clamp(294px, 23vw, 370px);
  background: #050616;
}
.sky,
.hero::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.sky {
  object-fit: cover;
  object-position: 50% 40%;
}
@media (min-width: 1700px) {
  .sky {
    object-position: 50% 34%;
  }
}
@media (min-width: 1921px) {
  .sky {
    max-width: 1920px;
    margin-inline: auto;
    mask-image: linear-gradient(90deg, transparent, black 12% 88%, transparent);
  }
}
.hero::after {
  content: '';
  background:
    linear-gradient(0deg, var(--page) 0%, transparent 24%),
    linear-gradient(90deg, #0b0c2433, transparent 60%);
}
.hero-content {
  padding-bottom: 6px;
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #b6adff;
  font:
    600 12px 'Segoe UI',
    sans-serif;
  letter-spacing: 3.1px;
}
h1 {
  font-size: clamp(40px, 3.6vw, 54px);
  font-weight: 800;
  line-height: 1.26;
  letter-spacing: 1px;
  margin: 12px 0 24px;
}
em {
  display: inline-block;
  padding-right: 0.12em;
  color: #bfaeff;
  font:
    italic 900 1.15em/1.08 Arial,
    sans-serif;
  letter-spacing: -1.6px;
  background: linear-gradient(112deg, #d6aeff 5%, #ac92ff 42%, #75c2ff 95%);
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.search-box {
  display: flex;
  align-items: center;
  color: #b7bada;
  border-radius: 14px;
  border: 1px solid transparent;
  background:
    linear-gradient(110deg, #17192cf7, #181933ee) padding-box,
    linear-gradient(105deg, #646499, #514875 50%, #9675fc) border-box;
  box-shadow:
    0 5px 24px #05051bb0,
    0 0 20px #7c6cfa1a;
  padding: 6px 6px 6px 19px;
  width: min(47%, 552px);
  gap: 12px;
  height: 56px;
  transition: box-shadow var(--speed);
}
.search-box:focus-within {
  box-shadow:
    0 0 0 2px #b39efe,
    0 0 24px #8456f346;
}
.search-box input {
  outline: 0;
  border: 0;
  background: transparent;
  flex: 1;
  height: 100%;
  min-width: 0;
  padding: 0;
  color: var(--text);
  font-size: 15px;
}
input::placeholder {
  color: #a3a9c4;
}
.search-box .primary {
  width: 92px;
  font-size: 15px;
  border-radius: 9px;
}
.clear {
  padding: 6px;
}
.clear:hover {
  color: var(--primary);
}
.keywords,
.keywords span {
  display: flex;
  align-items: center;
}
.keywords {
  gap: 19px;
  margin-top: 14px;
  font-size: 13px;
  color: #b5bdd7;
}
.keywords span {
  color: #bcadff;
  gap: 6px;
}
.keywords button:hover {
  color: white;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.layout {
  padding-block: 14px 64px;
}
.toolbar,
.filters,
.results,
.results button {
  display: flex;
  align-items: center;
}
.toolbar {
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  padding: 0 0 0 4px;
  margin-bottom: 18px;
}
.tabs button {
  font-size: 17px;
}
.filters {
  gap: 12px;
}
.filters label {
  display: flex;
  align-items: center;
  position: relative;
  color: var(--body);
}
.filters select {
  appearance: none;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface);
  padding: 0 31px 0 34px;
  height: 36px;
  max-width: 140px;
  font-size: 13px;
}
.filters label:hover select {
  border-color: #615781;
}
.filters svg {
  position: absolute;
  pointer-events: none;
  color: var(--muted);
}
.filters svg:first-child {
  left: 11px;
}
.filters svg:last-child {
  right: 10px;
}
.results {
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  font-size: 14px;
  color: #cfc6ff;
  background: var(--tint);
  border-radius: 10px;
  margin-bottom: 16px;
}
.results span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.results button {
  gap: 4px;
  flex-shrink: 0;
}
.results button:hover {
  color: white;
}
@media (max-width: 1120px) {
  .filters {
    gap: 8px;
  }
  .tabs {
    gap: 21px;
  }
  .tabs button {
    font-size: 16px;
  }
}

.rank-toggle {
  display: none;
}
.filters label.selected select {
  color: #d3c6ff;
  border-color: #64599b;
  background: #211d3c;
}
.filters label.selected svg {
  color: var(--primary);
}
.library-note,
.continuation,
.continuation button {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 13px;
}
.continuation {
  margin-top: 16px;
  justify-content: space-between;
  padding-inline: 4px;
}
.continuation button {
  min-height: 44px;
}
.library-note {
  justify-content: space-between;
  padding: 0 4px 12px;
}
.library-note a,
.continuation button:hover {
  color: var(--primary);
}
.library-note select {
  height: 36px;
  border: 0;
  background: var(--surface);
  padding-inline: 8px;
  border-radius: 9px;
}
@media (max-width: 1210px) {
  .filters {
    gap: 7px;
  }
  .filters select {
    padding-inline: 12px 28px;
    max-width: 113px;
  }
  .filters svg:first-child {
    display: none;
  }
  .tabs {
    gap: 20px;
  }
}
@media (max-width: 979px) {
  .hero {
    height: 260px;
  }
  .sky {
    object-position: 36% 40%;
  }
  .search-box {
    width: min(62%, 475px);
    height: 52px;
  }
  .search-box input {
    font-size: 16px;
  }
  .search-box .primary {
    height: 40px;
    width: 76px;
  }
  .hero-content {
    padding-bottom: 0;
  }
  h1 {
    font-size: clamp(32px, 4.6vw, 41px);
  }
  .layout {
    padding-block: 6px calc(30px + env(safe-area-inset-bottom));
    gap: 0;
  }
  .feed {
    display: contents;
  }
  .toolbar {
    order: -3;
    padding: 0;
  }
  .results,
  .library-note {
    order: -1;
  }
  .rank-toggle {
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 44px;
    color: var(--body);
  }
  .rank-toggle svg:first-child {
    color: #ffa377;
  }
  .rank-toggle[aria-expanded='true'] {
    color: var(--primary);
  }
  .rank-toggle[aria-expanded='true'] svg:last-child {
    transform: rotate(180deg);
  }
  #home-aside {
    display: none;
  }
  #home-aside.expanded {
    display: grid;
    order: -2;
    margin-bottom: 16px;
  }
  .filters select {
    height: 40px;
  }
}
@media (max-width: 740px) {
  .toolbar {
    flex-wrap: wrap;
    border: 0;
    margin-bottom: 14px;
  }
  .filters {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }
  .filters select {
    width: 100%;
    max-width: none;
    padding-inline: 34px 27px;
  }
  .filters svg:first-child {
    display: block;
  }
  .tabs {
    gap: clamp(18px, 6.5vw, 30px);
    height: 48px;
  }
  .tabs button {
    gap: 5px;
  }
  .rank-toggle {
    font-size: 13px;
  }
  .keywords {
    gap: 15px;
  }
  .search-box {
    width: min(76%, 425px);
  }
}
@media (max-width: 620px) {
  .hero {
    height: auto;
    overflow: hidden;
    background: #050615;
  }
  .hero-content {
    padding: clamp(30px, 9vw, 48px) 0 0;
  }
  .sky {
    height: clamp(165px, 46vw, 242px);
    top: -22px;
    object-position: 29% center;
  }
  .hero::after {
    background:
      linear-gradient(0deg, var(--page) 0% 19%, transparent 55%),
      linear-gradient(90deg, #080a1cee, #080a1cb0 39%, transparent 74%);
  }
  .eyebrow {
    font-size: 9px;
    letter-spacing: 2px;
    gap: 6px;
    color: #c8bcff;
  }
  .eyebrow svg {
    width: 38px;
  }
  h1 {
    font-size: clamp(22px, 6.25vw, 34px);
    margin: 8px 0 clamp(22px, 6.8vw, 40px);
    letter-spacing: 0;
  }
  em {
    letter-spacing: -0.8px;
  }
  .search-box {
    width: 100%;
    height: 48px;
    gap: 8px;
    padding: 4px 4px 4px 13px;
    border-radius: 12px;
  }
  .search-box > svg {
    width: 18px;
  }
  .search-box .primary {
    padding: 0;
    height: 38px;
    width: 62px;
    font-size: 14px;
    border-radius: 8px;
  }
  .search-box input::placeholder {
    font-size: 14px;
  }
  .keywords {
    justify-content: space-between;
    gap: 5px;
    margin: 2px 1px 0;
    font-size: clamp(12px, 3.35vw, 14px);
    max-width: 377px;
  }
  .keywords span {
    gap: 4px;
  }
  .keywords button {
    min-height: 40px;
  }
  .layout {
    padding-top: 0;
  }
  .filters {
    gap: 7px;
  }
  .filters select {
    padding-inline: 12px 24px;
  }
  .filters svg:first-child {
    display: none;
  }
  .filters svg:last-child {
    right: 8px;
  }
  .results {
    padding: 9px 12px;
    font-size: 13px;
    margin-bottom: 12px;
  }
}
@media (max-width: 359px) {
  .tabs {
    gap: 14px;
  }
  .tabs button {
    font-size: 15px;
    gap: 4px;
  }
  .tabs svg {
    width: 16px;
  }
  .keywords {
    font-size: 11.5px;
  }
  .filters select {
    font-size: 12px;
    padding-inline: 8px 20px;
  }
  .filters svg:last-child {
    right: 5px;
    width: 13px;
  }
  .search-box input::placeholder {
    font-size: 12.5px;
  }
  .search-box .primary {
    width: 53px;
  }
}
</style>
