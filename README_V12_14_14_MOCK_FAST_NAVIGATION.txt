BANKING DRILL v12.14.14 — MOCK ONLY FAST CONSECUTIVE NAVIGATION
2 December 2026

PURPOSE
SmartKeeda members reported slow consecutive Save & Next / palette navigation
although cached 40/40 and no preload failures. Live diagnostic indicated
save-next cached=true and serverMs=1495. The previous v12.14.13 controller
kept a global busy=true until that response and silently ignored additional
Save & Next clicks in the meantime.

CHANGES
Only js/mock-drill-exam.js is changed plus its versioned cache-busting tag
in mock-drill.html. All other frontend source is byte-identical to v12.14.13.
- Immediate rendering of cached destinations is preserved.
- Save & Next, Mark for Review & Next, palette navigation and Clear Response
  now enqueue ordered member-authenticated VM mutations. Each click may render
  immediately, but all writes are serialized in original click order.
- Earlier acknowledgments cannot replace later optimistic question screens.
- On any failed/ambiguous write, remaining queued actions are discarded;
  the page requests the actual server-owned attempt state rather than
  replaying writes or inventing saved answers.
- Opening Submit waits for all pending writes to finish so the final summary
  uses committed data. Closing/reloading the exam warns while writes are pending.
- Background heartbeat and refresh snapshots cannot overwrite queued actions.
- Mock diagnostic includes pendingActions and displayMs, no answer or token data.

UNMODIFIED
Backend PocketBase hooks, collections, test data, answers, solutions,
SVG URLs, scoring, server-authoritative main clock, existing question-time
bookkeeping, no-scroll live Mock Exam policy, scrollable Analyse,
17px desktop / 16px mobile mock text, Guidely/SmartKeeda catalogue,
reusable JSON importer, and ALL original Speed Drill code/UI.

TESTING
JavaScript syntax valid. Local Chromium mock controller tests passed:
- 650ms action delay: Save & Next and palette immediate, answers restored.
- 1000ms delay: rapid Q1 Save & Next -> Q2 Save & Next -> Q1 palette
  displayed before request acknowledgments and persisted in exact order.
- Failure mid-queue: unsent actions cancelled and server state restored.
- Actual 40Q SmartKeeda source with 1500ms synthetic response delays:
  five consecutive Save & Next clicks displayed rapidly and committed in order.
- No live authenticated end-to-end test on the user's domain.

LIMITATION
This makes the screen responsive but cannot reduce actual API request
round-trip time (user measured ~1.5 seconds). Under extremely rapid input,
mutations remain queued until the server commits them; do not close the browser
until pending writes complete. Server-side per-question timing still uses
server navigation receipt, so observed latency may influence attribution of
question duration; the overall server deadline is not extended.

DEPLOY
Extract complete ZIP to GitHub Pages repo root (not subfolder), preserving
CNAME, config.js, two-job GitHub Pages deployment workflow. Hard refresh
mock-drill.html after deployment. No VM changes or database migration.
Rollback: redeploy exact v12.14.13 full frontend ZIP if needed.

TEST USER ACTION
1. With SmartKeeda 40Q mock open, use Save & Next repeatedly, then palette.
2. Confirm each question appears immediately and radio choices survive revisit.
3. Wait for pendingActions=0 before exiting/submitting; opening Submit will wait.
4. User diagnostic in console, if accessible:
   BankingMockNavigationDiagnostics()
   Expect ready cached=40 failures=0, pendingActions eventually 0,
   displayMs << serverMs. Never share auth tokens.
