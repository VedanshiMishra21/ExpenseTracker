# Design Review: Expense Tracker

## Review Outcome

**Disposition: Acceptable as a high-level design, with conditions for the next stages.** The architecture maps all eight functional requirements and acceptance criteria to the existing HTML, CSS, Vanilla JavaScript, and LocalStorage surfaces. Its proposed in-memory state, derived list/filter/total views, stable record identity, and persistence boundary are appropriate for the approved scope and constraints.

This is not approval of unresolved product behavior or implementation details. The next stages must carry forward the recommendations and clarification questions below. Some open decisions prevent deterministic acceptance tests for the affected behavior. The requirements and architecture documents were reviewed as approved inputs and were not changed.

## Confirmed Findings

| ID | Severity / priority | Finding and evidence | Effect |
| --- | --- | --- | --- |
| DR-01 | High / P1 | The architecture assigns rendering to `js/script.js`, but does not state how title and category strings are inserted into the DOM. These values are strings and may be user-controlled; input validation by itself does not define safe rendering. | Architecture coverage risk: implementation could treat data as markup. This review does not claim an application vulnerability; the application files are empty. |
| DR-02 | High / P1 | The storage flow calls for parsing and checking the top-level shape and explicitly says malformed/unexpected data must not be silently overwritten. It does not specify how malformed JSON, a non-array value, invalid individual records, or incompatible stored versions are handled before rendering or mutation. | Without a fail-closed, non-destructive path, implementation and recovery tests could treat corrupt data as an empty collection or behave inconsistently. User-facing recovery remains undecided. |
| DR-03 | High / P1 | The review request uses the phrase “positive, valid amounts,” while Jira AC-08, as recorded in `docs/requirements.md`, says to validate required fields and prevent invalid amounts and does not define positivity. | Zero and negative amount behavior cannot be treated as approved. This is a source-wording discrepancy requiring product-owner clarification; do not silently implement positivity as scope. |
| DR-04 | Medium / P1 | The architecture proposes JSON numbers for amounts and notes JavaScript floating-point precision risk, but currency, decimal precision, rounding, and display format are unsettled. It proposes date-only ISO strings, while date defaults, supported range, and validation are unsettled. | Amount and date representation proposals are plausible but do not determine exact validation, arithmetic, or expected display results. Currency precision is a prerequisite for deterministic monetary tests. |
| DR-05 | Medium / P1 | The architecture derives a total but explicitly leaves open whether it covers all records or only the category-filtered subset. | The total cannot have one deterministic expected value while a filter is active until this behavior is decided. |
| DR-06 | Medium / P1 | AC-01 and AC-08 do not settle which fields are required; AC-03 does not say which fields are editable; AC-06 does not define category choices, matching, or filter reset; AC-02/AC-04 do not specify empty states or delete confirmation. | These are product-level acceptance-test gaps, not defects in an implementation. The affected pass/fail cases need decisions before detailed implementation and verification are finalized. |
| DR-07 | Medium / P2 | The architecture correctly isolates LocalStorage operations and proposes updating in-memory state only after a successful write. It leaves the user experience and next action for unavailable storage, quota/write failure, and malformed saved data undecided. | The proposed write ordering is a sound consistency boundary, but error-state behavior and tests are not yet deterministic. Avoid reporting a failed write as saved. |

## Requirement Traceability

| Requirement / acceptance criterion | Architecture coverage | Review assessment / remaining gap |
| --- | --- | --- |
| FR-01 / AC-01: Add title, amount, category, and date | Semantic form in `index.html`; validation and add flow in `js/script.js`; fields in the expense record; persist before committing state. | Covered at high level. Requiredness, date policy, amount rules, and safe display of stored strings need clarification or explicit implementation guidance. |
| FR-02 / AC-02: View all recorded expenses | Render the in-memory collection into the page; HTML/CSS provide list structure and presentation. | Covered at high level. Ordering and empty-state behavior are open. |
| FR-03 / AC-03: Edit an existing expense | Stable record `id` targets an item; validation and persistence on change. | Covered at high level. Editable fields and edit-form interaction are open. Identity is a good architectural proposal, not a separately approved product feature. |
| FR-04 / AC-04: Delete an expense | Stable record `id` targets an item; persist changed collection. | Covered at high level. Confirmation and post-delete empty state are open. |
| FR-05 / AC-05: Display total expenses | Derive total from expense data and render it; do not persist a duplicate total. | Computation and display are covered; all-record versus filtered-subset scope and monetary precision/format are open. |
| FR-06 / AC-06: Filter by category | HTML filter control; script derives a visible subset without changing persisted data. | Covered at high level. Category source, matching semantics, and clear/reset behavior are open. |
| FR-07 / AC-07: Persist using browser LocalStorage | Storage boundary reads/writes a JSON collection; initialization reloads it on page load. | Covered at high level. Missing-key behavior is an explicit architecture assumption; malformed records, version compatibility, and user-facing failures need a defined non-destructive policy. |
| FR-08 / AC-08: Validate required fields and prevent invalid amounts | Script validates before collection mutation/persistence; HTML input semantics may assist. | Responsibility is covered, but acceptance behavior is under-specified: required-field set, amount sign/range/precision, and validation feedback are open. Jira does not establish that amounts must be positive. |

