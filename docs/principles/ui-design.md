# UI & Design Principles

The design system, chart rules, and visual conventions. Any visual change follows these.
Applies to: coding agent + reviewer + humans.

Siblings: [architecture](architecture.md) · [localization](localization.md) · [code-review](code-review.md)

---

## 1. Colors — tokens only, never hex in templates

Brand colors (defined once in `app/assets/css/main.css`):

| Token | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#1B4AAE` | Brand blue, buttons, links |
| **Success** | `#10B981` | Positive changes |
| **Warning** | `#F59E0B` | Caution states |
| **Error** | `#EF4444` | Negative changes, errors |
| **Neutral** | zinc scale | Backgrounds, borders, muted text |

- In templates use the token classes (`text-success`, `bg-error-100`, `bg-elevated`, `text-muted`, `text-highlighted`) — **never hardcode hex**. Outlook/sentiment badges: `bg-success-100` / `bg-error-100` / `bg-elevated`.

Chart palette (defined in `useChartTheme`):

| Key | Hex | Used for |
|-----|-----|----------|
| primary | `#93B5E1` | Revenue, Total Assets, Operating CF |
| secondary | `#7ECBA1` | Net Income, Gross Margin |
| tertiary | `#C4A8E0` | Operating Margin, Financing CF |
| negative | `#F2A8A8` | Total Liabilities, Investing CF |
| neutral | `#F2CB7F` | Net Margin |

## 2. Charts — ECharts via DeferredChart

- Charts are **ECharts** (`nuxt-echarts`, SVG renderer), rendered through `DeferredChart.vue` (`<DeferredChart :option height />`, lazy via IntersectionObserver). Build the `ECOption` object directly.
- **A chart type MUST be registered** in `nuxt.config.ts ▸ echarts.charts` (and components in `echarts.components`) or it fails typecheck **and** silently won't render (`PieChart` was added for the sector donut this way).
- **Use the global `ECOption` type unqualified — do NOT `import { ECOption } from 'echarts'`** (broken import; it's a global from nuxt-echarts).
- Chart transitions: 300–600 ms.

## 3. Page-header convention

- Content pages: wrapper `p-4 sm:p-6`; header block `mb-4 sm:mb-6` with `h1.text-2xl sm:text-3xl font-bold text-highlighted tracking-tight` + subtitle `p.text-sm text-muted mt-1` (see calendar / compare / investors / glossary).
- Narrow "focused" pages (usage, pricing): keep `mx-auto max-w-* px-4 py-8 sm:py-12` wrappers but share the same h1 typography.

## 4. Custom CSS utilities (in `main.css`)

| Utility | Purpose |
|---------|---------|
| `bg-base` / `from-base` | `var(--ui-bg)` theme-aware background / gradient |
| `animate-fade-in` | 0.4s ease-out fadeIn |
| `animate-pulse-slow` | 3s pulse |
| `scrollbar-hide` | Hides scrollbars cross-browser |

## 5. Typography & components

- Font: **Inter** (fallback Public Sans, ui-sans-serif, system-ui).
- UI library: **@nuxt/ui** — dashboard shell (`UDashboardGroup/Panel/Navbar/Search`), general (`UButton`, `UIcon`, `UTabs`, `UPopover`, `USkeleton`, `UTable`, `UPagination`, `UBreadcrumb`…). Prefer a @nuxt/ui component over a hand-rolled one.
- `UTable` row select handler takes **two args**: `@select="(event, row) => …"`.

## 6. Formatting values

- All number/date formatting goes through `useFormatters` (Intl + Luxon) — hardcoded `'en-US'` (see [localization](localization.md)).
- **`'--'` for null/undefined** — never `NaN`, `undefined`, or a fake `0`. Insider `price`/`transactionValue` of `0` is real data (RSU/award/gift): render the category badge + share count, **never "$0"**. Earnings surprise `null` → "—", never "0%".
- Metric labels mirror the stock-detail tabs (hardcoded English in `config/reportMetrics.ts` etc.) — the stock detail is the source of truth for any metric name. YoY renders a bare colored `+X%` (no "YoY" prefix).
- Percent-shape rules (×100 or not) per data source: see [api-integration.md](api-integration.md) §4.

## 7. Skeletons & perception

- Loading skeletons are **content-aligned** — mimic the layout they replace (`TabSkeleton`, investor `GridSkeleton`/`ListSkeleton`/`DetailSkeleton`), not a generic spinner.
- Heavy below-the-fold content loads **lazily per card** via `useElementVisibility` (earnings metric grids, insider charts) — never fire N requests on page load for rows the user hasn't scrolled to.

## 8. Responsive

- Tables on `lg+`, cards on mobile where the pattern exists (watchlist, portfolio). Column hiding via each column's `meta.class` (`hidden md:table-cell`); pin identity columns (`column-pinning: { left: ['stock'] }`).
- Verify layout changes at mobile (~375px), tablet (768px), desktop (1280px+) in the preview before reporting done.

## 9. Review checklist for visual changes

- [ ] No hardcoded hex / no new one-off colors.
- [ ] All strings through i18n, both locales.
- [ ] Ladder states all render (skeleton → error → content → empty).
- [ ] New chart type registered in `nuxt.config.ts`.
- [ ] Component tag carries its folder prefix.
- [ ] Mobile viewport checked.
