import type { AuthResult, CurrentUser } from '~/types/api-models'

export const useAuthStore = defineStore('auth', () => {
  const {
    public: { apiBase },
  } = useRuntimeConfig()
  const user = ref<CurrentUser | null>(null)
  const isAuthenticated = computed(() => !!user.value)
  const isInitialized = ref(false)

  async function initAuth() {
    try {
      const headers: HeadersInit = import.meta.server
        ? useRequestHeaders(['cookie'])
        : {}

      const data = await $fetch<CurrentUser>('/auth/me', {
        baseURL: apiBase,
        headers,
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
        credentials: 'include',
      })
      user.value = data
    } catch {
      user.value = null
    }
  }

  async function loginWithEmail(
    email: string,
    password: string,
  ): Promise<string | null> {
    try {
      const data = await $fetch<AuthResult>('/auth/login', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
        body: { email, password },
      })
      user.value = data
      return null
    } catch (err: unknown) {
      if (isStatusError(err, 401)) return 'auth.errors.invalidCredentials'
      return 'auth.errors.generic'
    }
  }

  async function registerWithEmail(
    email: string,
    password: string,
    username: string,
  ): Promise<string | null> {
    try {
      const data = await $fetch<AuthResult>('/auth/register', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
        body: { email, password, username },
      })
      user.value = data
      return null
    } catch (err: unknown) {
      if (isStatusError(err, 409)) return 'auth.errors.emailAlreadyUsed'
      if (isStatusError(err, 400)) {
        const msg = getErrorMessage(err)
        if (msg?.includes('email')) return 'auth.errors.invalidEmail'
        if (msg?.includes('Password')) return 'auth.errors.weakPassword'
        if (msg?.includes('Username')) return 'auth.errors.invalidUsername'
      }
      return 'auth.errors.generic'
    }
  }

  async function changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<string | null> {
    try {
      await $fetch('/auth/change-password', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
        body: { currentPassword, newPassword },
      })
      return null
    } catch (err: unknown) {
      if (isStatusError(err, 400)) {
        const msg = getErrorMessage(err)
        if (msg?.includes('no password')) return 'auth.errors.noPasswordSet'
        if (msg?.includes('incorrect'))
          return 'auth.errors.wrongCurrentPassword'
        if (msg?.includes('New password')) return 'auth.errors.weakNewPassword'
      }
      return 'auth.errors.generic'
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
    loginWithEmail,
    registerWithEmail,
    changePassword,
    logout,
  }
})

function isStatusError(err: unknown, status: number): boolean {
  return (
    !!err
    && typeof err === 'object'
    && 'statusCode' in err
    && (err as { statusCode: number }).statusCode === status
  )
}

function getErrorMessage(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined
  if ('data' in err && typeof (err as { data: unknown }).data === 'string')
    return (err as { data: string }).data
  if (
    'message' in err
    && typeof (err as { message: unknown }).message === 'string'
  )
    return (err as { message: string }).message
  return undefined
}
