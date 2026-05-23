<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase animate-shimmer"
    :class="badgeClass"
  >
    <UIcon
      :name="icon"
      class="size-3"
    />
    {{ $t(`subscription.tier.${plan}`) }}
  </span>
</template>

<script setup lang="ts">
import type { SubscriptionPlan } from '~/types/api-models'

const props = defineProps<{ plan: SubscriptionPlan }>()

const badgeClass = computed(() => {
  switch (props.plan) {
    case 'Tier3':
      return 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-amber-950 shadow-sm shadow-amber-400/30'
    case 'Tier2':
      return 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-amber-950 shadow-sm shadow-amber-400/30'
    default:
      return 'bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 text-amber-900 shadow-sm shadow-amber-300/20'
  }
})

const icon = 'i-lucide-crown'
</script>
