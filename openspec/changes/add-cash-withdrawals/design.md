# Design

## Context

The ledger already has everything a withdrawal needs: accounts carry a `cash` type, and `transfers` move money between two of the user's accounts atomically, excluded from income/expense, with full lifecycle management (see `openspec/specs/transfers/spec.md`). What is missing is intent and measurement: nothing guarantees a cash destination exists, no UI names the withdrawal flow, and the report summary (`GET /api/reports/summary`, `packages/schemas/src/reports.ts`) aggregates transactions only — transfers are structurally absent from reporting.

## Goals / Non-Goals

**Goals:**

- Record a cash withdrawal with one purpose-built dialog that always has a valid cash destination.
- Measure the period's cash-withdrawn total server-side in the report summary.
- Keep withdrawals stored as ordinary transfers so every existing transfer behavior (history, filters, archive/trash, balance math) applies unchanged.

**Non-Goals:**

- No new ledger record type, table, or migration.
- No cash-deposit measurement (cash → bank); the generic transfer flow already records deposits.
- No change to transfer or account requirements, expense/income flows, or category behavior.
- No ATM-fee split or multi-leg withdrawal handling; a withdrawal is one transfer.

## Decisions

### D1: A withdrawal is a transfer, not a new record type

A cash withdrawal is stored as a transfer row whose destination account has type `cash` and whose source does not. Rejected alternative: a dedicated `withdrawals` table with its own endpoint — it would duplicate the entire transfer machinery (paired balance math, idempotent creation, archive/trash/restore/reassignment) and violate the no-duplicated-domain-logic rule. "Cash withdrawal" is a classification of an existing record derived from account types, not a new kind of record.

### D2: Measurement is a new aggregation in the reporting service

`reportSummaryResponseSchema` gains `cashWithdrawnMinor` (integer paise, same bounds as the other totals). The transfer repository gains `sumCashWithdrawnInRange(userId, from, to)`: `SUM(amountMinor)` over the user's transfers with `status IN ('active', 'archived')` and `date BETWEEN from AND to`, joined to `accounts` twice, keeping rows where `destination.type = 'cash'` and `source.type != 'cash'`. It follows the existing `sumTypeEffectsInRange` pattern (COALESCE, `Number()` conversion). The report service takes it through a new member on the `ReportServiceDeps` seam so unit tests substitute an in-memory model, matching the existing query-seam style. Rejected: computing the total client-side from the transfers list — pagination makes it incorrect and duplicates domain logic in the client.

### D3: The cash destination is ensured client-side from existing endpoints

The withdraw dialog checks `useAccounts("active")`: if no cash-type account exists, it first offers an inline create form prefilled with name "Cash", type cash, opening balance 0, submitted through the existing account-creation endpoint (`useCreateAccount`); on success the dialog proceeds with that account as the fixed destination. Rejected alternatives: auto-provisioning a cash account at registration plus a backfill migration for existing users (new backend behavior and migration risk for a benefit the dialog already delivers); a `POST /withdrawals` endpoint that silently ensures-and-creates (a hidden account-creation side effect inside transfer creation). The ensure step is UX orchestration over authoritative endpoints, not domain math; if a second client ever needs it, promote it to an explicit backend action then.

### D4: Dialog composition reuses the transfer form patterns

New `withdraw-cash-dialog.tsx` mirrors `transfer-form-dialog.tsx`: same zod transfer form schema, `ComboboxSelectField` for the source account only (options: active non-cash accounts), the destination rendered as a fixed labeled value (not a free combobox), same money input/formatting and error mapping, submitted via `useCreateTransfer` with a client UUIDv7. After a successful withdrawal, existing transfer/account/report query invalidation keys are reused so the dashboard stat updates. Entry point: a "Withdraw cash" outline button on the transactions page toolbar between "New transfer" and "Record transaction". The dashboard overview adds a "Cash withdrawn" figure alongside income/expense/net, fed by the new summary field.

## Risks / Trade-offs

- [Multiple cash accounts make "the" destination ambiguous] → The dialog fixes the first active cash-type account (deterministic order); the metric sums over all cash destinations so no withdrawal is ever unmeasured. The generic transfer dialog remains available for picking a specific cash account.
- [The inline-created "Cash" account is renamed, archived, or deleted later] → It is an ordinary account; the flow re-offers inline creation whenever no active cash account exists, and recorded withdrawals keep resolving by reference per the reporting requirement.
- [Cash deposits inflating the metric] → The aggregation requires a non-cash source and cash destination; the reverse direction never qualifies.
- [Report response shape change] → Strictly additive optional-safe field; OpenAPI document regenerated and validated by the existing docs test.
- [Money precision] → Aggregation stays in integer paise end to end; no floats introduced (display-only percent patterns unchanged).

## Migration Plan

No database migration. Deploy is additive: one new response field plus new UI. Rollback is a plain redeploy of the previous version; withdrawals already recorded remain valid transfers either way.
