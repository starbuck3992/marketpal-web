export default defineNuxtRouteMiddleware(async to => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.initAuth()
  }

  const publicRoutes = ['/', '/auth/callback', '/maintenance']
  const isPublicRoute = publicRoutes.includes(to.path)

  // Redirect logged in user to home
  if (authStore.isAuthenticated && isPublicRoute) {
    return navigateTo('/home')
  }

  // Redirect away for not logged in user
  if (!authStore.isAuthenticated && !isPublicRoute) {
    return navigateTo('/')
  }
})
