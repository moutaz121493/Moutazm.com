# 0004 — Cinematic 3D AI stages (`AiCinema`) & Applied-AI-first CV / PDFs
Date: 2026-12-01 · Status: accepted, live since 2026-12-01

## Context
Owner asked for cinematic 3D motion in the AI projects matching the homepage ECU scene, and for the resume to put stronger focus on Applied AI overall and what he can concretely build in AI.

## Decision
- `src/scripts/ai3d.ts` + `src/components/AiCinema.astro`: real-time Three.js PBR bench (`RoomEnvironment`, anodized carrier board, optical prompt-injection/redaction prism gate, 3D HNSW vector lattice + BM25 blades for `home-rag`, read-only collector rack for `diag-agent`/`pi-n8n-ai-stack`, atomic SQLite budget lock & schema die for `paperless-ai`/`guarded-agent-template`/`whatsapp-agent-kit`, QFP-128 tensor/RRF core, and assembling cited output plate). Shares the single Vite `three` chunk with `ecu3d.ts` (zero duplicate Three.js bytes).
- Pre-rendered WebP posters (`public/ai-cine/<slug>.webp`) exported from the real 3D scenes via `#ai-poster=<slug>` serve phones, coarse pointers, and reduced-motion users instantaneously.
- Mounted in `#architecture` across all 6 AI case studies and in Flagship B (`Cross-lingual RAG`) on the homepage, with 4 interactive camera chapters, pointer orbit, and a live `[ Normal pipeline | Guardrail / attack test ]` switch.
- `src/content/cv.js` (validated via `cv-admin/server.py`), `src/pages/[...lang]/cv.astro`, and `scripts/build-cv-pdf.mjs`: reframed around `Applied AI & Embedded Systems Engineer`, added a 4-pillar "What I Build in AI" interactive spotlight + KPI bar, moved `Applied AI, RAG & Agentic Systems` to Skill Group #1 (keeping honest `own` vs `pro` badges via domain match in `Home.astro` and `cv.astro`), ordered AI projects first, re-synced `public/rag/index.json`, and regenerated all 3 single-page A4 executive PDFs (`en`, `de`, `ar`).

## Why
Gives German AI/CTO hiring leads immediate visual and quantitative proof of production AI skills (hybrid cross-lingual RAG, deterministic guardrails/redaction, reproducible evals, cost-bounded edge/Workers deployment) while maintaining 1-page A4 PDF discipline and mobile speed.

## Rejected
- Generic floating particle spheres: violates the hardware/CAD engineering bar.
- Loading Three.js on mobile phones: pre-rendered `.webp` posters preserve battery and snappy DCL.
