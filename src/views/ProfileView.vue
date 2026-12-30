<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { BookOpenText, Bookmark, Heart } from '@lucide/vue'
import { isDemo } from '../config'
import { useCommunityStore } from '../stores/community'
import AvatarEditor from '../components/AvatarEditor.vue'
import ExploreAside from '../components/ExploreAside.vue'

const store = useCommunityStore()
const LegacyActivity = isDemo
  ? null
  : defineAsyncComponent(() => import('../components/LegacyActivity.vue'))
</script>
<template>
  <div v-if="store.user" class="layout">
    <div>
      <section class="profile panel">
        <AvatarEditor :key="store.user.id" :avatar="store.user.avatar" />
        <div>
          <h1 :title="store.user.name">{{ store.user.name }}</h1>
          <p>{{ isDemo ? '本机保存' : '已分享' }} {{ store.user.posts.length }} 篇面经</p>
        </div>
      </section>
      <LegacyActivity v-if="LegacyActivity" :key="store.user.id" :account="store.user" />
      <section class="library">
        <nav class="tabs" aria-label="个人主页栏目">
          <RouterLink to="/me"
            ><BookOpenText aria-hidden="true" :size="18" />我的面经<span>{{
              store.user.posts.length
            }}</span></RouterLink
          >
          <RouterLink to="/me/favorites"
            ><Bookmark aria-hidden="true" :size="18" />我的收藏<span>{{
              store.user.favorites.length
            }}</span></RouterLink
          >
          <RouterLink to="/me/likes"
            ><Heart aria-hidden="true" :size="18" />我的喜欢<span>{{
              store.user.likes.length
            }}</span></RouterLink
          >
        </nav>
        <RouterView />
      </section>
    </div>
    <ExploreAside />
  </div>
</template>
<style scoped>
.profile {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 50px 40px;
  color: white;
  margin-bottom: 12px;
  background:
    linear-gradient(90deg, #19183b9c, transparent 68%),
    url('../assets/orbit.webp') center 44% / cover no-repeat;
  border: 1px solid #373456;
}
h1 {
  font-size: 26px;
  margin-bottom: 6px;
  max-width: clamp(190px, 26vw, 310px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
p {
  color: #c8cbeb;
}
.tabs {
  border-bottom: 1px solid var(--border);
  padding-inline: 4px;
  height: 60px;
  margin-bottom: 18px;
}
.tabs span {
  background: var(--surface-2);
  color: var(--body);
  font:
    600 12px/21px 'Segoe UI',
    sans-serif;
  padding-inline: 7px;
  border-radius: 7px;
}
.router-link-exact-active span {
  background: var(--tint);
  color: var(--primary);
}
</style>
