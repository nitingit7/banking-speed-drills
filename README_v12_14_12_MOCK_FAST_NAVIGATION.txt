BANKING SPEED DRILLS v12.14.12 — MOCK ONLY FAST QUESTION NAVIGATION

Based on complete v12.14.11 website. Changes EXISTING files only:
  mock-drill.html                cache-bust two modified mock scripts
  js/mock-drill-exam.js         prefetch source-only questions and show cached
                                question immediately, reconcile with VM outcome
  js/mock-api-adapter.js        two new mock API methods
All other frontend files (ordinary Speed Drill controllers, original UI assets,
CSS/fonts/no-scroll rules, mock Analyse, results, catalog, saved questions and
account/admin pages) are byte-identical to v12.14.11.

REQUIRES private VM v12.14.12 navigation-speed patch first.
The v12.14.6 reusable mock JSON importer and v12.14.11 SmartKeeda SVG/image
support remain unchanged. No source master JSON, keys or solutions included.

Tests: local JavaScript syntax, simulated VM transaction and authorisation,
local Chromium high-latency navigation + failure recovery. Live end-to-end
network and existing user-account testing must be checked after deployment.
