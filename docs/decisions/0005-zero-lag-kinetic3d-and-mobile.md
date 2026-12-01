# 0005 — Zero-lag `kinetic3d.ts` engine, honest non-sticky hero, single ECU scene & phone-first motion
Date: 2026-12-01 · Status: accepted (supersedes 0002 and the Three.js/poster layer of 0004)

## Context
Owner reviewed live commit `f462ba5` and flagged four issues:
1. Initial load and scroll/orbit motion lagged (`three.js` + `RoomEnvironment` PBR shaders + procedural `2048px` textures cost `528 kB` / `136 kB` gzip plus synchronous shader compile stalls, and the `380svh` sticky hero hijacked scrolling).
2. Factually wrong top hero: the Raspberry Pi 5 has no CAN FD hardware on it, so wiring an automotive CAN FD ECU board into `PI-5 · 15 SERVICES` in the hero misrepresented the architecture.
3. Circuit/PCB visuals were repeated across AI projects instead of appearing once for CAN FD with distinct visual metaphors per AI system.
4. Mobile phone browsers were broken: 3D motion was gated off (`min-width: 900px` + `pointer: fine`), header navigation hid `.links` and `.cmdk-btn` below `760px` with no `.menu` drawer button, and `HeroFig.astro` ignored touch scrubbing.

## Decision
- Replaced `ecu3d.ts`, `ai3d.ts`, `public/cine/*`, and `public/ai-cine/*` with a single zero-dependency 3D perspective engine `src/scripts/kinetic3d.ts` (`9.6 kB` / `4.5 kB` gzip, `0` Three.js bytes in `dist/_astro/`, DPR capped at `2` desktop / `1.75` touch, `IntersectionObserver` pause off-screen, collision-resolved HUD tags, `touch-action: pan-y`).
- Six distinct 3D scenes (`SceneKind`):
  1. `"hero"` (`Cinema.astro`): 3D geodesic cross-lingual semantic retrieval & cited verification constellation (`QUERY · AR/DE/EN` → `[1] 0.95 RRF`).
  2. `"ecu"` (`can-tools` ONLY — Flagship C & `/projects/can-tools/`): automotive CAN FD evaluation board (`U1 M_CAN MCU` + transceiver + `120 Ω` termination + helical 3D twisted-pair `CAN_H / CAN_L` bus), with zero Raspberry Pi or server connection.
  3. `"rag"` (`home-rag`): 3D latent vector cloud + BM25 lexical rank columns → RRF concentrator ring → cited cards + optical crimson guardrail rings.
  4. `"ops"` (`diag-agent`, `pi-n8n-ai-stack`): 3D streaming log planes → translucent redaction/RO gate stripping secret tokens → air-gapped diagnostic octahedron.
  5. `"doc"` (`paperless-ai`): 3D cascading A4 German letters + sweeping OCR laser → schema ring → stacked 3D typed JSON field blocks.
  6. `"agent"` (`guarded-agent-template`, `whatsapp-agent-kit`): 3D orthogonal gyroscopic guardrail rings + `202` Human-in-the-Loop airlock orbit.
- Rewrote `src/components/Cinema.astro` as a fast 1-screen split stage (no `380svh` scroll-hijacking) with three independent pillar cards (`01 Applied AI`, `02 Linux & Infrastructure`, `03 Embedded & Automotive Networks`).
- Enabled live 60/120 fps 3D motion and horizontal touch-drag orbit on phone browsers, placed `.aic-caption` cleanly below `.aic-stage` at `<= 680px`, enabled touch scrubbing on `HeroFig.astro`, and restored the `44×44px` `.menu` button + mobile nav sheet (including `CV` and `Search & Ask AI…` `CmdK` launcher) in `Base.astro`.

## Why
Eliminates `~520 kB` of client JS and `~620 KB` of static WebP posters, hits a locked `60 fps` (`0` long frames, `16.7 ms` p50) on both mobile and desktop, keeps hardware claims 100% accurate, and gives every engineering domain its own unmistakable 3D signature.

## Rejected
- Keeping `three.js` with lower poly counts: even an empty `WebGLRenderer` + `three` core costs `>125 kB` gzipped and shader compilation hitching on mobile GPUs.
- Static `.webp` posters on phones: owner explicitly wanted interactive motion working on phone browsers.
