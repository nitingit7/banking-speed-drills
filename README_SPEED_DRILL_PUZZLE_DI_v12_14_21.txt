Banking Speed Drills v12.14.21 — Puzzle and DI Two-Column Layout

Scope: regular Speed Drill live exam and completed-attempt Analyse only.
No PocketBase migration or importer change is bundled.
No existing question, topic, answer, record, scoring, deadline, mock-test or Speed Drill navigation behavior is changed.

WHY THIS NEEDS EXPLICIT METADATA:
The current regular drill API returns question_text, one question_image_data and options.
There is no separate group/passage field. Frontend cannot reliably guess where shared directions end and a question begins.

FOR NEW APPROVED IMPORTS ONLY: The question_text value can carry two non-displayed metadata markers:
[[BD_CONTEXT_V1]]
<original shared directions, passage, seating/puzzle setup, DI table text; exact source>
[[BD_QUESTION_V1]]
<original specific question wording; exact source>

To place an existing question_image_data image to the RIGHT instead of the default left contextual pane:
[[BD_CONTEXT_V1]]
<original shared material>
[[BD_QUESTION_V1]]
[[BD_IMAGE_RIGHT_V1]]
<original question text>

The marker lines are application metadata only; the UI removes them. They are NOT printed source content.
If the importer rejects such text or imposes a size limit, STOP, flag it, do not change importer/schema without approval.
Use exactly five printed options, original source answer index, source_ref and solution.
If no reliable separation or shared data, leave question_text completely unchanged: it will stay one column.
Repeat shared directions verbatim in each related question's record because the regular drill database has no group/passage relationship.
Do not inject HTML or approximate missing tables; use exact source text and image references supported by current importer.
One image can be stored in question_image_data; context images default left, question-only image use explicit IMAGE_RIGHT marker.
If both separate context and question images are essential, HOLD for a compatible data/storage solution: do not discard an image.

Display: desktop question-area split 50/50; independently scrollbar-scrollable panes (wheel blocked by existing security policy); mobile stacks and touch-scrolls. Analyse uses existing passage renderer and preserves original review/source ID/solution controls. No changes to question palette or timers.

Known limitation: Existing untagged questions remain single-column. Reformatting previously imported questions would require separate, source-reviewed approval and should not be done automatically. If source content carries literal marker strings, leave untagged and flag for review.
