export default defineNuxtRouteMiddleware(async (to) => {
  // TEMP: auth disabled for local testing (no .env). Restore the block below before committing.
  return

  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.initAuth()
  }

  const publicRoutes = ['/', '/auth/callback', '/maintenance']
  const isPublicRoute = publicRoutes.includes(to.path)

  if (authStore.isAuthenticated && isPublicRoute) {
    return navigateTo('/dashboard')
  }

  if (!authStore.isAuthenticated && !isPublicRoute) {
    return navigateTo('/')
  }
})
