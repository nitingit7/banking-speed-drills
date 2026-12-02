Banking Speed Drills v12.14.13 — Mock cache recovery and navigation diagnostics
============================================================================

PURPOSE
-------
Address continued navigation delays reported specifically on SmartKeeda mocks,
while preserving Guidely performance and the original Speed Drill interface.
The earlier v12.14.12 exam controller made exactly one read-only question-catalog
preload attempt, silently discarded any error, and never retried. Consequently,
all later palette/Save & Next transitions were forced to wait for PocketBase if
that one background request failed.

CHANGES — ONLY mock-drill.html AND js/mock-drill-exam.js
-------------------------------------------------------
1. Automatically retry a failed/incomplete/invalid read-only question-catalog
   preload, with capped exponential backoff. Retrying never modifies answers.
2. Validate all 40 source questions/5-option arrays and reject unexpected
   answer key/solution fields before populating the cache.
3. Warm the cache during resume instructions when possible.
4. If navigation started before preload finished, display the destination as
   soon as the source-only cache becomes available (without waiting for the
   independent authenticated navigation confirmation).
5. Retain saved choice after a confirmed save-next even if preload was late.
6. Expose `BankingMockNavigationDiagnostics()` in the mock exam browser console:
   status, cached, total, totalFailures, lastRequestMs, and lastMove. These do
   not include credentials, user data, solutions, source text or correct keys.

DEPLOYMENT
----------
Frontend-only: deploy the ENTIRE ZIP contents to GitHub Pages repository root.
Preserve CNAME, config.js and the existing GitHub Pages workflow. Ensure all
publishing jobs have succeeded and hard-refresh the mock test page. No VM
installation, PocketBase restart, database migration or JSON reimport required.

CHECKS
------
- node --check on changed exam JS.
- Real SmartKeeda 40Q source and Guidely Test-4 both simulated in Chromium,
  with two initial preload failures and 650ms/3000ms server latency.
- Recovered cache provides immediate cached palette and Save & Next display,
  including a click made before preload recovery. Saved choices restored.
- Original previous frontend files compared byte-for-byte: only mock-drill.html
  and js/mock-drill-exam.js changed, plus this README.
- Full live authenticated performance and SmartKeeda external SVG hosting NOT
  tested; do not claim verified live.

IF DELAY PERSISTS
-----------------
During a live mock, use browser Developer Tools > Console and enter:
    BankingMockNavigationDiagnostics()
Share only the returned status/counts/timings, never auth tokens or request
headers. If cached < total or status retrying, investigate PocketBase preload
requests/network; if cached=total and clicks are slow, investigate renderer or
browser performance separately. No source JSON or answer keys should change.

NOT CHANGED
-----------
Backend hooks/importer, mock test master data, answer keys, solutions, media,
VM timers, original Speed Drill UI, palette, scrolling policies, 17px desktop /
16px mobile mock content fonts, saved attempts, scoring and user accounts.
