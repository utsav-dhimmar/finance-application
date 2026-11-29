# web-ui Specification

## Purpose

Defines the minimalist user interface design system, application shell, navigation, financial data presentation, and core page layouts across the personal finance web application.

## Requirements

### Requirement: Universal minimalist application shell and navigation

The web application SHALL render a persistent minimalist header navigation bar across both authenticated and unauthenticated views. When unauthenticated, the header displays the brand identity and navigation links to Home and Sign in. When authenticated on desktop viewports, the header displays the brand identity, navigation links to Dashboard and Accounts, the active user's identity, and a Sign out action. On compact and mobile viewports (< 768px), the header SHALL collapse navigation links into an accessible mobile menu control to prevent horizontal scrolling and layout wrapping.

#### Scenario: Unauthenticated header navigation
- **WHEN** an unauthenticated visitor navigates to any public page
- **THEN** the header displays the brand mark and links to the landing page and Sign in

#### Scenario: Authenticated header navigation
- **WHEN** an authenticated user views any application page
- **THEN** the header displays the brand mark, navigation links to Dashboard and Accounts, the user's email, and a Sign out button

#### Scenario: Compact and mobile viewport navigation
- **WHEN** an authenticated user views the application on a viewport narrower than 768px
- **THEN** the navigation links are accessible via a mobile menu control without causing header horizontal scrolling or layout wrapping

### Requirement: Minimalist landing page presentation

The landing page at `/` SHALL present a minimalist hero layout displaying the application's core value proposition, provide direct primary action buttons directing users to sign in or access their dashboard based on authentication state, and provide an understated system readiness indicator.

#### Scenario: Unauthenticated visitor landing experience
- **WHEN** an unauthenticated user visits `/`
- **THEN** the page displays a minimalist hero with headline, value proposition, and a call-to-action button to sign in

#### Scenario: Authenticated visitor landing experience
- **WHEN** an authenticated user visits `/`
- **THEN** the page displays a primary call-to-action button linking directly to the dashboard

### Requirement: Financial dashboard overview layout

The dashboard at `/dashboard` SHALL present a clean, minimalist financial hub for authenticated users, displaying summary cards for aggregated total balance across active accounts, active account count, quick navigation links to account management, and an empty state if no accounts exist.

#### Scenario: Authenticated user visits dashboard with active accounts
- **WHEN** an authenticated user with active accounts opens `/dashboard`
- **THEN** the page displays the combined balance card, active account count, and a quick link to manage accounts

#### Scenario: Authenticated user visits dashboard with no accounts
- **WHEN** an authenticated user with no accounts opens `/dashboard`
- **THEN** the page displays an empty state with zero balance and a prominent action to create an account

### Requirement: Accounts view and responsive card grid

The accounts page at `/accounts` SHALL organize accounts into a responsive grid using minimalist card presentation. Each card SHALL display the account name, account type badge, current balance formatted with tabular numerals, and contextual management actions to edit, archive, or delete.

#### Scenario: View active accounts list
- **WHEN** a user views the active accounts tab
- **THEN** each active account is presented as a minimalist card showing its name, type badge, tabular-numeral balance, and action triggers

#### Scenario: View empty account state
- **WHEN** a user views an account tab that contains no accounts
- **THEN** the view displays a clean, minimalist empty state explaining the tab's status and offering an action to create an account when on the active tab

### Requirement: Minimalist financial tabular currency typography

The web user interface SHALL format all monetary amounts using tabular numerals and consistent currency formatting so figures align cleanly across cards, summaries, and dialogs.

#### Scenario: Financial amounts formatted with tabular numerals
- **WHEN** any currency balance or monetary value is displayed in the user interface
- **THEN** the element renders with tabular numeral styling to maintain consistent digit alignment

### Requirement: Focused minimalist authentication views

The authentication routes at `/login` and `/register` SHALL present a distraction-free, centered minimalist card containing clean input fields, clear validation states, a primary submission action, and navigational links to switch between sign in and account registration.

#### Scenario: Login view presentation
- **WHEN** a user visits `/login`
- **THEN** the interface renders a centered minimalist card containing email and password inputs, submit button, and a link to register

#### Scenario: Registration view presentation
- **WHEN** a user visits `/register`
- **THEN** the interface renders a centered minimalist card containing registration fields, submit button, and a link to sign in

### Requirement: Responsive modal dialog viewport containment and scrolling

Modal dialogs and confirmation alert dialogs SHALL remain constrained within the visible viewport bounds across mobile devices and desktop display scaling. When dialog content or interactive forms exceed the available vertical space, the dialog container SHALL scroll vertically internally so that dialog titles, form inputs, and action buttons remain reachable and operable.

