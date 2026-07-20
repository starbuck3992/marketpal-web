export const useAuthConfig = () => {
  const {
    public: { discordClientId, discordRedirectUri },
  } = useRuntimeConfig()

  // The OAuth `state` rides through Discord and comes back on the callback
  // query — 'link' switches the callback from login (POST /auth/discord) to
  // account linking (POST /auth/link/discord). The redirect_uri itself must
  // stay exactly as registered, so the mode cannot live there.
  function buildDiscordOAuthUrl(state?: 'link') {
    const params = new URLSearchParams({
      client_id: discordClientId,
      response_type: 'code',
      redirect_uri: discordRedirectUri,
      scope: 'identify guilds.members.read',
    })
    if (state) params.set('state', state)
    return `https://discord.com/oauth2/authorize?${params}`
  }

  const discordOAuthUrl = computed(() => buildDiscordOAuthUrl())
  const discordLinkOAuthUrl = computed(() => buildDiscordOAuthUrl('link'))

  return {
    discordOAuthUrl,
    discordLinkOAuthUrl,
  }
}
