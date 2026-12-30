<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ImagePlus, PenLine, X } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import { isDemo } from '../config'
import { useCommunityStore } from '../stores/community'
import { imageTypes, imageLimitMB, jobs, types } from '../data/catalog'
import { usePhotoPicker } from '../utils/cover'
import { readLegacy, legacyCover, publishedPreview } from '../utils/legacyActivity'
import { useSaveError } from '../utils/saveError'

const dialog = ref<HTMLDialogElement>()
const router = useRouter()
const route = useRoute()
const store = useCommunityStore()
const saveError = useSaveError()
const form = reactive({ title: '', company: '', job: jobs[0], type: '实习', summary: '' })

const { picker, photo, preview, reading, message, clearPhoto, choosePhoto } = usePhotoPicker()
const publishing = ref(false)
const account = store.user
const previous =
  !isDemo && account && route.query.preview
    ? readLegacy(account)?.posts.find((post) => post.id === route.query.preview)
    : undefined

if (previous) {
  const { title, company, job, type, summary } = previous
  Object.assign(form, { title, company, job, type, summary })
  photo.value = legacyCover(previous)
  if (photo.value) preview.value = URL.createObjectURL(photo.value)
}

onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
function close() {
  if (publishing.value) return
  router.replace({
    path: route.path,
    query: { ...route.query, write: undefined, preview: undefined },
  })
}
async function save() {
  if (!form.summary.trim() || reading.value || publishing.value || !photo.value) return
  publishing.value = true
  message.value = ''
  try {
    const id = await store.write({ ...form, summary: form.summary.trim() }, photo.value)
    if (id && previous && account) publishedPreview(account, previous.id, id)
    if (id && dialog.value?.open) await router.replace({ name: 'detail', params: { id } })
  } catch (error) {
    message.value = saveError(error)
  } finally {
    publishing.value = false
  }
}
</script>
<template>
  <dialog ref="dialog" class="panel" aria-labelledby="write-heading" @cancel.prevent="close">
    <div class="heading">
      <h2 id="write-heading"><PenLine :size="21" aria-hidden="true" />写面经</h2>
      <button aria-label="关闭" :disabled="publishing" @click="close">
        <X aria-hidden="true" :size="21" />
      </button>
    </div>
    <p v-if="isDemo">演示版的面经和照片只保存在当前浏览器，其他访客无法看到。</p>
    <p v-else>发布后，所有人都能在面经广场看到你的面经和封面。</p>
    <form :aria-busy="publishing" @submit.prevent="save">
      <fieldset :disabled="publishing">
        <label
          >标题<input
            v-model.trim="form.title"
            required
            pattern=".*\S.*"
            maxlength="48"
            placeholder="给这次面试起个标题"
        /></label>
        <div class="fields">
          <label
            >公司<input
              v-model.trim="form.company"
              required
              pattern=".*\S.*"
              maxlength="10"
              placeholder="公司名称"
          /></label>
          <label
            >岗位<select v-model="form.job">
              <option v-for="job in jobs" :key="job">{{ job }}</option>
            </select></label
          >
          <label
            >招聘类型<select v-model="form.type">
              <option v-for="type in types" :key="type">{{ type }}</option>
            </select></label
          >
        </div>
        <label
          ><span class="summary-head"
            >面试经历<small>{{ form.summary.length }} / 4000</small></span
          ><textarea
            v-model="form.summary"
            required
            maxlength="4000"
            rows="4"
            placeholder="面试中遇到了哪些问题？你是怎样回答的？"
          />
        </label>
        <div class="upload" :aria-busy="reading">
          <input
            ref="picker"
            hidden
            type="file"
            aria-label="选择封面文件"
            :accept="imageTypes.join(',')"
            @change="choosePhoto"
          />
          <button
            type="button"
            class="choose"
            :disabled="reading"
            aria-describedby="photo-hint"
            @click="picker?.click()"
          >
            <img v-if="photo" :src="preview" alt="已选封面预览" />
            <span v-else class="photo-icon"><ImagePlus :size="22" aria-hidden="true" /></span>
            <span class="photo-text">
              <strong>{{ reading ? '正在读取图片…' : photo ? '更换封面' : '选择封面照片' }}</strong>
              <small id="photo-hint" :title="photo?.name">
                {{
                  photo?.name ||
                  '请选与面经相关的实拍图 · JPG、PNG、WebP · 上限 ' + imageLimitMB + ' MB'
                }}
              </small>
            </span>
          </button>
          <button
            v-if="photo"
            type="button"
            aria-label="移除封面"
            title="移除封面"
            class="remove"
            :disabled="reading"
            @click="clearPhoto"
          >
            <X :size="17" aria-hidden="true" />
          </button>
        </div>
        <p v-if="message" class="cover-error" role="alert">{{ message }}</p>
        <div class="actions">
          <button type="button" @click="close">取消</button
          ><button class="primary" :disabled="!form.summary.trim() || !photo || reading">
            {{ publishing ? '发布中…' : '发布面经' }}
          </button>
        </div>
      </fieldset>
    </form>
  </dialog>
