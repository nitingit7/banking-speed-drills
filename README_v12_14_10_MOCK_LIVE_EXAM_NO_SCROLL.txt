Banking Speed Drills v12.14.10 - MOCK LIVE EXAM NO-SCROLL CORRECTION

Base: v12.14.9 full frontend; deploy the entire ZIP contents into GitHub Pages repository root.

User-requested correction:
 - LIVE Mock Test (NOT Analyse): mouse wheel, touchpad, scrollbar and mobile
   touch scrolling disabled for question content and shared passage.
 - Finished Mock Analyse: independent scrolling preserved for chart, solution
   and question content.
 - Question PALETTE numbered list still scrolls to reach Q1-Q40. This is
   necessary to preserve free navigation and the existing user's earlier
   palette requirement. Instructions / Question Paper modals still scroll.
 - No changes to scoring, timers, questions, PocketBase, importer or Speed Drills.
 - Original 17px desktop and 16px mobile typography remains unchanged.

Modified existing files: mock-drill.html, js/mock-security.js.
New file: css/mock-live-no-scroll-v12_14_10.css.

Known usability trade-off: a strict no-scroll exam can clip passages/charts or
long questions when their content exceeds the visible pane, especially at
large browser zoom or short viewport height. No question content was edited.
Further redesign or alternate content navigation is not included.

Nothing has been deployed to your live website automatically.
