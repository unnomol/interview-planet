<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRightLeft,
  PenLine,
  ChevronDown,
  LogOut,
  UserRound,
  Heart,
  Bookmark,
} from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import { computed, ref } from 'vue'
import { showToast } from 'vant'
import { isDemo, logoUrl } from '../config'
import { authError } from '../api/auth'
import { useCommunityStore } from '../stores/community'
import UserAvatar from './UserAvatar.vue'

const store = useCommunityStore()
const route = useRoute()
const router = useRouter()
const libraryActive = computed(
  () =>
    route.name === 'library-detail' || (route.name === 'home' && route.query.source === 'library'),
)
const menu = ref(false)
const toggle = ref<HTMLButtonElement>()
function dismissMenu() {
  menu.value = false
  toggle.value?.focus()
}
const authQuery = computed(() =>
  route.name === 'detail' ||
  route.name === 'library-detail' ||
  (route.name === 'home' && route.fullPath !== '/')
    ? { redirect: route.fullPath }
    : {},
)

function closeOutside(event: FocusEvent) {
  const dropdown = event.currentTarget as HTMLElement
  if (!dropdown.contains(event.relatedTarget as Node | null)) menu.value = false
}

const signingOut = ref(false)
async function logout() {
  if (signingOut.value) return
  menu.value = false
  signingOut.value = true
  try {
    await store.logout()
    await router.replace('/')
  } catch (error) {
    showToast(authError(error))
  } finally {
    signingOut.value = false
  }
}
</script>
<template>
  <header class="site-header">
    <div class="container bar">
      <RouterLink class="brand" to="/" aria-label="面试星球">
        <img :src="logoUrl" alt="" width="44" height="42" /><span>面试星球</span>
      </RouterLink>
      <nav v-if="!route.meta.authPage" aria-label="主导航">
        <RouterLink
          to="/"
          :class="{
            active: !libraryActive && (route.name === 'home' || route.name === 'detail'),
            'compact-active': libraryActive,
          }"
        >
          <span class="wide">面经广场</span><span class="compact">广场</span>
        </RouterLink>
        <RouterLink
          class="library-link"
          :to="{ name: 'home', query: { source: 'library' } }"
          :class="{ active: libraryActive }"
          >面经库</RouterLink
        >
        <RouterLink to="/me" :class="{ active: route.meta.requiresLogin }"
          ><span class="wide">个人主页</span><span class="compact">我的</span></RouterLink
        >
      </nav>
      <div class="account">
        <span v-if="isDemo" class="demo" title="新帖、照片、喜欢和收藏仅在当前浏览器可见"
          >演示版<span> · {{ store.persistent ? '数据仅存本机' : '刷新后清空' }}</span></span
        >
        <RouterLink v-if="route.meta.authPage" to="/" class="back-home"
          ><ArrowLeft aria-hidden="true" :size="17" />返回广场</RouterLink
        >
        <template v-else>
          <RouterLink
            class="primary write"
            aria-label="写面经"
            :to="{ path: route.path, query: { ...route.query, write: '1' } }"
          >
            <PenLine aria-hidden="true" :size="17" :stroke-width="2.3" /> <span>写面经</span>
          </RouterLink>
          <span class="divider"></span>
          <div
            v-if="store.user"
            class="dropdown"
            @keydown.esc="dismissMenu"
            @focusout="closeOutside"
          >
            <button
              ref="toggle"
              class="account-toggle"
              :aria-label="store.user.name + '，账号菜单'"
              :disabled="signingOut"
              :aria-expanded="menu"
              @click="menu = !menu"
            >
              <UserAvatar :index="store.user.avatar" :size="35" />
              <span>{{ store.user.name }}</span>
              <ChevronDown aria-hidden="true" :size="15" />
            </button>
            <div v-if="menu" class="account-menu panel" @click="menu = false">
              <RouterLink to="/me"><UserRound aria-hidden="true" :size="16" />我的主页</RouterLink>
              <RouterLink to="/me/favorites"
                ><Bookmark aria-hidden="true" :size="16" />我的收藏</RouterLink
              >
              <RouterLink to="/me/likes"
                ><Heart aria-hidden="true" :size="16" />我的喜欢</RouterLink
              >
              <RouterLink v-if="isDemo" to="/login"
                ><ArrowRightLeft aria-hidden="true" :size="16" />切换账号</RouterLink
              >
              <button @click="logout"><LogOut aria-hidden="true" :size="16" />退出登录</button>
            </div>
          </div>
          <div v-else class="auth-links">
            <RouterLink :to="{ name: 'login', query: authQuery }">登录</RouterLink>
            <RouterLink class="register" :to="{ name: 'register', query: authQuery }"
              >注册</RouterLink
            >
          </div>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  z-index: 10;
  position: sticky;
  top: 0;
  height: var(--header-height);
  border-bottom: 1px solid #ffffff12;
  background: #090b15ed;
  backdrop-filter: blur(20px);
}
.bar,
.brand,
nav,
.account,
.auth-links,
.back-home,
.account-toggle,
.account-menu :is(a, button) {
  display: flex;
  align-items: center;
}
.bar {
  height: 100%;
}
.brand {
  font-weight: 800;
  font-size: 23px;
  gap: 9px;
  letter-spacing: 1px;
}
.brand img {
  filter: drop-shadow(0 0 9px #8362ff48);
}
nav {
  height: 100%;
  gap: 42px;
  margin-left: clamp(48px, 5vw, 76px);
  font-size: 16px;
  color: var(--body);
}
nav a {
  display: grid;
  place-items: center;
  position: relative;
  height: 100%;
}
nav a.active {
  color: var(--primary);
  font-weight: 700;
}
nav :is(.active, .compact-active)::after {
  content: '';
  position: absolute;
  bottom: -1px;
  width: 100%;
  height: 3px;
  border-radius: 4px;
  background: linear-gradient(90deg, #a77bff, #7d93ff);
  box-shadow: 0 -2px 16px #8856ff80;
}
.account {
  margin-left: auto;
  gap: 24px;
}
.demo {
  border: 1px solid #494068;
  border-radius: 8px;
  padding: 4px 9px;
  background: #241f3c;
  color: #c5b8ff;
  font-size: 13px;
  white-space: nowrap;
}
.demo span {
  color: #c1bfd7;
}
@media (max-width: 1060px) {
  .demo span {
    display: none;
  }
}
.write {
  height: 38px;
  padding: 0 20px;
  font-size: 15px;
}
.divider {
  height: 20px;
  width: 1px;
  background: var(--border);
}
.auth-links {
  gap: 22px;
  font-weight: 500;
  font-size: 15px;
}
.back-home {
  gap: 7px;
  color: var(--body);
}
.register {
  padding: 7px 20px;
  border-radius: 10px;
  border: 1px solid #525777;
}
.register:hover {
  background: var(--tint);
  border-color: var(--primary);
}
.back-home:hover,
.auth-links a:hover,
nav a:hover,
.account-toggle:hover {
  color: var(--primary);
}
.dropdown {
  position: relative;
}
.account-toggle {
  gap: 9px;
}
.account-toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.account-toggle span:nth-child(2) {
  max-width: 105px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.account-menu {
  position: absolute;
  right: 0;
  top: 49px;
  width: 172px;
  padding: 7px;
  box-shadow: 0 18px 36px #0007;
  background: #191c2d;
  border-color: var(--line);
}
.account-menu :is(a, button) {
  gap: 12px;
  padding: 12px 14px;
  width: 100%;
  border-radius: 10px;
}
.account-menu :is(a, button):hover {
  color: var(--primary);
  background: var(--tint);
}
.account-menu button {
  color: var(--danger);
}

.site-header {
  padding-top: env(safe-area-inset-top);
}
@media (min-width: 800px) {
  nav .compact-active::after {
    display: none;
  }
}
.compact {
  display: none;
}
@media (max-width: 1120px) {
  .account {
    gap: 16px;
  }
  nav {
    gap: 28px;
    margin-left: 34px;
  }
}
@media (max-width: 979px) {
  .brand {
    font-size: 20px;
    gap: 5px;
  }
  .brand img {
    width: 36px;
    height: auto;
  }
  .write {
    padding-inline: 14px;
  }
  .account {
    gap: 14px;
  }
  .auth-links {
    gap: 14px;
  }
  .account-toggle span:nth-child(2),
  .divider {
    display: none;
  }
  .account-toggle {
    min-height: 44px;
    gap: 3px;
  }
  nav {
    gap: 20px;
    margin-left: 26px;
    font-size: 15px;
  }
  .account-menu {
    max-height: calc(100dvh - var(--header-height) - 14px);
    overflow: auto;
  }
}
@media (max-width: 799px) {
  .wide,
  .library-link,
  .account-toggle svg {
    display: none;
  }
  .compact {
    display: inline;
  }
  .demo {
    padding: 2px 5px;
    border-radius: 6px;
    font-size: 11px;
  }
  .account {
    gap: 10px;
  }
  .register {
    padding: 6px 10px;
  }
  nav a.compact-active {
    color: var(--primary);
    font-weight: 700;
  }
  .account-toggle {
    min-width: 42px;
    justify-content: center;
  }
  nav {
    margin-left: clamp(12px, 5vw, 32px);
    gap: 12px;
  }
  nav a {
    min-width: 40px;
  }
  nav :is(.active, .compact-active)::after {
    width: 22px;
    bottom: 2px;
  }
}
@media (max-width: 565px) {
  .brand {
    font-size: 17px;
    gap: 3px;
    letter-spacing: 0;
  }
  .brand img {
    width: 30px;
  }
  nav {
    margin-left: clamp(7px, 3vw, 16px);
    gap: 4px;
    font-size: 14px;
  }
  nav a {
    min-width: 38px;
  }
  .account {
    gap: 6px;
  }
  .account-toggle :deep(.avatar) {
    max-width: 31px;
    max-height: 31px;
  }
  .write {
    gap: 4px;
    height: 34px;
    padding: 0 10px;
    border-radius: 10px;
    font-size: 13px;
  }
  .write svg {
    width: 15px;
  }
  .auth-links {
    gap: 6px;
    font-size: 14px;
  }
  .auth-links a:first-child {
    display: grid;
    place-items: center;
    height: 44px;
    min-width: 38px;
  }
  .account-menu {
    top: 46px;
  }
  .demo {
    font-size: 10px;
    padding: 2px 4px;
  }
}
@media (max-width: 462px) {
  .register {
    display: none;
  }
  .account:has(.demo) .write {
    width: 36px;
    height: 36px;
    padding: 0;
  }
  .account:has(.demo) .write span {
    display: none;
  }
  .write svg {
    width: 17px;
  }
}
@media (max-width: 355px) {
  .write {
    width: 36px;
    height: 36px;
    padding: 0;
  }
  .write span {
    display: none;
  }
  .brand:has(~ .account .demo) span {
    display: none;
  }
  nav {
    margin-left: 7px;
  }
}
@media (max-width: 979px) and (max-height: 480px) {
  .site-header {
    position: relative;
  }
}
</style>
