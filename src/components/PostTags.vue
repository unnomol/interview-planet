<script setup lang="ts">
import type { Interview } from '../data/interviews'
defineProps<{ post: Interview }>()
</script>
<template>
  <div class="tags">
    <span>{{ post.company }}</span>
    <span>{{ post.job }}</span>
    <span>{{ post.type }}</span>
  </div>
</template>
<style scoped>
.tags {
  display: flex;
  gap: 8px;
  min-width: 0;
  align-items: center;
}
.tags span {
  font-size: 13px;
  line-height: 25px;
  padding: 0 10px;
  max-width: 145px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  border-radius: 6px;
  color: #beacff;
  background: #9070fc21;
}
.tags span:nth-child(2) {
  color: #8cbaff;
  background: #5b94ef20;
}
.tags span:last-child {
  color: #6ed6c3;
  background: #36bca51a;
}
.tags span:not(:first-child) {
  flex: none;
}
@media (max-width: 1120px) {
  .tags span {
    font-size: 12px;
    padding-inline: 8px;
  }
}

@media (max-width: 620px) {
  .tags {
    gap: 6px;
    flex-wrap: wrap;
  }
  .tags span {
    font-size: 12px;
    line-height: 23px;
    padding-inline: 8px;
  }
}
</style>
