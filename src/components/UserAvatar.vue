<script setup lang="ts">
defineProps<{ index: number | string; size?: number }>()
</script>

<template>
  <img
    v-if="typeof index === 'string'"
    class="avatar"
    :src="index"
    alt=""
    :width="size || 32"
    :height="size || 32"
  />
  <span
    v-else
    class="avatar"
    aria-hidden="true"
    :style="{
      width: (size || 32) + 'px',
      backgroundPosition: (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%',
    }"
  />
</template>

<style scoped>
.avatar {
  display: inline-block;
  aspect-ratio: 1;
  border-radius: 50%;
  flex: none;
  object-fit: cover;
}
span.avatar {
  background: var(--surface-2) url('../assets/avatars.webp') no-repeat;
  background-size: 300% 300%;
}
</style>
