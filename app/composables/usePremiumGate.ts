// Gate for premium-only features. Mirrors useTokenLimit pattern.
//
// Call `requirePremium()` before triggering a premium action:
//   - returns true and the caller proceeds when the user has any active plan
//   - returns false and opens the upgrade modal otherwise so the caller can
//     short-circuit (no API request is sent)
//
// `isPremium()` is exposed for places that need to read the flag without
// triggering the modal (e.g. disabling a button or hiding a CTA).
export function usePremiumGate() {
  const show = useState('premiumGateModal', () => false)

  function isPremium(): boolean {
    const auth = useAuthStore()
    return auth.user?.plan != null
  }

  function requirePremium(): boolean {
    if (isPremium()) return true
    show.value = true
    return false
  }

  function dismiss() {
    show.value = false
  }

  return {
    show,
    isPremium,
    requirePremium,
    dismiss,
  }
}
