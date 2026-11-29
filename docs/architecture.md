# Expense Tracker Architecture

## Purpose and Scope

This document defines a simple client-side architecture for Jira EXP-1, **Manage Personal Expenses**. It maps the approved requirements in `docs/requirements.md` onto the existing HTML, CSS, and Vanilla JavaScript files. It does not add product requirements or implement application code.

The application runs in the browser. Browser LocalStorage is the only persistence mechanism; there is no server, database, framework, or additional dependency.

## Architecture Overview

The page provides the expense form, expense list, total display, and category filter. `js/script.js` owns page initialization, in-memory expense state, validation orchestration, CRUD actions, filtering, total calculation, rendering, and the LocalStorage boundary. The browser's LocalStorage stores the expense collection between page loads.

```text
index.html (form, filter, total, list)
		   |
		   v
js/script.js (events, state, validation, derived view, rendering)
	|                              |
	v                              v
LocalStorage boundary            DOM updates
	|
	v
browser LocalStorage

css/style.css -> presentation only
```

## Component and File Responsibilities

| File / component | Responsibility | Requirement links |
| --- | --- | --- |
| `index.html` | Semantic page structure and accessible controls for entering title, amount, category, and date; submitting add/edit actions; choosing a category filter; showing the total and expense list. Keep content and controls in the page rather than generating the whole interface from JavaScript. | AC-01 through AC-06, AC-08 |
| `css/style.css` | Visual layout and states for the form, list, total, filter, and validation/status presentation. Styling does not own application rules or persisted data. | Supports AC-01 through AC-06, AC-08 |
| `js/script.js` | Register event handlers; initialize and hold the current collection and filter state; validate form data; add, edit, and delete records; derive the filtered view and total; render updates; call the storage boundary. Keep functions small and organized by responsibility within this existing file. | AC-01 through AC-08 |
| LocalStorage boundary in `js/script.js` | Encapsulate reading and writing the complete expense collection under one storage key. Convert parsing and browser storage exceptions into an explicit failure result for the caller. | AC-07; supports AC-01, AC-03, AC-04 |

No additional source files or modules are proposed for this small application. If `script.js` grows substantially, splitting it can be reconsidered in a later approved change; it is not needed to satisfy the current scope.

## State and Data Flow

1. On page initialization, the script reads the stored collection once, parses and checks its top-level shape, then initializes in-memory state. A missing key is treated as no saved records (architectural assumption, not an explicit AC outcome).
2. The script renders the expense list, current total, filter options/state, and form state from in-memory data. The exact empty-state content and filter choices remain product questions.
3. Form submission passes entered values to validation before an add or edit changes the collection. A successful add receives a stable record identity; an edit targets that identity and updates the existing record. A delete also targets that identity.
4. For a data change, the script prepares the next collection, persists it through the storage boundary, then updates in-memory state and re-renders only after persistence reports success. This is a proposed consistency policy; the user-facing failure response remains open.
5. Changing the category filter derives a visible subset without changing stored records. The total is derived from expense data, not separately persisted. Whether the total uses all records or only the filtered subset is unresolved and must be decided before implementation.

This keeps one in-memory collection as the working state and LocalStorage as its persistence source. Filtering and totals are derived views, avoiding separate mutable copies that could drift out of sync.

## Validation Responsibility

Validation belongs in `js/script.js` at the boundary between form input and a collection mutation. It should prevent missing required values and invalid amounts from being accepted, as required by AC-08, while the set of required fields and the definition of a valid amount are still unspecified. The architecture does not assume that zero or negative values are invalid. The stage brief's phrase "positive, valid" and Jira AC-08 remain a documented discrepancy in `docs/requirements.md`.

The HTML controls may provide appropriate input semantics, but client-side control constraints are not a substitute for the script's validation before persistence. Exact validation messages, timing, amount bounds/precision, and category/date requiredness are deferred. Do not infer rules from control defaults.

## Data and Persistence Decisions

The following are **architectural proposals/assumptions**, not approved product requirements. Confirm the open items before implementation where their behavior affects acceptance tests.

