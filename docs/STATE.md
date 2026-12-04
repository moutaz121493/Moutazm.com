# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- DESIGN v5 "Digital Engineering Laboratory" (decisions 0001–0007; 2026-12-02): pitch-black obsidian tokens in `src/styles/global.css` (`#040609` canvas, `#0b0f17` surface, `#55d6c2` Signal Teal, `#ffb042` Containment Amber; isolated `mm_lab_theme` key defaulting to Dark Lab Mode), monumental centered Lusion hero (`Cinema.astro`: `#020305` void, symmetric 3-column `0.0px`-centered `124px` `( ▶ ENTER LAB )` magnetic orb + equal `242px` pills, `1px` scroll filament, and wide 5-plane exploded matte-black motherboard + ice-blue rim + rounded smoked-glass stack), header `● Console ⌘K` pill (`Base.astro` + `CmdK.astro`), genuine self-hosted font weights (`Geist 400/500/600` + `IBM Plex Mono 400/500/600` + `IBM Plex Sans Arabic 400/500/600` with zero browser fake-bold synthesis, Arabic `.mono`/`.chip` mapped to `IBM Plex Sans Arabic` + `tabular-nums`, and `svg[dir="ltr"] { direction: ltr; unicode-bidi: isolate; }`), native `@view-transition`, spring nav pill (`spring.ts` + `nav.js`).
- 3D & Isometric Studio Scenes (`kinetic3d.ts` `9.03 kB` gzip + `AiCinema.astro` + `LabConsoleMatrix.astro` + `AmberContainmentScene.astro` + `IsoLabRoom.astro`):
  - `kinetic3d.ts`: exact right-handed $SO(3)$ rotation, perspective winding back-face culling, horizontal Separating-Plane (BSP) + Z-sort hybrid (`bspBelow`/`bspAbove`), ResizeObserver-safe immediate backing-buffer render, and 7 grounded obsidian hardware assemblies (`hero` 5-plane stack, `ops` Faraday containment vault + physical lockdown gates, `rag` dual-lane `bge-m3` + `BM25` optical bench, `infra` enclosed 15-blade Oxide-style rack + 3-2-1 Restic vault, `ecu` 4-layer CAN FD PCB with seated QFP-64 & differential bus, `doc` OCR scanner deck, `agent` SO(3) HITL gimbal vault).
  - `Cinema.astro` & `AiCinema.astro`: open-zero tabular `00`–`04` / `01`–`04` stage pills (never misread as `Q1`–`Q4`), assembled default on `01`–`04` hardware scenes with smooth `Explode 3D` inspection lifts, dedicated top hardware control bar + bottom telemetry readout deck in `AiCinema.astro` (zero scrim or HUD overlap on mobile/desktop).
  - `LabConsoleMatrix.astro`: left domain dock + 5 isometric 3D island pipeline rows + guardrail event feed + `2022 → 2026` evolution matrix + live code kernel tabs + mirrored red/green differential bars + clickable knowledge graph.
  - `AmberContainmentScene.astro` & `DiagInspector.astro`: warm-amber frosted containment cube with 10-ray starburst, 4 server racks (`⚠`), voxel cloud, magma secret vault, 6 operators, clickable `(✕)`/`(✓)` gates, and `00:00 → 00:06` timed incident replay.
  - `IsoLabRoom.astro` & `InfraTopology.astro`: interactive isometric Wolfenbüttel lab cutaway (Cyan/Amber glass server cabinets, CAN FD schematic desk, AI terminal + warm lamp, animated floor cables, `⚡ Simulate Fault` cascade).
  - `RagExplorer.astro`: 7-stage hybrid RAG pipeline strip, interactive SVG retrieved-chunk knowledge graph, and EN/DE/AR `BM25 (0.83) vs Hybrid (0.95)` comparator; `privacy.astro` updated across EN/DE/AR to Cloudflare Workers AI (`bge-m3` + Llama).