</template>
<style scoped>
dialog {
  width: 640px;
  max-height: calc(100dvh - 32px);
  padding: 24px 30px;
  color: var(--text);
  border-color: #474965;
  background: linear-gradient(150deg, #1d2036, var(--surface) 48%);
  box-shadow: 0 28px 100px #0008;
}
dialog::backdrop {
  background: #030513b8;
  backdrop-filter: blur(6px);
}
.heading,
.summary-head,
.actions,
h2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
h2 {
  font-size: 21px;
  gap: 10px;
}
h2 svg {
  color: var(--primary);
}
.heading button {
  color: var(--body);
  padding: 6px;
  border-radius: 8px;
}
.heading button:hover {
  background: var(--tint);
  color: var(--primary);
}
p {
  color: var(--muted);
  margin: 4px 0 18px;
}
fieldset {
  min-width: 0;
  padding: 0;
  border: 0;
  margin: 0;
}
.fields {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 14px;
}
label {
  display: block;
  min-width: 0;
  font-weight: 500;
  margin-bottom: 15px;
}
input:not([type='file']),
textarea,
select {
  background: var(--input);
  width: 100%;
  margin-top: 8px;
  display: block;
  line-height: 1.6;
  font-weight: 400;
  resize: vertical;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--line);
}
input:not([type='file']),
select {
  height: 44px;
}
textarea {
  min-height: 100px;
}
:is(input:not([type='file']), textarea, select):focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--tint);
}
small {
  font-size: 13px;
  font-weight: 400;
  color: var(--muted);
}
.upload {
  position: relative;
}
.choose {
  display: flex;
  width: 100%;
  align-items: center;
  text-align: left;
  gap: 15px;
  padding: 11px 50px 11px 14px;
  color: var(--primary);
  background: var(--input);
  border: 1px dashed #56587e;
  border-radius: 12px;
}
.choose:hover {
  border-color: var(--primary);
  background: var(--tint);
}
.choose img,
.photo-icon {
  width: 81px;
  height: 54px;
  flex: none;
  border-radius: 7px;
  object-fit: contain;
  background: var(--surface);
}
.photo-icon {
  display: grid;
  place-content: center;
  background: var(--tint);
}
.photo-text {
  min-width: 0;
}
.photo-text small {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-top: 3px;
}
.remove {
  position: absolute;
  right: 13px;
  top: 50%;
  transform: translateY(-50%);
  padding: 7px;
  border-radius: 7px;
  background: var(--surface-2);
}
.remove:hover {
  color: var(--danger);
}
.cover-error {
  margin: 9px 0 0;
  color: var(--danger);
}
.actions {
  justify-content: flex-end;
  gap: 24px;
  margin-top: 18px;
}
.actions button:first-child {
  padding: 8px;
  color: var(--body);
}
.actions button:first-child:hover {
  color: var(--primary);
}

@media (max-width: 680px) {
  dialog {
    width: 100%;
    max-width: 100%;
    max-height: calc(100dvh - env(safe-area-inset-top) - 10px);
    margin: auto 0 0;
    padding: 0 max(18px, env(safe-area-inset-right), env(safe-area-inset-left))
      max(12px, env(safe-area-inset-bottom));
    border-radius: 20px 20px 0 0;
    scroll-padding-block: 64px 82px;
  }
  .heading {
    position: sticky;
    top: 0;
    z-index: 1;
    background: #1c1f35;
    padding: 7px 0;
  }
  h2 {
    font-size: 19px;
  }
  .heading button {
    padding: 11px;
    margin-right: -9px;
  }
  .fields {
    grid-template-columns: 1fr 1fr;
    gap: 0 12px;
  }
  .fields label:first-child {
    grid-column: 1/-1;
  }
  label {
    margin-bottom: 12px;
  }
  p {
    margin: 0 0 13px;
    font-size: 13px;
  }
  input:not([type='file']),
  textarea,
  select {
    font-size: 16px;
    margin-top: 6px;
    padding: 8px 10px;
  }
  textarea {
    min-height: 92px;
    height: clamp(92px, 16dvh, 153px);
  }
  .choose {
    gap: 10px;
    padding: 11px;
  }
  .choose:has(img) {
    padding-right: 47px;
  }
  .choose img,
  .photo-icon {
    width: 50px;
    height: 46px;
  }
  .photo-text small {
    font-size: 12px;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .remove {
    padding: 10px;
    right: 8px;
  }
  .actions {
    position: sticky;
    bottom: 0;
    padding: 12px 0 2px;
    margin-top: 4px;
    background: var(--surface);
    gap: 12px;
  }
  .actions button {
    height: 44px;
  }
  .actions button:first-child {
    flex: 1;
  }
  .actions .primary {
    flex: 2;
  }
}
@media (max-height: 480px) {
  dialog {
    max-height: calc(100dvh - 10px);
  }
  .heading,
  .actions {
    position: static;
  }
}
</style>
