# Code Review Playbook

The reviewer's operating manual — how to review MarketPal FE changes and exactly what to look for.
Applies to: coding agent + reviewer + humans.

> This drives the `/review` command and the `marketpal-fe-reviewer` agent. It is the checklist; the **sibling principle docs and nested CLAUDE.md files are the source of truth** for each rule's rationale. When you flag something, cite the sibling doc + the real file, don't re-explain it here.
>
> Siblings: [architecture](architecture.md) · [ui-design](ui-design.md) · [localization](localization.md) · [api-integration](api-integration.md) · [feature-workflow](feature-workflow.md)
> Nested: [composables/CLAUDE.md](../../app/composables/CLAUDE.md) · [dashboard/CLAUDE.md](../../app/components/dashboard/CLAUDE.md) · [investor/CLAUDE.md](../../app/components/investor/CLAUDE.md) · [watchlist/CLAUDE.md](../../app/components/watchlist/CLAUDE.md)

---

## 1. How to review — the discipline

The review is only as good as its signal-to-noise. A false positive costs more than a missed nit, because it trains everyone to ignore you. Follow this loop for **every** finding.

### The adversarial loop (MUST)

1. **Form the hypothesis** — "this is a bug / a violation."
2. **Try to REFUTE it.** Actively look for the reason it's actually fine: a guard earlier in the composable, an existing `import.meta.server` return, a shared cache that already dedups, a locale key that does exist in the other file. Open the file and read it — do not reason from the diff alone.
3. **Confirm against the code.** `grep`/read the real definition. Cite the exact `path:line` and the real composable/component name. If you cannot point at the line, you do not have a finding.
4. **Only then report.** If step 2 refuted it, drop it silently.

### Hard rules

- NEVER report an unverified claim. "This might…" without a confirmed line is noise — cut it.
- NEVER invent a composable, component, or convention. If you assert "use `useXyz`", it MUST exist in `app/composables/` (grep it first).
- **Dedupe.** One finding per root cause, even if it recurs in five files — list occurrences under one item.
- **Scope to the diff.** Review what changed and what the change breaks. Pre-existing issues in untouched code → mention at most once as "pre-existing, out of scope." Remember the repo baseline is **not** typecheck/lint clean — a pre-existing error is not a finding.
- Acknowledge nothing you didn't check.

### Severity (assign one per finding)

