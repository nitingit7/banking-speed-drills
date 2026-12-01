Banking Speed Drills — v12.14.8 BALANCED MOCK FONTS (FULL FRONTEND)
=======================================================================
Purpose: reduce oversized 24px mock-only text from v12.14.7 to a balanced
19px desktop / 18px phone, line-height 1.46.

Changed:
 - mock-drill.html: loads v12.14.8 mock-only CSS last with new cache-busting URL.
 - css/mock-legibility-v12_14_8.css: same targeted selectors (passages,
   question statements, option labels/text, source solutions and answer review),
   but smaller readable 19px desktop / 18px mobile and compact 1.46 line-height.
 - Removed the old v12.14.7 stylesheet from the packaged website (the old
   file can safely remain on GitHub Pages; it is no longer referenced).

Everything else copied byte-identically from full v12.14.7:
 - Regular Speed Drill controller, UI, result and analyse
 - Mock JS, mock two-column independent scrolling, question navigation
 - Mock timer, results, saved answers, history, bookmarks
 - Mock Tests catalogue, website configuration, CNAME, GitHub workflow
 - No VM/backend change, no question/answer/solution source content change.

Deployment: extract ZIP into the GitHub Pages root, preserving config.js,
CNAME, and current two-job workflow. Commit and wait for both jobs.
Hard-refresh mock-drill.html, check question/options and Analyse.
No PocketBase update, service restart or new mock JSON is required.

Important: This update is PREPARED, not automatically deployed.
