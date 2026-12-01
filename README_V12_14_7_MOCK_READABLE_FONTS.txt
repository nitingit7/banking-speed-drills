Banking Drill v12.14.7 - Mock Exam and Analyse Readability
=====================================================
One-time frontend update based on v12.14.5; backend-only import workflow v12.14.6 unaffected.

Change:
- Mock-only question, options, answer review, solutions and source passage text are 24px desktop and 22px mobile.
- A separate stylesheet is loaded LAST (after mock scroll, existing mobile overrides), scoped to body.exam-page.mock-cbt-mode #screen-exam.
- Nested HTML formatting from provider is covered; mathematical sup/sub remain appropriately smaller.
- No changes to timers, scroll geometry, question palette, navigation, scoring, data, API or regular Speed Drill frontend.

Deploy the ENTIRE ZIP's contents into the repository root; keep existing CNAME and config.js.
Ensure GitHub Pages deploy jobs finish, then hard refresh mock-drill.html. Verify Q16 single and Q1 shared DI, Analyse solutions at 100% and 120% zoom.
No VM changes/restart needed. No source mock JSON changes needed. Future compatible mock test imports stay backend-only.

STATUS: Prepared, not yet user-deployed, live browser testing pending.
