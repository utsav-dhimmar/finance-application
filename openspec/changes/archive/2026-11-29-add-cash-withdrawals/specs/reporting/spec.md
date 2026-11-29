# Spec Delta

## ADDED Requirements

### Requirement: Cash withdrawn measurement in the overview

The overview SHALL report the period's total cash withdrawn: the sum of amounts of non-deleted transfers whose destination account is a cash-type account and whose source account is a non-cash-type account, inside the same inclusive period bounds as the other totals. This total SHALL be reported separately from income and expenses and SHALL NOT change income, expense, net cash flow, or category totals.

#### Scenario: Withdrawals counted
- **WHEN** a bank account was transferred to a cash-type account twice within the period
- **THEN** the overview shows the sum of both amounts as the period's cash withdrawn

#### Scenario: Cash-to-cash movements not counted
- **WHEN** a transfer's source account is also a cash-type account
- **THEN** that transfer does not change the cash-withdrawn total

#### Scenario: Cash deposits not counted
- **WHEN** a transfer moves money from a cash-type account into a bank or wallet account
- **THEN** that transfer does not change the cash-withdrawn total

#### Scenario: Archived withdrawals still count
- **WHEN** a cash withdrawal transfer is archived
- **THEN** the period's cash-withdrawn total still includes it

#### Scenario: Deleted withdrawals leave the total
- **WHEN** a cash withdrawal transfer is soft-deleted
- **THEN** the period's cash-withdrawn total no longer includes it

#### Scenario: Withdrawals never income or expense
- **WHEN** cash withdrawal transfers exist in the period
- **THEN** income, expense, net cash flow, and category totals are unchanged by them

#### Scenario: Account lifecycle does not erase history
- **WHEN** an account involved in a cash withdrawal is later archived or deleted
- **THEN** the period's cash-withdrawn total still includes that withdrawal, resolved by account reference

#### Scenario: Empty period shows zero
- **WHEN** no qualifying transfers exist in the period
- **THEN** the overview reports a cash-withdrawn total of zero
