<script setup lang="ts">
import { logoUrl } from '../config'
import type { FeedPost } from '../data/feed'
import { BookOpenText } from '@lucide/vue'
import PostCover from './PostCover.vue'
import PostByline from './PostByline.vue'
import PostTags from './PostTags.vue'
import PostActions from './PostActions.vue'

defineProps<{ posts: FeedPost[] }>()
</script>

<template>
  <article v-for="post in posts" :key="post.id" class="post panel">
    <div class="preview" :class="{ 'no-cover': 'article' in post || !post.cover }">
      <div>
        <PostByline :post="post" />
        <h2>
          <RouterLink
            :to="
              'article' in post
                ? { name: 'library-detail', params: { id: post.article.id } }
                : { name: 'detail', params: { id: post.id } }
            "
            >{{ post.title }}</RouterLink
          >
        </h2>
        <p>{{ post.summary }}</p>
      </div>
      <PostCover v-if="!('article' in post) && post.cover" :cover="post.cover" />
    </div>
    <div class="post-bottom">
      <span v-if="'article' in post" class="original"
        ><BookOpenText aria-hidden="true" :size="15" />收录编号 {{ post.article.id }}</span
      >
      <PostTags v-else :post="post" />
      <PostActions :post="post" />
    </div>
  </article>
  <div v-if="!posts.length" class="empty panel">
    <img :src="logoUrl" alt="" />
    <slot>
      <p>这里还没有面经</p>
      <RouterLink to="/">去面经广场看看</RouterLink>
    </slot>
  </div>
</template>
<style scoped>
.original {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 13px;
}
.post {
  position: relative;
  padding: 21px 24px 17px;
  overflow-wrap: anywhere;
  transition:
    border-color var(--speed),
    background-color var(--speed);
}
.post:hover,
.post:focus-within {
  border-color: #48426a;
  background-color: #161928;
}
.post + .post {
  margin-top: 15px;
}
.preview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(140px, 22%, 172px);
  align-items: center;
  gap: 24px;
}
.preview > div:only-child {
  grid-column: 1 / -1;
}
h2 {
  margin: 10px 0 6px;
  font-size: 19px;
  line-height: 1.52;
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
p {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 14.5px;
  line-height: 1.72;
  color: #abb3cc;
}
.post-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 13px;
}
@media (max-width: 1120px) {
  .post {
    padding: 19px 20px 16px;
  }
  .preview {
    gap: 18px;
  }
  h2 {
    font-size: 18px;
  }
}

@media (max-width: 620px) {
  .post {
    padding: 15px 15px 6px;
  }
  .post + .post {
    margin-top: 12px;
  }
  .preview {
    grid-template-columns: minmax(0, 1fr) min(30%, 145px);
    gap: 0 12px;
    align-items: start;
  }
  .preview > div:first-child {
    display: contents;
  }
  .preview :deep(.byline) {
    grid-column: 1/-1;
    margin-bottom: 10px;
  }
  h2,
  p {
    grid-column: 1;
  }
  .preview.no-cover :is(h2, p) {
    grid-column: 1/-1;
  }
  .preview :deep(.cover) {
    grid-column: 2;
    grid-row: 2/4;
    align-self: center;
    min-height: 0;
  }
  .preview :deep(.cover img) {
    max-height: 108px;
    border-radius: 9px;
  }
  h2 {
    font-size: 17px;
    line-height: 1.45;
    margin: 0 0 6px;
  }
  p {
    font-size: 14px;
    line-height: 1.6;
  }
  .post-bottom {
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }
  .post-bottom :deep(.tags) {
    width: 100%;
  }
  .post-bottom :deep(.post-actions) {
    width: 100%;
    justify-content: space-between;
    border-top: 1px solid #ffffff0e;
  }
  .original {
    display: none;
  }
}
@media (max-width: 359px) {
  .post {
    padding-inline: 12px;
  }
  h2 {
    font-size: 16px;
  }
  .preview {
    column-gap: 9px;
  }
}
</style>
