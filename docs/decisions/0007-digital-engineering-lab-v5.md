# 0007 — Digital Engineering Lab v5 (Monumental Hero, Isometric Console, Containment Studio & 3D Blueprint CV)

- **Date:** 2026-12-02
- **Status:** Accepted & Deployed

## Context & Problem
While v3/v4 introduced a clean precision bench, the layout still resembled a traditional developer portfolio rather than an immersive digital engineering laboratory. In addition, using `display: flex` with unequal flanking pill widths under the centered hero statement shifted the central circular trigger off-axis, and sharing `localStorage.theme` with homelab tools caused visitors with cached light-mode state to miss the dark laboratory experience.

## Decision
1. **Monumental Centered Lusion Opening + 5-Plane Exploded Stack (`Cinema.astro` + `kinetic3d.ts`):**
   - Full-viewport `#020305` centered opening with metallic silver display typography, a dead-centered (`0.0px` axis delta across EN/DE/AR) 3-column symmetric button grid (`242px` equal-width pills flanking the `112px` magnetic `( ▶ ENTER LAB )` orb; stacked orb-first on mobile), and a `1px` vertical laser scroll filament.
   - Seamless wide 5-plane exploded 3D stack (`addRoundedSheet` smoked-glass planes above and below a dual-socket matte-black hardware board with an ice-blue neon under-rim halo) with click-layer-to-section navigation.
2. **Multi-Pane Isometric Command Console (`LabConsoleMatrix.astro`):**
   - Left domain-filter dock + 5 horizontal system rows with glowing hex badges, animated 4-stage pipelines, 3D isometric system islands, guardrail event feed, `2022 → 2026` evolution matrix, live production code tabs, red-vs-green differential benchmark bars, and a clickable knowledge graph wired to `Ask.astro`.
3. **Warm-Amber Frosted AI Containment Studio (`AmberContainmentScene.astro` + `DiagInspector.astro`):**
   - Isometric frosted warm-amber cube housing a breathing 10-ray golden starburst surrounded by 4 server racks (`⚠`), voxel cloud, magma-lit secret vault, and 6 human operators with interactive `(✕)` / `(✓)` boundary gates + `00:00 → 00:06` timed incident replay.
4. **Isometric Personal Engineering Lab Cutaway (`IsoLabRoom.astro` + `InfraTopology.astro`):**
   - Interactive 3D cutaway of the Wolfenbüttel lab (dual Cyan/Amber glass server cabinets, CAN FD schematic & scope bench, AI terminal + warm desk lamp, animated floor cables, and live `⚡ Simulate Paperless HTTP 400` switch).
5. **Reactive 3D Blueprint & Neural Proof-Wiring CV (`src/pages/[...lang]/cv.astro`):**
   - Live 3D core inside the CV header that morphs scenes (`hero`/`rag`/`ops`/`infra`/`ecu`) as skills are explored, paired with an animated Bezier Competency → Proof wiring blueprint (hidden cleanly in `DIN-A4 Datasheet` / print mode).
6. **Isolated Dark-Default Theme Key (`mm_lab_theme`):**
   - Defaults every visitor into the pitch-black obsidian lab (`#040609`) while preserving explicit Light/Dark switching.

## Rejected
- Heavy WebGL/Three.js bundles (`>500 kB`): our zero-dependency `kinetic3d.ts` (`9.41 kB` gzip) + vector isometric studio scenes deliver `60–120 fps` on phone and desktop with `0` external dependencies and strict `default-src 'self'` CSP compliance.
