# Watchlist Weekly Report — FE Design (MVP)

**Datum:** 2026-05-11
**Branch:** Generate-Watchlist-Report
**Status:** Schváleno k implementaci

## Cíl

Přidat na detail watchlistu sekci s týdenním reportem. Report generuje backend (`POST /reports/watchlist/{id}/weekly`) přes Claude — vrací textový summary celého týdne, "significant" akcie s headline / drivers / outlook / watch points, a quietStocks. FE report **jen renderuje + dohledává metadata akcií** přes bulk endpoint.

## Co BE poskytuje (dáno, neměníme)

| Endpoint | Účel |
|---|---|
| `POST /reports/watchlist/{id}/weekly` | Generování pro minulý ukončený týden (Po–Ne), idempotentní per týden |
| `GET /reports/watchlist/{id}` | Historie reportů (`ReportSummary[]`) |
| `GET /reports/{id}` | Detail reportu (`{ type, content }`) |
| `GET /stocks?tickers=AAPL,MSFT,…` | Bulk metadata pro tickery z reportu |

POST výsledky:
- `201 Created` → fresh report
- `200 OK` → report pro stejný týden už existoval
- `400 BadRequest` → watchlist je prázdný
- `404 NotFound` → watchlist neexistuje / není uživatele

Datový model viz `app/types/api-models.ts` — `WatchlistWeeklyReport`, `StockReportItem`, `ReportSummary`, `GetReportResponse`, `GenerateWatchlistReportResponse`, `ReportType`.

## Co MVP **nedělá**

- ❌ ON/OFF toggle (přijde s billingem, zatím jen `Generate now`)
- ❌ Country pie chart, sector pie chart, characteristic — to není v `WatchlistWeekly` reportu
- ❌ Persistování collapsed/expanded stavu mezi refreshi (default collapsed)
- ❌ Filter / search v historii reportů
- ❌ BE změny

## UX

### Umístění

Sekce **pod** grid/table view v `app/pages/watchlist.vue`, uvnitř `v-else` bloku (= pouze když má watchlist alespoň 1 akcii). Když má watchlist 0 akcií, sekce se nezobrazí vůbec — eliminuje 400 BadRequest case.

### Layout (skica)

```
┌─ watchlist.vue ────────────────────────────────────────┐
│  [Watchlist selector]   [Add] [View ▣⏞] [⋮]            │
│  Stock cards grid / table  (existující)                │
│  ────────────────────────────────────────────────────  │
│  ▾ Týdenní report   [Týden 20.–26. dub 2026 ▾]         │
│                                       [🪄 Vygenerovat] │
│                                                        │
│  Souhrn týdne                                          │
│  LMT was the week's biggest loser, plunging 11.67%…    │
│                                                        │
│  Významné pohyby                                       │
│  ┌─ AMZN +6.33% Bullish ─────────────────────────────┐ │
│  │ [logo] AMZN Amazon.com Inc.       +6.33%  Bullish │ │
│  │ Amazon surged 6.33% as a $25B Anthropic…          │ │
│  │ Co hnalo pohyb                                    │ │
│  │ • Announced investment of up to $25B…             │ │
│  │ • Meta signed a landmark agreement…               │ │
│  │ Co sledovat                                       │ │
│  │ • Q1 earnings April 29 — AWS revenue growth…      │ │
│  └───────────────────────────────────────────────────┘ │
│  …další stock cards plnou šíří, jedna pod druhou       │
│                                                        │
│  Klidný týden                                          │
│  [GOOGL] [PEP] [COMP]                                  │
└────────────────────────────────────────────────────────┘
```

### Stavy

