export default defineEventHandler(event => {
  // Only enforce in dev environment
  if (!process.env.BASIC_AUTH_ENABLED) return

  const auth = event.node.req.headers.authorization
  const expectedUser = process.env.BASIC_AUTH_USER ?? ''
  const expectedPass = process.env.BASIC_AUTH_PASS ?? ''

  const challenge = () => {
    event.node.res.setHeader('WWW-Authenticate', 'Basic realm="MarketPal Dev"')
    event.node.res.statusCode = 401
    event.node.res.end('Unauthorized')
  }

  if (!auth?.startsWith('Basic ')) {
    challenge()
    return
  }

  const decoded = Buffer.from(auth.slice(6), 'base64').toString()
  const [user, pass] = decoded.split(':', 2)

  if (user !== expectedUser || pass !== expectedPass) {
    challenge()
    return
  }
})
