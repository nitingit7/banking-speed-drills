Banking Drill v12.14 — Mock Tests frontend (PREPARED; NOT LIVE DEPLOYED)

Based on: complete v12.13.2 homepage cleanup frontend ZIP.
- Adds Mock Tests link to the top navigation of index, performance, admin, saved-questions and settings.
- Adds mock-tests.html: Sectional and Full mock tabs, VM-owned attempts/history, and private saved mock questions.
- Full mock tab is deliberately empty; no full mock JSON was provided.
- Adds mock-drill.html, mock-result.html using copies of the SAME original drill exam, result and Analyse DOM/CSS, with isolated mock controllers.
- Adds mock test UI scripts and safe HTML rendering of the source question/passage/options/solutions.
- Does NOT include the master JSON, answer_key, or solutions in browser-distributable files.
- Leaves original drill.html, result.html, original drill-exam.js, drill-analyse.js, result bridge, account logic, original assets and backend APIs unchanged.
- Frontend only; requires the PRIVATE VM ZIP to be installed first.
- Source charts/solution image URLs are external and have not been rehosted.

Deployment:
- Extract this full ZIP locally. Upload the CONTENTS to the GitHub repository root, not into an extra folder.
- Preserve .github/workflows and the existing two-job GitHub Pages process.
- Preserve root CNAME bd.practiceking.in and existing account config.js.
- Do not accidentally upload the separate BACKEND ZIP or migration to GitHub.
- Confirm the browser receives the new scripts without 404s, sign in, and run a test in the new Mock Tests tab.

Status is PREPARED only. No live deployment or browser smoke-test has been performed.