| Stav | UI |
|---|---|
| **Section collapsed** (default) | Jen header s nadpisem + dropdown historie + Generate button. Caret `i-lucide-chevron-down`. Žádné API calls — lazy fetch jen při rozbalení. |
| **Section expanded, žádný report v historii** | `ReportPlaceholder.vue` — `EmptyState` styl: ikona, nadpis "Vygeneruj svůj první týdenní report", popis + 3 bullety co user dostane (Souhrn / Pohyby / Co sledovat), velký CTA button "Vygenerovat první report". |
| **Section expanded, generuje se** | Header — button `disabled` se spinnerem (`i-lucide-loader-2 animate-spin`), text "Generuje se…". Content area — `ReportSkeleton.vue` (skeleton summary box + 3 placeholder stock cards). |
| **Section expanded, report existuje** | `ReportSummary` (souhrn) + `ReportStockCard[]` (významné pohyby) + `ReportQuietList` (klidné akcie chipy). |
| **Section expanded, report je stub** (BE vrátil `stocks: []`) | `ReportStubState.vue` — ikona klidu (`i-lucide-coffee`), "Klidný týden", "Žádné významné události.". `summary` z BE zobrazit pod tím jako menší text. |
| **Section expanded, error** | `ErrorState` (existující komponenta) s `retry` callbackem na poslední operaci. |

### Generate Now button

- **Vždy viditelný** vedle dropdown historie (i když je sekce collapsed — uživatel nemusí klikat 2× pro vygenerování).
- **Disabled když nejnovější report je už za "minulý ukončený týden"** (FE počítá Po–Ne) + tooltip "Pro tento týden už report máš".
- **Enabled** když: žádný report neexistuje, NEBO nejnovější je starší než minulý ukončený týden.
- Po úspěšném POST → toast `useToast().add({ title: 'Nový report vygenerován', color: 'success' })`.
- POST je idempotent → 200 i 201 se zachází stejně, jen render.

### Historie (dropdown)

- Položky `Týden 20.–26. dub 2026` v sestupném pořadí (nejnovější nahoře).
- Klik → fetch `GET /reports/{id}` → zobrazit. Aktuálně vybraná položka označená.
- Pokud žádná historie → dropdown skrytý.
- Žádný delete, filter, pagination — BE jich zatím vrací málo per watchlist.

### Klikatelnost

- **Celá stock card** nereaguje na klik.
- **Ticker + logo nahoře v card** → `NuxtLink :to="\`/stocks/${ticker}\`"`.
- **Quiet stocks chipy** → klikatelné na `/stocks/{ticker}`.

### Barvy (z existujícího app.config + main.css)

| Element | Třída |
|---|---|
| Bullish badge | `bg-success-100 text-success-700 dark:bg-success-900 dark:text-success-300` |
| Bearish badge | `bg-error-100 text-error-700 dark:bg-error-900 dark:text-error-300` |
| Neutral badge | `bg-elevated text-muted` |
| Positive priceChangePct | `text-success-600 dark:text-success-400` (jako `WatchlistCard.changeTextClass`) |
| Negative priceChangePct | `text-error-600 dark:text-error-400` |
| Quiet stock chip | `bg-default px-3 py-1.5 rounded-full text-xs font-semibold` (jako price chip ve `WatchlistCard`) |
| Card kontejner | `rounded-xl bg-elevated` (jako `WatchlistCard`) |

### Date formátování

`useFormatters.formatDate(iso)` z `useFormatters.ts` (Luxon, locale `cs`). Default `{ day: 'numeric', month: 'short', year: 'numeric' }` → `"26. dub 2026"`. Pro range `Týden 20. – 26. dub 2026` — interpolace v i18n.

## Struktura kódu

### Komponenty (`app/components/watchlist/report/`)

```
app/components/watchlist/report/
├── Section.vue              ← root container; props watchlistId, tickers
├── Summary.vue              ← intro paragraph (souhrn týdne)
├── StockCard.vue            ← jedna significant akcie (logo, ticker, name, priceChangePct, outlook, headline, drivers, watchPoints)
├── OutlookBadge.vue         ← pill chip pro Bullish/Bearish/Neutral
├── HistoryDropdown.vue      ← výběr reportu z historie
├── QuietList.vue            ← řada chipů s tickery
├── Placeholder.vue          ← empty state (nikdy negeneroval)
├── StubState.vue            ← klidný týden state
└── Skeleton.vue             ← loading state (summary + 3 cards skeleton)
```

