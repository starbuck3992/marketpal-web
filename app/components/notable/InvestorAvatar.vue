<template>
  <span
    class="inline-flex items-center justify-center shrink-0 rounded-full
      font-semibold text-white select-none leading-none"
    :class="sizeClass"
    :style="{ backgroundColor: backgroundColor }"
  >
    {{ initials }}
  </span>
</template>

<script setup lang="ts">
// Initials circle for a notable investor. Uses the BE-provided avatarColor as
// the background (a vivid brand-ish hex per investor); falls back to the
// MarketPal primary when null. Inline style is used on purpose — a runtime hex
// cannot go through a Tailwind `bg-[...]` class (not in the safelist).
const props = withDefaults(
  defineProps<{
    name: string
    avatarColor?: string | null
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    avatarColor: null,
    size: 'md',
  },
)

const FALLBACK_COLOR = '#1B4AAE'

const backgroundColor = computed(() => props.avatarColor || FALLBACK_COLOR)

const sizeClass = computed(
  () =>
    ({
      sm: 'size-8 text-xs',
      md: 'size-10 text-sm',
      lg: 'size-16 text-xl',
    })[props.size],
)

const initials = computed(() => {
  const words = props.name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return (words[0]![0]! + words[words.length - 1]![0]!).toUpperCase()
})
</script>
