# Spec Delta

## ADDED Requirements

### Requirement: Withdraw cash dialog records withdrawals as transfers

The web UI SHALL provide a "Withdraw cash" dialog that records a cash withdrawal by creating a transfer from a user-selected non-cash active account to one of the user's active cash-type accounts, capturing an amount, a date, and optional notes, with the same validation and dismissal behavior as the transfer dialog.

#### Scenario: Withdrawal visible as a transfer
- **WHEN** a cash withdrawal is recorded through the dialog
- **THEN** it appears everywhere transfers appear, including both accounts' histories and the transfers list

#### Scenario: Recording a withdrawal
- **WHEN** the user submits a valid amount, date, and source account
- **THEN** a transfer is created with the cash account as destination, both account balances update atomically, and a success confirmation is shown

#### Scenario: Destination is the cash account
- **WHEN** the dialog opens and the user has at least one active cash-type account
- **THEN** the destination is fixed to a cash-type account and the source options list only non-cash active accounts

#### Scenario: Invalid input shows validation errors
- **WHEN** the user submits an amount that is missing, zero, negative, or malformed
- **THEN** the dialog shows field validation errors naming the field and creates nothing

### Requirement: Inline creation of a missing cash destination

When the user has no active cash-type account, the withdraw-cash flow SHALL offer to create one inline — default name "Cash", type cash, zero opening balance — through the ordinary account creation rules before a withdrawal can be submitted. Declining SHALL create nothing.

#### Scenario: Missing cash account offers inline creation
- **WHEN** the user opens the withdraw-cash dialog with no active cash-type account
- **THEN** the dialog offers creating a cash account prefilled with the default name and type

#### Scenario: Created account proceeds to the withdrawal form
- **WHEN** the user confirms inline creation with valid input
- **THEN** the cash account is created with a zero opening balance and the dialog proceeds with it as the fixed destination

#### Scenario: Declining creates nothing
- **WHEN** the user declines or dismisses the inline creation offer
- **THEN** no account and no transfer is created

#### Scenario: Creation conflicts surface inline
- **WHEN** inline creation fails ordinary account-creation validation, such as a case-insensitive name conflict
- **THEN** the dialog shows that error inline and nothing is created

### Requirement: Withdraw cash entry point

The web UI SHALL offer a clearly labeled "Withdraw cash" action alongside the "New transfer" action on the transactions page that opens the withdraw-cash dialog.

#### Scenario: Entry point next to transfer
- **WHEN** the user opens the recording actions on the transactions page
- **THEN** a "Withdraw cash" action is offered alongside "New transfer" and opens the withdraw-cash dialog

### Requirement: Overview displays cash withdrawn total

The dashboard overview SHALL display the selected period's cash-withdrawn total alongside income, expenses, and net cash flow.

#### Scenario: Overview shows cash withdrawn
- **WHEN** the user views the dashboard overview for a period with withdrawals
- **THEN** the period's cash-withdrawn total is displayed alongside the income, expense, and net cash flow figures

#### Scenario: Zero withdrawals display zero
- **WHEN** no cash was withdrawn in the selected period
- **THEN** the overview displays zero rather than hiding the figure
