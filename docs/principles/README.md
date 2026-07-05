# MarketPal FE Engineering Principles (the "constitution")

The decision rules every change to this repo follows. **Both the AI coding agent and the AI reviewer load the relevant docs here**, and humans use them as the source of truth for "how we build things." These are terse MUST / SHOULD / NEVER rules — the reference data (endpoint tables, type models, project tree) lives in the [root CLAUDE.md](../../CLAUDE.md), and module-specific conventions live in the nested `CLAUDE.md` files these docs link to (never duplicate).

## The docs

| Doc | Read it when… |
|---|---|
| [architecture.md](architecture.md) | Adding a page/composable/component; anything about data flow, state, SSR, error-state ladders, naming |
| [ui-design.md](ui-design.md) | Any visual change — colors, typography, page headers, charts (ECharts registration), formatters |
| [localization.md](localization.md) | Any user-facing string; the en/cs rules and the "app is English-only" nuance |
| [api-integration.md](api-integration.md) | Consuming a BE endpoint — interceptor behavior, error codes, data-shape gotchas, premium gating |
| [code-review.md](code-review.md) | Reviewing a diff — the reviewer's playbook + checklist |
| [feature-workflow.md](feature-workflow.md) | The end-to-end loop: Asana card intake → clarify → build → review → handoff |
| [asana-card-template.md](asana-card-template.md) | Writing (or reading) the feature card the pipeline consumes |

Module conventions (nested CLAUDE.md, auto-loaded when working in the directory):
[composables](../../app/composables/CLAUDE.md) · [dashboard components](../../app/components/dashboard/CLAUDE.md) · [investor components](../../app/components/investor/CLAUDE.md) · [watchlist components](../../app/components/watchlist/CLAUDE.md)

Recipes (worked examples of the rules): [connect-endpoint](../recipes/connect-endpoint.md) · [add-page](../recipes/add-page.md) · [add-data-composable](../recipes/add-data-composable.md) · [add-stock-tab](../recipes/add-stock-tab.md)

## How the pipeline uses these

1. **`/feature`** (builder) loads [feature-workflow.md](feature-workflow.md) + the docs relevant to the change, implements per the rules. Intake is manual: the user pastes the Asana card content (template: [asana-card-template.md](asana-card-template.md)).
2. **`brainstorming`** turns a vague idea into a design doc under `docs/plans/` before `/feature` runs.
3. **`/review`** (reviewer) runs [code-review.md](code-review.md) via the `marketpal-fe-reviewer` agent, which treats the other docs as source-of-truth.

*(The skills live under `.claude/skills/` and are versioned in the repo. Note: this repo's `/review` — constitution-based branch review — takes precedence over any global `/review` GitHub-PR skill when working in this project.)*

## Hard rules (repeated in every doc, collected here)

- **Branch**: every task starts on a fresh `feature/<slug>` (or `fix/…`, `chore/…`) branch off a **freshly-pulled** `development`. Never work on `development` directly.
- **Commits**: the agent **NEVER commits or pushes without an explicit instruction from the human**. It stops at a clean working tree + a proposed commit message. No Claude signature or `Co-Authored-By` line, ever.
- **Human gates**: architecture approval (before any code) and merge are human decisions. Never skip either.
- **Verification baseline**: the repo is **not** typecheck/lint clean. Verify only that **your** files add no new errors (`npm run lint` on touched paths; check `npx nuxi typecheck` output for your files only). **NEVER run `npm run format`** on `.ts`/`.vue` — there is no Prettier config and its defaults fight the ESLint stylistic rules (`semi: false`, single quotes). Use `npm run lint:fix`.
- **i18n parity**: every user-facing string goes through i18n, added to **both** `i18n/locales/cs.json` and `en.json` in the same change. See [localization.md](localization.md).
- **Code style**: comments in English; no abbreviated variable names (even in lambdas — `item`, not `i`; `investor`, not `inv`).
- **Preview verification**: UI changes are verified in the running app (preview tools / dev server) before being reported done — never "should work".

## Documentation-maintenance rider (MANDATORY)

A change is not done until the docs it invalidates are updated **in the same branch**:

- [ ] Root `CLAUDE.md` — API Endpoints table / Type Models table / Project Structure / "What Is Not Yet Built" updated for what shipped.
- [ ] The touched module's nested `CLAUDE.md` updated if a pattern/convention/gotcha changed.
- [ ] The relevant principle doc **and** recipe updated if the canonical "how to do X" flow changed — they must not drift.
- [ ] New gotcha discovered → the relevant doc's gotcha section.

## Keeping this current

When a rule changes, update the principle doc **and** the nested `CLAUDE.md` it distills — they must not drift. If you find code that violates a rule here, that's a refactor candidate, not a reason to weaken the rule.
