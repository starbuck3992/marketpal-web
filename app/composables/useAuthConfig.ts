export const useAuthConfig = () => {
  const {
    public: { discordClientId, discordRedirectUri },
  } = useRuntimeConfig()

  const discordOAuthUrl = computed(() => {
    const params = new URLSearchParams({
      client_id: discordClientId,
      response_type: 'code',
      redirect_uri: discordRedirectUri,
      scope: 'identify guilds.members.read',
    })
    return `https://discord.com/oauth2/authorize?${params}`
  })

  return {
    discordOAuthUrl,
  }
}
