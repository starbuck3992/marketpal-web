<template>
  <div>
    <!-- Trigger — generates (or views, if unlocked) on click; no teaser -->
    <div
      v-if="!started"
      class="flex justify-center"
    >
      <UButton
        color="primary"
        size="lg"
        :icon="unlocked ? 'i-lucide-eye' : 'i-lucide-sparkles'"
        class="cursor-pointer"
        @click="start"
      >
        {{ unlocked ? $t('dashboard.ai.view') : $t('dashboard.ai.generate', { n: AI_SUMMARY_TOKEN_COST }) }}
      </UButton>
    </div>

    <!-- Loading (generation can take a while) -->
    <div
      v-else-if="status === 'loading'"
      class="flex flex-col items-center justify-center gap-3 py-12 text-center"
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
    <DashboardAiSummaryContent
      v-else-if="content"
      :content="content"
    />
  </div>
</template>

<script setup lang="ts">
import type {
  EarningsSummaryContent,
  InsiderSummaryContent,
} from '~/types/api-models'
import { AI_SUMMARY_TOKEN_COST } from '~/config/tokenCosts'

// Inline AI analysis — one per card (per-instance state, no slideover). The
// trigger button reveals the analysis: "View" of an already-unlocked summary is
// a free GET; otherwise it generates (premium-gated; a premium user out of
// tokens hits 402). There is no teaser — the click generates directly.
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

const started = ref(false)
const status = ref<'idle' | 'loading' | 'error'>('idle')
const mode = ref<'view' | 'generate'>('view')
const content = ref<EarningsSummaryContent | InsiderSummaryContent | null>(null)
const insufficientTokens = ref<{ balance: number, required: number } | null>(null)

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
    // 404 here means "not actually unlocked / missing" — show retry.
    status.value = 'error'
  }
}

async function generate() {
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

// Trigger click: free users are gated here (modal), so generation never fires
// for them; premium users expand straight into loading → content.
function start() {
  if (!props.unlocked && !premiumGate.requirePremium()) return
  started.value = true
  if (props.unlocked) view()
  else generate()
}

function retry() {
  return mode.value === 'view' ? view() : generate()
}
</script>
