export default defineNuxtRouteMiddleware(async to => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.initAuth()
  }

  const publicRoutes = ['/', '/auth/callback', '/maintenance']
  const isPublicRoute = publicRoutes.includes(to.path)

  // /auth/callback is a popup machine endpoint: with state=link an already
  // AUTHENTICATED user lands on it, and it must still run its POST +
  // postMessage — never bounce it to /dashboard.
  const isOAuthCallback = to.path === '/auth/callback'

  if (authStore.isAuthenticated && isPublicRoute && !isOAuthCallback) {
    return navigateTo('/dashboard')
  }

  if (!authStore.isAuthenticated && !isPublicRoute) {
    return navigateTo('/')
  }
})
