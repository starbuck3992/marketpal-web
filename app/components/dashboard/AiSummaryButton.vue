<template>
  <UButton
    :icon="icon"
    :label="label"
    color="primary"
    variant="subtle"
    size="xs"
    class="cursor-pointer whitespace-nowrap"
    @click.stop="handleClick"
  />
</template>

<script setup lang="ts">
import { AI_SUMMARY_TOKEN_COST } from '~/config/tokenCosts'

// Stateful "View / Unlock / Generate" control off a row's AI flags. Opens the
// shared AI summary slideover; the actual premium gate + token flow live in
// useAiSummary.
const props = defineProps<{
  kind: 'earnings' | 'insider'
  id: string
  ticker: string
  available: boolean
  unlocked: boolean
  // Flip the row's (and, for insider, all same-day rows') unlocked flag after
  // a successful unlock/generate. Named to avoid Vue's on*-listener convention.
  markUnlocked?: () => void
}>()

const { t } = useI18n()
const aiSummary = useAiSummary()

const label = computed(() => {
  if (props.unlocked) return t('dashboard.ai.view')
  if (props.available) return t('dashboard.ai.unlock', { n: AI_SUMMARY_TOKEN_COST })
  return t('dashboard.ai.generate', { n: AI_SUMMARY_TOKEN_COST })
})

const icon = computed(() => {
  if (props.unlocked) return 'i-lucide-eye'
  if (props.available) return 'i-lucide-lock-open'
  return 'i-lucide-sparkles'
})

function handleClick() {
  aiSummary.open({
    kind: props.kind,
    id: props.id,
    ticker: props.ticker,
    unlocked: props.unlocked,
    available: props.available,
    onUnlocked: props.markUnlocked,
  })
}
</script>
