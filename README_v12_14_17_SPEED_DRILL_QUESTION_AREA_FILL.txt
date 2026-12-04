BANKING SPEED DRILLS — v12.14.17 REGULAR SPEED DRILL QUESTION AREA FILL
Date: 2026-12-04

Purpose:
The standard Speed Drill exam screenshot shows a horizontal boundary at the
bottom of the question area, with unused vertical space between that boundary
and the fixed action bar. The legacy template fixes the .leftDiv height even
when more room is available.

Change is LIMITED to standard Speed Drill exam, desktop viewport >=768px,
when #screen-exam is visible and bankdrills-analyse-mode is NOT active.
- js/speed-drill-question-fill-v12_14_17.js (new): measure current question
  region and fixed action bar, stretch the question and .leftDiv to fill the
  available height until just above the buttons; remeasure after resize,
  fullscreen/layout changes, restore the original inline heights in Analyse
  mode or mobile. Handles browser zoom via actual layout/display scaling.
- drill.html: adds one last-loaded <script> reference to the above module.
- No change to style sheets, existing renderer, Speed Drill controllers,
  regular security restrictions, palette, answer handling or timers.
- No change to separate Mock Tests or their layout, scrolling and navigation.

Tested locally in static Chromium page harness (no API credentials):
- 1642x928, 1366x768, 1138x768: question/pane bottom now aligns ~2px above
  footer, reclaiming 35px in fixture and preserving fixed footer placement.
- Resize and 1.12x CSS zoom: layout recalculates correctly.
- Analyse mode: old inline heights restored. Returning to exam reapplies fix.
- Mobile 390x844: existing sizing untouched.
- Syntax and ZIP integrity checks passed; full authenticated live Firefox
  / Chrome testing still pending.

Deployment:
Upload FULL contents of this ZIP to the root of the existing GitHub Pages
repository; keep CNAME, config.js, existing GitHub Actions workflow intact.
Hard refresh standard Speed Drill after both build/deploy jobs succeed.
Do NOT upload any private VM files or PocketBase data to GitHub.
Backend changes: NONE. VM restart / database migrations: NONE.
