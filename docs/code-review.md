# Code Review: Expense Tracker

## Scope and Basis

Reviewed `index.html`, `css/style.css`, and `js/script.js` against EXP-1 requirements, the authorized clarifications recorded in the implementation report, the implementation plan, and Verification results in the test report. Review covered correctness, validation, currency arithmetic, LocalStorage behavior, rendering safety, accessibility/usability, error paths, and unnecessary complexity. Jira was not accessed or changed.

The authorized behavior reviewed was: all fields required; strictly positive INR with at most two decimal places and no rounding; exact free-form category filtering with an all-categories reset; local-today default and valid dates; total over all expenses; all fields editable; delete confirmation; simple empty states; and fail-closed storage errors.

## Findings

### Confirmed Defects

None identified in the reviewed implementation or in the 18 executed Verification cases.

### Risks and Unverified Behavior

- **Low, usability/accessibility risk: validation feedback can disappear before the invalid value is corrected.** The form's input handler invokes `clearFormError` for any field edit ([js/script.js](js/script.js#L396)); that function hides the form alert and removes `aria-invalid` from every field ([js/script.js](js/script.js#L151)). For example, after a required-field error, typing in another field clears the visible and programmatic invalid-state cues while the required value may still be empty. Submission revalidates the form, so this is not a data-integrity failure. The acceptance criteria do not specify feedback timing, and Verification did not report this scenario as a failure.
- **No-match rendering is not verified.** A no-match message is implemented ([js/script.js](js/script.js#L257)), but Verification could not reach that state because filter options are populated from categories already present in the records ([docs/test-report.md](docs/test-report.md#L39)). Treat the branch as unverified, not defective.
- **Application-level rejection of an impossible date is not verified.** Verification could not submit an impossible date because the browser's native date control rejected it first ([docs/test-report.md](docs/test-report.md#L40)). The application also contains calendar-date validation ([js/script.js](js/script.js#L34)); its impossible-date path remains untested through the available UI.
- **Coverage limits:** the test report records no cross-browser matrix or automated regression suite. The review therefore relies on the documented integrated-browser and implementation-stage checks; no broader compatibility claim is made.

## Evidence and Assessment

Verification reports 18 passed, 0 failed, and 2 not run ([docs/test-report.md](docs/test-report.md#L5)). The executed cases cover CRUD and duplicate identity, total behavior while filtering, reload persistence, invalid stored data and storage failures, required fields and amount precision, safe rendering, and desktop/mobile overflow. The implementation uses integer paise, aggregates with `BigInt` ([js/script.js](js/script.js#L246)), and formats currency from integer values ([js/script.js](js/script.js#L64)); it persists proposed state before committing it in memory and blocks startup on invalid or unreadable storage. Expense-derived content is rendered with text APIs. The required controls have labels, validation/storage messages use alert roles, and the stylesheet includes visible input focus treatment, reduced-motion handling, and responsive layouts.

The user-authorized clarifications resolve behaviors left open by the original Jira wording for this review. Jira and approved requirements were not changed. No changes were made to application code or any other project documents.

## Handover

Code Review is complete. The findings and verification limits are recorded here and in the Code Review Agent report. Stop before Release; human approval is required before the next SDLC stage.
