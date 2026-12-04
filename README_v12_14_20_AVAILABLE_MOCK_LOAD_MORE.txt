Banking Drill frontend v12.14.20 — AVAILABLE MOCK TESTS: 10 AT A TIME

Changes from complete v12.14.19 frontend:
- Available mock-test list initially renders at most 10 test cards.
- Load More adds another 10 in the same selected category + subject, until no more remain.
- Changing Sectional/Full category or subject resets the visible limit to 10.
- The count reports "Showing X of Y mock tests" after category and subject filtering.
- Sorting/order and test-specific Start/Resume/View Result state are unchanged.
- Saved mock questions retain their independent server-side 10-per-page Previous/Next behavior.
- No changes to Mock Test exam, Analyse, Speed Drill, backend, migration or importer.

Deploy: extract complete ZIP CONTENTS into the GitHub repository root, preserving CNAME,
config.js and existing two-job GitHub Pages deployment workflow. Confirm both jobs
succeed; hard-refresh https://bd.practiceking.in/mock-tests.html

This is a client-side display limit: catalogue JSON still comes from the existing
/api/bankdrills/mocks endpoint. No backend pagination endpoint is added.
