<script setup lang="ts">
import { computed, ref } from 'vue'
import { showToast } from 'vant'
import type { Account } from '../api/auth'
import { setReaction } from '../api/community'
import { useCommunityStore } from '../stores/community'
import { readLegacy, updateLegacy } from '../utils/legacyActivity'
import { useSaveError } from '../utils/saveError'

const props = defineProps<{ account: Account }>()
const store = useCommunityStore()
const saveError = useSaveError()
const saved = ref(readLegacy(props.account))
const importing = ref(false)
const kinds = ['likes', 'favorites'] as const
const available = computed(() => new Set(store.posts.map((post) => post.id)))
const canImport = computed(() =>
  kinds.some((kind) => saved.value?.[kind].some((id) => available.value.has(id))),
)

async function restore() {
  const records = saved.value
  if (!records || importing.value) return
  importing.value = true
  try {
    for (const kind of kinds) {
      for (const id of [...records[kind]].reverse()) {
        if (!available.value.has(id)) continue
        await setReaction(records.userId, id, kind, true)
      }
    }
    await store.refreshSession()
    for (const kind of kinds) records[kind] = records[kind].filter((id) => !available.value.has(id))
    updateLegacy(records)
    showToast('原有收藏和喜欢已保存到账号')
  } catch (error) {
    showToast(saveError(error))
  } finally {
    importing.value = false
  }
}
</script>

<template>
  <section v-if="saved && (saved.posts.length || canImport)" class="legacy panel">
    <h2>此标签页还有旧版记录</h2>
    <p>关闭标签页前可导入收藏和喜欢。旧面经仅自己可见，确认发布后才会出现在广场。</p>
    <button v-if="canImport" type="button" :disabled="importing" @click="restore">
      {{ importing ? '导入中…' : '导入收藏和喜欢' }}
    </button>
    <div v-for="post in saved.posts" :key="post.id">
      <span>{{ post.title }}</span>
      <RouterLink :to="{ path: '/me', query: { write: '1', preview: post.id } }"
        >继续编辑</RouterLink
      >
    </div>
  </section>
</template>

<style scoped>
.legacy {
  padding: 18px 24px;
  margin: 16px 0;
}
h2 {
  font-size: 17px;
}
p {
  margin-top: 6px;
  color: var(--body);
}
div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 18px;
  margin-top: 12px;
}
span {
  overflow-wrap: anywhere;
}
a,
button {
  color: var(--primary);
  flex: none;
  padding-block: 6px;
}
button {
  margin-top: 6px;
}
a:hover,
button:hover {
  text-decoration: underline;
}
</style>
