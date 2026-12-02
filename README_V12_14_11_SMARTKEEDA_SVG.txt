Banking Drill v12.14.11 — Mock Test provider image compatibility (FRONTEND)

Based on the complete v12.14.10 frontend. ONLY mock-drill.html cache-busting query and js/mock-rich.js were changed; this README is new.
Adds the exact SmartKeeda HTTPS assets prefix /smartkeeda-assets/testzoneassets/images/myfiles/images2/ on host in-maa-1.linodeobjects.com for .svg, .jpg, .jpeg, .png, .webp.
SVG files are used exclusively as <img> resources; untrusted SVG markup is never inlined. Existing HTML sanitizer and Guidely support unchanged.
All Speed Drill files, mock timers, scoring, answer hiding, palette, scrolling, and 17px/16px mock text styling remain unchanged.
Requires companion VM importer allowlist patch for importing SmartKeeda JSON. Deploy frontend once; future compatible master JSON imports are backend-only.
External images may fail if source site restricts third-party loading. Check source image accessibility and provider permission.
