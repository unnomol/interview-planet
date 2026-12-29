<script setup lang="ts">
import { computed } from 'vue'
import type { Interview } from '../data/interviews'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{ post: Interview }>()
const time = computed(() => {
  const minutes = props.post.minutesAgo
  if (minutes >= 1440) return Math.floor(minutes / 1440) + ' 天前'
  if (minutes >= 60) return Math.floor(minutes / 60) + ' 小时前'
  return minutes ? minutes + ' 分钟前' : '刚刚'
})
</script>
<template>
  <div class="byline">
    <UserAvatar :index="post.avatar" :size="29" />
    <strong>{{ post.author }}</strong>
    <span>{{ time }}</span>
  </div>
</template>
<style scoped>
.byline {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #d5d9ed;
}
strong {
  font-weight: 500;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.byline span:last-child {
  color: var(--muted);
  font-size: 13px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
}
.byline span:last-child:before {
  content: '';
  width: 3px;
  height: 3px;
  background: #636d8d;
  border-radius: 50%;
}
</style>
