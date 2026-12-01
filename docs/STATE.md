# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- DESIGN v3 "engineering dossier" + precision lab craft (decisions 0001, 0003, 0004, 0005; 2026-12-01): tokens in src/styles/global.css (midnight #090b0f, accent #83b5ff; light #f6f7f9 / #1d5bc6), anodized surface micro-luminance, Geist + IBM Plex Mono, native CSS `@view-transition { navigation: auto; }`, sliding nav pill (nav.js), global Cmd+K palette (CmdK.astro), mobile `.menu` dropdown drawer (`<= 760px`, includes CV + Cmd+K trigger).
- 3D Motion Engine = `src/scripts/kinetic3d.ts` (decision 0005, `9.6 kB` / `4.5 kB` gzip, zero `three.js` chunks, locked 60/120 fps on both phone and desktop browsers with `touch-action: pan-y` orbit and `IntersectionObserver` pause): 6 distinct domain-authentic 3D scenes (`hero`, `ecu`, `rag`, `ops`, `doc`, `agent`). The PCB/circuit scene (`ecu`) is used ONLY for CAN FD (`can-tools`), with zero Raspberry Pi connection.
- Hero = `src/components/Cinema.astro` (decision 0005): non-sticky 1-screen responsive split stage (`hero` 3D cross-lingual semantic constellation) + 3 separate domain pillars (`01 Applied AI`, `02 Linux & Infrastructure`, `03 Embedded & Automotive Networks` — strictly separate, no CAN-on-Pi mixup).
- Home (`src/components/Home.astro`): 01 Cinema split hero then `HeroFig.astro` (Fig. 1, interactive `CAN_H/CAN_L` differential + logic oscilloscope with mouse & touch bit scrubbing) · 02 `#work` flagships (A interactive 30-day uptime + incident readout, B `AiCinema` `rag` 3D stage + `Ask.astro` replay, C `AiCinema` `ecu` 3D stage + `CanScope` + live M_CAN sample-point micro-tuner) · 03 `#about` principles · 04 `#experience` timeline · 05 `#capabilities` (AI-first order; level matched by group domain, deep-linked to `/cv/?skill=...`) · 06 `#education` · 07 `#archive` table · 08 `#contact`. Copy: `src/i18n/v3/{en,de,ar}.json`. Name is always Latin, also in Arabic.
- CV (`src/pages/[...lang]/cv.astro` + `scripts/build-cv-pdf.mjs`, decision 0004): Applied-AI-first positioning (`cv.js` validated against `cv-admin`), 4-pillar "What I Build in AI" interactive X-Ray spotlight + measured AI KPIs, AI-first skills & project order, dual-mode `[ Interactive X-Ray | DIN-A4 Datasheet ]`, and 1-page A4 executive PDFs (`public/cv/moutaz-mohammad-cv-{en,de,ar}.pdf`).
- Case studies (`src/pages/[...lang]/projects/[slug].astro`): all 6 AI projects + `can-tools` open `#architecture` with `AiCinema.astro` (`rag` for `home-rag`, `ops` for `diag-agent` & `pi-n8n-ai-stack`, `doc` for `paperless-ai`, `agent` for `guarded-agent-template` & `whatsapp-agent-kit`, `ecu` for `can-tools`), followed by interactive SVG schematics (`Flow.astro`) or scenario walkthroughs (`AiSystemVisual.astro`).
- OG cards: `~/tools/shotenv/bin/python scripts/make-og.py` AFTER a build (reads `dist/index.html`), then build again.
- Numbers come from `src/content/uptime.json` (`sh scripts/uptime-snapshot.sh`, Kuma `stat_daily`), `rag-eval*.json`, `public/rag/index.json` (chunk count), `projects.js` evidence.
- AI: Worker RAG on Workers AI (`worker/index.js` + `rag.js`), static index `public/rag/index.json` (`node scripts/rag-index.mjs`).
- RAG eval (`scripts/rag-eval.mjs`): 60 questions (20 EN/DE/AR) + guard set (12 attacks, 6 harmless look-alikes). Hybrid against live; keyword baseline via local dev worker with `NO_AI=1` + `OUT=bm25`. 1 Dec 2026: hybrid 0.95 / MRR 0.91, keyword 0.83, guard 12/12 blocked, 1/6 false positive ("act as").
- CAN check: `scripts/can-crosscheck.mjs` (1,000 seeded frames, both site encoders + receiver + one bit flip per frame); Python reference = `~/projects/web/github-profile/scripts/canfd.py` (CRC-17 only). Results in `projects.js` `can-tools` evidence.
- Touch targets: 44 px height under `(pointer: coarse)`; header lang buttons stay 30–34 px wide at `<=420 px` so the AR header never overflows.
- Build here: `nice -n 19 docker run --rm -u "$(id -u):$(id -g)" -v /home/pi/moutazm.com:/app -w /app node:22-alpine npm run build`.

## In progress
- Nothing in progress.

## Next
- Nothing planned.

## Known problems
- diag-agent page limitation text says "re-diagnoses every 30 min" until the one-report-per-incident fix is installed on the Pi.
- Guard blocks harmless "act as …" questions (role-hijack rule); shown as a limitation, not fixed.
- M.Sc. date reads "Expected Jul/Aug 2027" (`cv.js`, owner data): owner should pick one month.
