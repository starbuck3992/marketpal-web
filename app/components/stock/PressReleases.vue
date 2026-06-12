<template>
  <!-- Divider styles apply only when stacked below the news list (mobile);
       on lg the section sits in its own grid column inside the News tab. -->
  <div class="mt-6 pt-5 border-t border-muted lg:mt-0 lg:pt-0 lg:border-t-0">
    <div class="flex items-center gap-2 mb-3">
      <UIcon
        name="i-lucide-file-text"
        class="size-4 text-muted"
      />
      <h3 class="text-sm font-medium text-muted">
        {{ $t("stockDetail.sidebar.pressReleases") }}
      </h3>
    </div>

    <div
      v-if="status === 'pending'"
      class="space-y-0 divide-y divide-muted"
    >
      <div
        v-for="i in 3"
        :key="i"
        class="flex items-start gap-3 py-3 first:pt-0"
      >
        <div class="flex-1 space-y-2 pt-0.5">
          <USkeleton class="h-4 w-full" />
          <USkeleton class="h-4 w-2/3" />
          <USkeleton class="h-3 w-20 mt-1" />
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
      icon="i-lucide-file-text"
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
import type { PressRelease } from '~/types/api-models'

const props = withDefaults(
  defineProps<{
    symbol: string
    limit?: number
  }>(),
  {
    limit: 3,
  },
)

const { data, error, status, refresh } = useLazyAPI<PressRelease[]>(
  () => `/stocks/${props.symbol}/press-releases?limit=${props.limit}`,
  { server: false },
)
</script>
