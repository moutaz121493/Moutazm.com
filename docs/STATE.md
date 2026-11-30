# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- Status labels are honest: n8n stack = Open-source template (n8n is stopped on the Pi); WhatsApp kit + guarded agent = live; Moutaz Home / Paperless AI / Home RAG have no public repo and say "Private · code walkthrough on request".
- CV: planned GCP cert removed (stays only in Now & Next); B.Sc. note says ZAB recognition in progress.
- "Ask about me" AI is OFF by choice: the Worker's Gemini key was deleted, the widget falls back to the built-in keyword answers. Owner chose not to add a new key or route it through agy.
- CV PDFs: `npm run build` inside node:22-alpine can NOT render them (no Playwright there) and silently reuses the committed PDFs. Rebuild them by running scripts/build-cv-pdf.mjs with the Pi's /home/pi/tools/shotenv Python, then commit public/cv/*.pdf.
- Hero: View CV is the primary button; an "At a glance" tile (counts computed from projects.js) replaced the clock.
- Project pages can carry `evidence` (stats, optional real incident, limitations) per language; used by moutaz-home and diag-agent, numbers dated "Measured on 30 Nov 2026" (Kuma DB, restore-test pushes, ~/reports/site/incidents). Refresh them by re-running the same queries. Paperless AI evidence waits for a hand-checked sample from the owner.
- 3D (hero3d.ts, d3hero.js) redesigned by agy 2026-11-30 under a perf budget: no postprocessing/bloom, named three imports, render only when visible, adaptive DPR. Hero stills public/hero/core-*.webp are rendered from that scene (phones only see the still): re-render them when the scene changes. aiv3d.ts (project-page visuals) still uses bloom.
- Cards have NO backdrop-filter (it re-rendered 30 blurs per frame over the animated background); keep it that way.
- Open items are in `TODO.md`.

## In progress
- Nothing.

## Next
- Nothing planned.

## Known problems
- None recorded.