Použití v `watchlist.vue`:

```vue
<WatchlistReportSection
  :watchlist-id="selected.id"
  :tickers="tickers"
/>
```

### Composables

```
app/composables/
├── useWatchlistReport.ts        ← state + orchestrace (přes store)
└── useWatchlistReportApi.ts     ← raw API calls
```

#### `useWatchlistReportApi.ts`

Pouze API volání, žádný state. Vrací funkce:

```ts
export function useWatchlistReportApi() {
  async function listHistory(watchlistId: string): Promise<ReportSummary[]>
  async function getReport(reportId: string): Promise<GetReportResponse>
  async function generateWeekly(watchlistId: string): Promise<GenerateWatchlistReportResponse>
  async function fetchStockSummaries(tickers: string[]): Promise<StockSummary[]>
  return { listHistory, getReport, generateWeekly, fetchStockSummaries }
}
```

Použije existující `$api` / `useAPI` helper (stejně jako v `useWatchlists`).

#### `useWatchlistReport.ts`

State + orchestrace nad Pinia store. Vrací reactive state + akce per watchlistId.

```ts
export function useWatchlistReport(watchlistId: Ref<string>) {
  const store = useWatchlistReportStore()
  const api = useWatchlistReportApi()

  // Reactive view of this watchlist's state in store
  const history = computed(() => store.historyByWatchlistId[watchlistId.value] ?? [])
  const selectedReportId = computed(() => store.selectedReportIdByWatchlistId[watchlistId.value] ?? null)
  const selectedReport = computed(() => /* lookup from cache */)
  const metadata = computed(() => store.metadataByTicker)
  const loading = ref(false)
  const generating = ref(false)
  const error = ref<Error | null>(null)

  // Computed helpers
  const latestReport = computed(...)
  const canGenerateThisWeek = computed(...)  // false když je latest report pro minulý týden
  const significantStocks = computed(...)    // selectedReport.content.stocks + metadata join
  const quietTickers = computed(...)         // selectedReport.content.quietStocks
  const isStub = computed(...)               // selectedReport.content.stocks.length === 0 && quietStocks.length > 0

  async function ensureLoaded() {/* lazy: list history → load latest detail → fetch metadata */}
  async function selectReport(reportId: string) {/* fetch detail + metadata if needed */}
  async function generate() {/* POST + toast + refresh history + auto-select new */}

  return { history, selectedReport, latestReport, canGenerateThisWeek, significantStocks, quietTickers, isStub, loading, generating, error, ensureLoaded, selectReport, generate }
}
```

#### Pinia store `stores/watchlistReport.ts`

```ts
export const useWatchlistReportStore = defineStore('watchlistReport', () => {
  // Per-watchlist cache
  const historyByWatchlistId = ref<Record<string, ReportSummary[]>>({})
  const selectedReportIdByWatchlistId = ref<Record<string, string | null>>({})

  // Global cache (report can be from any watchlist)
  const reportById = ref<Record<string, WatchlistWeeklyReport>>({})
  const metadataByTicker = ref<Record<string, StockSummary>>({})

  function setHistory(watchlistId: string, items: ReportSummary[]) {…}
  function setSelected(watchlistId: string, reportId: string | null) {…}
  function setReport(id: string, content: WatchlistWeeklyReport) {…}
  function mergeMetadata(summaries: StockSummary[]) {…}

  return { historyByWatchlistId, selectedReportIdByWatchlistId, reportById, metadataByTicker,
           setHistory, setSelected, setReport, mergeMetadata }
})
```

In-memory only — žádná persistence. Session reset = znovu fetch.

### Datový tok