| Severity | Meaning | Examples |
|---|---|---|
| **critical** | Data leak, broken auth handling, or a page that crashes/white-screens in prod | Secrets/tokens logged or committed; authed fetch running during SSR and leaking into the payload; unguarded `data.foo` throwing on the null path |
| **high** | Wrong results or broken UX on a main path | 404 treated as empty state (user's data silently "disappears"); ×100 applied to an already-0–100 percent; stale out-of-order response overwriting fresh data (missing requestId guard); component tag missing its folder prefix (silently renders nothing); unregistered ECharts type |
| **medium** | Works now, will bite later | Missing i18n key in one locale; per-card fetch where a shared cache exists; `toRef` skipped (reactivity lost on prop change); state ladder missing the `idle` branch on an `ssr:false` page; duplicated logic that has a composable |
| **low** | Minor correctness/clarity | `'--'` fallback missing on one formatter call; abbreviated variable names; nullable dishonesty in a local type |
| **nit** | Style/preference | Wording, ordering. Prefix `nit:`. Never blocking. |

Report critical/high first. If a change is clean, say so plainly — do not manufacture findings to look thorough.

---

## 2. MarketPal FE checklist — by dimension

### 2.1 Architecture & composables → [architecture.md](architecture.md) · [composables/CLAUDE.md](../../app/composables/CLAUDE.md)

- [ ] **Authed fetch on the server.** Any new `$api`/`useLazyFetch` call: is `server: false` set, or `if (import.meta.server) return` guarding an imperative fetch? A new authed page: is it in the `ssr: false` routeRules? → **high.**
- [ ] **State ladder wrong or incomplete.** Skeleton → ErrorState (`:retry`) → content → EmptyState, in that order; `idle` treated like `pending` on client-only pages. → **medium/high.**
- [ ] **Missing requestId guard** on a composable that refetches on rapid input changes → out-of-order responses clobber fresh data. → **high.**
- [ ] **Raw prop passed to a composable** instead of `toRef(props, 'key')` → reactivity lost. → **medium.**
- [ ] **Wrong state home.** New Pinia store for single-page state, or copy-pasted `useState` where a local ref suffices. → **low/medium.**
- [ ] **404 conflated with empty** — a scoped-resource 404 must recover/reset, not render EmptyState. → **high.** ([api-integration](api-integration.md) §2)

### 2.2 Reuse / DRY → [architecture.md](architecture.md) §1

- [ ] **Reinvented composable/component.** Grep before accepting new plumbing: read-markers (`useDashboardRead`/`ReadToggle`), price cache (`useInsiderPriceCache`), deep-link expand (`useDashboardExpand`), formatters (`useFormatters`/`useTtmFormat`), premium gate (`usePremiumGate`), quotes/TTM batches (`useStockQuotes`/`useStockTtm`), add-tickers dialog (`AddStockDialog`), sentiment pill (`SentimentBadge`). → **medium.**
- [ ] **Same logic pasted a third time** instead of extracted. → **medium.**

### 2.3 UI / design tokens → [ui-design.md](ui-design.md)

- [ ] **Hardcoded hex** or one-off colors instead of tokens. → **medium.**
- [ ] **New ECharts type not registered** in `nuxt.config.ts ▸ echarts.charts`, or `ECOption` imported from `'echarts'`. → **high** (silently doesn't render).
- [ ] **Component tag without its folder auto-import prefix** (`<ReportMetricsGrid>` instead of `<DashboardReportMetricsGrid>`) — renders nothing, no build error. → **high.**
- [ ] **Fake zeroes / NaN.** `'--'` for null; no "$0" on non-cash insider rows; surprise `null` → "—". → **medium.**
- [ ] **Page header off-convention**; sticky first table column broken; skeleton not content-aligned. → **low/medium.**
- [ ] **Eager fetch for below-fold cards** where the lazy `useElementVisibility` pattern applies. → **medium.**

### 2.4 Localization → [localization.md](localization.md)

- [ ] **Key missing in one locale file** (cs/en parity). → **medium.**
- [ ] **Hardcoded user-facing string** in a template (outside the documented exceptions: metric labels, portfolio English-in-both, glossary in-data, landing). → **medium.**
- [ ] **Formatting bypasses `useFormatters`** (locale drift). → **low.**

### 2.5 API contracts & data shape → [api-integration.md](api-integration.md)

- [ ] **×100 rule violated** — TTM ratios need it, investors percents must not get it. → **high** (wrong numbers rendered).
- [ ] **`data: null` / nullable field unguarded** on report-batch or enrichment fields (BE lazy/backfill fields stay null — the UI must degrade, not crash). → **high.**
- [ ] **Persisted unstable id** (earnings ids). → **high.**
- [ ] **Full-replace PUT sent partially** (watchlist metadata cleared server-side). → **high.**
- [ ] **402 vs 429 handled in the wrong place** (interceptor vs inline). → **medium.**
- [ ] **Premium action not pre-flighted** with `requirePremium()`. → **medium.**
- [ ] **New endpoint/type not added to the root CLAUDE.md tables.** → **low.**

### 2.6 Security & privacy

- [ ] **Secrets/tokens in code or logs.** No API keys, JWT contents, or user PII in `console.log`/committed files. → **critical.**
- [ ] **Auth data in SSR payload.** Authed responses must not be fetched during SSR (cookie-forwarded leak into HTML payload). → **critical/high.**
- [ ] **External links from user/API-fed URLs** get `rel="noopener"` (and validated origin where it matters). → **low/medium.**

### 2.7 TypeScript & types

- [ ] **API types live in `app/types/api-models.ts`** — new response shapes belong there, matching the BE doc's nullability honestly (BE-optional enrichment fields are optional here). → **medium.**
- [ ] **`any` / unsafe casts** papering over a shape mismatch. → **medium.**
- [ ] **New errors attributable to the diff** in lint/typecheck (baseline noise excluded). → **high.**

### 2.8 Process / hygiene → [feature-workflow.md](feature-workflow.md)

- [ ] **Agent committed without explicit instruction**, or a commit carries a Claude signature / `Co-Authored-By`. → **high** (process breach; must be amended before merge).
- [ ] **Docs rider skipped** — CLAUDE.md tables / nested CLAUDE.md / recipe not updated with a change that invalidates them. → **low/medium.**
- [ ] **`npm run format` artifacts** (semicolons, double quotes across untouched files). → **high** (revert; the repo has no Prettier config).

---

## 3. Reviewer output format

Report only confirmed issues, ordered by severity. Per finding:

```
[severity] path/to/File.vue:line — one-line problem statement
  Why it's wrong: <the concrete consequence — wrong number / silent no-render / data leak>
  Source of truth: <sibling doc §, or nested CLAUDE.md>
  Fix: <the minimal change>
```

- If the change is clean: say "No blocking issues" and list any nits separately.
- Do not restate the diff back to the author. Do not pad with generic praise.

---

## 4. Quick refute-first prompts (use before filing)

| You think… | Refute by checking… |
|---|---|
| "Fetches during SSR" | Is there `server: false` / `import.meta.server` guard? Is the route in the `ssr: false` routeRules? |
| "Missing i18n key" | Grep the key in **both** locale files — and is this one of the documented English-only exceptions? |
| "Wrong percent scale" | Which source is it — TTM ratio (×100) or investors 0–100 (no ×100)? Check `useTtmFormat` usage. |
| "Duplicate logic" | Does the named composable actually fit this call site exactly, or does it differ (source-agnostic vs shared state)? |
| "Unregistered chart" | Open `nuxt.config.ts ▸ echarts.charts` — is the type listed? |
| "Prefix missing" | Is the component actually in a subfolder, or a root-level component with no prefix? |
| "Unguarded null" | Is there a `v-if`/`?.`/ladder branch upstream that already guards it? |
