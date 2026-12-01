# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- DESIGN v3 "engineering dossier" (decision 0001, 2026-12-01): tokens in src/styles/global.css (midnight #090b0f, accent #83b5ff; light #f6f7f9 / #1d5bc6), Geist + IBM Plex Mono, shared classes .sh (numbered section header), .fig (figure plate), .spec, .result, .arrow-link. fx.js = theme switch + [data-copy] buttons.
- Home (src/components/Home.astro): 01 hero + HeroFig.astro (Fig. 1, real CAN FD frame + measured values) · 02 #work flagships (A uptime chart, B Ask.astro replay, C CanScope compact) · 03 #about principles · 04 #experience timeline · 05 #capabilities (pro / own / basics levels) · 06 #education · 07 #archive table · 08 #contact. Copy: src/i18n/v3/{en,de,ar}.json (EN source; DE by Gemini 4 Carbon Medium, AR by Gemini 4 Hydrogen High). Name is always Latin, also in Arabic.
- Case studies: src/pages/[...lang]/projects/[slug].astro (spec sheet, sticky TOC, numbered sections, empty sections omitted).
- OG cards: `~/tools/shotenv/bin/python scripts/make-og.py` AFTER a build (reads dist/index.html), then build again.
- Numbers come from src/content/uptime.json (`sh scripts/uptime-snapshot.sh`, Kuma stat_daily), rag-eval*.json, public/rag/index.json (chunk count), projects.js evidence.
- AI: Worker RAG on Workers AI (worker/index.js + rag.js), static index public/rag/index.json (`node scripts/rag-index.mjs`).
- Build here: docker node:22-alpine as root, then chown dist to pi (dist was root-owned).

## In progress
- v3 redesign built and checked locally, NOT pushed (owner must say "push").

## Next
- Nothing planned.

## Known problems
- diag-agent page limitation text says "re-diagnoses every 30 min" until the one-report-per-incident fix is installed on the Pi.
- M.Sc. date reads "Expected Jul/Aug 2027" (cv.js, owner data): owner should pick one month.