```
Section expanded poprvé:
  ensureLoaded()
    └─ listHistory(watchlistId) → store.setHistory
       ├─ pokud history.length === 0 → render <Placeholder> + Generate button
       └─ pokud history.length > 0:
          └─ getReport(latest.id) → store.setReport + store.setSelected(latest.id)
             └─ fetchStockSummaries(tickers from report) → store.mergeMetadata
                └─ render <Summary> + <StockCard[]> + <QuietList>

Generate now click:
  generating = true; button disabled + spinner; content area shows <Skeleton>
  generate() → POST → response.report
    └─ store.setReport(response.id, response.report)
    └─ store.setSelected(watchlistId, response.id)
    └─ refresh listHistory (insert at top)
    └─ fetchStockSummaries(tickers) → store.mergeMetadata
  generating = false; toast.success
```

Bulk metadata fetch je **smart**: před voláním filtruje tickery, které už jsou v `store.metadataByTicker`. Když user přepne mezi reporty stejných stocks, žádný refetch.

### i18n (`i18n/locales/cs.json`)

Pod existující `watchlist.*`:

```json
"watchlist": {
  "...": "...",
  "report": {
    "title": "Týdenní report",
    "weekOf": "Týden {start} – {end}",
    "generate": "Vygenerovat report",
    "generating": "Generuje se…",
    "alreadyGenerated": "Pro tento týden už report máš",
    "history": "Historie",
    "placeholder": {
      "title": "Vygeneruj svůj první týdenní report",
      "description": "Týdenní report ti shrne, co se ve tvém watchlistu dělo:",
      "bullets": {
        "summary": "Souhrn klíčových událostí",
        "moves": "Pohyby cen a co je hnalo",
        "watch": "Co sledovat dál"
      },
      "cta": "Vygenerovat první report"
    },
    "summary": "Souhrn týdne",
    "stocks": "Významné pohyby",
    "drivers": "Co hnalo pohyb",
    "watchPoints": "Co sledovat",
    "quietStocks": "Klidný týden",
    "stub": {
      "title": "Klidný týden",
      "description": "Žádné významné události v tomto týdnu."
    },
    "outlook": {
      "bullish": "Bullish",
      "bearish": "Bearish",
      "neutral": "Neutral"
    },
    "toast": {
      "generated": "Nový report vygenerován"
    },
    "error": {
      "generic": "Generování se nepodařilo. Zkus to znovu.",
      "notFound": "Watchlist nebyl nalezen."
    }
  }
}
```

## Implementační plán (kroky)

1. **Pinia store** `stores/watchlistReport.ts` — typy + setters + cache.
2. **Composable** `useWatchlistReportApi.ts` — raw fetch funkce.
3. **Composable** `useWatchlistReport.ts` — state + orchestrace + `canGenerateThisWeek` logika.
4. **i18n** `cs.json` — přidat `watchlist.report.*` klíče.
5. **Komponenty** (po jedné, bottom-up):
   - `OutlookBadge.vue` (atomická, snadná)
   - `Skeleton.vue`
   - `Placeholder.vue` (postaveno na `EmptyState`)
   - `StubState.vue`
   - `Summary.vue`
   - `StockCard.vue` (nejvíc obsahu)
   - `QuietList.vue`
   - `HistoryDropdown.vue` (UPopover pattern jako WatchlistSelector)
   - `Section.vue` (root, skládá vše dohromady, řídí lazy fetch)
6. **Integrace** v `app/pages/watchlist.vue` — vložení `<WatchlistReportSection>` pod grid/table.
7. **Verifikace** v browseru — preview server, otestovat: placeholder, generate flow (mock BE odpověď?), expand/collapse, dropdown historie, stub state, error retry.

## Dokumentace

Po implementaci aktualizovat `CLAUDE.md`:
- Project Structure → přidat nový subfolder `app/components/watchlist/report/` a soubory
- Endpoints Consumed → vyznačit `/reports/...` jako "consumed in WatchlistReportSection"
- Stores → přidat `useWatchlistReportStore`
- What Is Not Yet Built → odebrat "weekly report rendering" pokud tam je / přidat "ON/OFF toggle pro reporty (čeká na billing)"
