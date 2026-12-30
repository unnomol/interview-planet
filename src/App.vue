<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isDemo } from './config'
import { useCommunityStore } from './stores/community'
import SiteHeader from './components/SiteHeader.vue'

const route = useRoute()
const router = useRouter()
const store = useCommunityStore()
const content = ref<HTMLElement>()
const WriteDialog = defineAsyncComponent(() => import('./components/WriteDialog.vue'))

// 切回标签页时，同步其他标签页里的登录与退出操作。
async function syncAccount() {
  if (document.hidden || !store.ready) return
  const wasSignedIn = !!store.user
  try {
    await store.refreshSession()
  } catch {
    return
  }
  if (
    !store.user &&
    !route.meta.authPage &&
    (wasSignedIn || route.meta.requiresLogin || route.query.write === '1')
  ) {
    await router.replace({
      name: 'login',
      query: { redirect: route.fullPath, expired: wasSignedIn ? '1' : undefined },
    })
  } else if (!isDemo && store.user && route.meta.authPage) {
    await router.replace('/me')
  }
}
onMounted(() => document.addEventListener('visibilitychange', syncAccount))
onUnmounted(() => document.removeEventListener('visibilitychange', syncAccount))
</script>

<template>
  <a class="skip" href="#page-content" @click.prevent="content?.focus()">跳到正文</a>
  <SiteHeader />
  <main
    id="page-content"
    ref="content"
    tabindex="-1"
    :class="{ 'container inner': route.name !== 'home' && !route.meta.authPage }"
  >
    <RouterView />
  </main>
  <WriteDialog
    v-if="store.user && route.query.write === '1' && !route.meta.authPage"
    :key="store.user.id"
  />
</template>
