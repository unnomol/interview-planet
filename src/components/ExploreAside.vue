<script setup lang="ts">
import { computed, ref } from 'vue'
import { RefreshCw } from '@lucide/vue'
import { interviews } from '../data/interviews'
import CompanyIcon from './CompanyIcon.vue'

const companies = ['字节跳动', '腾讯', '阿里巴巴', '美团', '小红书', '百度']
const offset = ref(0)
const ordered = [...interviews].sort((a, b) => b.views - a.views)
const ranking = computed(() => ordered.slice(offset.value, offset.value + 5))
</script>
<template>
  <aside>
    <section class="panel hot">
      <div class="title-row">
        <h2>
          <svg width="25" height="26" viewBox="0 0 28 30" aria-hidden="true">
            <defs>
              <linearGradient id="flame" x2="0" y2="1">
                <stop stop-color="#ff9940" />
                <stop offset="1" stop-color="#ff424e" />
              </linearGradient>
            </defs>
            <path
              fill="url(#flame)"
              d="M11.6 1.5q9 3 8.8 11 2.1-.7 3.4-4.1C31 21 22.2 28 14 28 4 28-1.6 19 4.5 10.4q.2 3.3 2.4 4.2c-1-5.9 6.2-7.1 4.7-13.1Z"
            />
            <path
              fill="#ffdf6a"
              d="M14 14q1.3 3.6 3.6 5.2C23.4 25.5 14 31 9.8 26c-3.7-5 2.5-7 4.2-12Z"
            />
          </svg>
          面经热榜
        </h2>
        <button class="refresh" @click="offset = (offset + 5) % ordered.length">
          <RefreshCw aria-hidden="true" :size="14" />换一批
        </button>
      </div>
      <ol aria-live="polite">
        <li v-for="(post, index) in ranking" :key="post.id">
          <RouterLink :to="{ name: 'detail', params: { id: post.id } }">
            <b :class="'rank rank-' + (index + offset + 1)">{{
              String(index + offset + 1).padStart(2, '0')
            }}</b>
            <span>{{ post.shortTitle }}</span><small :title="post.views + ' 次浏览'">{{
              post.views >= 10000 ? (post.views / 10000).toFixed(1) + '万' : post.views
            }}</small>
          </RouterLink>
        </li>
      </ol>
    </section>
    <section class="panel">
      <div class="title-row">
        <h2>
          <svg width="25" height="25" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M3 25V6Q3 4 5 4l10-2q2 0 2 2v21Z" fill="#7566ff" />
            <path d="M15 25V11q0-2 2-2l7 2q1.5.5 1.5 2v12Z" fill="#ab9cff" />
            <path
              stroke="white"
              d="M7.5 9h.5m3.5-.7h.5M7.5 13.5H8m3.5-.7h.5M7.5 18H8m3.5-.6h.5m7.3-2.4h2.2m-2.2 4h2.2"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path d="M2 25h24" stroke="#7566ff" stroke-width="2" stroke-linecap="round" />
          </svg>
          热门公司
        </h2>
      </div>
      <div class="companies">
        <RouterLink
          v-for="company in companies"
          :key="company"
          :to="{ name: 'home', query: { q: company } }"
          :class="{ selected: $route.query.q === company }"
        >
          <span class="company-icon"><CompanyIcon :name="company" /></span>
          {{ company }}
        </RouterLink>
      </div>
    </section>
  </aside>
</template>

<style scoped>
aside {
  display: grid;
  gap: 18px;
}
section {
  padding: 20px 22px;
}
.hot {
  background: radial-gradient(ellipse at 0 0, #ee714517, transparent 52%), var(--surface);
  padding-bottom: 15px;
}
.title-row,
h2,
.refresh,
li a {
  display: flex;
  align-items: center;
}
.title-row {
  justify-content: space-between;
}
h2 {
  font-size: 18px;
  font-weight: 700;
  gap: 8px;
}
h2 svg {
  width: 22px;
  height: 24px;
}
.refresh {
  gap: 6px;
  min-height: 28px;
  font-size: 13px;
  color: var(--muted);
}
.refresh svg {
  transition: transform 320ms;
}
.refresh:hover svg {
  transform: rotate(135deg);
}
.refresh:hover,
li a:hover,
.companies a:hover,
.companies .selected {
  color: var(--primary);
}
ol {
  margin-top: 11px;
}
li a {
  height: 43px;
  gap: 12px;
  font-size: 14.5px;
  color: #dbe0f2;
}
li span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
li small {
  color: var(--muted);
  font-size: 12px;
  margin-left: auto;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.rank {
  width: 22px;
  flex: none;
  color: #8e98b5;
  font:
    italic 700 17px Arial,
    sans-serif;
}
.rank-1 {
  color: #ff7279;
}
.rank-2 {
  color: #ff9d63;
}
.rank-3 {
  color: #ffd065;
}
.companies {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px 4px;
  margin: 14px -6px -5px;
}
.companies a {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 10px 0;
  color: var(--body);
  font-size: 13px;
  border-radius: 10px;
}
.company-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: #f7f8ff;
  display: grid;
  place-items: center;
}
.company-icon svg {
  width: 31px;
  height: 31px;
}
.companies a:hover,
.companies .selected {
  background: var(--tint);
}
@media (max-width: 1200px) {
  section {
    padding-inline: 17px;
  }
  li a {
    font-size: 14px;
    gap: 9px;
  }
}

@media (min-width: 670px) and (max-width: 979px) {
  aside {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .companies {
    row-gap: 19px;
  }
}
@media (max-width: 979px) {
  aside {
    gap: 12px;
    grid-auto-columns: minmax(0, 1fr);
  }
  section {
    min-width: 0;
    padding: 14px 16px;
  }
  .refresh {
    min-height: 40px;
  }
  li a {
    height: 44px;
  }
  h2 {
    font-size: 17px;
  }
  ol {
    margin-top: 4px;
  }
}
</style>
