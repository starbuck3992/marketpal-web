export default defineNuxtRouteMiddleware(async to => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    const headers = import.meta.server ? useRequestHeaders(['cookie']) : {}
    await authStore.initAuth(headers)
  }

  const publicRoutes = ['/', '/auth/callback', '/maintenance']
  const isPublicRoute = publicRoutes.includes(to.path)

  if (authStore.isAuthenticated && isPublicRoute) {
    return navigateTo('/home')
  }

  if (!authStore.isAuthenticated && !isPublicRoute) {
    return navigateTo('/')
  }
})
