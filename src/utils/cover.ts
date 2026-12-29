import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { imageLimitMB, imageTypes } from '../data/catalog'

// 预览只使用当前文件的临时地址，点发布或保存才把原文件交给后端。
export function usePhotoPicker() {
  const picker = ref<HTMLInputElement>()
  const photo = shallowRef<File>()
  const preview = ref('')
  const reading = ref(false)
  const message = ref('')
  let generation = 0

  function clearPhoto() {
    generation++
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = ''
    photo.value = undefined
    reading.value = false
    message.value = ''
  }

  async function choosePhoto(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    message.value = ''
    if (!imageTypes.includes(file.type)) {
      message.value = '请选择 JPG、PNG 或 WebP 格式的图片。'
      return
    }
    if (file.size > imageLimitMB * 1024 * 1024) {
      message.value = '图片超过 ' + imageLimitMB + ' MB，请换一张较小的照片。'
      return
    }
    reading.value = true
    const current = ++generation
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      if (generation !== current) return
      if (preview.value) URL.revokeObjectURL(preview.value)
      preview.value = url
      photo.value = file
    } catch {
      if (generation === current) message.value = '无法读取这张图片，请检查文件后重新选择。'
    } finally {
      if (preview.value !== url) URL.revokeObjectURL(url)
      if (generation === current) reading.value = false
    }
  }
  onBeforeUnmount(clearPhoto)
  return { picker, photo, preview, reading, message, clearPhoto, choosePhoto }
}
