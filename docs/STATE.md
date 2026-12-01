# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- DESIGN v3 "engineering dossier" + precision lab craft (decisions 0001, 0002, 0003; 2026-12-01): tokens in src/styles/global.css (midnight #090b0f, accent #83b5ff; light #f6f7f9 / #1d5bc6), anodized surface micro-luminance, Geist + IBM Plex Mono, native CSS `@view-transition { navigation: auto; }`, sliding nav pill (nav.js), global Cmd+K palette (CmdK.astro).
- Hero = Cinema.astro (decision 0002): sticky dark stage, 4 scroll chapters, real-time ECU board via src/scripts/ecu3d.ts on capable desktops, stills public/cine/{m,d}{0-3}.webp elsewhere.
- Home (src/components/Home.astro): 01 Cinema hero then HeroFig.astro (Fig. 1, interactive CAN_H/CAN_L differential + logic oscilloscope with cross-layer bit scrubbing) · 02 #work flagships (A interactive 30-day uptime + incident readout, B AiCinema 3D RAG stage + Ask.astro replay, C CanScope + live M_CAN sample-point micro-tuner) · 03 #about principles · 04 #experience timeline · 05 #capabilities (AI-first order; level matched by group domain, deep-linked to /cv/?skill=...) · 06 #education · 07 #archive table · 08 #contact. Copy: src/i18n/v3/{en,de,ar}.json. Name is always Latin, also in Arabic.
- CV (src/pages/[...lang]/cv.astro + scripts/build-cv-pdf.mjs, decision 0004): Applied-AI-first positioning (`cv.js` validated against `cv-admin`), 4-pillar "What I Build in AI" interactive X-Ray spotlight + measured AI KPIs, AI-first skills & project order, dual-mode `[ Interactive X-Ray | DIN-A4 Datasheet ]`, and 1-page A4 executive PDFs (`public/cv/moutaz-mohammad-cv-{en,de,ar}.pdf`).
- Case studies: src/pages/[...lang]/projects/[slug].astro — all 6 AI projects open `#architecture` with `AiCinema.astro` (`src/scripts/ai3d.ts` sharing the single `three` chunk + `public/ai-cine/*.webp` mobile posters, 4 camera stages + live guardrail/attack switch), followed by interactive SVG schematics (`Flow.astro`) or scenario walkthroughs (`AiSystemVisual.astro`).
- OG cards: `~/tools/shotenv/bin/python scripts/make-og.py` AFTER a build (reads dist/index.html), then build again.
- Numbers come from src/content/uptime.json (`sh scripts/uptime-snapshot.sh`, Kuma stat_daily), rag-eval*.json, public/rag/index.json (chunk count), projects.js evidence.
- AI: Worker RAG on Workers AI (worker/index.js + rag.js), static index public/rag/index.json (`node scripts/rag-index.mjs`).
- RAG eval (scripts/rag-eval.mjs): 60 questions (20 EN/DE/AR) + guard set (12 attacks, 6 harmless look-alikes). Hybrid against live; keyword baseline via local dev worker with NO_AI=1 + OUT=bm25. Numbers flow from rag-eval*.json into home, Ask panel and the home-rag case study evidence (projects.js, filled by hand from the JSON: re-check after every re-run). 1 Dec 2026: hybrid 0.95 / MRR 0.91, keyword 0.83, guard 12/12 blocked, 1/6 false positive ("act as").
- CAN check: scripts/can-crosscheck.mjs (1,000 seeded frames, both site encoders + receiver + one bit flip per frame); Python reference = ~/projects/web/github-profile/scripts/canfd.py (CRC-17 only). Results in projects.js can-tools evidence.
- Touch targets: 44 px height under (pointer: coarse); header lang buttons stay 32 px wide at <=420 px or the AR header overflows.
- Build here: docker node:22-alpine as root, then chown dist to pi (dist was root-owned).

## In progress
- Nothing in progress. (After deploy settles: optionally re-run `scripts/rag-eval.mjs` against live.)

## Next
- Nothing planned.

## Known problems
- diag-agent page limitation text says "re-diagnoses every 30 min" until the one-report-per-incident fix is installed on the Pi.
- Guard blocks harmless "act as …" questions (role-hijack rule); shown as a limitation, not fixed.
- M.Sc. date reads "Expected Jul/Aug 2027" (cv.js, owner data): owner should pick one month.
