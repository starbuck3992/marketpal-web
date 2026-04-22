export function useHasLoaded(status: Ref<string>) {
  const hasLoaded = ref(false)

  watch(status, s => {
    if (s === 'success' || s === 'error')
      hasLoaded.value = true
  })

  return hasLoaded
}
