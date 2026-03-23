import type { CurrentUser } from '~/types/api-models'

export const useAuthStore = defineStore('auth', () => {
  const {
    public: { apiBase },
  } = useRuntimeConfig()
  const user = ref<CurrentUser | null>(null)
  const isAuthenticated = computed(() => !!user.value)
  const isInitialized = ref(false)

  function authHeaders(): HeadersInit {
    return import.meta.server
      ? useRequestHeaders(['cookie'])
      : {}
  }

  async function initAuth() {
    try {
      const data = await $fetch<CurrentUser>('/auth/me', {
        baseURL: apiBase,
        headers: authHeaders(),
        credentials: 'include',
      })

      user.value = data
    } catch {
      user.value = null
    } finally {
      isInitialized.value = true
    }
  }

  async function refreshUser() {
    try {
      const data = await $fetch<CurrentUser>('/auth/me', {
        baseURL: apiBase,
        headers: authHeaders(),
        credentials: 'include',
      })
      user.value = data
    } catch {
      user.value = null
    }
  }

  async function logout() {
    try {
      await $fetch('/auth/logout', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout failed', error)
    } finally {
      user.value = null
      navigateTo('/', { replace: true })
    }
  }
  return {
    user,
    isAuthenticated,
    isInitialized,
    initAuth,
    refreshUser,
    logout,
  }
})
