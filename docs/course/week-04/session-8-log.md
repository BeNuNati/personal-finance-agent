# Session 8 log: Personal Finance Agent

Summary lives in `C:\Projects\ai-course\week-04\session-08.md`.

## Files
- `server/tools/filter-expenses.ts` (shared `filterSchema` and `applyFilter`)
- `server/tools/statistics.ts`
- `server/tools/aggregate-expenses.ts`
- `server/agent/index.ts`

## Decisions
- Three self-contained tools, each takes the filter params (hint 1).
- "last month" = previous calendar month (November 2025). The README is inconsistent on this.
- Anomaly threshold = 2 std devs, measured: thresholds 1 to 2 give median dining 81.16, above 2 do not.
- Empty result returns `value: null`, not 0.
- Tool loop via `stopWhen: stepCountIs(5)`. Memory keeps full `response.messages`.

## Validation (today = 2025-12-30)
- Groceries last month 288.75, dining mean 161.16, dining median without outliers 81.16, category breakdown for November: all match.
- Median groceries over $50: 91.41 (Nov) vs 149.54 (Oct) by our definition; README shows 60.70 vs 91.41 (Dec vs Nov).

## Limits
- With 3 expenses per month, outliers cannot be detected at threshold 2.
- Conversation memory grows unbounded.
