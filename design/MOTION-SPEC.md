# MOUTAZM.COM — MOTION SPECIFICATION
## Phase 1: Physics, Choreography, Stack Evaluation & Performance Budgets

> **Core Principle:** Motion on `moutazm.com` is **diagnostic telemetry, not decoration**. Every moving pixel must communicate signal propagation, state transition, spatial origin, or physical detent—while sustaining a locked `60–120 fps` on both a flagship MacBook Pro and a mid-range smartphone.

---

## 1. Motion Technology Evaluation (Rigorous Engineering Trade-Offs)

Per Phase 1 requirements, every candidate animation technology was evaluated against bundle weight, CSP compatibility, mobile battery/thermal cost, RTL safety, and maintainability inside Astro 5:

| Technology | Verdict | Measured Cost | Architectural Rationale & Exact Role |
|---|---|---|---|
| **Three.js (`three` WebGL PBR)** | **REJECTED (Remove unused dep)** | `~528 KB` raw / `~136 KB` gzip + GPU shader compile stalls | Tested and replaced in Decision `0005`. Even tree-shaken, `WebGLRenderer` + PBR materials cause initial-load jank, high mobile GPU draw, and VRAM lifecycle complexity for schematic scenes that are clearer as crisp 3D perspective vector/canvas projections. |
| **Custom `kinetic3d.ts` (2D Canvas Perspective 3D)** | **ADOPTED (Core 3D Stage Engine)** | `~11 KB` raw / `~5.2 KB` gzip (for all 7 scenes) | Zero dependencies, instant `< 2 ms` init, crisp anti-aliased CAD hairlines + radial glows, collision-resolved HUD badges, DPR cap (`2.0` desktop / `1.75` touch), `IntersectionObserver` auto-pause off-screen, locked `60–120 fps`. |
| **GSAP + ScrollTrigger** | **REJECTED as Global Dependency (Targeted Native Replacement)** | `~70 KB` raw / `~28–46 KB` gzip | Adding `gsap` + `ScrollTrigger` would **more than double** the entire site's client JS payload (`~16 KB` gzip today) just for scroll reveals and pinned scrubbers—and pinned `380svh` scroll-jacking previously hurt mobile UX. Everything needed here is achieved in `< 1.8 KB` via native Web Animations API, CSS Scroll-Driven Animations (`animation-timeline: view()`), and a lightweight `IntersectionObserver` + `rAF` spring utility. |
| **Smooth-Scroll Hijackers (`Lenis` / `ScrollSmoother`)** | **STRICTLY REJECTED** | `~12–25 KB` + touch/a11y regressions | Intercepting wheel/touch scroll breaks native iOS Safari inertia, macOS 120Hz ProMotion trackpad physics, browser `Ctrl+F` jump-to-match, and WCAG keyboard scrolling. Native scrolling with `scroll-margin-top: 76px` is faster and more trustworthy. |
| **SVG Compositor Animations & Scrubbers** | **ADOPTED (Schematics & Waveforms)** | `0 KB` lib (`< 1 KB` per island) | Ideal for `HeroFig.astro`, `Flow.astro`, `InfraTopology.astro`, and `CanTiming` `Tq` bars. Packet dots animate exclusively via compositor `transform: translate3d(...)` + `opacity` (never layout-thrashing `left`/`top` or expensive `stroke-dashoffset` repaints on large paths). |
| **CSS Transitions + Critically Damped Spring Utility (`spring.ts`)** | **ADOPTED (Micro-Interactions)** | `~0.9 KB` gzip | CSS custom properties handle `90%` of state transitions (`120ms–220ms`); a tiny `45`-line analytical critically-damped spring helper (`stiffness: 380, damping: 32, mass: 1`) drives the sliding nav pill, vernier caliper scrubber, and interactive numeric counters without overshoot bounce. |
| **Page Transitions (Native CSS `@view-transition`)** | **ADOPTED (Zero-JS MPA Morphing)** | `0 KB` JS | Already active via `@view-transition { navigation: auto; }` (`160ms–180ms`). Enhanced with targeted `view-transition-name` bindings on flagship project titles and status badges so navigating `/` ↔ `/projects/[slug]/` morphs spatially without converting Astro into a heavy client SPA (`<ClientRouter />` avoided to preserve strict zero-JS static navigation reliability). |

---

