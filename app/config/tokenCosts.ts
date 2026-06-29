// Mirrors the BE `TokenCosts` constants
// (marketpal-api/src/MarketPal.Application/Common/TokenCosts.cs). There is no
// endpoint that exposes per-feature cost up front, so the FE hardcodes it to
// label the unlock/generate actions. The 402 response's `required` field stays
// the source of truth at charge time — keep this value in sync with the BE.
//
// Earnings and insider AI summaries currently cost the same.
export const AI_SUMMARY_TOKEN_COST = 20
