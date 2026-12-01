BANKING DRILL v12.14.1 — MOCK EXAM TWO-PANE LAYOUT + FREE PALETTE NAVIGATION

This is the COMPLETE website ZIP based on v12.14 (which itself includes v12.13.2
mode-card cleanup and v12.13 admin frontend). Only these mock files changed:
- mock-drill.html: loads the mock-only layout helper and versioned CSS/scripts
- js/mock-cbt-layout.js: new mock-only split-pane helper
- js/mock-drill-exam.js: shared passage to left, question/options right;
  unrestricted palette movement within active section; corrected mock labels;
  source instructions now describe unrestricted navigation; fixed the resume URL
- js/mock-drill-analyse.js: same two-pane passage/solution layout for review
- css/mock-tests.css: scoped split-pane styling, standardized source typography;
  images/tables/graphs remain unchanged and responsive

For DI/puzzle/long passage sets, shared instructions/data/images appear in the
left column and question/options on the right. For short prompts or standalone
questions, no empty left half is reserved. On phones/narrow screens the columns
stack vertically and the original mock UI controls remain.

IMPORTANT: The paired VM patch is REQUIRED for backward palette navigation.
It changes only pb_hooks/bank_mock.pb.js, requires guarded check/apply and a restart.
No source JSON modification is needed. Do NOT expose the private master JSON or
solutions on the frontend. No changes to ordinary Speed Drills, user accounts,
question pool, saved histories, or unrelated VM services.

DEPLOY frontend by uploading ZIP CONTENTS (not nested folder) to GitHub repo root.
Preserve CNAME, config.js, and existing GitHub Actions workflow. Do not delete
existing workflow files (these are not included in the ZIP). Verify both build and
deploy jobs succeed and live UI after refresh.

Status when prepared: OFFLINE TESTED, NOT VERIFIED DEPLOYED.
