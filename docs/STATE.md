# State — moutazm.com
Current facts only (no diary). Agents update this at the end of every task.

## Now
- DESIGN "Instrument Grade" (spec by Gemini 4 Carbon, built 2026-12-01): tokens + base in src/styles/global.css (graphite #0c0d0f / lab-white #fafafa, one vermilion accent, Geist + Geist Mono, IBM Plex Sans Arabic), old variable names are aliases. No background animation, no reveals, no glows, no backdrop-filter, transitions <= 280 ms. fx.js = theme switch only. Floating Guide chat removed.
- Home (src/components/Home.astro, 2026-12-01 final): SignalHero.astro (H1 decoded live from real CAN FD frames, src/scripts/signalhero.js) → "Ask the AI I built" (Ask.astro replay of a REAL recorded run per language: src/content/replay-{en,de,ar}.json, re-record with curl when answers change) → Proof.astro bento (uptime from src/content/uptime.json via `sh scripts/uptime-snapshot.sh` = Kuma stat_daily; raw heartbeats only cover ~2 days, never use them for 30-day numbers) → #systems (4 flagship + 4 tools) → #can-scope (CanScope.astro: canfd.js + scope.js, fault switch) → #experience (CV data from cv.js + capabilities table) → #contact. About / Now / Skills / Hobbies sections are gone (data still in cv.js for the CV page/PDF).
- New copy lives in src/i18n/ig/{en,de,ar}.json via src/content/ig.js (home + ask microcopy + per-project "plain" layer). DE translated by Gemini Carbon, AR by Gemini Hydrogen; English is the source. Change EN, then re-translate.
- Project pages: two layers (In plain words from ig plain[slug] / For engineers from projects.js). "Ask about this project" links to /?ask=<question>#ask.
- AI: Worker RAG on Workers AI (worker/index.js + rag.js), corpus 141 chunks incl. plain layers, static index public/rag/index.json (`node scripts/rag-index.mjs`, token has Workers AI now). Eval live 2026-12-01: hybrid Recall@5 1.00 / MRR 0.94 vs keyword 0.78 / 0.74 (`node scripts/rag-eval.mjs`).
- Speed (Pi, 4x throttled phone): ~150 ms blocking, 60 fps scroll; largest JS 5.4 KB gz; no three.js.
- Pending: diag-agent page limitation text ("re-diagnoses every 30 min") until the one-report-per-incident fix is installed on the Pi.

## In progress
- Nothing.

## Next
- Nothing planned.

## Known problems
- None recorded.
