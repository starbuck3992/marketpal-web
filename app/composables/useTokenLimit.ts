export function useTokenLimit() {
  const show = useState('tokenLimitModal', () => false)

  function trigger() {
    show.value = true
  }

  function dismiss() {
    show.value = false
  }

  return {
    show,
    trigger,
    dismiss,
  }
}
