# moutazm.com — rules for every agent

## Goal
The owner's personal portfolio and CV: trilingual (English, German, Arabic with full RTL), static, free to run. Its job is to convince a German CTO or recruiter within 5 seconds.

## Spirit
Real engineering substance, honest numbers, tactile HUD (dark) and Retro-Tech (light) craft, 120 fps ergonomics, no cookies, no analytics, no trackers, no cliche AI copy. Check EN, DE and AR (RTL) for every text change. A `GEMINI.md` already exists here and is kept.

## Architecture
Astro static site. `src/content/cv.js` (text, en/de/ar, edited by cv-admin), `site.js` (labels, legal), `projects.js` (write-ups), `src/components/`, `src/pages/[...lang]/`, `scripts/build-cv-pdf.mjs` (PDFKit CV PDFs). Hosted on Cloudflare Workers static assets.

## How to run, test, deploy
`npm run build` (see package.json). Cloudflare deploys from `main`: never push without the owner's OK. Render 390 px and 1440 px screenshots before showing UI work.

## Memory
- Current state: `docs/STATE.md` (update at the end of every task).
- Decisions: `docs/decisions/` (one file per decision; copy 0000-template.md).
- Personal rules for all projects: `~/agent-brain/global/AGENTS.md`.
