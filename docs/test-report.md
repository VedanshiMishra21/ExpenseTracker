# Expense Tracker Test Report

## Summary

- Result: 18 passed, 0 failed, 2 not run.
- Verification used the existing integrated browser and the local `index.html`; no test framework, harness, or dependency was added.
- No application defect was observed in the executed cases. Code Review was not started.

## Environment

- OS: Windows.
- Browser: VS Code integrated browser, existing shared page, local file URL `file:///C:/Users/VedanshiMishra/Desktop/ExpenseTracker/index.html`.
- Browser local date during execution: 2026-11-29.
- Desktop viewport: 1280px. Mobile viewport: 375px.
- Storage key under test: `expenseTracker.expenses.v1`.

## Results

| ID | Criterion / risk | Result | Actual outcome |
| --- | --- | --- | --- |
| VP-01 | AC-01 local date default | PASS | Date input matched the browser's local date, 2026-11-29. |
| VP-02 | AC-01 add expense | PASS | Saved a free-form `Food & drink` category, date `2026-10-12`, and INR 12.34 as 1234 paise. |
| VP-03 | AC-02 view and empty state | PASS | Saved record and INR amount rendered; empty collection showed “No expenses yet. Add one using the form.” |
| VP-04 | AC-03 edit and duplicate identity | PASS | Changed title, amount, category, and date on the selected duplicate-valued record; other identical records stayed unchanged. |
| VP-05 | AC-04 cancel deletion | PASS | Confirmation text was “Delete this expense?”; dismissing it preserved the selected record and stored data. |
| VP-06 | AC-04 confirm deletion and duplicate identity | PASS | Confirming removed one exact duplicate-valued record while preserving the other duplicate and the separately edited record. |
| VP-07 | AC-05 total scope | PASS | Filtering to one category changed visible rows but not total; INR 44.69 remained unchanged. |
| VP-08 | AC-06 category filtering | PASS | Exact `Food & drink` filter showed only its two matching records; “All categories” reset showed all four before deletion. |
| VP-09 | AC-07 reload persistence | PASS | After confirmed deletion, reload restored three records and INR 32.35 total. |
| VP-10 | AC-07 / DR-02 malformed JSON | PASS | Startup was blocked with an error; malformed raw value remained unchanged. |
| VP-11 | AC-07 / DR-02 invalid record | PASS | Startup was blocked with an error for a zero-amount record; raw value remained unchanged. |
| VP-12 | AC-07 read failure | PASS | Injected read exception blocked startup, showed an unavailable-storage error, and preserved a valid sentinel value byte-for-byte. |
| VP-13 | AC-07 / DR-02 write failure and retry | PASS | Injected write failure preserved storage and rendered rows, kept form values available, and showed an error. After restoring storage and retrying, the record saved and the error banner cleared. |
| VP-14 | AC-08 required fields | PASS | Missing title, amount, category, or date individually produced validation feedback and did not add a record. |
| VP-15 | AC-08 amount validation | PASS | Rejected `0`, `-1`, `abc`, and `1.239`; accepted `12.34` without rounding. |
| VP-16 | Design Review DR-01 safe text | PASS | `<img ...>` title and `<script>...</script>` category displayed literally; no image or script elements were created. |
| VP-17 | Responsive desktop | PASS | At 1280px, document scroll width did not exceed client width. |
| VP-18 | Responsive mobile | PASS | At 375px viewport, form and list were each 336px wide; document scroll width did not exceed client width (360px, excluding the vertical scrollbar). |
| VP-19 | AC-06 no-match state | NOT RUN | The supported filter options are derived from existing expense categories, so the UI cannot select a category with no matching record. No application internals were altered to force this state. |
| VP-20 | Impossible date validation | NOT RUN | The browser's native `type=date` input rejected `2025-02-29` before it could be submitted to the application. Required-date rejection and acceptance of a valid non-current date were verified. |

## Findings and Defects

No application defect was identified in the executed cases. The no-match display branch and app-level handling of an impossible date remain unverified for the reasons above. No recovery flow was offered for malformed or unreadable storage, consistent with the clarified expectation.

There is a historical wording discrepancy: Jira AC-08 states required-field and invalid-amount validation without defining strict positivity, INR precision, or the required-field set. The later user-authorized implementation clarification defined those expectations for this verification. Jira and approved requirements were not changed.

The first scripted browser attempt contained harness-only errors (locator helper usage, expected record counts, substring matching of “Groceries revised,” and reading storage through an injected getter). Those assertions were corrected and the affected behavior was rerun successfully; they are not counted as application failures.

## Cleanup and Residual Gaps

- Restored the original LocalStorage value. Final check confirmed `expenseTracker.expenses.v1` is absent, the page is in its empty state, and the storage-error banner is hidden.
- Restored the injected Storage methods; final check confirmed the native `getItem` method is active.
- Only the integrated browser on the local file URL was exercised; no cross-browser matrix or automated regression suite exists.
- No application files, requirements, architecture, design review, implementation plan, Jira data, or implementation reports were changed.
