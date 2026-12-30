<script setup lang="ts">
import { ref } from 'vue'
import { Camera, Upload, X } from '@lucide/vue'
import { showToast } from 'vant'
import { isDemo } from '../config'
import { imageTypes, imageLimitMB } from '../data/catalog'
import { useCommunityStore } from '../stores/community'
import { usePhotoPicker } from '../utils/cover'
import { useSaveError } from '../utils/saveError'
import UserAvatar from './UserAvatar.vue'

defineProps<{ avatar: number | string }>()
const dialog = ref<HTMLDialogElement>()
const store = useCommunityStore()
const { picker, photo, preview, reading, message, clearPhoto, choosePhoto } = usePhotoPicker()
const saving = ref(false)
const saveError = useSaveError()

function close() {
  if (!saving.value) dialog.value?.close()
}
async function save() {
  if (saving.value || reading.value || !photo.value) return
  saving.value = true
  message.value = ''
  try {
    await store.changeAvatar(photo.value)
    if (dialog.value?.open) {
      dialog.value.close()
      showToast({ message: '头像已更新', position: 'bottom' })
    }
  } catch (error) {
    message.value = saveError(error)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <button
    class="trigger"
    type="button"
    aria-label="更换头像"
    title="更换头像"
    aria-haspopup="dialog"
    @click="dialog?.showModal()"
  >
    <UserAvatar :index="avatar" :size="82" />
    <span class="overlay">更换头像</span>
    <span class="badge"><Camera :size="16" aria-hidden="true" /></span>
  </button>
  <dialog
    ref="dialog"
    class="panel"
    aria-labelledby="avatar-title"
    :aria-busy="saving"
    @cancel.prevent="close"
    @close="clearPhoto"
  >
    <div class="heading">
      <h2 id="avatar-title">更换头像</h2>
      <button class="close" aria-label="关闭" :disabled="saving" @click="close">
        <X :size="20" aria-hidden="true" />
      </button>
    </div>
    <div class="preview" role="img" :aria-label="photo ? '新头像预览' : '当前头像'">
      <UserAvatar :index="preview || avatar" :size="120" />
    </div>
    <p>{{ isDemo ? '演示头像仅保存在当前浏览器' : '头像将显示照片中央的圆形区域' }}</p>
    <p id="avatar-hint" class="hint">支持 JPG、PNG、WebP，最大 {{ imageLimitMB }} MB</p>
    <p v-if="message" class="error" role="alert">{{ message }}</p>
    <input
      ref="picker"
      type="file"
      hidden
      aria-label="选择头像文件"
      :accept="imageTypes.join(',')"
      @change="choosePhoto"
    />
    <div class="actions">
      <button
        class="choose"
        :disabled="reading || saving"
        aria-describedby="avatar-hint"
        @click="picker?.click()"
      >
        <Upload :size="17" aria-hidden="true" />
        {{ reading ? '正在读取…' : photo ? '重新选择' : '选择照片' }}
      </button>
      <button class="primary" :disabled="!photo || reading || saving" @click="save">
        {{ saving ? '保存中…' : '保存头像' }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.trigger,
.preview {
  position: relative;
  display: grid;
  place-items: center;
  border-radius: 50%;
  box-shadow:
    0 0 0 3px #d5ceffb3,
    0 0 28px #8e65ff4a;
}
.overlay,
.badge {
  position: absolute;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.overlay {
  inset: 0;
  font-size: 13px;
  font-weight: 600;
  color: white;
  background: #0a092abf;
  opacity: 0;
  transition: opacity var(--speed);
}
.trigger:hover .overlay,
.trigger:focus-visible .overlay {
  opacity: 1;
}
.badge {
  width: 30px;
  height: 30px;
  right: -3px;
  bottom: -2px;
  color: white;
  background: var(--gradient);
  border: 2px solid #201e40;
}
dialog {
  width: 416px;
  padding: 24px 28px 28px;
  text-align: center;
  color: var(--text);
  border-color: #474965;
  background: radial-gradient(ellipse at 50% 29%, #342859, transparent 53%), var(--surface);
  box-shadow: 0 28px 100px #0008;
}
dialog::backdrop {
  background: #030513b8;
  backdrop-filter: blur(6px);
}
.heading,
.actions,
.choose {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
h2 {
  font-size: 20px;
}
.close {
  color: var(--body);
  padding: 6px;
  border-radius: 8px;
}
.preview {
  width: 120px;
  height: 120px;
  margin: 26px auto;
}
p {
  color: var(--body);
}
.hint {
  color: var(--muted);
  font-size: 13px;
  margin-top: 5px;
}
.error {
  color: var(--danger);
  margin-top: 12px;
}
.actions {
  margin-top: 24px;
}
.actions button {
  flex: 1;
}
.choose {
  justify-content: center;
  gap: 8px;
  border: 1px solid #555477;
  border-radius: 10px;
  height: 42px;
}
.close:hover,
.choose:hover {
  background: var(--tint);
  color: var(--primary);
}

@media (max-width: 620px) {
  .trigger :deep(.avatar) {
    max-width: 66px;
    max-height: 66px;
  }
  .badge {
    width: 27px;
    height: 27px;
  }
  dialog {
    padding: 15px 17px 18px;
  }
  .actions {
    gap: 10px;
  }
  .actions button {
    padding: 0 6px;
    height: 44px;
  }
  .close {
    padding: 11px;
    margin-right: -7px;
  }
  .hint {
    font-size: 12px;
  }
  .preview {
    margin: 17px auto 23px;
  }
}
@media (max-height: 460px) {
  dialog {
    padding-block: 12px;
  }
  .preview,
  .preview :deep(.avatar) {
    max-width: 78px;
    max-height: 78px;
    margin: 6px auto 12px;
  }
  .preview :deep(.avatar) {
    margin: 0;
  }
  .actions {
    margin-top: 12px;
  }
}
</style>
