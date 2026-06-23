export default defineNuxtRouteMiddleware(async (to) => {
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
