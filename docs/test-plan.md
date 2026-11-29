# Expense Tracker Test Plan

## Objective and Scope

Verify the implemented Expense Tracker against AC-01 through AC-08 and the identified Design Review risks. Use the user-authorized clarifications in `docs/implementation-report.md` as verification expectations: title, amount, category, and date are required; amounts are strictly positive INR with at most two decimal places; extra decimals are rejected; categories are free-form and match exactly; the total includes all expenses; all four fields are editable; delete requires confirmation; and missing/malformed/unavailable storage fails closed without a recovery flow.

The clarifications do not change Jira. Historically, Jira AC-08 says to validate required fields and prevent invalid amounts but does not define strict positivity, INR precision, or which fields are required; the later user clarification supplies those expectations for this verification.

## Environment and Method

- Run manually in the shared integrated browser against `file:///C:/Users/VedanshiMishra/Desktop/ExpenseTracker/index.html`.
- Use browser-native interactions and temporary LocalStorage fixtures only. Do not add a test harness or dependencies.
- Preserve the original `expenseTracker.expenses.v1` value, remove test data, restore any temporarily injected Storage method, and return the page to its initial viewport after testing.
- Check desktop at 1280px and mobile at 375px for basic layout and horizontal overflow.

## Test Cases

| ID | Trace | Scenario and expected result |
| --- | --- | --- |
| VP-01 | AC-01 | Date field defaults to the current local date. |
| VP-02 | AC-01 | Add a valid expense using a user-entered date and free-form category; save all four values and the exact INR amount. |
| VP-03 | AC-02 | View saved records and formatted amounts; verify the simple empty-list message when there are no records. |
| VP-04 | AC-03 | Edit title, amount, category, and date on one of multiple duplicate-valued records; only the selected record changes. |
| VP-05 | AC-04 | Dismiss delete confirmation; the selected expense and saved data remain. |
| VP-06 | AC-04 | Confirm deletion of one duplicate-valued expense; only the selected record is removed. |
| VP-07 | AC-05 | Filter the list and verify the displayed total still includes every expense. |
| VP-08 | AC-06 | Use free-form categories, verify exact-match filtering, then reset to all categories. |
| VP-09 | AC-07 | Reload the page and verify records and total persist from LocalStorage. |
| VP-10 | AC-07, DR-02 | Load malformed JSON; application blocks, displays an error, and leaves stored bytes unchanged. |
| VP-11 | AC-07, DR-02 | Load an invalid saved record; application blocks, displays an error, and leaves stored bytes unchanged. |
| VP-12 | AC-07 | Inject a storage read exception at startup; application blocks and preserves pre-existing saved bytes. |
| VP-13 | AC-07, DR-02 | Inject a write exception; saved data and rendered saved state do not change, an error is shown, and a later successful retry saves the record and clears the error banner. |
| VP-14 | AC-08 | Submit with title, amount, category, and date omitted in turn; each required field is rejected with feedback. |
| VP-15 | AC-08 | Reject zero, negative, non-numeric, and more-than-two-decimal amounts; accept a positive two-decimal amount without rounding. |
| VP-16 | Design Review DR-01 | Render title and category strings resembling HTML as literal text, without creating markup elements. |
| VP-17 | Responsive | At desktop width, verify the page has no horizontal overflow. |
| VP-18 | Responsive | At 375px viewport width, verify the form/list fit and the page has no horizontal overflow. |
| VP-19 | AC-06 | Exercise the no-match message using supported UI controls. |
| VP-20 | AC-01 / validation | Submit an impossible calendar date through the browser date control and verify app-level rejection. |

## Exit Criteria

Record actual outcomes for every case. A case that cannot be exercised through the available browser UI is Not Run with a reason, not a pass. Record defects and stop Verification without modifying application code if an application defect is found. Stop before Code Review and hand results to the Orchestrator for human approval.
