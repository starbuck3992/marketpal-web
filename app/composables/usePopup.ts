export const usePopup = <TSuccess = void, TError = unknown>(
  url: string,
  onSuccess: (result: TSuccess) => void,
  onError: (error?: TError) => void,
  tabName: string = '_blank',
) => {
  const openPopup = () => {
    const width = 500
    const height = 700
    const left = window.screenX + (window.outerWidth - width) / 2
    const top = window.screenY + (window.outerHeight - height) / 2

    const popup = window.open(
      url,
      tabName,
      `width=${width},height=${height},left=${left}, top = ${top}`,
    )

    // Browser blocker
    if (!popup) {
      onError()
      return
    }

    let handled = false

    const cleanup = () => {
      window.removeEventListener('message', messageHandler)
      clearInterval(closedWatcher)
      clearTimeout(timeoutGuard)
    }

    const messageHandler = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || handled) return

      handled = true
      cleanup()
      popup?.close()

      if (event.data.status !== 'success') {
        onError(event.data.data)
        return
      }

      onSuccess(event.data.data)
    }

    window.addEventListener('message', messageHandler)

    // Handle manually closing the popup
    const closedWatcher = setInterval(() => {
      if (popup?.closed && !handled) {
        handled = true
        onError()
        cleanup()
      }
    }, 500)

    // Timeout guard — report the failure so callers can reset loading state
    // (e.g. the Link Discord button) instead of spinning forever.
    const timeoutGuard = setTimeout(() => {
      if (!handled) {
        handled = true
        cleanup()
        if (!popup.closed) popup.close()
        onError()
      }
    }, 300_000) // 5 minutes
  }

  return {
    openPopup,
  }
}
