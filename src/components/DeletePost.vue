<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import { Trash2 } from '@lucide/vue'
import { showToast } from 'vant'
import { useRoute, useRouter } from 'vue-router'
import type { Interview } from '../data/interviews'
import { useCommunityStore } from '../stores/community'
import { useSaveError } from '../utils/saveError'

const props = defineProps<{ post: Interview }>()
const store = useCommunityStore()
const route = useRoute()
const router = useRouter()
const saveError = useSaveError()
const dialog = ref<HTMLDialogElement>()
const labelId = useId()
const busy = ref(false)
const errorMessage = ref('')

function open() {
  errorMessage.value = ''
  dialog.value?.showModal()
}

function cancel() {
  if (!busy.value) dialog.value?.close()
}

async function confirmDelete() {
  if (busy.value) return
  busy.value = true
  errorMessage.value = ''
  const id = props.post.id
  try {
    const deleted = await store.removePost(props.post)
    if (deleted === undefined) return
    dialog.value?.close()
    showToast({ message: deleted ? '面经已删除' : '这篇面经已不存在', position: 'bottom' })
    if (route.name === 'detail' && route.params.id === id) {
      await router.replace({ name: 'mine' })
    }
  } catch (error) {
    errorMessage.value = saveError(error)
  } finally {
    busy.value = false
  }
}

onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <div class="delete-control">
    <button
      type="button"
      class="trigger"
      title="删除面经"
      :aria-label="'删除《' + post.title + '》'"
      aria-haspopup="dialog"
      @click="open"
    >
      <Trash2 :size="16" aria-hidden="true" />删除
    </button>
    <dialog
      ref="dialog"
      class="panel"
      :aria-labelledby="labelId"
      :aria-describedby="labelId + '-description'"
      :aria-busy="busy"
      @cancel.prevent="cancel"
    >
      <h2 :id="labelId">
        <span><Trash2 :size="20" aria-hidden="true" /></span>删除这篇面经？
      </h2>
      <div :id="labelId + '-description'">
        <p class="post-title">《{{ post.title }}》</p>
        <p>这篇面经的正文、封面及所有收藏和喜欢记录都会被删除。此操作无法撤销。</p>
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
      <div class="buttons">
        <button type="button" autofocus :disabled="busy" @click="cancel">取消</button>
        <button type="button" class="confirm" :disabled="busy" @click="confirmDelete">
          {{ busy ? '删除中…' : '确认删除' }}
        </button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.trigger {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 6px;
  color: var(--danger);
  padding: 0 6px;
  margin-inline: -6px;
  white-space: nowrap;
}
.trigger:hover,
h2 span {
  background: #ff819e18;
}
dialog {
  width: 428px;
  padding: 26px 28px;
  background: linear-gradient(145deg, #211f34, var(--surface) 55%);
  border-color: #474965;
  color: var(--text);
  box-shadow: 0 28px 100px #0008;
  font-size: 14px;
  line-height: 1.65;
}
dialog::backdrop {
  background: #030513b8;
  backdrop-filter: blur(6px);
}
h2,
.buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}
h2 {
  font-size: 20px;
}
h2 span {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  color: var(--danger);
}
p {
  text-wrap: balance;
  color: var(--body);
}
.post-title {
  margin: 18px 0 8px;
  color: var(--text);
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.error {
  color: var(--danger);
  margin-top: 10px;
}
.buttons {
  justify-content: flex-end;
  margin-top: 24px;
}
.buttons button {
  height: 40px;
  min-width: 84px;
  padding-inline: 18px;
  border-radius: 10px;
  background: var(--surface-2);
}
.buttons .confirm {
  font-weight: 600;
  background: var(--danger);
  color: #30101e;
}
.buttons button:hover:not(:disabled) {
  filter: brightness(1.12);
}
@media (max-width: 620px) {
  dialog {
    padding: 20px 18px;
  }
  .trigger,
  .buttons button {
    min-height: 44px;
  }
  .buttons button {
    flex: 1;
  }
  h2 {
    font-size: 18px;
  }
}
</style>
