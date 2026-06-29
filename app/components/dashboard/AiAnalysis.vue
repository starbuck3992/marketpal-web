<template>
  <div ref="rootRef">
    <!-- Out of tokens (premium user) -->
    <div
      v-if="insufficientTokens"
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
      >
        {{ $t('dashboard.ai.insufficient.cta') }}
      </UButton>
    </div>

    <!-- Error -->
    <ErrorState
      v-else-if="status === 'error'"
      :retry="retry"
    />

    <!-- Generate CTA (nothing generated/unlocked yet) -->
    <div
      v-else-if="!unlocked && !content && status === 'idle'"
      class="flex justify-center"
    >
      <UButton
        color="primary"
        size="lg"
        icon="i-lucide-sparkles"
        class="cursor-pointer"
        @click="generate"
      >
        {{ $t('dashboard.ai.generate', { n: AI_SUMMARY_TOKEN_COST }) }}
      </UButton>
    </div>

    <!-- Accordion: AI analysis (unlocked or just generated), open by default -->
    <div
      v-else
      class="rounded-xl border border-default overflow-hidden"
    >
      <button
        type="button"
        class="w-full flex items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-elevated transition-colors"
        @click="open = !open"
      >
        <span class="flex items-center gap-2 text-sm font-semibold text-highlighted">
          <UIcon
            name="i-lucide-sparkles"
            class="size-4 text-primary-500"
          />
          {{ $t('dashboard.ai.sectionTitle') }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 text-dimmed transition-transform"
          :class="{ 'rotate-180': open }"
        />
      </button>
      <div
        v-show="open"
        class="px-4 pb-4"
      >
        <DashboardAiSummaryContent
          v-if="content"
          :content="content"
        />
        <div
          v-else
          class="flex flex-col items-center justify-center gap-3 py-8 text-center"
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementVisibility } from '@vueuse/core'
import type {
  EarningsSummaryContent,
  InsiderSummaryContent,
} from '~/types/api-models'
import { AI_SUMMARY_TOKEN_COST } from '~/config/tokenCosts'

// Inline AI analysis — one per card (per-instance state, no slideover).
// Not unlocked → a centered "Generate" button (premium-gated; 402 inline).
// Unlocked or just generated → an "AI analýza" accordion, open by default,
// with the content GET-loaded lazily (free) when the card scrolls into view.
const props = defineProps<{
  kind: 'earnings' | 'insider'
  id: string
  available: boolean
  unlocked: boolean
  // Flip the row's (and, for insider, all same-day rows') unlocked flag on success.
  markUnlocked?: () => void
}>()

const api = useAiSummaryApi()
const premiumGate = usePremiumGate()
const tokenBalance = useTokenBalance()

const rootRef = ref<HTMLElement | null>(null)
const visible = useElementVisibility(rootRef)

const status = ref<'idle' | 'loading' | 'error'>('idle')
const mode = ref<'view' | 'generate'>('view')
const content = ref<EarningsSummaryContent | InsiderSummaryContent | null>(null)
const insufficientTokens = ref<{ balance: number, required: number } | null>(null)
const open = ref(true)

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = error as { response?: { status?: number }, statusCode?: number }
  return candidate.response?.status ?? candidate.statusCode
}

async function view() {
  mode.value = 'view'
  status.value = 'loading'
  insufficientTokens.value = null
  try {
    content.value = props.kind === 'earnings'
      ? await api.getEarnings(props.id)
      : await api.getInsider(props.id)
    status.value = 'idle'
  } catch {
    status.value = 'error'
  }
}

async function generate() {
  if (!premiumGate.requirePremium()) return
  mode.value = 'generate'
  status.value = 'loading'
  insufficientTokens.value = null
  try {
    content.value = props.kind === 'earnings'
      ? await api.generateEarnings(props.id)
      : await api.generateInsider(props.id)
    status.value = 'idle'
    props.markUnlocked?.()
    tokenBalance.refresh()
  } catch (caughtError) {
    if (getErrorStatus(caughtError) === 402) {
      const body = (caughtError as { data?: { balance?: number, required?: number } }).data
      insufficientTokens.value = {
        balance: body?.balance ?? 0,
        required: body?.required ?? AI_SUMMARY_TOKEN_COST,
      }
      status.value = 'idle'
      tokenBalance.refresh()
      return
    }
    status.value = 'error'
  }
}

function retry() {
  return mode.value === 'view' ? view() : generate()
}

// Lazy free GET for already-unlocked summaries — only when the card is in view.
watch(
  visible,
  isVisible => {
    if (isVisible && props.unlocked && status.value === 'idle' && !content.value) {
      view()
    }
  },
  { immediate: true },
)
</script>
