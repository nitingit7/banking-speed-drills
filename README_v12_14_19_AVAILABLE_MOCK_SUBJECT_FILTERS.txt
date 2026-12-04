BANKING DRILL — v12.14.19 — Available Mock Test Subject Filters

FRONTEND-ONLY update based on the complete v12.14.18 frontend ZIP.

AVAILABLE MOCK TESTS
- Added All, Quantitative Aptitude, Reasoning, English subject filters beneath existing Sectional/Full tabs.
- Quantitative Aptitude includes Numerical Ability (Guidely and other providers).
- Reasoning includes Reasoning Ability and Reasoning Aptitude (SmartKeeda and other providers).
- English includes English-language subjects.
- Category and subject filters work together; current subject remains selected when switching tabs.
- No tests in the filtered category displays an informative empty-state message.
- Existing Start Test / Resume Test / View Result actions, attempts and results unchanged.

UNCHANGED
- Saved mock question filters and 10-per-page server-side pagination.
- All Speed Drill and Mock Test exam UI/controllers, timing, scoring, navigation and analysis.
- Dynamic PocketBase catalogue and backend-only import workflow. No VM changes.

CHANGED SITE FILES
mock-tests.html
js/mock-home.js

NEW SITE FILE
css/mock-available-subject-filters-v12_14_19.css

DEPLOY
Extract full ZIP to GitHub repo root. Preserve working CNAME, config.js and two-job deployment workflow.
Confirm both GitHub Pages jobs succeed, hard refresh https://bd.practiceking.in/mock-tests.html.
Test each subject filter on Sectional/Full tabs, and the separate Saved mock questions filters.
Backend patch from v12.14.18 must already be deployed for saved-question pagination, but this NEW filter requires no backend changes.
