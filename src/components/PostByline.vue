<script setup lang="ts">
import { computed } from 'vue'
import type { FeedPost } from '../data/feed'
import { formatDate } from '../utils/display'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{ post: FeedPost }>()
const time = computed(() => {
  if ('article' in props.post) return formatDate(props.post.article.createdAt)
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
    <span class="date">{{ time }}</span>
    <span class="source" :class="{ imported: 'article' in post }">{{
      'article' in post ? '面经库' : '广场'
    }}</span>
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
.date {
  color: var(--muted);
  font-size: 13px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
}
.date:before {
  content: '';
  width: 3px;
  height: 3px;
  background: #636d8d;
  border-radius: 50%;
}
.source {
  flex: none;
  font-size: 12px;
  line-height: 21px;
  padding: 0 8px;
  border: 1px solid #779ff033;
  color: #9dc5ff;
  background: #618bf714;
  border-radius: 6px;
}
.source.imported {
  border-color: #b68aff36;
  color: #c3adff;
  background: #a06aff12;
}
@media (max-width: 620px) {
  .byline,
  .date {
    gap: 7px;
    font-size: 13px;
  }
  .date {
    font-size: 12px;
  }
  .source {
    margin-left: auto;
    padding: 0 6px;
    font-size: 11px;
    line-height: 19px;
  }
}
</style>