## 2. Global Motion Token Vocabulary (`src/styles/global.css`)

All durations and curves are tokenized at `:root` so no component invents ad-hoc timing:

### 2.1 Duration Scale (Doherty Threshold Compliant — All UI Feedback `< 400ms`)

| Token | Value | Semantic Use Case |
|---|---|---|
| `--d-instant` | `60ms` | Active button press (`scale(0.985)`), toggle thumb snap, keyboard list highlight (`CmdK`) |
| `--d-fast` | `140ms` | Hover border brightening, tooltip appear, citation pill highlight, waveform bit probe readout |
| `--d-normal` | `200ms` | Sliding nav pill, tab underline morph, mode switch (`X-Ray` ↔ `DIN-A4`, `Diff` ↔ `Logic`) |
| `--d-moderate` | `280ms` | `<dialog>` command palette enter, accordion/drawer expand, case-study node inspector swap |
| `--d-camera` | `520ms` | `kinetic3d.ts` smooth camera orbit interpolation between architecture chapters `01..04` |
| `--d-pulse` | `2400ms` | Ambient live status LED (`opacity` only, infinite linear/sine) |

> **Asymmetric Enter / Exit Rule:** Exit transitions always run at **`~65%` of enter duration** (e.g. modal enter `220ms` `--ease-out` → modal exit `140ms` `--ease-in`) so dismissing UI never feels sluggish.

### 2.2 Easing & Physics Curves

| Token | Definition | Physical Feel & Where Used |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | **Primary instrument curve.** Fast initial velocity (`0–40ms` immediate visual acknowledgment) with smooth, zero-overshoot deceleration. Used for panels, dialogs, drawers, and morphs. |
| `--ease-detent` | `cubic-bezier(0.2, 0, 0, 1)` | **Mechanical rotary detent.** Crisp, authoritative settle for switches, tabs, and vernier ticks. |
| `--ease-in` | `cubic-bezier(0.32, 0, 0.67, 0)` | **Clean dismissal.** Accelerates elements exiting the screen (`CmdK` close, mobile nav close). |
| `--ease-linear` | `linear` | Continuous phase loops only (`kinetic3d` signal packets, `Flow.astro` bus pulses). |
| `SPRING_DETENT` (`spring.ts`) | `ζ = 1.0` (`k = 380, c = 39, m = 1`) | **Critically damped spring (`0%` bounce).** Used for pointer-tracked elements (nav pill, caliper cursor, `CanScope` pan inertia) where interruption mid-flight must preserve velocity smoothly. |

> **Anti-Slop Rule:** Never use bouncy `back.out` / elastic overshoot (`ζ < 0.85`) on engineering tables, waveforms, or telemetry counters. Precision instruments click into detents; they do not wobble.

---

## 3. Choreography & Micro-Interaction Specifications

Every signature interaction is specified using the **Trigger → Rules → Feedback → Loop / A11y** state-machine contract:

### 3.1 Cross-Document Shared Element Continuity (`@view-transition`)
- **Trigger:** Clicking a Flagship or Archive project link (`/` → `/projects/[slug]/`), switching `EN / DE / ع`, or opening `/cv/`.
- **Rules:**
  - Persistent header (`header.site`) has `view-transition-name: site-header` so it remains rock-steady (`0px` jump) across navigations.
  - Project title (`--vt-title-<slug>`) and status badge (`--vt-status-<slug>`) morph smoothly into the case study dossier header in `180ms` (`--ease-out`).
  - Old root fades out in `120ms`; new root fades in over `180ms`.
- **RTL & Reduced Motion:** Under `prefers-reduced-motion: reduce`, geometry morphing disables (`animation-duration: 0.01ms`), collapsing to an instant cut.

### 3.2 `kinetic3d.ts` — 7-Scene 3D Perspective Stage (`hero`, `ecu`, `rag`, `ops`, `doc`, `agent`, `infra`)
- **Trigger:**
  1. Viewport intersection (`IntersectionObserver` with `120px` rootMargin).
  2. Chapter tab selection (`01..04`), Auto-Cruise timer (`4.2s` interval, paused immediately on user interaction), `[ Normal | Fault / Guardrail ]` switch, or pointer/touch drag.
