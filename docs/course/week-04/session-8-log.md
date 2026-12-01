# Session 8 log: Personal Finance Agent

Summary lives in `C:\Projects\ai-course\week-04\session-08.md`.

## Files
- `server/tools/filter-expenses.ts` (shared `filterSchema` and `applyFilter`)
- `server/tools/statistics.ts`
- `server/tools/aggregate-expenses.ts`
- `server/agent/index.ts`

## Decisions
- Three self-contained tools, each takes the filter params (hint 1).
- "last month" = previous calendar month (November 2025), "this month" = December 2025.
- Anomaly threshold = 2 std devs, measured: thresholds 1 to 2 give median dining 81.16, above 2 do not.
- Empty result returns `value: null`, not 0.
- Tool loop via `stopWhen: stepCountIs(5)`. Memory keeps full `response.messages`.

## Validation (today = 2025-12-30)
- Groceries last month 288.75, dining mean 161.16, dining median without outliers 81.16, category breakdown for November: all match.
- Median groceries over $50, this month vs last month: 60.70 (Dec) vs 91.41 (Nov), matches the README.
- All 13 GUIDING_QUESTIONS run and answered correctly (2 needed a rerun after a Gemini quota error).

## Submission notes (mention when submitting)
- Date rule in the system prompt: today = 2025-12-30, last month = November 2025.
- Anomaly threshold 2 std devs, measured against the 81.16 target.
- Anomaly detection cannot flag anything in groups of about 3 expenses.
- Free Gemini quota can fail a burst of questions; retry after a minute.

## Limits
- With 3 expenses per month, outliers cannot be detected at threshold 2.
- Conversation memory grows unbounded.
