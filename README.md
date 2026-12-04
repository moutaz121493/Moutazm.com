# moutazm.com

Portfolio and CV of **Moutaz Mohammad**, an automotive embedded / CAN FD test engineer building production AI
systems. Live at **[moutazm.com](https://moutazm.com)** in English, German and Arabic (full right-to-left layout).

The site is also a working system. Every number on it is measured, and the scripts that measure it are in this repo.

| What | Measured |
| :--- | :--- |
| "Ask me" RAG console (Workers AI, `bge-m3` + BM25 fused with RRF) | Recall@5 **0.95** / MRR 0.91 on 60 EN/DE/AR questions; keyword-only baseline 0.83 |
| Prompt-injection guard | **12/12** attacks blocked; 1 of 6 harmless look-alikes wrongly blocked (shown on the site as a limitation) |
| CAN FD frame encoder | **1,000/1,000** random frames bit-identical across two encoders; 1,000/1,000 injected bit faults rejected |
| Home server uptime (Uptime Kuma, 30 days) | **99.99 %** over 238,718 checks |

Results as of 1 Dec 2026. Re-run them with the scripts listed below.

## Architecture

```mermaid
flowchart LR
    U["Browser (EN / DE / AR)"] --> W["Cloudflare Worker"]
    W -->|static| A["Astro build: pages, CV PDFs, RAG corpus + bge-m3 index"]
    W -->|/api/ask| G["Guard → embed (bge-m3) → BM25 + vector, RRF → Llama 3.3 70B, streamed"]
```

- **Astro 5**, static output with no client framework. Small hand-written scripts handle motion, the CAN FD scope and the 3D scenes (`src/scripts/`).
- **Cloudflare Worker** (`worker/`) serves the assets and the RAG endpoint, with a per-IP rate limit. It runs on Workers AI, so there are no third-party API keys.
- **CV PDFs** (EN/DE/AR) are built at build time from the same data as the CV page (`scripts/build-cv-pdf.mjs`).
- No cookies, analytics or trackers. Fonts are self-hosted. A Content-Security-Policy and HSTS are set in `public/_headers`.

## Reproduce the numbers

```bash
node scripts/rag-index.mjs        # rebuild the bge-m3 vector index from the site's public text
node scripts/rag-eval.mjs         # 60-question retrieval eval + 18-case guard set
node scripts/can-crosscheck.mjs   # 1,000 seeded CAN FD frames, cross-encoder + fault injection
sh   scripts/uptime-snapshot.sh   # 30-day uptime from Uptime Kuma daily stats
```

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # CV PDFs + static site into dist/
```

## Layout

```
src/content/      CV and page text (cv.js), projects + evidence (projects.js), eval and uptime results (*.json)
src/components/   page sections: RAG explorer, CAN FD scope and frame builder, bit-timing calculator, 3D scenes
src/pages/        one route per page type, generated for every language
worker/           Cloudflare Worker: assets + RAG pipeline (rag.js)
scripts/          build, index, eval and cross-check tools
```

## Principles

- Numbers or nothing: each claim links to its evidence and states its limits.
- Respects "reduce motion" (one switch, `html[data-motion]`); 3D code loads only when needed.
- Work is described generically: no employer customer names, internal tools or code. No private homelab details.
