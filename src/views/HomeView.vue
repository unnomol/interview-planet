<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
} from '@lucide/vue'
import { useCommunityStore } from '../stores/community'
import { jobs, types } from '../data/catalog'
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
  router.replace({ query: { ...route.query, ...params } })
}
function search(value: string) {
  input.value = value.trim()
  update({ q: input.value || undefined, job: undefined, type: undefined })
}
function changeFilter(key: 'job' | 'type', event: Event) {
  const value = (event.target as HTMLSelectElement).value
  update({ [key]: value || undefined })
}
const results = computed(() => {
  const { sort, job, type } = route.query
  const words = query.value.toLowerCase().split(/\s+/)
  const list = store.posts.filter((post) => {
    if ((job && post.job !== job) || (type && post.type !== type)) return false
    const text = [
      post.title,
      post.summary,
      post.company,
      post.job,
      post.type,
      post.author,
      ...post.sections.flat(),
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
  if (sort === 'latest') list.sort((a, b) => a.minutesAgo - b.minutesAgo)
  if (sort === 'hot') list.sort((a, b) => b.views - a.views)
  return list
})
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
        <div class="filters">
          <label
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
          <label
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
      <div v-if="query" class="results" role="status">
        <span>“{{ query }}” 的搜索结果 · {{ results.length }} 篇</span>
        <button @click="search('')">清除搜索<X :size="15" /></button>
      </div>
      <InterviewFeed :posts="results">
        <p>没找到符合条件的面经</p>
        <RouterLink to="/">清空筛选，查看全部面经</RouterLink>
      </InterviewFeed>
    </section>
    <ExploreAside />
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
</style>