## Component, Data-Flow, and Constraint Review

- **Components:** `index.html` owns the semantic page structure and controls; `css/style.css` owns presentation; `js/script.js` owns initialization, state, validation, CRUD, derived views, rendering, and the storage boundary. This division is coherent for the project size. No missing product component or additional source file is required by the approved scope.
- **Data flow:** Load from LocalStorage into one in-memory collection; derive list/filter/total views; validate mutations; persist the next collection before replacing in-memory state and rendering. This flow avoids separately mutable totals and filtered data. The storage boundary still needs a defined malformed-data/failure outcome, and rendering needs an explicit safe-text rule.
- **Technology and folder fit:** The approved HTML5/CSS3/Vanilla JavaScript/Browser LocalStorage stack is respected. The proposed paths `index.html`, `css/style.css`, and `js/script.js` exist. No backend, database, framework, dependency, module, or extra application path is proposed. All three application files are currently empty, consistent with a pre-implementation state.
- **Consistency:** Requirements and architecture agree on all eight FR/AC mappings, the client-only stack, and the open status of unspecified behavior. The amount-positivity wording difference is recorded as unresolved in the requirements and acknowledged in the architecture; it is not an approved rule. No approved input was changed in this review.

## Recommendations for Next Stages

These are technical recommendations, not new product requirements:

1. Render title, category, and any other data-derived strings as text using text nodes or `textContent`; do not interpolate them into HTML. If markup construction is needed, create elements and assign text separately. Keep this rule even when field validation is present.
2. Make storage loading fail closed: distinguish a missing key from parse failure, unexpected top-level type, invalid records, and storage exceptions. Do not silently convert malformed saved data to an empty collection and then overwrite it. Surface a clear failure state and preserve existing stored content until an explicit recovery policy is approved.
3. Validate each loaded record's expected fields and types before it enters application state. Keep the proposed stable ID for edit/delete targeting and ensure duplicate titles or other duplicate values cannot target the wrong record.
4. Before implementation tests are made authoritative, establish currency/precision and amount boundary behavior, date semantics, required fields, and whether the total changes with the active filter. Preserve amount values accurately according to the agreed precision rather than relying on unexamined floating-point arithmetic.
5. Add focused acceptance checks for safe text rendering, malformed storage (including malformed individual records), failed reads/writes, persistence after reload, duplicate-valued record edit/delete identity, and total/filter interaction once corresponding decisions are approved.

## Assumptions and Product Decisions Requiring Clarification

The following are not approved requirements and must not be inferred from this review:

- Does “positive, valid amounts” in the review request mean strictly greater than zero, and should Jira AC-08 be clarified? Until resolved, zero and negative values remain unspecified.
- Which fields are required, and what are the accepted amount bounds, decimal precision, currency, rounding, and display format?
- What date default, supported range, and invalid-date behavior apply? Confirm that date-only `YYYY-MM-DD` storage is suitable.
- Is the total for all expenses or only the currently filtered subset?
- Which categories are available; are they fixed or user-defined; and what are filter matching and clearing behaviors?
- Which fields are editable, and is delete confirmation expected?
- What should empty-list and no-match states communicate?
- What should happen when LocalStorage is unavailable, full, malformed, contains invalid records, or holds an incompatible version? Should the application remain read-only, offer recovery, or use another user-approved behavior within the existing storage constraint?
- What validation feedback should be shown and when?

The source requirements already identify these ambiguities. Their open status does not invalidate the high-level component design, but the affected behavior is not ready for deterministic implementation acceptance or exhaustive pass/fail tests until decisions are recorded by the product owner/Orchestrator.

## Review Validation and Handover

- Compared FR-01 through FR-08 and AC-01 through AC-08 in `docs/requirements.md` against the architecture traceability table, component responsibilities, and data flow.
- Checked architecture claims against `index.html`, `css/style.css`, `js/script.js`, and the repository structure. The three app paths exist and are empty; both review target documents were empty before this update.
- Reviewed project stack and workflow constraints in `.github/copilot-instructions.md` and applicable documentation standards.
- No application code was written or tested. No Jira operation was performed. Requirements and architecture were not modified.
- Files modified: `docs/design-review.md` and `docs/agent-reports/design-review-agent-report.md` only.
- Handover: findings are ready for the Orchestrator. Stop here and wait for explicit human approval before Implementation Planning or another stage.
