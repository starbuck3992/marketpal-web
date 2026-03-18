<template>
  <div class="flex items-center gap-2 mb-4">
    <span
      class="iconfify size-5 text-primary-500"
      :class="props.icon"
    />
    <h3 class="text-base font-semibold text-highlighted">
      {{ props.title }}
    </h3>
  </div>
  <div class="space-y-0 divide-y divide-muted">
    <a
      v-for="n in news"
      :key="`${n.publishedDate} - ${n.title}`"
      :href="n.url"
      target="_blank"
      class="group flex items-start gap-3 py-3 first:pt-0"
    >
      <div class="shrink-0 w-20 h-14 rounded-lg bg-muted overflow-hidden">
        <img
          v-if="n.image"
          :src="n.image"
          :alt="n.title"
          class="size-full object-cover"
        >
        <span
          v-else
          class="iconfify i-lucide:newspaper size-full"
        />
      </div>
      <div class="min-w-0 flex-1">
        <p
          class="text-base font-medium text-highlighted leading-snug line-clamp-2 group-hover:text-primary-500 transition-colors"
        >
          {{ n.title }}
        </p>
        <div class="flex items-center gap-2 mt-1.5">
          <span class="texs-xs font-medium text-primary-500">{{ n.publisher }}</span>
          <span class="text-xs text-dimmed">{{ timeAgo(n.publishedDate) }}</span>
        </div>
      </div>
    </a>
  </div>
</template>

<script setup lang="ts">
import type { PressRelease, StockNews } from '~/types/api-models'
import { DateTime } from 'luxon'

const props = defineProps<{
  icon: string | null
  title: string | null
  news: StockNews[] | PressRelease[]
}>()

function timeAgo(dateStr: string): string {
  // TODO make it dynamic locale based on user selection
  return DateTime.fromISO(dateStr).setLocale('cs').toRelative() || ''
}
</script>
