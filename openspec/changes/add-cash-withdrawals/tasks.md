# Tasks

## 1. Shared contracts (`packages/schemas`)

- [x] 1.1 Add `cashWithdrawnMinor` (integer) to `reportSummaryResponseSchema` in `src/reports.ts` with a comment defining it as non-deleted transfers into cash-type accounts from non-cash sources over the period bounds. Verify the package typechecks and the field infers on `ReportSummaryResponse` — `pnpm --filter @finance-application/schemas typecheck`.

## 2. Reporting aggregation (`apps/api`)

- [x] 2.1 Add `sumCashWithdrawnInRange(userId, from, to)` to `src/repositories/transfer-repository.ts`: integer sum of `amountMinor` over the user's transfers with `status IN ('active','archived')` and `date BETWEEN from AND to`, joined to accounts twice, keeping `destination.type = 'cash'` and `source.type != 'cash'`. Verify with repository integration tests: withdrawal counted, cash-to-cash excluded, deposit excluded, archived counted, deleted excluded, boundary dates counted once, cross-user isolation, empty zero — `pnpm --filter @finance-application/api test`.
- [x] 2.2 Extend `ReportServiceDeps` in `src/services/report-service.ts` with the new query seam member and include `cashWithdrawnMinor` in the summary value. Verify with service unit tests using an in-memory seam model (zero fill, passes bounds through untouched) — `pnpm --filter @finance-application/api test`.
- [x] 2.3 Update the OpenAPI response schema in `src/schemas/reports.ts` so `GET /api/reports/summary` documents `cashWithdrawnMinor`. Verify the docs test includes the field and route contract tests cover a summary containing it — `pnpm --filter @finance-application/api test`.

## 3. Withdraw-cash dialog (`apps/web`)

- [x] 3.1 Create `src/components/transfers/withdraw-cash-dialog.tsx` following `transfer-form-dialog.tsx`: source combobox limited to active non-cash accounts, destination fixed to the first active cash-type account, same transfer form schema, money formatting, error mapping, and reset-on-dismiss. Verify with component tests (renders fields, validation errors, successful create calls `useCreateTransfer` with the cash account as destination) — `pnpm --filter @finance-application/web test`.
- [x] 3.2 Implement the missing-destination step in the dialog: when no active cash-type account exists, show the inline create form prefilled with name "Cash", type cash, opening balance 0, submitted via `useCreateAccount`; on success proceed to the withdrawal form; on failure show the account-creation error inline; on decline create nothing. Verify with component tests for each path — `pnpm --filter @finance-application/web test`.
- [x] 3.3 Add the "Withdraw cash" outline button to the transactions page toolbar next to "New transfer", wired to the dialog. Verify with a render test that the action opens the dialog — `pnpm --filter @finance-application/web test`.

## 4. Overview measurement display (`apps/web`)

- [x] 4.1 Surface `cashWithdrawnMinor` in the dashboard overview alongside income, expense, and net cash flow, formatted with the shared money formatter and tabular numerals. Verify with render tests (value shown, zero shown as zero) — `pnpm --filter @finance-application/web test`.

## 5. Integration verification

- [x] 5.1 Run the full monorepo gates and confirm all pass: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`; confirm the OpenAPI document validates via the API docs test. Then exercise end-to-end in route tests: record a withdrawal (transfer into a cash account) and confirm `GET /api/reports/summary` reports it in `cashWithdrawnMinor` while income, expense, and net cash flow stay unchanged.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
