# Feature Workflow (the SOP loop)

The end-to-end standard operating procedure that ties intake, build, review, and handoff into one loop.
Applies to: coding agent + reviewer + humans.

Source docs (do not duplicate — link):
[README.md](README.md) (hard rules) ·
[architecture](architecture.md) · [ui-design](ui-design.md) · [localization](localization.md) · [api-integration](api-integration.md) · [code-review](code-review.md) · [asana-card-template](asana-card-template.md)
Recipes: [connect-endpoint](../recipes/connect-endpoint.md) · [add-page](../recipes/add-page.md) · [add-data-composable](../recipes/add-data-composable.md) · [add-stock-tab](../recipes/add-stock-tab.md)
BE contract precedent (what an integration doc looks like): `marketpal-api/docs/frontend/dashboard-portfolio-ai.md`

---

## 0. The loop at a glance

```
Intake (Asana card content pasted by the human)
  → Clarify (ask ALL open questions at once)
    → [HUMAN GATE] Architecture approval
      → Branch  feature/<slug>  off freshly-pulled  development
        → Build (per the principle docs + recipes)
          → Verify (lint + typecheck on touched files, preview verification)
            → Review (/review per code-review.md)
              → Handoff (summary the human pastes back to the Asana card
                         + proposed commit message — commit ONLY when asked)
                → [HUMAN GATE] human commits/merges
```

Two human gates: **architecture approval** (before any code) and **commit/merge** (after review). Everything between is agent-driven but stops at each gate.

---

## 1. Stage-by-stage

### Stage 1 — Intake  (`/feature`)
- **Asana is not connected via MCP in this repo — intake is manual.** Ask the human to paste the card content (description + relevant comments). The expected shape is the template in [asana-card-template.md](asana-card-template.md):

  | Section | What it feeds |
  |---|---|
  | **Goal** | the one-line "why"; the commit/PR summary |
  | **Requirements** | the acceptance checklist |
  | **API contract** | which BE endpoints/doc this consumes → route to [api-integration](api-integration.md); if the BE shipped an integration doc, read `marketpal-api/docs/frontend/<feature>.md` — it is the contract, don't reverse-engineer the C# |
  | **Constraints / non-goals** | perf, design, premium-gating, i18n rules to honor |
  | **Open questions** | MUST all be resolved in Stage 2 before the gate |

- If the pasted card is missing a section, treat it as an open question — do not invent it.

### Stage 2 — Clarify
- Ask **ALL** open questions in one pass (AskUserQuestion) — the card's *Open questions* plus anything ambiguous in Requirements/Constraints. NEVER start building with an unresolved question.
- Prefer decisions with a default: "I'll do X unless you say otherwise."
- Give the human the questions in a copy-pasteable block too, so they can mirror them onto the Asana card.
- For a vague/greenfield idea, run the `brainstorming` skill first and land a design doc in `docs/plans/YYYY-MM-DD-<topic>-design.md`; `/feature` then builds from that doc.

### Stage 3 — Architecture approval  `[HUMAN GATE]`
- Produce a short design: pages/components/composables touched or created, data flow (which composable pattern), new i18n keys, routeRules/SSR implications, reuse decisions (what existing composable/component covers this — check before proposing new code), premium/token gating — grounded in [architecture](architecture.md).
- **STOP.** A human MUST approve the design before any code is written. No branch, no code, until approval.

### Stage 4 — Branch
- `git checkout development && git pull` — **always pull the newest remote changes first**; never branch off a stale local `development`.
- `git checkout -b feature/<slug>` — `<slug>` is kebab-case derived from the card Goal.
- Base is **always `development`**, never `main`.

### Stage 5 — Build
- Implement per the approved plan + the principle docs. Route by change type:

  | Change type | Recipe | Principle |
  |---|---|---|
  | Consume a new BE endpoint | [connect-endpoint](../recipes/connect-endpoint.md) | [api-integration](api-integration.md) |
  | New page | [add-page](../recipes/add-page.md) | [architecture](architecture.md) · [ui-design](ui-design.md) |
  | New data composable | [add-data-composable](../recipes/add-data-composable.md) | [architecture](architecture.md) |
  | New stock-detail tab | [add-stock-tab](../recipes/add-stock-tab.md) | [architecture](architecture.md) |
