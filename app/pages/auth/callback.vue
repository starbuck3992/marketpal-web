<template>
  <div class="flex items-center justify-center min-h-screen p-8">
    <UProgress v-model="progressValue" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const progressValue = ref(null)

const { sendMessageAndClose } = usePopupCommunication()
const route = useRoute()
const {
  public: { apiBase, discordRedirectUri },
} = useRuntimeConfig()

const code = route.query.code as string | undefined
const error = route.query.error as string | undefined
// `state=link` is set by useAuthConfig.discordLinkOAuthUrl — the same OAuth
// flow then links Discord to the logged-in account instead of logging in.
const isLinkFlow = route.query.state === 'link'

if (error || !code) {
  // OAuth-level errors (e.g. access_denied) are raw codes, not display text —
  // send null so the opener falls back to its localized generic label.
  await sendMessageAndClose('error', { message: null })
}

onMounted(async () => {
  try {
    await $fetch(isLinkFlow ? '/auth/link/discord' : '/auth/discord', {
      baseURL: apiBase,
      method: 'POST',
      credentials: 'include',
      body: { code, redirectUri: discordRedirectUri },
    })
    await sendMessageAndClose('success')
  } catch (err: unknown) {
    // postMessage structured-clones the payload and drops FetchError's custom
    // fields — extract the plain-string 409 body here so the opener can show
    // it verbatim (null → the opener falls back to a generic label).
    const responseBody = (err as { data?: unknown })?.data
    await sendMessageAndClose('error', {
      message: typeof responseBody === 'string' ? responseBody : null,
    })
  }
})
</script>