- **Rules:**
  - **Camera Flight:** Exponential critically-damped lerp (`k = min(1, dt * 5.5)`) toward target `[yaw, pitch, zoom]` preset per chapter.
  - **Touch vs. Scroll Disambiguation:** Canvas sets `touch-action: pan-y`. On `pointermove` (`pointerType === "touch"`), if `|dy| > |dx| * 1.2`, orbit yields immediately to native browser vertical scroll—guaranteeing zero scroll traps on phones.
  - **HUD Collision & Edge Clamp:** Every 3D-projected badge (`tag3`) clamps inside `[8 + w/2, canvasW - 8 - w/2]` and resolves vertical overlaps (`>= 23px` separation) per frame.
  - **State Transition (`Normal` → `Fault`):** Toggling fault mode cross-shifts active signal packet hue (`#83B5FF` / `#5FD39A` → `#FF6B6B`), activates the scene's physical boundary geometry (e.g. crimson optical guardrail rings in `rag`, stripped red tokens at the curtain in `ops`, `ERROR FLAG` reflection on the twisted pair in `ecu`, swap-storm cap lock in `infra`), and updates the `aria-live="polite"` readout deck.
- **Performance Guardrails:** `rAF` loop halts completely (`0%` CPU) when `visible === false`, `document.hidden === true`, or `prefers-reduced-motion: reduce` (which renders one crisp static frame at `t = 1.0` and re-renders single static frames on chapter/fault clicks).

### 3.3 Vernier Caliper Waveform Probe (`HeroFig.astro` & `CanScope.astro`)
- **Trigger:** Hovering, touch-scrubbing (`pointerdown` + `pointermove`), or pressing `ArrowLeft` / `ArrowRight` (`Shift + Arrow` jumps `8` bits) inside the waveform stage; or clicking `[ Transmit Frame to Oscilloscope → ]` in `CanFrame.astro`.
- **Rules:**
  - **Sub-16ms Cross-Layer Coupling (`HeroFig`):** Scrubbing bit `i` updates the vertical hairline cursor via GPU `transform: translateX(...)`, highlights the corresponding vernier tick mark, updates `t=… µs · bit #i [FIELD] · ΔV` in tabular monospace, and illuminates the active L2/L3 pipeline node.
  - **Frame-to-Scope Transmission (`CanFrame` → `CanScope`):** Clicking *Transmit* flashes a `180ms` `#5FD39A` bus-ack pulse on the button, smoothly scrolls `#can-scope` into view if off-screen, recomputes `encode()` + `timeline()` + `receive()`, and sweeps a single `260ms` horizontal trigger curtain across the scope canvas—just like a real Tektronix single-shot acquisition trigger.
  - **Fault Injection Switch (`CanScope`):** Mechanical thumb slides `16px` (`160ms` `--ease-detent`, mirrored `-16px` in RTL), injects deterministic bit flip at `RX2`, illuminates the `6`-bit dominant `ERROR FLAG` + retransmission sequence, and updates the bit-stuffing / CRC status pill.

### 3.4 `DiagInspector.astro` — Redaction Airlock & Incident Replay
- **Trigger:** Selecting an incident tab (`01 Paperless HTTP 400`, `02 Honest Unclear Case`) or toggling `[ Raw Host Log | Redacted AI Payload ]`.
- **Rules:**
  - Switching Raw ↔ Redacted runs a `180ms` inline token transition: sensitive substrings (`API_TOKEN=…`, internal emails, long hex blobs) highlight in `--signal-fault` tint in *Raw* view and snap to locked `[REDACTED:SECRET]` / `[REDACTED:EMAIL]` pills with a subtle `1px` emerald border in *Redacted* view—visually proving deterministic pre-LLM scrubbing without moving layout lines (`0px` height shift).

### 3.5 `RagExplorer.astro` — BM25 vs. Hybrid RRF Rank Morph
- **Trigger:** Selecting a multilingual sample query (`AR`, `DE`, `EN`) or toggling `[ BM25 Lexical | Hybrid bge-m3 + RRF ]`.
- **Rules:**
  - Top-5 retrieved chunk cards reorder using **FLIP (`First-Last-Invert-Play`) `transform: translateY(...)` transitions (`240ms` `--ease-out`)**, animating rank climbs (e.g. a German chunk rising from `Missed (>20)` or `#9` to `#1 [RRF 0.0328]`) while score bars (`BM25` + `Cosine`) interpolate via `transform: scaleX(...)` (`transform-origin: inline-start` for automatic LTR/RTL mirroring!).

