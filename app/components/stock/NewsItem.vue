<template>
  <a
    :href="item.url"
    target="_blank"
    class="group flex items-start gap-3 py-3 first:pt-0"
  >
    <div
      v-if="item.image"
      class="shrink-0 w-20 h-14 rounded-lg bg-muted overflow-hidden"
    >
      <img
        :src="item.image"
        :alt="item.title"
        class="size-full object-cover"
      >
    </div>
    <div class="min-w-0 flex-1">
      <p
        class="text-[15px] font-medium text-highlighted leading-snug line-clamp-2 group-hover:text-primary-500 transition-colors"
      >
        {{ item.title }}
      </p>
      <div class="flex items-center gap-2 mt-1.5">
        <span class="text-xs font-medium text-primary-500 dark:text-primary-400">{{
          item.site
        }}</span>
        <span class="size-0.5 rounded-full bg-dimmed" />
        <span class="text-xs text-dimmed">{{ formatTimeAgo(item.publishedDate) }}</span>
      </div>
    </div>
  </a>
</template>

<script setup lang="ts">
import type { StockNews, PressRelease } from '~/types/api-models'
import { DateTime } from 'luxon'

defineProps<{
  item: StockNews | PressRelease
}>()

function formatTimeAgo(dateStr: string): string {
  // TODO make it dynamic locale based on user selection
  return DateTime.fromISO(dateStr).setLocale('cs').toRelative() || ''
}
</script>
