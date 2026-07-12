---
name: feature
description: Build an FE feature end-to-end from an Asana card — the user pastes the card content, you ask every clarifying question, get architecture approval, then implement on a new branch following docs/principles. Use when the user types /feature or asks to start/build a feature from an Asana task/card.
---

# /feature — Asana card → built branch

Drives a feature from a pasted Asana card to a built, verified branch, following the MarketPal FE engineering constitution in `docs/principles/`. The human approves the architecture; you do the rest — **except committing**. This is the Intake → Clarify → Build stretch of [`docs/principles/feature-workflow.md`](../../../docs/principles/feature-workflow.md).

**Argument:** optionally the pasted card content. If none was given, ask for it.

## Step 0 — Load the rules
Read `docs/principles/README.md`, then `feature-workflow.md`, then only the docs relevant to this card:
- new BE endpoint consumed → `api-integration.md` + the BE integration doc (`marketpal-api/docs/frontend/<feature>.md` — ask for it or read it from the sibling repo; it is the contract)
- new page / composable / component structure → `architecture.md`
- anything visual → `ui-design.md`
- any user-facing string → `localization.md`
- working in `app/composables/`, `app/components/dashboard/`, `app/components/investor/`, or `app/components/watchlist/` → that directory's nested `CLAUDE.md`

## Step 1 — Intake (manual — no Asana MCP here)
Ask the user to paste the card content (description + relevant comments) if they haven't. Parse the template from `docs/principles/asana-card-template.md`: **Goal**, **Requirements**, **API contract**, **Constraints / non-goals**, **Open questions**. If the card is thin or off-template, note exactly what's missing — a missing section is an open question, never something to invent.

## Step 2 — Clarify (do NOT skip)
List every ambiguity, undecided detail, and unstated assumption. Ask the user all of them at once (AskUserQuestion). Also hand the user the questions as a copy-pasteable block so they can mirror them onto the Asana card. Resolve everything before designing. For a vague/greenfield idea, suggest running `brainstorming` first (design doc in `docs/plans/`).

## Step 3 — Architecture approval gate (HUMAN)
Present a short plan: pages/components/composables touched or created, the data flow (which composable pattern), reuse decisions (grep `app/composables/` + shared components **before** proposing anything new), new i18n keys, `ssr: false` routeRules impact, premium/token gating, new types in `api-models.ts`. **Wait for the user's explicit approval. Do not write code before approval.**

## Step 4 — Branch
Start from a freshly-pulled `development` — **always pull the newest remote changes first**:
```
git checkout development
git pull                        # fast-forward BEFORE branching
git checkout -b feature/<slug>  # slug = kebab-case from the card Goal
```
Never work on `development` directly.

## Step 5 — Build + verify
Implement per the approved plan and the principle docs:
- reuse before writing (`architecture.md` §1); follow the composable + tab patterns; state ladder with `idle`-as-`pending` on client-only pages
- every user-facing string in **both** `cs.json` and `en.json`
- comments in English; no abbreviated variable names (even in lambdas)
- **Verify gate**: `npm run lint` clean for touched files (`npm run lint:fix` for autofixables); typecheck adds no new errors attributable to your files (the repo baseline is NOT clean — don't chase pre-existing errors, don't claim a global pass). **NEVER `npm run format`** on `.ts`/`.vue`.
- **Preview-verify** in the running app (dev server `nuxt-dev`, port 3333): states render, console clean, mobile if layout changed.

## Step 6 — Hand off (NO COMMIT)
- Run the documentation rider: root `CLAUDE.md` tables, nested `CLAUDE.md`, principles/recipes if a canonical flow changed.
- Report what was built and how it was verified. Recommend **`/review`** next.
- Provide a paste-back block for the Asana card (branch, what changed, follow-ups).
- Propose clean single-line commit message(s) matching the repo history style — **but do NOT `git commit` or `git push`; wait for the user's explicit instruction.** Never add a Claude signature or `Co-Authored-By` line.
