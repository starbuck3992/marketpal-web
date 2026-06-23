<template>
  <USlideover
    v-model:open="isOpen"
    :title="title"
    :ui="{ content: 'max-w-md', body: 'p-4 sm:p-6' }"
  >
    <template #body>
      <!-- Cost / balance line -->
      <div class="flex items-center justify-between gap-2 mb-4 text-xs">
        <span class="inline-flex items-center gap-1.5 text-muted">
          <UIcon
            name="i-lucide-coins"
            class="size-4 text-warning-500"
          />
          {{ $t('dashboard.ai.cost', { n: AI_SUMMARY_TOKEN_COST }) }}
        </span>
        <span
          v-if="currentBalance != null"
          class="text-dimmed"
        >
          {{ $t('dashboard.ai.balance', { n: formatInteger(currentBalance) }) }}
        </span>
      </div>

      <!-- Loading (generation can take a while) -->
      <div
        v-if="status === 'loading'"
        class="flex flex-col items-center justify-center gap-3 py-16 text-center"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="size-6 animate-spin text-primary-500"
        />
        <p
          v-if="mode === 'generate'"
          class="text-sm text-muted max-w-xs"
        >
          {{ $t('dashboard.ai.generatingNote') }}
        </p>
      </div>

      <!-- Out of tokens (premium user) -->
      <div
        v-else-if="insufficientTokens"
        class="rounded-xl border border-warning-200 dark:border-warning-900 bg-warning-50 dark:bg-warning-950/40 p-5 text-center space-y-3"
      >
        <UIcon
          name="i-lucide-coins"
          class="size-8 text-warning-500 mx-auto"
        />
        <div>
          <p class="text-sm font-semibold text-highlighted">
            {{ $t('dashboard.ai.insufficient.title') }}
          </p>
          <p class="text-sm text-muted mt-1">
            {{ $t('dashboard.ai.insufficient.description', {
              required: insufficientTokens.required,
              balance: insufficientTokens.balance,
            }) }}
          </p>
        </div>
        <UButton
          to="/pricing"
          color="primary"
          icon="i-lucide-arrow-up-circle"
          class="cursor-pointer"
          @click="close"
        >
          {{ $t('dashboard.ai.insufficient.cta') }}
        </UButton>
      </div>

      <!-- Error -->
      <ErrorState
        v-else-if="status === 'error'"
        :retry="retry"
      />

      <!-- Content -->
      <div
        v-else-if="content"
        class="space-y-5"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.ai.verdict') }}
          </span>
          <SentimentBadge
            v-if="verdict"
            :value="verdict"
          />
        </div>

        <p class="text-sm text-default leading-relaxed">
          {{ content.summary }}
        </p>

        <div v-if="content.highlights.length">
          <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-2">
            {{ $t('dashboard.ai.sections.highlights') }}
          </p>
          <ul class="space-y-1.5">
            <li
              v-for="(highlight, index) in content.highlights"
              :key="index"
              class="flex items-start gap-2 text-sm text-toned"
            >
              <UIcon
                name="i-lucide-sparkle"
                class="size-3.5 mt-1 text-primary-500 shrink-0"
              />
              {{ highlight }}
            </li>
          </ul>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div v-if="content.pros.length">
            <p class="text-[11px] font-medium uppercase tracking-wider text-success-600 dark:text-success-400 mb-2">
              {{ $t('dashboard.ai.sections.pros') }}
            </p>
            <ul class="space-y-1.5">
              <li
                v-for="(pro, index) in content.pros"
                :key="index"
                class="flex items-start gap-2 text-sm text-toned"
              >
                <UIcon
                  name="i-lucide-plus"
                  class="size-3.5 mt-1 text-success-500 shrink-0"
                />
                {{ pro }}
              </li>
            </ul>
          </div>
          <div v-if="content.cons.length">
            <p class="text-[11px] font-medium uppercase tracking-wider text-error-600 dark:text-error-400 mb-2">
              {{ $t('dashboard.ai.sections.cons') }}
            </p>
            <ul class="space-y-1.5">
              <li
                v-for="(con, index) in content.cons"
                :key="index"
                class="flex items-start gap-2 text-sm text-toned"
              >
                <UIcon
                  name="i-lucide-minus"
                  class="size-3.5 mt-1 text-error-500 shrink-0"
                />
                {{ con }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
  </USlideover>
</template>

<script setup lang="ts">
import { AI_SUMMARY_TOKEN_COST } from '~/config/tokenCosts'

// One instance is mounted in the dashboard layout; every AiSummaryButton drives
// it through the shared useAiSummary state.
const { t } = useI18n()
const { formatInteger } = useFormatters()
const {
  isOpen,
  ticker,
  mode,
  content,
  status,
  insufficientTokens,
  verdict,
  tokenBalance,
  retry,
  close,
} = useAiSummary()

const title = computed(() => t('dashboard.ai.heading', { ticker: ticker.value }))
const currentBalance = computed(() => tokenBalance.balance.value?.balance ?? null)
</script>
