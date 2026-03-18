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

if (error || !code) {
  await sendMessageAndClose('error', { message: error ?? 'no_code' })
}

onMounted(async () => {
  try {
    await $fetch('/auth/discord', {
      baseURL: apiBase,
      method: 'POST',
      credentials: 'include',
      body: { code, redirectUri: discordRedirectUri },
    })
    await sendMessageAndClose('success')
  } catch (err: unknown) {
    await sendMessageAndClose('error', { message: err })
  }
})
</script>
