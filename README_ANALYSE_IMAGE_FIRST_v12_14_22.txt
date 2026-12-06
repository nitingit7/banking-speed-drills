Banking Speed Drills v12.14.22 — Analyse: source final arrangement image FIRST

BASE: v12.14.21 Speed Drill puzzle/DI two-column frontend.
SCOPE: REGULAR Speed Drill Analyse only; no changes to Mock Tests, Speed Drill exam, importer, VM, collections or existing records.

Behavior
- When the completed-attempt API supplies answer_image_data in its current supported image data URI format, Analyse renders that original source image FIRST.
- When answer_note exists, the original note is shown immediately below the image in the SAME Solution from source PDF section.
- The image remains clickable to enlarge, with its existing size limits.
- Tagged two-column puzzle/DI questions show the solution in the RIGHT question pane, with shared source directions on the LEFT.
- Text-only answers continue to display normally. Image-only answers display just the source image; empty answers retain 'No solution available'.
- Practice re-attempt keeps the source image/note hidden until the user submits a practice answer.
- No answers/images are exposed during a live Speed Drill exam.

Modified existing frontend files (exactly two):
  js/drill-analyse.js   — single image-first solution panel
  drill.html            — updated cache-busting query for analysis JS only
New documentation file:
  README_ANALYSE_IMAGE_FIRST_v12_14_22.txt

Deployment
1. Extract the FULL zip at its root.
2. Upload all its contents to your GitHub Pages repository root (preserve CNAME, config.js and existing workflow).
3. Wait until the existing deployment jobs succeed; hard-refresh https://bd.practiceking.in/drill.html?mode=analyse&attempt=YOUR_COMPLETED_ATTEMPT_ID
4. In a completed Speed Drill with source answer_image_data, inspect the solution below the question: first image, then short answer_note.
5. Check a marker-tagged two-column puzzle/DI plus a legacy ordinary question.

Verification:
- JavaScript syntax validated (node --check).
- Eight executable unit tests on the actual analysis solution-rendering branch passed.
- ZIP integrity, unchanged file content comparisons and SHA256 verified.
- Full local Chromium E2E unavailable due to current environment's managed browser URL block policy.
- Live deployment not performed or verified.

No PocketBase restart or database migration required.
