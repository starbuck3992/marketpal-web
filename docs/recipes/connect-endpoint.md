# Recipe: Consume a new BE endpoint

End-to-end walkthrough for wiring a new MarketPal API endpoint into the FE. Example: `GET /stocks/{ticker}/foo`.

> Read first if unfamiliar:
> - [docs/principles/api-integration.md](../principles/api-integration.md)
> - [app/composables/CLAUDE.md](../../app/composables/CLAUDE.md)
> - The BE integration doc for the feature (`marketpal-api/docs/frontend/<feature>.md`) — it is the contract.

## Steps

### 1. Add the response types

`app/types/api-models.ts` — one interface per response shape, nullability copied honestly from the BE doc (lazy/backfilled enrichment fields are optional):

```ts
export interface FooItem {
  date: string
  period: string
  fiscalYear: number
  value: number | null // nullable when the endpoint supports ?properties=
}
```

Constants (enum-like string unions) live next to the interfaces (`export const FOO_KIND = { ... } as const`).

### 2. Write the composable

Financial time-series endpoint → use `useFinancialFetch<T>` (see [add-data-composable](add-data-composable.md)).

Anything else → the `$api` pattern with the SSR guard and requestId guard:

```ts
export function useFoo(ticker: Ref<string>) {
  const { $api } = useNuxtApp()
  const data = ref<FooItem[]>([])
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  let requestId = 0

  async function fetchFoo() {
    if (import.meta.server) return
    if (!ticker.value) return
    const currentRequestId = ++requestId
    status.value = 'pending'
    try {
      const response = await $api<FooItem[]>(`/stocks/${ticker.value}/foo`)
      if (currentRequestId !== requestId) return // drop out-of-order responses
      data.value = response
      status.value = 'success'
    } catch (error) {
      if (currentRequestId !== requestId) return
      status.value = 'error'
    }
  }

  watch(ticker, fetchFoo, { immediate: true })
  return { data, status, refresh: fetchFoo }
}
```

- Array params go comma-separated (`?tickers=AAPL,MSFT`) — the BE binder splits them.
- A scoped-resource **404 is a recovery path, not an empty state** ([api-integration §2](../principles/api-integration.md)).
- Batched/shared lookups → shared `useState` cache keyed per item (pattern: `useInsiderPriceCache`).

### 3. Render through the ladder

Skeleton (`pending` **and** `idle`) → `ErrorState :retry` → content → `EmptyState`. See [architecture §8](../principles/architecture.md).

### 4. Verify

Dev server (`nuxt-dev`, port 3333) → exercise the view; check the network tab for the exact request shape; check console for errors; verify the empty and error branches (e.g. by tweaking the path temporarily).

## Update documentation

- Root `CLAUDE.md` → **API Endpoints** table (+ **Type Models** table for new interfaces).
- The touched module's nested `CLAUDE.md` if a new pattern/gotcha appeared.
