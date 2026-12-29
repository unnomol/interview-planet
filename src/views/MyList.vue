<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useCommunityStore } from '../stores/community'
import InterviewFeed from '../components/InterviewFeed.vue'

const route = useRoute()
const store = useCommunityStore()
const posts = computed(() => {
  if (!store.user) return []
  if (route.name === 'mine') return store.user.posts
  const ids = route.name === 'favorites' ? store.user.favorites : store.user.likes
  return store.posts
    .filter((post) => ids.includes(post.id))
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
})
</script>
<template>
  <InterviewFeed :posts="posts">
    <template v-if="route.name === 'mine'">
      <p>还没有写过面经</p>
      <RouterLink to="/me?write=1">写下第一篇面经</RouterLink>
    </template>
    <template v-else>
      <p>还没有{{ route.name === 'favorites' ? '收藏' : '喜欢' }}的面经</p>
      <RouterLink to="/">去面经广场看看</RouterLink>
    </template>
  </InterviewFeed>
</template>
