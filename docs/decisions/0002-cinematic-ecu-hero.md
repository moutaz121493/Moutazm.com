# 0002 — Cinematic 3D hero: the ECU board
Date: 2026-12-01 · Status: superseded by 0005-zero-lag-kinetic3d-and-mobile.md (2026-12-01)

## Context
Owner asked for a "very professional, iPhone-like, cinematic" view with 3D, and chose the automotive ECU board as the
hero object (over a Raspberry Pi model or an abstract signal sculpture).

## Decision
- src/components/Cinema.astro: sticky stage under the header (380svh track), 4 chapters (hero, embedded, infrastructure,
  applied AI) faded by scroll; captions are real text; stage always dark in both themes.
- src/scripts/ecu3d.ts (three 0.181, ~139 KB gz, dynamic import): procedural board (QFP-144 MCU with fading lid over an
  iridescent die, CAN FD transceiver, crystal, flash, SMD parts, ribbed connector), cable that grows to a server,
  pulses along the real route (arc-length limits per chapter), tokens assembling into an answer card with an accent citation.
  Loads only on fine pointer + >= 900 px + WebGL2 + no data saver + >= 4 GB device memory, after load/idle.
- Everyone else: pre-rendered stills of the same scene (public/cine/m0-3 portrait, d0-3 landscape, 356 KB total, only
  the first eager) cross-faded by scroll. Reduced motion / no JS: chapters stack as normal content.
- Stills regenerate from the build: `#ecu-poster=<p>` freezes a frame; /tmp-style script reads canvas.toDataURL.

## Why
Apple product pages = sticky stage + scroll-scrubbed camera + image sequences on phones. One object tells the
career story (hardware → network → infrastructure → AI) without a toy cube.

## Rejected
- three.js on phones: battery/heat and the "snappy" rule; stills give the same story at ~30 KB first load.
- Post-processing bloom: extra passes; additive sprite halos give the glow for free.
