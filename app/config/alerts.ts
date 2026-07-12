import {
  ALERT_OPERATOR,
  ALERT_DELIVERY_CHANNEL,
  type AlertOperator,
  type AlertDeliveryChannel,
} from '~/types/api-models'

// Operators render as language-neutral math symbols — no i18n needed.
export const ALERT_OPERATOR_SYMBOL: Record<AlertOperator, string> = {
  [ALERT_OPERATOR.GreaterThan]: '>',
  [ALERT_OPERATOR.GreaterThanOrEqual]: '≥',
  [ALERT_OPERATOR.EqualTo]: '=',
  [ALERT_OPERATOR.LessThanOrEqual]: '≤',
  [ALERT_OPERATOR.LessThan]: '<',
}

// Display order for the operator picker (loosest-to-tightest around equality).
export const ALERT_OPERATOR_ORDER: AlertOperator[] = [
  ALERT_OPERATOR.GreaterThan,
  ALERT_OPERATOR.GreaterThanOrEqual,
  ALERT_OPERATOR.EqualTo,
  ALERT_OPERATOR.LessThanOrEqual,
  ALERT_OPERATOR.LessThan,
]

export const ALERT_DELIVERY_CHANNEL_ICON: Record<AlertDeliveryChannel, string> = {
  [ALERT_DELIVERY_CHANNEL.Email]: 'i-lucide-mail',
  [ALERT_DELIVERY_CHANNEL.Discord]: 'i-simple-icons-discord',
}

export const ALERT_DELIVERY_CHANNEL_ORDER: AlertDeliveryChannel[] = [
  ALERT_DELIVERY_CHANNEL.Email,
  ALERT_DELIVERY_CHANNEL.Discord,
]
