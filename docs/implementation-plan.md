# Expense Tracker Implementation Plan

## Status and Authority

- Planning basis: approved `docs/requirements.md`, `docs/architecture.md`, and `docs/design-review.md` for Jira EXP-1.
- Planning status: prepared for human review; implementation has not started and is not authorized by this document.
- Product scope remains limited to FR-01 through FR-08 and AC-01 through AC-08. Do not modify the approved requirements, architecture, or design review during implementation without authorization.
- Target application structure: `index.html`, `css/style.css`, and `js/script.js`. These files currently exist and are empty. Do not add a framework, backend, database, external dependency, or test framework.

## Readiness Gate: Decisions Before Implementation

Requirements and Design Review leave the following behavior undecided. These are not resolved by this plan; record product-owner decisions before implementing the affected behavior or treating its tests as pass/fail criteria. Any change to scope must be authorized and reflected in the source of truth before implementation.

| Decision | Required clarification / impact |
| --- | --- |
| Amount validity | Resolve the request's "positive, valid" wording against Jira AC-08. Define whether zero/negative values are invalid, accepted bounds, decimal precision, rounding, and any currency/format. Needed for AC-01, AC-05, AC-08 and deterministic arithmetic tests. |
| Required fields and validation | Identify the required fields, including category/date status, and expected validation feedback/timing. Needed for AC-01 and AC-08. |
| Date behavior | Define default, supported range, invalid-date behavior, and whether date-only `YYYY-MM-DD` storage is suitable. Needed for AC-01 and persistence representation. |
| Categories and filtering | Define category source (fixed or user-defined), matching behavior, and filter clearing/reset behavior. Needed for AC-01 and AC-06. |
| Total scope | Decide whether AC-05 total covers all expenses or only the category-filtered subset, and its presentation format. Needed for AC-05 and AC-06. |
| Edit/delete and empty states | Identify editable fields; decide whether delete confirmation is expected and what empty-list/no-match states communicate. Needed for AC-02 through AC-04. |
| Storage failure/recovery | Decide user-facing behavior for unavailable/full storage, failed writes, malformed JSON/records, and incompatible stored data. Keep recovery non-destructive; do not silently replace untrusted/corrupt saved content with an empty collection. Needed for AC-07 and reliable CRUD. |

## Technical Assumptions and Constraints

These are planning assumptions from the approved architecture, not additional product requirements. Confirm or adjust them during the implementation handoff without changing product scope:

- Use one in-memory expense collection and derive list, filter, and total views from it.
- Use a stable opaque record ID for edit/delete targeting; duplicate field values must not target the wrong record.
- The architecture proposes a JSON array under `expenseTracker.expenses.v1` with `id`, `title`, `amount`, `category`, and `date`. Check for a key collision before use; migration behavior is not in scope.
- The architecture proposes date-only ISO strings and numeric amounts. Do not finalize amount representation or arithmetic until currency/precision decisions are made; avoid unexamined floating-point rounding.
- Persist a proposed collection before committing it to in-memory state or displaying the mutation as saved. Distinguish a missing key from parse, shape, record-validation, and storage-access failures.
- Follow the Design Review recommendation: render all data-derived strings as text nodes or `textContent`, never as interpolated HTML. Input validation is not a substitute for safe rendering.
- No separate total or filtered collection is persisted. A missing LocalStorage key may initialize an empty collection as proposed in architecture, subject to confirming this assumption.

## Implementation Tasks

Tasks are ordered by dependency. Task 0 is a gate, not application work. No implementation task starts until the relevant product decisions above are recorded and the user approves the implementation stage.

