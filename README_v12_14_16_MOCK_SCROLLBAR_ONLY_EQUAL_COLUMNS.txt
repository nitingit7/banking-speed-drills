BANKING DRILL v12.14.16 — LIVE MOCK WHEEL LOCK + EQUAL COLUMNS

Based on v12.14.15 full frontend; full replacement website ZIP.

Live Mock Test:
- Prevent mouse-wheel and touchpad-wheel scrolling, including inside reference,
  question/options and number palette. This does not prevent dragging the
  visible vertical scrollbar thumb (or clicking its track).
- Mobile touch swipes continue to scroll stacked questions and the palette.
- Question/passages two-column layout: exactly equal 50%/50% on desktop;
  mobile stays stacked at 767px or narrower.
- Whole exam shell stays fixed; timer/header/footer untouched.
- Instructions and Question Paper modals remain normally scrollable.
- Mock Analyse scrolling remains allowed, including wheel; no change to its
  source answers or solutions.

Only mock-drill.html, css/mock-tests.css, js/mock-security.js modified;
this README was added. Original drill.html and all js/drill-* unchanged.
No backend or JSON change. Keep CNAME/config.js and existing workflow.

Manual live check: open a long passage in desktop mock, wheel does nothing;
click and drag passage and question scrollbars to bottom; palette scrollbar
reaches Q40. Mobile swipe works. Analyse mouse-wheel works normally. Test
at normal and 120% desktop zoom. Hard-refresh after deployment.