- CV (`src/pages/[...lang]/cv.astro` + `scripts/build-cv-pdf.mjs`, decisions 0004, 0007): reactive 3D Architecture Core inside CV hero (morphs between `hero`/`rag`/`ops`/`infra`/`ecu` on skill focus), animated SVG Competency → Proof Bezier wiring blueprint, 4-pillar AI X-Ray matrix, dual-mode `[ Interactive X-Ray | DIN-A4 Datasheet ]`, and 1-page A4 executive PDFs (`public/cv/moutaz-mohammad-cv-{en,de,ar}.pdf`).
- OG cards: `~/tools/shotenv/bin/python scripts/make-og.py` AFTER a build (reads `dist/index.html`), then build again.
- Numbers come from `src/content/uptime.json` (`sh scripts/uptime-snapshot.sh`, Kuma `stat_daily`), `rag-eval*.json`, `public/rag/index.json` (chunk count), `projects.js` evidence.
- AI: Worker RAG on Workers AI (`worker/index.js` + `rag.js`), static index `public/rag/index.json` (`node scripts/rag-index.mjs`).
- RAG eval (`scripts/rag-eval.mjs`): 60 questions (20 EN/DE/AR) + guard set (12 attacks, 6 harmless look-alikes). Hybrid against live; keyword baseline via local dev worker with `NO_AI=1` + `OUT=bm25`. 1 Dec 2026: hybrid 0.95 / MRR 0.91, keyword 0.83, guard 12/12 blocked, 1/6 false positive ("act as").
- CAN check: `scripts/can-crosscheck.mjs` (1,000 seeded frames, both site encoders + receiver + one bit flip per frame); Python reference = `~/projects/web/github-profile/scripts/canfd.py` (CRC-17 only). Results in `projects.js` `can-tools` evidence.
- Motion: `html[data-motion="full"|"reduce"]` is the single switch (set in `Base.astro` head: saved `mm_motion` wins, else the OS "Reduce motion" setting). CSS uses `:global(:root[data-motion=…])`, JS reads `dataset.motion`; footer "Motion: on/off" button + Cmd+K action toggle it live (`fx.js`, event `mm:motion`). In reduce mode `kinetic3d.ts` has no autoplay but still renders ~1.4 s after each drag/hover/stage click (decision 0008).
- Home 06 "How I work": 4 rule tiles + a full-width learning-pattern strip (learn → build → measure; copy in `about.learn` of `src/i18n/v3/*.json`, Arabic Latin terms wrapped in LRI/PDI). The chat's "Learning" line in `cv.js` says the same.
- diag-agent numbers (67 reports, 33/67 high-confidence, 15/67 unclear, ~16 problems, 42 days; measured 4 Dec 2026 from `~/reports/site/incidents/incidents.json`) are hard-coded in 11 files: projects.js, i18n/v3 + i18n/ig (all langs), Home, Cinema, AiCinema, AmberContainmentScene, DiagInspector, LabConsoleMatrix, Flow, scripts/build-cv-pdf.mjs. Refresh all together.
- CV PDFs: the Docker build reuses `public/cv/*.pdf` (no Playwright inside). After CV text changes: `node scripts/build-cv-pdf.mjs --html-only /out` in Docker, then render the 3 HTML files to `public/cv/` with `~/tools/shotenv/bin/python` (A4, print_background, prefer_css_page_size).
- After any text change: `node scripts/rag-index.mjs` (incremental) so no RAG chunk is stale.
- Touch targets: 44 px height under `(pointer: coarse)`; header lang buttons stay 30–34 px wide at `<=420 px` so the AR header never overflows.
- Build here: `nice -n 19 docker run --rm -u "$(id -u):$(id -g)" -v /home/pi/moutazm.com:/app -w /app node:22-alpine npm run build`.

## In progress
- Nothing in progress.

## Next
- Nothing planned.

## Known problems
- Guard blocks harmless "act as …" questions (role-hijack rule); shown as a limitation, not fixed.
