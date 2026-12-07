BANKING SPEED DRILLS v12.14.25 — FRONTEND PERFORMANCE OPTIMIZATION
=================================================================
- Files changed from prepared v12.14.22 full frontend:
    drill.html, js/drill-exam.js, js/drill-api.js
- Save & Next / Mark for Review & Next now use ONE atomic authenticated
  backend endpoint /attempts/{id}/save-and-advance.
- Shared Reasoning Puzzle or DI left pane and original question image are
  reused when the next question has the identical context, left image and
  puzzle group identity. Right question/options update normally.
- Source Base64 images are not compressed, edited or re-encoded.
- Existing v12.14.21 two-column 50/50 layout, mobile stacking, old untagged
  single-column questions and v12.14.22 completed Analyse are retained.
- Existing palette navigation, timer, scoring, attempt history, security,
  and all mock-test code are unchanged.
- REQUIREMENT: deploy the private v12.14.25 VM backend patch BEFORE this
  frontend. Cached older frontend continues to work with the new VM.
- Firefox Malwarebytes Browser Guard extension caused significant measured
  additional slowdown; this update cannot control third-party extensions.
- Local tests passed; live deployment has NOT been verified.
