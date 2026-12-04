BANKING DRILL v12.14.18 — SAVED MOCK FILTERS + 10 PER PAGE
==========================================================
Full frontend; based byte-for-byte on v12.14.17 except:
- mock-tests.html (4 subject filter buttons and pagination controls, new CSS/script refs)
- js/mock-home.js (separate protected paginated fetch with filter and stale-response guard)
- New css/mock-saved-pages-v12_14_18.css (saved section styling only)
- This README

Install the private v12.14.18 VM backend route FIRST. Then deploy the FULL contents
of this ZIP at the GitHub Pages repository ROOT, preserving CNAME, config.js and
existing two-job workflow. Hard-refresh /mock-tests.html after both jobs pass.

No modifications to regular Speed Drill exam, saved questions, Mock Test exam,
Analyse, existing history dropdown, button behavior, timers, answer source,
PocketBase migrations or account isolation.

Client filters: All, Quantitative Aptitude, Reasoning, English.
Page size exactly 10; Previous / Next with page and total; latest first.
Mock catalogue still works independently if the saved-list endpoint fails.

This is a prepared/local-tested release, not a claim of deployment.
