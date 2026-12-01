Banking Drill v12.14.5 — complete frontend based strictly on v12.14.4

CHANGE: mock-only font adjustment, 18px -> 20px desktop, 17px -> 18px phone, including questions, options, passages, source solutions and answer-review content. Only css/mock-tests.css and mock-drill.html were modified. Added this README. Existing independent scrolling and all other frontend assets, mock controllers, regular Speed Drill UI, logo, CNAME and GitHub Pages workflow remain unchanged.

The new Test-5 is NOT embedded in this frontend. Its 40 original questions, five options, private answer keys and worked solutions are safely added to the existing locked bank_mock_tests PocketBase collection using the separate v12.14.5 VM package.

DEPLOY ORDER: Apply the private VM migration FIRST; confirm the Banking API and authenticated catalogue show both Test-4 and Test-5. THEN deploy this entire frontend archive to the GitHub repo root, preserving the existing two-job GitHub Pages workflow. No unrelated frontend or backend edits.

Test-5 source test key: sectional-guidely-13712-en (new). Test-4 key sectional-guidely-13711-en remains untouched.
No simulated testing can replace live authenticated visual and interaction tests.