### 3.6 `InfraTopology.astro` — Zero-Trust Dependency & Uptime Pulse
- **Trigger:** Clicking/focusing any of the 5 infrastructure layers (`Ingress`, `Proxy/TLS`, `15 Containers`, `Monitoring`, `3-2-1 Backups`) or scrubbing the 30-day Uptime Kuma bars.
- **Rules:**
  - Active node highlights (`--border-strong` + `--accent-subtle`), connected SVG orthogonal traces brighten (`opacity: 0.25 → 0.95` in `150ms`), and compositor signal dots travel along the active path (`dir="ltr"` / `dir="rtl"` aware).
  - Hovering/tapping any of the 3 historical dip bars (`Nov 05`, `Nov 20`, `Nov 30`) pins the forensic incident card below with `0` layout shift.

---

## 4. What Must NEVER Animate (Anti-Noise Contract)

To preserve Apple/Linear/Oxide calm and avoid "AI portfolio template" fatigue, the following are **strictly static**:
1. **No scroll-triggered fade-up (`opacity: 0; translateY(30px)`) on body paragraphs, headings, or CV bullets.** Engineering prose must be readable at `100%` contrast the millisecond the user scrolls to it.
2. **No cursor-chasing glow orbs, particle snow, or background shader fog.**
3. **No typewriter text effects on headings** (streaming token reveal is reserved strictly for actual `/api/ask` RAG output in `Ask.astro`).
4. **No layout-triggering animations** (`width`, `height`, `top`, `left`, `margin`, `padding`, `border-width`, or `filter: blur()` during scroll). Only `transform` and `opacity` may animate continuously.
5. **No more than 1 active continuous canvas in the viewport on mobile** (`IntersectionObserver` pauses off-screen stages immediately).

---

## 5. Accessibility (`prefers-reduced-motion`) & Hardware Performance Budgets

### 5.1 System-Level `prefers-reduced-motion: reduce` Matrix

| Surface | Full Motion (`no-preference`) | Reduced Motion (`reduce`) |
|---|---|---|
| **CSS Tokens** | `60ms–280ms` `--ease-out` | Global `:root` override sets transition/animation durations to `0.01ms` (`animation-iteration-count: 1`) |
| **`kinetic3d.ts` 3D Stages** | `60–120 fps` continuous orbit + flowing signal pulses | `rAF` loop disabled; renders crisp high-DPR static isometric schematic at `t = 1.0`, updating instantaneously on chapter click or fault switch |
| **SVG Schematics (`Flow`, `InfraTopology`)** | Travelling compositor packet dots (`2.6s` loop) | Moving packet dots hidden (`display: none`); static directional arrowheads & highlighted paths remain 100% clear |
| **`Ask.astro` Replay** | Simulated streaming token reveal | Renders complete grounded answer + citations immediately without token-by-token delay |
| **FLIP Rank Reordering (`RagExplorer`)** | `240ms` `translateY` rank morph | Instantaneous DOM reorder + subtle focus ring |

### 5.2 Hard Performance & Frame-Time Budgets (Verified via `site-audit.py` + Playwright)

| Metric | Target Budget | Verification Method |
|---|---|---|
| **Total Client JS on `/` (gzipped)** | **`<= 22 KB` gzip** (currently `~16 KB` gzip) | Vite build output (`dist/_astro/*.js`) |
| **External Animation Libraries** | **`0` bytes** (zero Three.js, zero GSAP, zero Lenis) | `package.json` + bundle inspection |
| **Frame Rate (Desktop & Phone)** | **`60 fps` (`120 fps` on ProMotion)**, `p95 <= 16.9 ms`, **`0` long tasks `> 50 ms`** | `FPS=1 /home/pi/tools/shotenv/bin/python /home/pi/tools/site-audit.py` |
| **Cumulative Layout Shift (CLS)** | **`0.00`** (explicit heights/aspect-ratios on every canvas, SVG, and readout bar) | Playwright layout-shift observer |
| **First Load / Network Idle (Local)** | **`< 850 ms`** | Playwright performance timing |
| **Horizontal Overflow (`320px`, `390px`, `1440px`)** | **`0 px`** across EN, DE, and AR (`dir="rtl"`) | `site-audit.py` across all routes |