#### Scenario: Dialog opened on small screen or height-constrained viewport
- **WHEN** a user opens any form or detail dialog (including transaction, transfer, account, or category dialogs) on a mobile device or a height-constrained browser window
- **THEN** the dialog fits within the viewport with safe margins, does not clip off-screen, and enables internal vertical scrolling to access all fields and submission buttons

#### Scenario: Confirmation alert dialog on mobile viewport
- **WHEN** a user triggers a lifecycle confirmation alert dialog on a mobile device
- **THEN** the alert dialog is constrained to the screen width with appropriate padding and displays both cancel and confirm actions fully within the viewport

### Requirement: Responsive data table horizontal containment

Data tables displaying transactions, activities, and trash or archive records SHALL render inside dedicated horizontal scrolling containers that prevent wide multi-column tables from breaking the page width or causing whole-document horizontal scroll on mobile devices.

#### Scenario: Viewing data tables on mobile viewport
- **WHEN** a user views the transactions, archive, or trash table on a mobile viewport
- **THEN** the table scrolls horizontally within its card container while page layout, header, and filter controls remain stably aligned

### Requirement: Unified entity form dialog presentation and mode switching

The web user interface SHALL provide unified dialog components for creating and editing financial entities (accounts, categories, transactions, and transfers). The dialog SHALL dynamically adapt its title, default values, form submission action, and immutable field locks according to whether an entity is being created or edited, while maintaining viewport containment, clear validation feedback, and form reset on dismissal.

#### Scenario: Opening dialog in creation mode
- **WHEN** an authenticated user triggers the creation action for an account, category, transaction, or transfer
- **THEN** the dialog opens with create-specific title, default or empty form inputs, and a create submission button

#### Scenario: Opening dialog in edit mode
- **WHEN** an authenticated user triggers the edit action for an existing account, category, transaction, or transfer
- **THEN** the dialog opens pre-populated with the entity's current values, displays an edit-specific title, and provides a save submission button

#### Scenario: Locked field behavior during editing
- **WHEN** editing an entity that has restricted or locked fields (such as account type or opening balance after history exists)
- **THEN** the dialog preserves the existing field values and disables modifications to locked fields or highlights server conflict constraints inline

#### Scenario: Dialog dismissal resets form state
- **WHEN** the user closes or dismisses an entity form dialog without saving
- **THEN** form values, touched states, and root submission error alerts are reset cleanly for subsequent invocations

### Requirement: Searchable combobox selection for user-driven option lists

The web UI SHALL provide a searchable combobox for selection fields whose options are user-driven entity lists (accounts and categories): transaction form account and category, transfer form from/to account, recurring expense form account and category, and transaction list account and category filters. The combobox popup SHALL contain a text input that filters options as the user types. Fixed small option lists (transaction type, recurrence interval, currency) SHALL remain plain selects.

#### Scenario: Typing filters the option list

- **WHEN** the user types text into a combobox input
- **THEN** the option list narrows to options whose label matches the typed text case-insensitively

#### Scenario: Selecting an option from the combobox

- **WHEN** the user picks an option from the combobox popup
- **THEN** the field holds that single selection, the control displays the selected option's label, and the popup closes

#### Scenario: Combobox used for transaction form account and category

- **WHEN** the user opens the account or category field in the transaction form dialog
- **THEN** the popup contains a search input that filters the account or category options

#### Scenario: Combobox used for transfer form account fields

- **WHEN** the user opens the from-account or to-account field in the transfer form dialog
- **THEN** the popup contains a search input that filters the account options

#### Scenario: Combobox used for recurring expense account and category fields

- **WHEN** the user opens the account or category field in the recurring expense form
- **THEN** the popup contains a search input that filters the account or category options

#### Scenario: Transaction filters keep all-entries reset options

- **WHEN** the user opens the account or category filter combobox on the transaction list
- **THEN** "All accounts" or "All categories" remains selectable as the first option, and selecting it restores the unfiltered list

#### Scenario: Archived accounts remain selectable with a marker

- **WHEN** an account selection list includes archived accounts
- **THEN** archived accounts remain selectable and display an archived marker on their label

#### Scenario: Fixed small option lists stay plain selects

- **WHEN** the user opens the transaction type, recurrence interval, or currency preference control
- **THEN** a plain select without a search input is shown

#### Scenario: Keyboard operability

- **WHEN** the user focuses a combobox input and navigates with the keyboard
- **THEN** arrow keys move the highlight, Enter selects the highlighted option, and Escape closes the popup without changing the field value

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
