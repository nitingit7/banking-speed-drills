Banking Speed Drills v12.14.15 - Mock internal scroll restoration

Base: full v12.14.14 frontend. Update is frontend-only.
Fixed: Live Mock Test puzzle/DI passage and question/options panes now scroll independently inside fixed exam shell. Question palette numbers keep their own scroll; header, timer, palette controls, action footer never scroll. Mobile stacked content scrolls within its area. Analyse remains scrollable.

Why: v12.14.10 CSS disabled overflow-y on the live exam panes; mock security additionally intercepted mouse-wheel and scroll-key actions. Both prevented reading long reasoning passages and charts.

Changed files: mock-drill.html and js/mock-security.js; added css/mock-live-pane-scroll-v12_14_15.css and this README. Old css/mock-live-no-scroll-v12_14_10.css stays in the ZIP but is deliberately NOT loaded.

Unchanged: all regular Speed Drill files and behaviors, all mock API and controllers, v12.14.14 queued navigation, question data, image references, saved attempts, timers, fonts 17px/16px, scoring, result/Analyse controllers. No VM update.

After GitHub Pages deployment: hard refresh; open a long SmartKeeda puzzle (e.g. Q6), wheel-scroll the left passage to the end while right question and palette remain stationary, scroll options separately when long, reach Q40 in palette. Browser zoom 110-120% and phone widths should still fit. Do not replace VM or import JSON.
