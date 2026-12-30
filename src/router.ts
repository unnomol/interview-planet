import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { showToast } from 'vant'
import { isDemo } from './config'
import { authError } from './api/auth'
import { useCommunityStore } from './stores/community'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresLogin?: boolean
    authPage?: boolean
  }
}

const router = createRouter({
  history: isDemo
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./views/HomeView.vue'),
      meta: { title: '面经广场' },
    },
    {
      path: '/interview/:id',
      name: 'detail',
      component: () => import('./views/DetailView.vue'),
      meta: { title: '面经详情' },
    },
    {
      path: '/library',
      name: 'library',
      component: () => import('./views/LibraryView.vue'),
      meta: { title: '面经库' },
    },
    {
      path: '/library/:id',
      name: 'library-detail',
      component: () => import('./views/LibraryDetailView.vue'),
      meta: { title: '面经详情' },
    },
    {
      path: '/me',
      component: () => import('./views/ProfileView.vue'),
      meta: { requiresLogin: true },
      children: [
        {
          path: '',
          name: 'mine',
          component: () => import('./views/MyList.vue'),
          meta: { title: '我的面经' },
        },
        {
          path: 'favorites',
          name: 'favorites',
          component: () => import('./views/MyList.vue'),
          meta: { title: '我的收藏' },
        },
        {
          path: 'likes',
          name: 'likes',
          component: () => import('./views/MyList.vue'),
          meta: { title: '我的喜欢' },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('./views/AuthView.vue'),
      meta: { title: '登录', authPage: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('./views/AuthView.vue'),
      meta: { title: '注册', authPage: true },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path && to.name === 'home') return false
    return { top: 0 }
  },
})

router.beforeEach(async (to, from) => {
  const store = useCommunityStore()
  const protectedPage = to.meta.requiresLogin || (!to.meta.authPage && to.query.write === '1')
  if (!store.ready || protectedPage || to.meta.authPage || to.path !== from.path) {
    try {
      await store.refreshSession()
    } catch (error) {
      showToast(authError(error))
      if (protectedPage) return { name: 'login', query: { redirect: to.fullPath } }
      return
    }
  }
  if (!store.user && protectedPage) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (!isDemo && store.user && to.meta.authPage) return { name: 'mine' }
})

router.afterEach((to) => {
  document.title = (to.meta.title || '面经广场') + ' · 面试星球'
})

export default router
