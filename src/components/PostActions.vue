<script setup lang="ts">
import { reactive } from 'vue'
import { useSaveError } from '../utils/saveError'
import { Bookmark, Eye, Heart } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useCommunityStore } from '../stores/community'
import type { FeedPost } from '../data/feed'
import { compactCount } from '../utils/display'
import DeletePost from './DeletePost.vue'

defineProps<{ post: FeedPost }>()
const actions = [
  { key: 'likes', label: '喜欢', icon: Heart },
  { key: 'favorites', label: '收藏', icon: Bookmark },
] as const
const store = useCommunityStore()
const route = useRoute()
const router = useRouter()

const pending = reactive({ likes: false, favorites: false })
const saveError = useSaveError()
async function toggle(key: 'likes' | 'favorites', label: string, id: string) {
  if (!store.user) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  if (pending[key]) return
  pending[key] = true
  try {
    const active = await store.toggle(key, id)
    if (active === undefined) return
    showToast({
      message: (active ? '已' : '已取消') + label,
      position: 'bottom',
      duration: 1200,
    })
  } catch (error) {
    showToast(saveError(error))
  } finally {
    pending[key] = false
  }
}
</script>
<template>
  <div class="post-actions">
    <span :title="post.views + ' 次浏览'"
      ><Eye aria-hidden="true" :size="18" />{{ compactCount(post.views) }}</span
    >
    <button
      v-for="action in actions"
      :key="action.key"
      :class="action.key"
      :disabled="pending[action.key]"
      :aria-pressed="!!store.user?.[action.key].includes(post.id)"
      :aria-label="action.label + '《' + post.title + '》'"
      :title="action.label"
      @click="toggle(action.key, action.label, post.id)"
    >
      <component :is="action.icon" aria-hidden="true" :size="18" />
      {{ compactCount(post[action.key]) }}
    </button>
    <DeletePost
      v-if="
        !('article' in post) &&
        store.user &&
        store.user.id === post.authorId &&
        (route.name === 'mine' || route.name === 'detail')
      "
      :key="post.id"
      :post="post"
    />
  </div>
</template>
<style scoped>
.post-actions,
.post-actions > * {
  display: flex;
  align-items: center;
}
.post-actions {
  gap: 22px;
  flex: none;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  font-size: 13px;
}
.post-actions > * {
  gap: 6px;
  line-height: 32px;
}
button {
  position: relative;
  z-index: 2;
  border-radius: 4px;
}
.likes:hover,
.likes[aria-pressed='true'] {
  color: #ff819e;
}
.favorites:hover,
.favorites[aria-pressed='true'] {
  color: #ffca6a;
}
button[aria-pressed='true'] svg {
  fill: currentColor;
}
@media (max-width: 1100px) {
  .post-actions {
    gap: 14px;
  }
}

@media (max-width: 979px) {
  .post-actions {
    gap: 17px;
  }
  .post-actions > * {
    min-height: 44px;
    gap: 5px;
  }
  button {
    min-width: 44px;
    justify-content: center;
  }
}
@media (max-width: 620px) {
  .post-actions {
    min-width: 0;
    flex-wrap: wrap;
    gap: 0 12px;
  }
  .post-actions > * {
    font-size: 13px;
  }
  .post-actions > button {
    padding-inline: 0;
  }
}
</style>
