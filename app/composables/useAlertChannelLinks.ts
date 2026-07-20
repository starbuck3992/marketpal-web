import { ALERT_DELIVERY_CHANNEL, type AlertDeliveryChannel } from '~/types/api-models'

/**
 * Maps alert delivery channels to the account's link state (from the already
 * loaded `/auth/me` user in the auth store — no extra fetch): Email is
 * deliverable iff `user.email` is set, Discord iff `user.discordId` is set.
 *
 * The two predicates are intentionally asymmetric around a missing user:
 * - `isChannelLinked` returns true when the user isn't loaded — never block
 *   an action on unknown state; the BE 400 stays the authority.
 * - `isChannelUnlinked` returns true only when the user IS loaded and the
 *   channel's field is null — warnings never flash before the user loads.
 */
export function useAlertChannelLinks() {
  const authStore = useAuthStore()

  function hasChannelField(channel: AlertDeliveryChannel): boolean {
    if (channel === ALERT_DELIVERY_CHANNEL.Email) {
      return authStore.user?.email != null
    }
    return authStore.user?.discordId != null
  }

  function isChannelLinked(channel: AlertDeliveryChannel): boolean {
    if (!authStore.user) return true
    return hasChannelField(channel)
  }

  function isChannelUnlinked(channel: AlertDeliveryChannel): boolean {
    if (!authStore.user) return false
    return !hasChannelField(channel)
  }

  return { isChannelLinked, isChannelUnlinked }
}
