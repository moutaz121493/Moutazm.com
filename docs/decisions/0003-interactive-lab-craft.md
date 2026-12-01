# 0003 — Precision lab instruments, dual-mode X-Ray CV & Cmd+K palette
Date: 2026-12-01 · Status: accepted, live since 2026-12-01

## Context
Owner asked to elevate moutazm.com to world-class design-engineer / hardware-lab craft (Rauno Freiberg, Paco Coursey, Oxide Computer, Teenage Engineering): interactive hardware telemetry, inspectable SVG schematics, dual-mode interactive CV, and instant keyboard navigation.

## Decision
- Fig. 1 (`HeroFig.astro`): physical ISO 11898-2 differential bus (`CAN_H` 3.5V / `CAN_L` 1.5V around 2.5V Vcm) + logic toggle, pointer/keyboard timebase scrubbing that decodes every bit and highlights L2/L3 stages synchronously. Keeps `<rect class="dph">` and `<path class="wave">` intact for `scripts/make-og.py`.
- Home telemetry (`Home.astro`): interactive 30-day uptime sparkline readout with verified incident notes (`2026-11-05`, `2026-11-20`, `2026-11-30`), live Bosch M_CAN sample-point micro-tuner (`40 MHz / 2 Mbit/s`, `DBTP` hex + `TDCO`, deep-link to `#clk=40&...`), and capability chips deep-linking into `/cv/?skill=...`.
- Dual-mode CV (`src/pages/[...lang]/cv.astro`): `[ Interactive X-Ray | DIN-A4 Datasheet ]` toggle; skill-to-proof cross-highlighting across Experience, Projects, and Education; calibrated DIN-A4 ISO specification view with download stamp feedback.
- Case study schematics (`Flow.astro`): orthogonal SVG signal bus + millimeter grid + localized EN/DE/AR node constraint and failure-mode inspector across all five `p.flow` systems.
- Global `CmdK.astro` (`⌘K` / `Ctrl+K`), sliding spring top-nav pill (`nav.js`), anodized surface micro-luminance, and zero-JS CSS `@view-transition { navigation: auto; }` (`160–180ms cubic-bezier(.22, 1, .36, 1)`).

## Why
Combined gzipped JS across all five interactive upgrades is 4.74 kB (`Flow` 0.37 kB, `Home` 0.83 kB, `cv` 1.06 kB, `HeroFig` 1.10 kB, `CmdK` 1.38 kB). 0 console errors, 0 horizontal overflow on 390px and 1440px across EN/DE/AR in dark and light themes.

## Rejected
- Astro JS `<ClientRouter />`: adds client-side fetch/DOM-swap overhead and requires re-binding/disposing WebGL (`ecu3d.ts`) and SSE streams (`Ask.astro`). Native CSS `@view-transition { navigation: auto; }` gives zero-JS shared-element morphing (`view-transition-name: pt-<slug>`) safely.
