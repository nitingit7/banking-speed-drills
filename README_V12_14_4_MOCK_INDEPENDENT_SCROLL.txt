Banking Drill — v12.14.4 Mock-independent-scroll frontend fix
============================================================
BASE: v12.14.3 Mock Results / History / Timing FULL FRONTEND.
STATUS: PREPARED; not confirmed deployed.

USER REQUEST:
- During a mock and the mock Analyse, shared DI/passage (left) and
  question/options/solution (right) should each have their own native scrollbar.
- The palette question-number list should scroll independently; palette title,
  counters, filters and 'Choose a Question' remain stationary.
- Scrolling normally with wheel/trackpad/touch is allowed WITHIN these panes.
- The full page should not scroll; neither last chart row, last answer/solution,
  nor last palette question should be trapped behind the fixed bottom bar.
- Preserve split layout at desktop browser zoom, with phone-only stacking.

CHANGED MOCK FILES ONLY:
- mock-drill.html: adds mock scroll CSS/JS and loads a mock-only clone of the
  original security script, leaving shared js/security.js byte-identical.
- css/mock-tests.css: removes obsolete v12.14.3 Analyse whole-page scrolling rules.
- css/mock-scroll-v12_14_4.css [NEW]: fixed shell and pane-scoped native scrolling.
- js/mock-cbt-layout.js: drops stale inline height calculation in favor of the
  dedicated mock viewport-size helper.
- js/mock-scroll-layout.js [NEW]: computes space above the existing footer for
  the question and palette on render/resize; NO interval or timer changes.
- js/mock-security.js [NEW]: same original exam security, except allows native
  wheel and scroll keys in ONLY the mock passage/question/palette, retaining
  the page scroll lock and the regular Speed Drill security unchanged.

UNCHANGED:
- Original Speed Drill frontend controllers, exam UI, Result and Analyse,
  timers, history, settings, question data, backend, PocketBase, scoring,
  auth policy, mock questions/options/answers/solutions.

TESTS:
- JS syntax checks passed for modified/new scripts.
- Mock desktop and 120%-equivalent viewport layout harness checked scroll
  region geometry, independent wheel/trackpad scroll positions, last content
  and final palette row visibility above the fixed action bar.
- Mobile stacked mock view checked that bottom solution content is reachable.
- Static file diff verified all non-mock source files remain byte-identical.
- Tests use local static mock content; live authentication, actual full exam
  interaction and GitHub deployment remain to be verified on the user's site.

DEPLOY:
1. Extract the FULL FRONTEND ZIP and copy contents to GitHub repo ROOT.
   Do not upload a nested directory and do not replace .github workflow.
2. Preserve CNAME, config.js, images, fonts, css, js and existing site pages.
3. Commit and verify BOTH GitHub Pages Actions jobs (build -> deploy).
4. Hard-refresh https://bd.practiceking.in/mock-tests.html.
5. On a mock and its Analyse, verify Q1/Q21 split view and independent
   passage/question/palette scroll, including reaching the LAST item.
6. Check 120% zoom, normal wheel/trackpad, and 390px mobile width.
7. Verify Save & Next, palette jump and Next/Back to Results still work.

No VM command, backend patch, database migration or replacement JSON needed.
