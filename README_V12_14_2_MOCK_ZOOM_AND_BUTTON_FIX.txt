BANKING DRILL v12.14.2 — MOCK LAYOUT / BUTTON RELIABILITY (FRONTEND ONLY)
Date: 1 December 2026
Status: PREPARED. NOT YET DEPLOYED TO LIVE WEBSITE.

Changes are scoped to mock tests only:
1. Removed 1099px split-pane stacking breakpoint; long shared passages/DI/puzzles remain in two columns on normal desktop browser viewports including typical 120% zoom. The original mobile layout stacks at 767px CSS width or below.
2. Stale heartbeats and background refresh results can no longer overwrite navigation/answers returned by a newer user action.
3. A palette question clicked while an action is in progress is queued to open after that action completes.
4. An ARIA-live nonblocking indicator informs users when the VM is processing a mock action rather than silently ignoring it.
5. Mock-only API requests have a 15-second timeout; on a timed-out action the controller checks current server state rather than blindly retrying a potentially completed write.
6. A completed Clear Response request now updates palette badges immediately.
7. Correct mock exam title label; cache-bust revised mock scripts/styles.

Only changed: mock-drill.html, mock-result.html,
css/mock-tests.css, js/mock-cbt-layout.js, js/mock-api-adapter.js,
js/mock-drill-exam.js. New README (this file). No backend, master JSON,
question IDs, source data, correct answers, solutions, timer or scoring changes.
No changes to the original Speed Drill exam, Result, Analyse scripts or design.

TESTING: JavaScript syntax and source diff checks passed; mock-only API
request, auth and serialization tests passed. Static responsive CSS/JS
checks passed. Full headless browser navigation tests were blocked by
browser navigation policy in the test environment. LIVE VERIFICATION REQUIRED.

DEPLOY: Extract this FULL FRONTEND ZIP and upload its CONTENTS at the GitHub
repository root (not a nested folder). Preserve CNAME, config.js,
existing .github/workflows two-job deployment workflow and all site assets.
Do NOT upload private mock backend ZIPs or answer master JSON to GitHub.
Confirm GitHub Actions build AND deploy success. Hard-refresh the live site.
Check the mock test at Firefox/Chrome browser zoom 100% and 120%, Q1/Q21
DI two pane, palette Q1 -> Q21 -> Q1, Save & Next, Clear Response,
Mark for Review & Next, Submit, and Analyse. Also check mobile and
original Speed Drill behavior unchanged.

NO VM RESTART OR BACKEND PATCH IS NEEDED FOR v12.14.2.