| ID | Task | Files | Acceptance criteria / exit check |
| --- | --- | --- | --- |
| IP-0 | Record required product decisions and verify the agreed data/storage assumptions. Keep approved requirements immutable unless the product owner authorizes a source-of-truth update. | No application files; update requirements only if separately authorized. | All blocking rules needed for the planned behavior are explicit; unresolved items remain clearly marked and are not guessed. |
| IP-1 | Build semantic page structure for expense entry, edit state, category filtering, total, list, and validation/status locations. Include associated labels and keyboard-operable controls. | `index.html` | Supports AC-01 through AC-06 and AC-08 without embedding behavior or data in markup. |
| IP-2 | Add focused presentation for form, list, total, filter, and validation/status states. | `css/style.css` | Supports usability across the stated controls; CSS owns no application or persistence rules. |
| IP-3 | Implement initialization, in-memory state, stable IDs, validation boundary, and isolated LocalStorage load/save behavior. Safely validate stored collection and record shapes; fail closed and preserve stored content on parse/shape/read failures. | `js/script.js` | Supports AC-07 and validation portions of AC-08; no change is reported as saved unless persistence succeeds. |
| IP-4 | Implement add, edit, and delete mutations against stable IDs; persist before committing state and rerendering. | `js/script.js`, using controls in `index.html` | Supports AC-01, AC-03, and AC-04, including duplicate-valued records. Apply only product-approved validation and delete behavior. |
| IP-5 | Implement safe text rendering, full expense listing, category-derived filtering, and total calculation according to the product decision on filter scope and amount precision. | `js/script.js`, `index.html`, `css/style.css` | Supports AC-02, AC-05, and AC-06. User-entered strings render as text, not markup. |
| IP-6 | Verification Agent: finalize the focused acceptance checklist, execute positive and negative checks, and record actual outcomes, failures, and environment. | `docs/test-plan.md`, `docs/test-report.md`; report defects for repair by the Implementation Agent | Verify AC-01 through AC-08, reload persistence, invalid required fields, zero/negative/invalid/non-numeric amounts per the approved rule, malformed/failed storage behavior, safe rendering, and filter/total interaction. No unrun test is reported as passed. |
| IP-7 | Prepare implementation handoff with changed-file list, validation results, known limitations, and remaining questions. | `docs/implementation-report.md`, `docs/agent-reports/implementation-agent-report.md` | Accurate handover to Verification; no claim beyond work performed. |

## Acceptance-Criteria Coverage

| AC | Planned task(s) | Verification focus |
| --- | --- | --- |
| AC-01 | IP-1, IP-3, IP-4 | Add title, amount, category, and date under approved requiredness/date/amount rules. |
| AC-02 | IP-1, IP-5 | Render all saved records and verify empty behavior once decided. |
| AC-03 | IP-1, IP-4 | Edit the selected record by stable identity and verify persistence. |
| AC-04 | IP-1, IP-4 | Delete the selected record; verify confirmation and empty-state behavior as decided. |
| AC-05 | IP-5 | Verify computed total and approved filter scope/amount formatting. |
| AC-06 | IP-1, IP-5 | Verify each approved category, matching behavior, and clearing/reset behavior. |
| AC-07 | IP-3, IP-6 | Verify persistence after reload and non-destructive handling of unavailable, failed, malformed, or invalid stored data per the approved recovery decision. |
| AC-08 | IP-1, IP-3, IP-4, IP-6 | Verify required fields and positive/negative amount cases according to clarified rules; test feedback at the approved timing. |

## Validation Approach and Handover

- The Verification Agent follows `.github/instructions/testing-standards.instructions.md`: cover every criterion, CRUD, filter/total, reload persistence, required-field validation, and zero/negative/invalid/non-numeric amount cases; record actual results in `docs/test-report.md`.
- No existing automated test harness or test directory is present. Use the approved browser/manual verification approach unless a separate, authorized decision establishes a dependency-free automated setup. Do not introduce a testing dependency under the current constraints.
- Include a safe-rendering check with data-derived strings that resemble markup, plus malformed-storage and failed read/write scenarios after the behavior is defined.
- Current check: planning deliverables only. No application code, runtime behavior, or acceptance tests have been executed in this stage.
- Handover: Implementation Planning is prepared for Orchestrator review. Stop and wait for explicit approval before starting implementation.
