---
name: review
description: Review the current branch's diff against the MarketPal FE engineering constitution (docs/principles/code-review.md) — composable/fetch conventions, SSR guards, reuse, design tokens, i18n parity, data-shape rules, security. Use when the user types /review or asks for a code review of the work in progress before merge.
---

# /review — constitution-based code review

Reviews the current branch's changes against `docs/principles/`, before the human commits/merges to `development`. This is the reviewer step of [`docs/principles/feature-workflow.md`](../../../docs/principles/feature-workflow.md). (This project-local `/review` — branch diff vs the constitution — takes precedence over any global `/review` GitHub-PR skill.)

## How to run it
Launch the **marketpal-fe-reviewer** subagent (Agent tool, `subagent_type: "marketpal-fe-reviewer"`) so the review runs in a fresh, adversarial context. Give it:
- the diff — `git diff development...HEAD` (and `--stat` for the file list)
- the instruction to follow `docs/principles/code-review.md`, treating the sibling principle docs + nested CLAUDE.md files as the source of truth.

(If a subagent isn't available, run the review yourself following `docs/principles/code-review.md`.)

## What the review must do
Per `code-review.md`: **be adversarial** (try to refute each finding), **verify every claim against the code** before reporting, assign **severity** (critical / high / medium / low / nit) with a concrete fix, and dedupe. Cover the checklist dimensions:
- architecture & composables (SSR guards / `server: false`, state ladder incl. `idle`, requestId guard, `toRef` props, 404 ≠ empty)
- reuse (did they reinvent an existing composable/component?)
- UI / design tokens (no hardcoded hex, ECharts registration, component auto-import prefix, `'--'` and no-fake-zero rules)
- localization (key parity cs/en, no hardcoded strings outside the documented exceptions)
- API contracts & data shape (×100 rules, `data: null` guards, unstable ids, full-replace PUT, 402 vs 429, premium pre-flight)
- security (no secrets/PII in code or logs, no authed SSR fetches)
- TypeScript (types in `api-models.ts`, honest nullability, no new lint/typecheck errors from the diff — the repo baseline is NOT clean, pre-existing errors are not findings)
- process (no unauthorized commits, no Claude signatures, docs rider done, no `npm run format` artifacts)

## Output + action
- Present the **confirmed** findings grouped by severity (a clean review with no confirmed issues is a valid, common result — say so plainly; don't invent findings).
- Offer to fix the high/medium ones with the user's OK, then re-run the verify gate (lint + typecheck on touched files).
- Leave the commit and merge to the human.
