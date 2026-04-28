export default defineEventHandler(event => {
  const enabled = useRuntimeConfig(event).basicAuthEnabled as unknown
  if (!enabled || enabled === 'false' || enabled === '0') return

  const expectedUser = (useRuntimeConfig(event).basicAuthUser as string) ?? ''
  const expectedPass = (useRuntimeConfig(event).basicAuthPass as string) ?? ''

  const auth = getRequestHeader(event, 'authorization')

  const challenge = () => {
    setResponseHeader(event, 'WWW-Authenticate', 'Basic realm="MarketPal Dev"')
    setResponseStatus(event, 401)
    return 'Unauthorized'
  }

  if (!auth?.startsWith('Basic ')) return challenge()

  const decoded = atob(auth.slice(6))
  const separator = decoded.indexOf(':')
  const user = decoded.slice(0, separator)
  const pass = decoded.slice(separator + 1)

  if (user !== expectedUser || pass !== expectedPass) return challenge()
})
