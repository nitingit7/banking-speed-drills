BANKING SPEED DRILLS v12.13 — COMPLETE FRONTEND

Based on the user's v12.11 logo/favicon frontend, preserving all mock-test,
Analyse, bookmarks, results, Performance, CNAME and prior syllabus features.

Changes:
- Remove per-topic approved-question counts from homepage topic cards.
- Existing totals and availability checks remain available internally to
  allocate and validate the selected question count.
- Add server-authorized Admin Panel link to Account menus on Home/Performance.
- New admin.html: approved question counts grouped by subject, including
  topics with zero active approved questions; totals and refresh.
- No change to the original timed exam page, questions or scoring.

IMPORTANT: Deploy the v12.13 VM backend update and enable is_admin on the
intended existing drill_members account BEFORE deploying this frontend.
Do not use client-side account name/email to authorize admins.

Extract the entire ZIP to the root of the GitHub Pages repository:
https://github.com/nitingit7/banking-speed-drills
Preserve .github/workflows/static.yml (successful two-job workflow).
Confirm CNAME contains bd.practiceking.in.