| Concern | Proposed architecture decision / assumption | Boundary or open point |
| --- | --- | --- |
| Expense identity | Give each record a stable opaque `id`, needed to select the intended record for edit/delete even when titles or other fields repeat. Generate it in the browser without an added dependency. | Exact identifier-generation mechanism is an implementation choice; identity is not a user-visible requirement. |
| JSON storage shape and key | Store one JSON-serialized array of expense objects under `expenseTracker.expenses.v1`. Each object has `id`, `title`, `amount`, `category`, and `date`. The versioned key is a local organization choice, not a migration requirement. | The key is proposed and should be checked for collision with any pre-existing app data before release. No migration behavior is specified. |
| Amount representation | Treat the form's amount as input text until validated; the proposed record representation is a JSON number so the script can calculate totals. | This does not decide currency, allowed sign/bounds, decimal precision, rounding, or display formatting. JavaScript floating-point arithmetic is a risk if exact monetary precision is required; clarify precision before implementation. |
| Date representation | Proposed record representation is a date-only ISO string (`YYYY-MM-DD`) to preserve the entered calendar date without timezone conversion. | This does not decide date defaults, supported range, or validation rules. Confirm that date-only semantics fit the product need. |
| Text values | Store title and category as strings as entered after validation. | Trimming, normalization, category vocabulary, and category requiredness are not settled here. |
| Function organization | Keep small, named functions grouped by initialization, storage access, validation, collection mutations, derived values, and rendering in the existing `js/script.js`. | No module system, framework, or dependency is required. Exact function names and DOM selectors belong to implementation. |
| Initialization/reload | On each page load, read LocalStorage and rebuild in-memory state before rendering. If the key is absent, initialize an empty collection. Do not persist a separate total or filtered collection. | Empty-state presentation is open. Behavior for malformed stored JSON or an unexpected record shape needs an implementation-level error path and must not silently overwrite data. |
| Storage failure | Isolate `getItem`/`setItem` and JSON parsing/stringification behind the storage boundary; catch errors and return a failure outcome. Do not tell the user a change was saved unless the write succeeded. | Whether the UI retains unsaved in-memory changes, blocks further edits, or how it explains failure is unresolved product behavior. Avoid silently treating a failed load as a confirmed empty saved collection. |

## Open Product Questions and Risks

These are not settled by architecture and must not be presented as approved behavior:

- Which fields are required, particularly category and date?
- What currency, amount bounds, sign rules, decimal precision, rounding, and display format apply? AC-08 does not define whether zero or negative amounts are invalid; retain the discrepancy recorded in requirements.
- Which categories are available, and what are the filter's match and clear/reset behaviors?
- Does the displayed total include all expenses or only the filtered subset?
- What date default, range, and invalid-date behavior apply?
- Which fields are editable, and is delete confirmation required?
- What should empty lists and no-match filter results show?
- What validation feedback should appear and when?
- What should users experience on malformed stored data, unavailable/full LocalStorage, or a failed write? Browser storage is synchronous and may fail; the architecture can report failure but product recovery behavior is undecided.
- JSON numbers use binary floating-point representation. If precise currency arithmetic is required, the amount representation and calculation strategy need product clarification before implementation.
- LocalStorage is scoped to the browser origin and profile and can be cleared by the user or browser. Cross-device synchronization and recovery are outside the approved scope.

## Requirements Traceability

| Approved requirement | Architectural support |
| --- | --- |
| FR-01 / AC-01: Add title, amount, category, and date | Semantic form in `index.html`; validation and add flow in `js/script.js`; fields represented in the expense record. Requiredness and date/amount rules remain open. |
| FR-02 / AC-02: View all recorded expenses | List rendered from the in-memory collection in `js/script.js`; layout in HTML/CSS. Ordering and empty state remain open. |
| FR-03 / AC-03: Edit an existing expense | Stable record `id` targets an item; form submission validates and persists the changed collection. Editable fields and precise UX remain open. |
| FR-04 / AC-04: Delete an expense | Stable record `id` targets an item; deletion persists the changed collection. Confirmation and empty-state behavior remain open. |
| FR-05 / AC-05: Display total expenses | Total derived from collection data and rendered by the script. Whether filtering affects it and its formatting remain open. |
| FR-06 / AC-06: Filter by category | Filter control in HTML; script derives a visible subset without mutating persisted data. Options and reset/match behavior remain open. |
| FR-07 / AC-07: Persist using browser LocalStorage | Encapsulated storage boundary reads/writes the JSON collection; initialization reloads it on page load. Failure and malformed-data UX remain open. |
| FR-08 / AC-08: Validate required fields and prevent invalid amounts | Script validates before collection mutation/persistence. Required-field set and valid-amount definition remain open, including zero/negative handling. |

## Architecture-Stage Validation

- Compared component responsibilities and flows with all eight approved criteria and FR-01 through FR-08 in `docs/requirements.md`.
- Checked proposed files against the current repository structure: `index.html`, `css/style.css`, and `js/script.js` exist; no application code or scaffold is introduced.
- Kept open product behavior and the AC-08 amount discrepancy explicitly unresolved.
- This is a documentation-only stage; no application tests or runtime behavior were exercised.
