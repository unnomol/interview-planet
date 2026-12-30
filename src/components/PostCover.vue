<script setup lang="ts">
import { ref } from 'vue'
import { Maximize2, X } from '@lucide/vue'
import type { PostCover } from '../data/interviews'

defineProps<{ cover: PostCover; expandable?: boolean }>()
const viewer = ref<HTMLDialogElement>()
</script>

<template>
  <div class="cover">
    <img
      :src="cover.src"
      :alt="cover.alt"
      :title="
        cover.credit
          ? cover.alt + ' · ' + cover.credit.author + ' · ' + cover.credit.license
          : cover.alt
      "
      :loading="expandable ? 'eager' : 'lazy'"
      decoding="async"
    />
    <template v-if="expandable">
      <button
        class="expand"
        aria-label="放大查看封面"
        aria-haspopup="dialog"
        @click="viewer?.showModal()"
      >
        <Maximize2 :size="15" aria-hidden="true" />
      </button>
      <dialog ref="viewer" class="panel" :aria-label="cover.alt" @click.self="viewer?.close()">
        <img :src="cover.src" :alt="cover.alt" />
        <div class="caption">
          {{ cover.alt }}
          <button aria-label="关闭大图" @click="viewer?.close()">
            <X :size="19" aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </template>
  </div>
</template>

<style scoped>
.cover {
  position: relative;
  display: grid;
  justify-items: center;
  align-items: center;
  min-width: 0;
  min-height: 84px;
}
.cover > img {
  display: block;
  width: auto;
  max-width: 100%;
  max-height: 126px;
  border-radius: 11px;
  outline: 1px solid #ffffff17;
  outline-offset: -1px;
}
.expand {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 7px;
  border-radius: 11px;
  cursor: zoom-in;
}
.expand svg {
  padding: 6px;
  box-sizing: content-box;
  border-radius: 8px;
  color: white;
  background: #060922b3;
}
.expand:hover svg {
  background: #392f88;
}
dialog {
  width: fit-content;
  max-width: 90vw;
  max-height: 92vh;
  padding: 0;
  color: var(--text);
  box-shadow: 0 26px 90px #0008;
}
dialog::backdrop {
  background: #040512cf;
  backdrop-filter: blur(6px);
}
dialog img {
  display: block;
  margin: auto;
  max-width: 100%;
  max-height: calc(90vh - 68px);
}
.caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: min(320px, 80vw);
  gap: 12px;
  padding: 11px 14px 11px 19px;
  color: var(--body);
}
.caption button {
  padding: 7px;
  border-radius: 8px;
}
.caption button:hover {
  background: var(--tint);
  color: var(--primary);
}
@media (max-width: 620px) {
  dialog {
    max-width: calc(100vw - 18px);
    max-height: 95dvh;
  }
  dialog img {
    max-height: calc(95dvh - 76px);
  }
  .caption {
    min-width: min(320px, 85vw);
    padding: 8px 10px 8px 14px;
    font-size: 13px;
  }
  .caption button {
    padding: 12px;
  }
}
</style>
