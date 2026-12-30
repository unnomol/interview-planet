<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, Eye, Heart } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import ExploreAside from '../components/ExploreAside.vue'
import UserAvatar from '../components/UserAvatar.vue'
import { library } from '../data/library'
import { compactCount, formatDate } from '../utils/display'

const route = useRoute()
const router = useRouter()
const article = computed(() => library.rows.find((item) => item.id === route.params.id))

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'library' })
}
</script>

<template>
  <div class="layout">
    <article v-if="article" class="panel article">
      <div class="toprow">
        <button class="back" @click="goBack">
          <ArrowLeft aria-hidden="true" :size="17" />返回面经库
        </button>
        <span class="source-tag">面经库 · 原文 #{{ article.id }}</span>
      </div>
      <h1>{{ article.title }}</h1>
      <div class="byline">
        <UserAvatar :index="article.avatar" :size="31" />
        <strong>{{ article.creator }}</strong>
        <span>{{ formatDate(article.createdAt) }}</span>
      </div>
      <div class="stats">
        <span :title="article.views + ' 次浏览'"
          ><Eye :size="16" aria-hidden="true" />{{ compactCount(article.views) }} 次浏览</span
        >
        <span :title="article.likes + ' 个赞'"
          ><Heart :size="16" aria-hidden="true" />{{ compactCount(article.likes) }} 个赞</span
        >
      </div>
      <div class="content">{{ article.content }}</div>
      <footer>
        <p>
          本文来自
          {{
            library.source.name
          }}，版权归原作者所有，内容仅代表原作者观点。面经库只做收录和格式整理。
        </p>
        <a :href="library.source.url" target="_blank" rel="noopener noreferrer">查看接口来源</a>
      </footer>
    </article>
    <section v-else class="panel empty">
      <p>这篇面经不在面经库中</p>
      <RouterLink to="/library">返回面经库</RouterLink>
    </section>
    <ExploreAside />
  </div>
</template>

<style scoped>
.article {
  padding: 24px clamp(24px, 2.9vw, 38px) 30px;
  overflow-wrap: anywhere;
  background:
    radial-gradient(ellipse 65% 330px at top right, #7567d414, transparent), var(--surface);
}
.toprow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.back {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 28px;
  color: var(--muted);
  font-size: 14px;
}
.back:hover {
  color: var(--primary);
}
.source-tag {
  padding: 3px 9px;
  color: #beacff;
  background: #9070fc21;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
}
h1 {
  margin: 17px 0 15px;
  font-size: clamp(24px, 2.2vw, 30px);
  line-height: 1.5;
}
.byline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  color: #d5d9ed;
  font-size: 14px;
}
.byline strong {
  font-weight: 500;
}
.byline span {
  color: var(--muted);
  font-size: 13px;
}
.byline span::before {
  content: '';
  display: inline-block;
  width: 3px;
  height: 3px;
  margin-right: 10px;
  vertical-align: middle;
  border-radius: 50%;
  background: #636d8d;
}
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 15px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border);
  color: var(--muted);
  font-size: 13px;
}
.stats span {
  display: flex;
  align-items: center;
  gap: 6px;
}
.content {
  margin-top: 23px;
  color: var(--body);
  font-size: 16px;
  line-height: 2;
  letter-spacing: 0.2px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
footer {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 22px;
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.75;
}
footer a {
  flex: none;
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: var(--line);
}
footer a:hover {
  text-decoration-color: currentColor;
}
@media (max-width: 1020px) {
  footer {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
