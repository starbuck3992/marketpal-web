export default defineEventHandler(event => {
  const raw = useRuntimeConfig(event).public.maintenanceMode as unknown
  const isOn = raw === true || raw === 'true' || raw === '1'
  const path = event.path

  if (path.startsWith('/_nuxt') || path.startsWith('/__nuxt') || path.startsWith('/api') || path.match(/\.\w+$/)) {
    return
  }

  if (isOn && path !== '/maintenance') {
    return sendRedirect(event, '/maintenance', 302)
  }

  if (!isOn && path === '/maintenance') {
    return sendRedirect(event, '/', 302)
  }
})
