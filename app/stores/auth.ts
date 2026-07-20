import type { AuthResult, CurrentUser } from '~/types/api-models'

export const useAuthStore = defineStore('auth', () => {
  const {
    public: { apiBase },
  } = useRuntimeConfig()
  const user = ref<CurrentUser | null>(null)
  const isAuthenticated = computed(() => !!user.value)
  const isInitialized = ref(false)
  // Report-language preference (BE default is "cs"); drives report/summary
  // language only — the app UI is always English.
  const language = computed(() => user.value?.language ?? 'cs')
  // An email login implies a password exists (register or link/email set it),
  // so this gates the change-password UI. Discord-only accounts have neither.
  const hasEmailLogin = computed(() => !!user.value?.email)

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
      await $fetch<AuthResult>('/auth/login', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
        body: { email, password },
      })
      // Refetch the full CurrentUser (incl. `language`) — AuthResult omits it.
      await refreshUser()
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
      await $fetch<AuthResult>('/auth/register', {
        baseURL: apiBase,
        method: 'POST',
        credentials: 'include',
        body: { email, password, username },
      })
      // Refetch the full CurrentUser (incl. `language`) — AuthResult omits it.
      await refreshUser()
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

  // Link an email + password login to the current account (Discord-only
  // users). Success refreshes the full user; 400/409 re-throw so the caller
  // can surface the plain-string response body verbatim.
  async function linkEmail(email: string, password: string): Promise<void> {
    await $fetch<AuthResult>('/auth/link/email', {
      baseURL: apiBase,
      method: 'POST',
      credentials: 'include',
      body: { email, password },
    })
    // Refetch the full CurrentUser (incl. `language`) — AuthResult omits it.
    await refreshUser()
  }

  // Delete (anonymize) the current account. The BE clears the auth cookie on
  // 204 — only local state is dropped here; the caller redirects. 409 (active
  // subscription) re-throws so the caller can surface the message verbatim.
  async function deleteAccount(): Promise<void> {
    await $fetch('/auth/me', {
      baseURL: apiBase,
      method: 'DELETE',
      credentials: 'include',
    })
    user.value = null
  }

  // Update the report-language preference. Server-side only — does NOT change
  // the app UI locale (which stays English).
  async function setLanguage(nextLanguage: 'cs' | 'en'): Promise<boolean> {
    try {
      await $fetch('/auth/language', {
        baseURL: apiBase,
        method: 'PUT',
        credentials: 'include',
        body: { language: nextLanguage },
      })
      if (user.value) user.value = { ...user.value, language: nextLanguage }
      return true
    } catch {
      return false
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
    language,
    hasEmailLogin,
    initAuth,
    refreshUser,
    loginWithEmail,
    registerWithEmail,
    changePassword,
    linkEmail,
    deleteAccount,
    setLanguage,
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
