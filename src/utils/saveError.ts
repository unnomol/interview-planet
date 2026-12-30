import { isAxiosError } from 'axios'
import { useRoute, useRouter } from 'vue-router'
import { ExpiredSessionError } from '../api/demo'
import { authError } from '../api/auth'

export function useSaveError() {
  const route = useRoute()
  const router = useRouter()
  return (error: unknown) => {
    if (
      error instanceof ExpiredSessionError ||
      (isAxiosError(error) && error.response?.status === 401)
    ) {
      router.replace({ name: 'login', query: { redirect: route.fullPath, expired: '1' } })
    }
    return authError(error)
  }
}
