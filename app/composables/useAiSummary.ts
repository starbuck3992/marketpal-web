import type {
  EarningsSummaryContent,
  InsiderSummaryContent,
  SentimentDirection,
} from '~/types/api-models'
import { AI_SUMMARY_TOKEN_COST } from '~/config/tokenCosts'

type AiSummaryKind = 'earnings' | 'insider'
type AiSummaryContent = EarningsSummaryContent | InsiderSummaryContent

interface OpenParams {
  kind: AiSummaryKind
  id: string
  // Display label (ticker) shown in the slideover header.
  ticker: string
  // Row flags driving the flow (see the §7 flag table).
  unlocked: boolean
  available: boolean
  // Called after a successful unlock/generate so the caller can flip the row's
  // (and, for insider, all same-day rows') `aiSummaryUnlocked` flag.
  onUnlocked?: () => void
}

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = error as { response?: { status?: number }, statusCode?: number }
  return candidate.response?.status ?? candidate.statusCode
}

// Singleton orchestration for the AI summary slideover. Buttons across the
// dashboard call `open()`; one <DashboardAiSummarySlideover> (mounted in the
// dashboard layout) renders the shared state.
//
// Access model: "View" of an already-unlocked summary is a free GET. Generate /
// unlock is premium-gated client-side — free users get the upgrade modal and we
// never hit the BE. A premium user out of tokens hits 402, surfaced inline.
export function useAiSummary() {
  const api = useAiSummaryApi()
  const premiumGate = usePremiumGate()
  const tokenBalance = useTokenBalance()

  const isOpen = useState('ai-summary-open', () => false)
  const kind = useState<AiSummaryKind>('ai-summary-kind', () => 'earnings')
  const ticker = useState('ai-summary-ticker', () => '')
  const mode = useState<'view' | 'generate'>('ai-summary-mode', () => 'view')
  const currentId = useState('ai-summary-id', () => '')
  const content = useState<AiSummaryContent | null>('ai-summary-content', () => null)
  const status = useState<'idle' | 'loading' | 'error'>('ai-summary-status', () => 'idle')
  const insufficientTokens = useState<{ balance: number, required: number } | null>(
    'ai-summary-insufficient',
    () => null,
  )
  const onUnlocked = useState<(() => void) | null>('ai-summary-on-unlocked', () => null)

  // Earnings carry `outlook`, insider carry `sentiment` — both Bullish/Bearish/
  // Neutral. Normalize to one value for the SentimentBadge.
  const verdict = computed<SentimentDirection | null>(() => {
    if (!content.value) return null
    return 'outlook' in content.value ? content.value.outlook : content.value.sentiment
  })

  async function view() {
    status.value = 'loading'
    insufficientTokens.value = null
    try {
      content.value = kind.value === 'earnings'
        ? await api.getEarnings(currentId.value)
        : await api.getInsider(currentId.value)
      status.value = 'idle'
    } catch {
      // A 404 here means "not actually unlocked / missing" — show retry.
      status.value = 'error'
    }
  }

  async function generateOrUnlock() {
    status.value = 'loading'
    insufficientTokens.value = null
    try {
      content.value = kind.value === 'earnings'
        ? await api.generateEarnings(currentId.value)
        : await api.generateInsider(currentId.value)
      status.value = 'idle'
      onUnlocked.value?.()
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

  async function open(params: OpenParams) {
    kind.value = params.kind
    currentId.value = params.id
    ticker.value = params.ticker
    onUnlocked.value = params.onUnlocked ?? null
    content.value = null
    insufficientTokens.value = null
    status.value = 'idle'

    if (params.unlocked) {
      mode.value = 'view'
      isOpen.value = true
      await view()
      return
    }

    // Generate / unlock is premium-only. Free users see the upgrade modal and
    // the slideover never opens (no BE request).
    if (!premiumGate.requirePremium()) return
    mode.value = 'generate'
    isOpen.value = true
    await generateOrUnlock()
  }

  function retry() {
    return mode.value === 'view' ? view() : generateOrUnlock()
  }

  function close() {
    isOpen.value = false
  }

  return {
    isOpen,
    kind,
    ticker,
    mode,
    content,
    status,
    insufficientTokens,
    verdict,
    tokenBalance,
    open,
    retry,
    close,
  }
}