- Reuse before writing: search `app/composables/` and `app/components/` for an existing implementation first (the Reuse & DRY rule in [architecture](architecture.md)).
- Every user-facing string → both locale files ([localization](localization.md)).
- Comments in English; no abbreviated variable names.

### Stage 6 — Verify gate
- `npm run lint` — zero **new** errors in touched files (`npm run lint:fix` for autofixables).
- Typecheck — zero **new** errors attributable to your files. The repo baseline is not clean; do not chase pre-existing errors, and do not claim "typecheck passes" globally.
- **NEVER `npm run format`** on `.ts`/`.vue`.
- **Preview verification**: run the dev server (`.claude/launch.json` → `nuxt-dev`, port 3333) and verify the change visually/behaviorally — console clean, states render (skeleton/error/empty/content), mobile viewport if layout changed.

### Stage 7 — Review  (`/review`)
- Run `/review`: the `marketpal-fe-reviewer` agent reviews `git diff development...HEAD` against [code-review.md](code-review.md).
- Fix confirmed high/medium findings on the same branch; re-run the verify gate after fixes.

### Stage 8 — Handoff
- Report: what was built, how it was verified, any follow-ups.
- Provide a short **paste-back block for the Asana card**: branch name, what changed, anything the reviewer flagged as follow-up.
- Propose commit message(s) — clean single line, imperative, matching the repo's history style (e.g. `Add earnings report detail + insider chart`). **Do NOT commit or push — wait for the human's explicit instruction.** No Claude signature / `Co-Authored-By`, ever.
- Run the documentation-maintenance rider ([README.md](README.md)) — CLAUDE.md tables, nested CLAUDE.md, principles/recipes.

### Stage 9 — Merge  `[HUMAN GATE]`
- The human commits (or asks the agent to), merges to `development`, and moves the Asana card. The agent does not merge.

---

## 2. HARD RULES (non-negotiable)

- **NEVER `git commit` or `git push` without an explicit instruction.** Agent write-access tops out at: edited working tree + proposed commit message. This overrides any workflow habit from other repos (the BE skill commits as it goes — this repo does not).
- **NEVER a Claude signature or `Co-Authored-By` line** in any commit the human does approve.
- **Branch off freshly-pulled `development`, target `development`.** `main` is release-only.
- **Human gates are blocking**: architecture approval (Stage 3) and commit/merge (Stage 9).
- **Verification honesty**: report lint/typecheck results scoped to your files; report preview verification with what was actually observed. Never "should work".

---

## 3. Slash commands driving the loop

| Command | Stage(s) | Does |
|---|---|---|
| `brainstorming` | pre-1 | Vague idea → validated design doc in `docs/plans/` |
| `/feature` | 1, 2, 3, 5, 6, 8 | Intake the pasted card, clarify, gate, build, verify, hand off |
| `/review` | 7 | Review the branch diff per [code-review.md](code-review.md) via `marketpal-fe-reviewer` |

> Until a command exists for a stage, run it manually to the same checklist. The commands are convenience wrappers over this SOP — the SOP is the source of truth.

---

## 4. Agent quick checklist

- [ ] Card content received and parsed; all open questions answered **before** design.
- [ ] Architecture approved by a human **before** code.
- [ ] Branch is `feature/<slug>` off freshly-pulled `development`.
- [ ] Lint + typecheck clean **for touched files**; preview-verified.
- [ ] i18n keys in both `cs.json` and `en.json`.
- [ ] `/review` run; high/medium findings fixed.
- [ ] Docs rider done (CLAUDE.md tables, nested CLAUDE.md, principles/recipes).
- [ ] Handoff block + proposed commit message delivered; **nothing committed without explicit approval**.
