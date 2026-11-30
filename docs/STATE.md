# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- Status labels are honest: n8n stack = Open-source template (n8n is stopped on the Pi); WhatsApp kit + guarded agent = live; Moutaz Home / Paperless AI / Home RAG have no public repo and say "Private · code walkthrough on request".
- CV: planned GCP cert removed (stays only in Now & Next); B.Sc. note says ZAB recognition in progress.
- "Ask about me" AI is OFF by choice: the Worker's Gemini key was deleted, the widget falls back to the built-in keyword answers. Owner chose not to add a new key or route it through agy.
- CV PDFs: `npm run build` inside node:22-alpine can NOT render them (no Playwright there) and silently reuses the committed PDFs. Rebuild them by running scripts/build-cv-pdf.mjs with the Pi's /home/pi/tools/shotenv Python, then commit public/cv/*.pdf.
- Hero: View CV is the primary button; an "At a glance" tile (counts computed from projects.js) replaced the clock.
- Project pages can carry `evidence` (stats, optional real incident, limitations) per language; used by moutaz-home and diag-agent, numbers dated "Measured on 30 Nov 2026" (Kuma DB, restore-test pushes, ~/reports/site/incidents). Refresh them by re-running the same queries. Paperless AI evidence waits for a hand-checked sample from the owner.
- Hero = live AI pipeline console (src/components/Console.astro -> POST /api/ask, worker/index.js + worker/rag.js, SSE trace events). Workers AI binding "AI" (free plan, no key): bge-m3 embeddings, Llama 3.3 70B (fallback 3.1 8B) via vars.LLM_MODELS. Corpus = src/rag/corpus.js (public site text, EN/DE/AR, built to /rag/corpus.json). Vectors: public/rag/index.json if present (scripts/rag-index.mjs, needs Workers AI on the API token) else the Worker embeds the corpus itself and caches it (Cache API). Guard = 7 regex rules before any model. retrieveOnly flag skips generation (used by scripts/rag-eval.mjs).
- Console "Send over CAN FD" mode: src/scripts/canfd.js (ISO CAN FD encoder + receiver; tests in the 2026-11-30 session: stuffing, 6/7 fixed stuff bits, all single-bit flips detected) + src/scripts/scope.js (canvas scope). CRC values follow the ISO algorithm but were not compared with an external test vector yet.
- Evaluation (shown in the console idle state): keyword-only Recall@5 0.78 / MRR 0.74 (src/content/rag-eval-bm25.json) vs live hybrid 1.00 / 0.94 (src/content/rag-eval.json, `node scripts/rag-eval.mjs` against moutazm.com, measured 2026-11-30). Re-run after content changes.
- Known small issue: in Arabic the CAN bus trace row mixes English technical text into RTL.
- No 3D anywhere: /3d redirects (public/_redirects) to /projects/can-tools/; project visuals (AiSystemVisual) are flat steppers; three.js is unused (still in package.json/lockfile).
- Local test harness: `node scripts/dev-worker.mjs` runs the real Worker on 127.0.0.1:8787 (NO_AI=1 without Workers AI).
- Cards have NO backdrop-filter (it re-rendered 30 blurs per frame over the animated background); keep it that way.
- Open items are in `TODO.md`.

## In progress
- Nothing.

## Next
- Nothing planned.

## Known problems
- None recorded.
