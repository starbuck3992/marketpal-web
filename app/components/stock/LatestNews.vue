<template>
  <div>
    <div
      class="flex items-center gap-2 mb-3"
      :class="{ 'xl:hidden': hideTitleOnXl }"
    >
      <UIcon
        name="i-lucide-newspaper"
        class="size-4 text-muted"
      />
      <h3 class="text-sm font-medium text-muted">
        {{ $t("stockDetail.sidebar.latestNews") }}
      </h3>
    </div>

    <div
      v-if="status === 'pending'"
      class="space-y-0 divide-y divide-muted"
    >
      <div
        v-for="i in 5"
        :key="i"
        class="flex items-start gap-3 py-3 first:pt-0"
      >
        <USkeleton class="shrink-0 w-20 h-14 rounded-lg" />
        <div class="flex-1 space-y-2 pt-0.5">
          <USkeleton class="h-4 w-full" />
          <USkeleton class="h-4 w-3/4" />
          <USkeleton class="h-3 w-24 mt-1" />
        </div>
      </div>
    </div>

    <div
      v-else-if="error"
      class="text-sm text-muted py-4"
    >
      <p class="text-error-500">
        {{ $t("error.description") }}
      </p>
      <button
        class="text-xs text-primary-500 hover:text-primary-600 mt-1 cursor-pointer"
        @click="refresh()"
      >
        {{ $t("error.retry") }}
      </button>
    </div>

    <EmptyState
      v-else-if="!data?.length"
      icon="i-lucide-newspaper"
    />

    <div
      v-else
      class="space-y-0 divide-y divide-muted"
    >
      <StockNewsItem
        v-for="item in data"
        :key="item.url"
        :item="item"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StockNews } from '~/types/api-models'

const props = withDefaults(
  defineProps<{
    symbol: string
    hideTitleOnXl?: boolean
    limit?: number
  }>(),
  {
    hideTitleOnXl: false,
    limit: 5,
  },
)

const { data, error, status, refresh } = useLazyAPI<StockNews[]>(
  () => `/stocks/${props.symbol}/news?limit=${props.limit}`,
  { server: false },
)
</script>
