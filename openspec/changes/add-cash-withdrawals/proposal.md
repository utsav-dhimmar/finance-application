# Proposal

## Why

Money pulled out of a bank account as cash (an ATM withdrawal) is neither income nor an expense — it is a movement between the user's own holdings, and only the later cash purchase is an expense. Today the app has no way to record or measure that movement: unless the user happens to create a cash account themselves and thinks to use the generic "New transfer" dialog, the only workaround is recording the withdrawal as an expense, which corrupts expense totals and category breakdowns. The user cannot answer "how much cash did I withdraw this month?" from anywhere in the app.

## What Changes

- Add **cash withdrawal** as a first-class flow built on the existing transfer capability: a cash withdrawal is a transfer whose source is a non-cash account and whose destination is a cash-type account. No new ledger record type — withdrawals are stored, lifecycle-managed, and displayed exactly like transfers, and they keep the transfer guarantees (atomic two-sided balance effect, never income or expense, never categorized).
- Add a dedicated **"Withdraw cash"** dialog in the web UI that records such a transfer: amount, date, source account, and optional notes, with the destination fixed to the user's cash account. If the user has no active cash account, the flow offers to create one inline (name "Cash", type cash, zero opening balance) through the existing account endpoint, so a withdrawal can always be recorded.
- Add a **"Cash withdrawn"** measurement to the reporting period overview: the period's total of non-deleted transfers into cash-type accounts from non-cash sources, surfaced alongside income, expenses, and net cash flow on the dashboard.
- Spending the withdrawn cash afterwards continues to flow through the normal expense flow unchanged; this change touches no expense or income behavior.

## Capabilities

### New Capabilities

None — withdrawal recording composes the existing `transfers` capability (unchanged requirements); measurement belongs to `reporting`; the flow belongs to `web-ui`.

### Modified Capabilities

- `reporting`: add a requirement that the period overview measures total cash withdrawn (transfers into cash-type accounts from non-cash sources) with the same lifecycle inclusion rules as other reporting, without touching the income/expense exclusion of transfers.
- `web-ui`: add requirements for the withdraw-cash dialog (fixed cash destination, inline creation of a missing cash account, distinct entry point) and for displaying the period's cash-withdrawn total in the overview.

## Impact

- **`packages/schemas`** — `reports.ts`: add `cashWithdrawnMinor` to `reportSummaryResponseSchema`.
- **`apps/api`** — reporting: a new aggregation query summing non-deleted transfers joined to account types (destination cash, source non-cash) over the period bounds; report service and OpenAPI route schema updated. No database migration: transfers and account types already exist.
- **`packages/api-client`** — typed client picks up the new response field from the shared schema; no endpoint changes.
- **`apps/web`** — new withdraw-cash dialog component and entry points (transactions page toolbar next to "New transfer", account card action); dashboard overview shows the cash-withdrawn total.
- **Specs** — deltas to `reporting` and `web-ui`; `transfers` and `accounts` requirements are unchanged.
