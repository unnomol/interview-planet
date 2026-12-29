import { isAxiosError } from 'axios'
import { useRoute, useRouter } from 'vue-router'
import { authError } from '../api/auth'

export function useSaveError() {
  const route = useRoute()
  const router = useRouter()
  return (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      router.replace({ name: 'login', query: { redirect: route.fullPath } })
    }
    return authError(error)
  }
}
