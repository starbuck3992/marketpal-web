# Asana Card Template (the contract)

What a feature card must contain for the `/feature` pipeline to consume it reliably.
Applies to: humans (write cards) + the coding agent (parses the pasted content).

> **Intake is manual in this repo.** The Asana MCP is not connected to the MarketPal workspace here — the human copies the card description (+ relevant comments) into the chat when running `/feature`. The single biggest lever for reliable AI is a **consistent card template**: a card that follows the template below can go straight to `/feature`; a thin card triggers a round of clarifying questions first.

---

## 1. The template

Every card headed for `/feature` has this in its **description**:

```
Type: Feature | Bug | Chore | Spike     ·     Layer: FE | Both

## Goal
As a <user>, I want <capability> so that <value>.   (one sentence)

## Requirements
- <acceptance criterion — observable, testable in the UI>
- <…>

## API contract
- <BE endpoints consumed, or "existing data only">
- <link to marketpal-api/docs/frontend/<feature>.md if the BE shipped an integration doc>

## Constraints / non-goals
- <what NOT to do; design/perf limits; premium gating; explicitly out of scope>

## Open questions
- (the AI fills this; you answer before the architecture gate)
```

Rules:
- **Goal + Requirements are mandatory.** Without them `/feature` stops and asks.
- **Requirements** are acceptance criteria, not a solution design — describe the *what*; the architecture gate settles the *how*.
- **API contract**: when the BE work landed first, its `docs/frontend/<feature>.md` **is** the contract — paste the link (or the doc content) into the chat; the agent reads the markdown, not the C#.
- **Open questions** starts empty; the agent fills it and hands you a copy-pasteable block to mirror onto the card.

## 2. Worked example (a good card)

**Title:** Dashboard 13F filings strip
**Type:** Feature · **Layer:** FE

```
## Goal
As a dashboard user, I want a "new 13F filings" strip so that I see when a tracked investor files.

## Requirements
- Strip on the dashboard overview showing the latest filings (investor, quarter, filed date).
- Each item deep-links to the investor detail; opening marks it read (same pattern as earnings/insider highlights).
- Empty state when there are no filings; skeleton on first load.

## API contract
- GET /dashboard/filings/highlights?limit= → InvestorFilingHighlight[]
- POST/DELETE /dashboard/filings/read (body { ids })
- See the BE integration doc for the filings strip (pasted below / linked on the card).

## Constraints / non-goals
- Reuse useDashboardRead / ReadToggle — no new read-marker plumbing.
- No pagination in this card; highlights limit only.

## Open questions
-
```

## 3. How the agent uses the card

- **Intake** (`/feature`): parses the five sections from the pasted content; a missing section = an open question.
- **Clarify**: asks everything at once; gives the human the questions as a block to paste back onto the card.
- **Handoff**: gives the human a paste-back block (branch, what shipped, follow-ups) for the card comment.

---

Cross-links: [feature-workflow.md](feature-workflow.md) (the loop) · [README.md](README.md).
