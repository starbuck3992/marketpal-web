# Localization Principles

The en/cs rules — subtler than they look: the app UI is English-only, yet every string is i18n'd in two locales, and there's a separate server-side "report language".
Applies to: coding agent + reviewer + humans.

Siblings: [architecture](architecture.md) · [ui-design](ui-design.md)

---

## 1. The setup

- **Locales**: Czech (`cs`) and English (`en`) — `i18n/locales/cs.json` + `en.json`. **Keep both in sync**: every new key lands in both files in the same change.
- **Strategy**: `no_prefix` — no language prefix in URLs.
- **Usage**: `useI18n()` → `t('key')`; dot-notation nested keys (`stockDetail.tabs.financials`).
- **Meta templates** support placeholders: `{name}`, `{ticker}`, `{price}`, `{marketCap}`, `{sector}`, `{exchange}`.
- **All user-facing text goes through i18n** — never hardcode strings in templates (Czech or English).

## 2. The app is effectively English-only (for now)

- `defaultLocale: 'en'` + `detectBrowserLanguage: false` — browser language and the `i18n_redirected` cookie are ignored.
- `useFormatters`/`useTimeAgo` hardcode `'en-US'` and `calendar.vue` uses `'en'` — numbers (`$111.2B`, dot decimal, never `mld.`/`mil.`) and dates (`Apr 30, 2026`) are always English regardless of locale.
- `<UApp :locale="en">`; `htmlAttrs.lang: 'en'`.
- Czech remains only in `components/landing/*` + SEO `<head>` meta (marketing content — left as-is).

## 3. Report language ≠ UI language

- The Settings toggle calls `auth.setLanguage('en'|'cs')` → `PUT /auth/language` — a **server-side** preference the BE uses to localize AI reports/summaries (the FE sends no language param when generating). It does **not** call `setLocale`; the UI stays English.
- Read via `auth.language` (from `CurrentUser.language`; BE default `'cs'`).

## 4. Intentional exceptions

- **Portfolio is English in both locales** — its `portfolio.*` keys have **identical values in `cs.json` and `en.json`**, so the page reads English regardless of active locale. Don't reach for shared `watchlist.*` keys there.
- **Metric labels are hardcoded English** (not i18n) — `config/reportMetrics.ts`, `keyMetricsConfig.ts` etc. mirror the stock-detail tab labels (`Revenue`, `EPS (Diluted)`, `Free Cash Flow`, …). See [ui-design.md](ui-design.md) §6.
- **Glossary is bilingual in-data** — `app/data/glossary.ts` carries `definition` (cs) + `definitionEn` (+ `formula`/`formulaEn`, `example`/`exampleEn`); `glossary.vue` picks by locale and `useGlossarySearch` searches both languages.

## 5. Review checklist

- [ ] New key exists in **both** locale files.
- [ ] No hardcoded user-facing string in a template (except the documented exceptions above).
- [ ] Number/date rendering goes through `useFormatters`.
- [ ] A "language" feature request distinguishes UI locale vs report language before building.
