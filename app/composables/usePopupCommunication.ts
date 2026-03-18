import type { PopupMessage } from '~/types/popup'

export const usePopupCommunication = () => {
  const sendMessageAndClose = async <T = unknown>(
    status: PopupMessage['status'],
    additionalData: T = {} as T,
  ): Promise<void> => {
    try {
      if (window.opener && !window.opener.closed) {
        const message: PopupMessage<T> = {
          status,
          data: JSON.parse(JSON.stringify(additionalData)),
        }

        window.opener.postMessage(message, window.location.origin)

        // Wait for message to be processed
        await new Promise<void>(resolve => {
          let attempts = 0
          const checkDelivery = () => {
            attempts++
            if (attempts < 5) {
              requestAnimationFrame(checkDelivery)
            } else {
              resolve()
            }
          }
          checkDelivery()
        })
      }
    } catch (err) {
      console.warn('Failed to send message to parent window:', err)
    } finally {
      try {
        window.close()
      } catch (closeErr) {
        console.warn('Failed to close popup window:', closeErr)
      }
    }
  }

  return {
    sendMessageAndClose,
  }
}
