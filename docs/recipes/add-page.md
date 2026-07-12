# Recipe: Add a new page

End-to-end walkthrough for a new content page. Example: `/foo`.

> Read first if unfamiliar:
> - [docs/principles/architecture.md](../principles/architecture.md)
> - [docs/principles/ui-design.md](../principles/ui-design.md)
> - [docs/principles/localization.md](../principles/localization.md)

## Steps

### 1. Decide the rendering mode

- Page shows authed (JWT) data → **must be `ssr: false`**: add the route to `nitro.routeRules` in `nuxt.config.ts` (existing entries: `/stocks/**`, `/dashboard/**`, `/portfolio`, `/investors/**`).
- Public marketing page → SSR fine, `landing` layout.

### 2. Create the page

`app/pages/foo.vue` (kebab-case; `[param].vue` for dynamic segments):

```vue
<script setup lang="ts">
const { t } = useI18n()
const { data, status, error, refresh } = useFooData()
</script>

<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">{{ t('foo.title') }}</h1>
      <p class="text-sm text-muted mt-1">{{ t('foo.subtitle') }}</p>
    </div>

    <TabSkeleton v-if="status === 'pending' || status === 'idle'" />
    <ErrorState v-else-if="error" :retry="refresh" />
    <div v-else-if="data?.length"><!-- content --></div>
    <EmptyState v-else />
  </div>
</template>
```

- Page-header convention is mandatory ([ui-design §3](../principles/ui-design.md)). Narrow "focused" pages (usage/pricing style) use the `mx-auto max-w-*` wrapper instead.
- On an `ssr: false` page the ladder MUST treat `idle` like `pending` — otherwise the first client frame flashes an error/empty state.

### 3. i18n keys

Add `foo.title`, `foo.subtitle`, and every other string to **both** `i18n/locales/cs.json` and `en.json`.

### 4. Navigation

Wire the entry point (sidebar/navbar/link from another page) — a page nobody can reach isn't shipped.

### 5. Verify

Dev server → the page renders all ladder states; hard-refresh an `ssr: false` route shows a skeleton (no error flash / hydration warning); mobile viewport checked.

## Update documentation

- Root `CLAUDE.md` → **Project Structure** tree (+ endpoint/type tables if the page consumes new API surface).
