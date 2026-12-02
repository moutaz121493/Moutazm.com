# 0006 — True SO(3) Shaded 3D Engine (Explode 3D) & Low-Text Interactive Bento Redesign
Date: 2026-12-01 · Status: accepted (supersedes flat-wireframe kinetic3d v1)

## Context
Owner flagged two core gaps in the previous design:
1. The original `kinetic3d.ts` drew flat unshaded stick-figure boxes/rings without back-face culling or Z-sorting and had non-orthonormal Euler ring math (`ry = sin*cos(rot); rz = sin*sin(rot)`) that squashed/flipped shapes during rotation.
2. The homepage had too much long-form essay text and too little tactile Big Tech interactivity.

## Decision
- Rewrote `src/scripts/kinetic3d.ts` (`5.98 kB` gzip, zero external dependencies) with:
  - Exact right-handed $SO(3)$ rotation (`360°` unbounded inertial yaw + clamped pitch + double-tap reset + pointer tilt).
  - Exact perspective screen-space winding back-face culling and unified camera-space back-to-front Z-sorting across solid faces, occluded orthonormal 3D ring segments, beams, and volumetric pulses.
  - Lambertian key + cool rim + specular lighting and interactive **`Explode 3D`** layer separation across all 7 scenes (`hero`, `ecu`, `rag`, `infra`, `ops`, `doc`, `agent`).
- Redesigned `Cinema.astro`, `Home.astro`, `AiCinema.astro`, and `[slug].astro`:
  - Cut homepage prose by ~65% into punchy 1-line claims paired with hands-on interactive stages (`Explode 3D`, `[ Core | 01 AI | 02 Infra | 03 CAN ]` stage switcher, segmented evaluation/regime matrices, custom Vernier sample-point caliper).
  - Replaced the static `#archive` text table with a 5-card **Interactive Systems Bento Grid** featuring `[ Metrics | Guardrails ]` switches, added an interactive domain filter on `#capabilities`, and placed the 3D stage above the fold on every `/projects/[slug]/` header.

## Why
Delivers Apple/Linear/Raycast visual polish, mathematically exact 3D rotations and occlusion, and immediate hands-on interaction while staying `< 6 kB` gzipped for the 3D engine.
