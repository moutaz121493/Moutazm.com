# MOUTAZM.COM — DESIGN VISION
## Phase 1: Interactive Digital Engineering Laboratory ("Precision Bench v4")

> **Positioning North Star:** Within 5 seconds on desktop or phone—in English, German, or Arabic RTL—a German CTO, Principal AI Architect, or Embedded Engineering Lead must conclude:
> *"Rare systems engineer: understands physical bits on an ISO 16845-1 wire AND builds deterministic, cost-bounded, evaluated AI systems with industrial craft."*

---

## 1. Grounded Understanding of the Existing System (Baseline v3.5)

Before proposing any redesign move, every decision is anchored in the live architecture of `/home/pi/moutazm.com` (commit `c02b8e2`):

- **Runtime & Edge Stack:** Astro 5 static build (`format: "directory"`, 37 static pages + endpoints) served by Cloudflare Workers (`worker/index.js` + `worker/rag.js`) with Workers AI (`@cf/baai/bge-m3` 1024-d embeddings + `@cf/meta/llama-3.3-70b-instruct-fp8-fast`), per-IP rate limiting (`10 req/min`), and strict `Content-Security-Policy` (`default-src 'self'`, zero third-party requests, zero cookies).
- **Trilingual Parity (`en`, `de`, `ar`):** Root EN (`/`), `/de/`, and `/ar/` (`dir="rtl"`), backed by 4 data layers (`src/content/cv.js` validated by `cv-admin`, `site.js`, `v3.js` + `i18n/v3/*.json`, and `ig.js` + `i18n/ig/*.json`), plus 3 single-page Playwright-rendered A4 executive PDFs (`public/cv/moutaz-mohammad-cv-{en,de,ar}.pdf`).
- **Existing Interactive Assets to Preserve & Elevate:**
  - `kinetic3d.ts` (`9.85 KB` raw / `4.62 KB` gzip): Zero-dependency 2D-canvas perspective 3D engine running at a locked `60–120 fps` on phone and desktop (`hero`, `ecu`, `rag`, `ops`, `doc`, `agent`).
  - `HeroFig.astro`: 3-layer `CAN_H / CAN_L` differential & logic probe (`ID 0x1A4`, `"RELIABLE"`, 124 bits) with mouse, touch, and keyboard scrubbing.
  - `CanScope.astro` + `CanTiming.astro` + `CanFrame.astro` + `canfd.js`: Real ISO 11898-1:2015 encoder/decoder (`1,000/1,000` cross-checked frames, CRC-17/21, stuff count) and integer-exact Bosch M_CAN register calculator (`NBTP`, `DBTP`, `TDCR`).
  - `Ask.astro`: Live streaming SSE RAG console with recorded trace replay, inline `[1][2]` citations, RRF/cosine/BM25 score breakdown, latency waterfall, and adversarial guard test pills.
  - `Flow.astro` & `AiSystemVisual.astro`: Interactive SVG schematic node inspector and 3-scenario operational walkthroughs.
  - `cv.astro` & `CmdK.astro`: Dual-mode `[ Interactive X-Ray | DIN-A4 Datasheet ]` CV and global `⌘K` / `Ctrl+K` palette.
- **Real Architectural Gaps Uncovered in Audit (Zero Invention):**
  1. **Asymmetric Infrastructure Flagship (`moutaz-home`):** Only project among the flagships with no 3D topology stage (`"infra"`) and only a flat 30-bar chart on the homepage.
  2. **Missing `evidence` Objects on 4 of 8 Projects:** `paperless-ai`, `pi-n8n-ai-stack`, `guarded-agent-template`, and `whatsapp-agent-kit` already have real measured numbers (`$20/mo atomic cap`, `0.6 s e2e · 130 MB RAM`, `12/12 CI evals · 43 MB RAM`, `1.3 s voice→answer`), yet `projects.js` lacks `evidence` fields for them—so `#archive` and `/cv/` cards fall back to generic tag lists and their case studies omit `Testing & results` and `Limitations`.
  3. **Siloed Instruments:** `CanFrame` builds custom CAN FD frames in a static table without being able to transmit them onto `CanScope`; `/projects/diag-agent/` tells the 20 Nov 2026 `ALLOWED_HOSTS` outage in prose without an interactive raw-vs-redacted evidence inspector; `/projects/home-rag/` has `Ask.astro` on `/` but not an interactive BM25-vs-Hybrid chunk explorer on its own case study.
  4. **Factual & Localization Drift:** `privacy.astro` (EN/DE/AR) still cites Google Gemini instead of Cloudflare Workers AI; `src/rag/corpus.js` reads `e.desc` (`undefined`) instead of `e.blurb` (causing all 3 retrieval misses on *"Where do you work right now?"*) and links to legacy `#skills`/`#now` anchors; `CanScope.astro`/`scope.js` leave waveform event labels in English on DE/AR routes; `v3/*.json` hero eyebrow and JSON-LD `jobTitle` still lead only with CAN test engineering instead of the unified Applied AI & Embedded Systems identity.

---

## 2. Reference Deconstruction (`design/references/`)

Every image in `design/references/` was inspected directly and mapped into concrete rules for `moutazm.com`—never copied literally, always translated into our precision laboratory language.

### Ref 01 — `01-linear-precision-dark-ui.png` (Linear)
- **Visual Composition:** Generous upper negative space (`~42%` viewport) framing a left-aligned display statement above a full-bleed, multi-pane product stage anchored to the bottom viewport edge.
- **Lighting & Atmosphere:** Pure obsidian `#08090A` canvas with top-down micro-luminance—surfaces separate via `1px rgba(255,255,255,0.07)` top inner borders rather than drop shadows or blurred neon blobs.
- **Typography:** Tight geometric grotesk display (`-0.04em` tracking, `1.04` line-height) paired with crisp `13px` UI labels and inline monospace code pills (`vehicle_state`).
- **Color Relationships:** `94%` neutral achromatic slate/obsidian, `4%` high-contrast `#F4F6F8` primary ink, `2%` semantic status dots (amber `In Progress` ring, subtle cool slate tags).
- **Depth & Perspective:** Flat orthographic nested panes (`Workspace` → `Issue Header` → `Inspector`) where depth comes strictly from 3 calibrated luminance steps (`#08090A` → `#0F1115` → `#151921`).
- **Animation & Interaction Opportunities:** Instantaneous keyboard-driven focus transitions, hover border brightening, zero-bounce panel reveals.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** Software looks like milled anodized hardware when borders are `1px` specular seams and color is reserved strictly for live state. We adopt Linear's **3-step luminance chassis** and **inline inspector panes** for our `diag-agent` Incident Replay and `home-rag` Retrieval Workbench.

### Ref 02 — `02-vercel-architectural-grid.png` (Vercel)
- **Visual Composition:** Asymmetric 3-column horizontal tension: monumental 2-word left headline + dual pill CTAs, central monolithic geometric focal point, and a restrained 3-line axiom list on the right, grounded by a quiet monochrome footer bar.
- **Lighting & Atmosphere:** Backlit eclipse rim-lighting—a single smooth radial gradient behind a pure black geometric solid creates dramatic depth with zero texture weight.
- **Typography:** High-contrast Geist display (`font-weight: 600`, `-0.045em`) set against `14px` secondary axioms with wide horizontal breathing room.
- **Color Relationships:** Near-total monochrome (`#000000` to `#FFFFFF`) so any single semantic color elsewhere on the page commands immediate authority.
- **Depth & Perspective:** Atmospheric figure-ground separation via radial rim light rather than heavy 3D meshes.
- **Animation & Interaction Opportunities:** Subtle light-angle shift tied to pointer coordinates and crisp hairline grid intersections.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** Restraint amplifies authority. Our dark instrument stages (`#05070B`) use **single-source radial backlighting** behind sharp vector/3D telemetry instead of competing multi-colored gradients.

### Ref 03 — `03-oxide-hardware-engineering.png` (Oxide Computer Company)
- **Visual Composition:** Industrial split bench: an interactive `[ CLI | API | CONSOLE ]` terminal card upper-left connected via a **45°-chamfered 1px orthogonal schematic trace** directly into the lit hardware rack on the right, labeled `[ FIG. 1 ] OXIDE CLOUD COMPUTER`, with a bold thesis headline bottom-left.
- **Lighting & Atmosphere:** Matte gunmetal `#0A0E12` perforated by a subtle micro-dot-matrix grid and illuminated by phosphor-emerald (`#45E699`) hardware sled LEDs.
- **Typography:** Technical monospace (`FIG. 1`, `CLI / API / CONSOLE`, `~> oxide aut█`, uppercase tracked nav) paired with an unpretentious grotesk headline.
- **Color Relationships:** Deep charcoal + cool steel + single high-purity oscilloscope phosphor green (`#5FD39A`) signaling live silicon.
- **Depth & Perspective:** Orthographic schematic traces bridging 2D software interfaces (`CLI`) to 3D physical hardware (`rack`).
- **Animation & Interaction Opportunities:** Tab-switching (`CLI` / `API` / `CONSOLE`) updates how the software layer talks to the hardware stage along the connecting trace.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** **This is the closest spiritual cousin to Moutaz's identity.** Oxide proves you can bridge code and physical hardware without clichés: numbered `[ FIG. 01 ]` boxed callouts, 45°-routed `1px` schematic leader lines, dot-matrix laboratory backing, and live terminal-to-diagram coupling.

### Ref 04 — `04-apple-studio-stage-lighting.png` (Apple MacBook Pro)
- **Visual Composition:** Symmetrical comparative gallery on pure black `#000000`—product artifact centered in complete silence, followed by a tight vertical typographic stack (`Eyebrow` → `Title` → `Capability` → `Proof` → `Primary Pill CTA`).
- **Lighting & Atmosphere:** Controlled darkroom studio lighting where the artifact itself emits the light; zero surrounding boxes, borders, or clutter.
- **Typography:** Tightly stepped optical hierarchy: `12px` warm amber kicker (`New 14" with M6`), `32px` bold title, `17px` crisp claim, `14px` muted specification.
- **Color Relationships:** Pitch black `#000000`, pure white `#FFFFFF`, neutral `#86868B` secondary copy, warm copper/amber `#F56300` status eyebrow, and one saturated action accent.
- **Depth & Perspective:** Grounded contact plane reflection + dark vignette edges so the stage feels infinite rather than boxed in.
- **Animation & Interaction Opportunities:**Segmented pill dots (`• ●`) switching states with smooth spring interpolation and zero layout shift.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** Every flagship section needs **one unmistakable hero artifact** surrounded by calm negative space—never 6 competing cards of equal visual weight.

### Ref 05 — `05-rauno-design-engineer-craft.png` (Rauno Freiberg)
- **Visual Composition:** Swiss editorial canvas framed like a physical Leica/Braun viewfinder: a top **vernier ruler tick bar** (`[  ] | | | | | | | |`), staggered editorial typography, an optical center `+` crosshair reticle, and an adjacent card peeking at the right viewport edge.
- **Lighting & Atmosphere:** Daylight matte warm-gray `#E6E6E6` desk mat framing crisp `#FFFFFF` paper plates—proving that light mode can feel just as engineered and tactile as dark mode.
- **Typography:** Large editorial grotesk with rhythmic alternating line indents that guide eye movement down the statement without bullet points.
- **Color Relationships:** Neutral paper/ash (`#E6E6E6` / `#FFFFFF` / `#111111`) punctuated by a tiny electric cobalt crosshair `+` and a bold geometric accent field.
- **Depth & Perspective:** Tactile 2D precision—depth comes from scale marks, hairline crop frames, and horizontal spatial continuity.
- **Animation & Interaction Opportunities:** Vernier tick magnification/highlighting as the user scrubs or scrolls; subtle magnetic detent ticks.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** Inspires our **Light Mode ("Calibration Paper `#F5F6F8`")** craft and our **vernier ruler / oscilloscope scrub bars** across `HeroFig`, `CanScope`, and the Homepage Engineering Timeline.

### Ref 06 — `06-teenage-engineering-instrumentation.png` (Teenage Engineering)
- **Visual Composition:** Two-part industrial sheet: a dark technical blueprint header strip featuring `1px` CAD mechanical line-art icons beside 3-line micro-spec columns, above a tight modular grid of physical square tiles (`1..8`) separated by `2px` recessed hardware seams.
- **Lighting & Atmosphere:** Soft directional studio key light over matte bead-blasted aluminum/ABS polymer (`#DDE0E3`), casting crisp micro-shadows inside physical grooves.
- **Typography:** Light-weight geometric grotesk (`300–400`) + corner-pinned tabular numerals (`1`, `2`, `3`, `4`) + uppercase tracked technical notices.
- **Color Relationships:** Monochrome hardware body (`#000000` header, `#DFE1E4` chassis) where a single hazard-amber badge commands instant attention.
- **Depth & Perspective:** Physical recessed seams (`gap: 1px–2px` over a dark substrate) so adjacent modules read like physical keys/modules mounted in an aluminium frame.
- **Animation & Interaction Opportunities:** Tactile mechanical key depression (`translateY(1px)`), stateful toggle latches, and crisp schematic line-art transitions.
- **What Makes It Visually Effective & Translation to `moutazm.com`:** Inspires our **modular Bento seam grid** (replacing floating SaaS cards with recessed `1px` chassis seams), **corner datum indices (`P01`, `N01`, `AI·01`)**, and **tactile physical switches** (`Fault injected`, `Guardrail test`, `X-Ray / DIN-A4`).

### User Ref 01–05 — `user-ref-01.jpg` .. `user-ref-05.jpg` (Owner's Shared HDD Lab Direction)
- **`user-ref-01.jpg` (Isometric Personal Engineering Lab Cutaway):** Dual-bay glass-front server cabinet glowing Signal Teal (`#55D6C2`) + warm amber alerts wired to monitoring consoles → translated into our **Homelab Digital Twin + `⚡ Simulate Fault` Blast-Radius Bench (`InfraTopology.astro`)**.
- **`user-ref-02.jpg` (Multi-Pane Graphite Command Console & Knowledge Graph):** Obsidian `#090B0E` / Graphite `#171D25` multi-pane dashboard with horizontal pipeline stages (`(✓) → (⑂) → (</>)`) and a connected document node graph → translated into the **`Engineering Systems · Live Status` Telemetry Strip**, **`2022 → 2026` Signal-Trace Timeline**, and **7-Stage RAG Pipeline + Interactive Connected Knowledge Graph (`RagExplorer.astro`)**.
- **`user-ref-03.jpg` (Isometric AI Containment Cube with `[✕]` Barrier Rings):** Central translucent glowing AI cube on a stepped dark pedestal with radiating execution wires stamped by circular crimson `[✕]` containment barriers → translated into **`kinetic3d.ts` `"ops"`**, the **Timed `▶ Replay Incident` (`00:00 → 00:06`) Player**, and the **Interactive Security Boundary Visualizer (*"AI can diagnose. AI cannot execute."*)** on `/projects/diag-agent/`.
- **`user-ref-04.jpg` (Dark Monumental Lusion Hero):** Obsidian `#090B0E` void, crisp silver-white typography, subtle magnetic pill CTAs, and a vertical `1px` Signal-Teal scroll filament → translated into `global.css` + `Cinema.astro`.
- **`user-ref-05.jpg` (Exploded Isometric Hardware/Software Strata):** Matte dark PCB hardware slab at the base with cool rim glow and translucent smoked-glass strata floating above → translated into the **3-Stratum Exploded Hero Core (`Cinema.astro` + `kinetic3d.ts` `"hero"`)** where hovering breathes the layers apart and clicking any 3D layer jumps straight to `#flag-b` / `#flag-a` / `#flag-c`.

---

## 3. Unified Design System: "Precision Bench v4"

### 3.1 Five Aesthetic Laws
1. **Instrument First, Brochure Never:** Every major surface behaves like a calibrated lab instrument (oscilloscope, retrieval evaluator, redaction airlock, service topology)—showing real inputs, state transitions, and measured outputs.
2. **Asymmetric Hierarchy Over Uniform Card Stacks:** Flagship systems (`home-rag`, `moutaz-home`, `can-tools`, `diag-agent`) occupy wide, multi-pane interactive benches; secondary proofs compress into dense, tabular specification rows.
3. **Recessed Chassis Seams (`1px` Specular Precision):** Replace floating drop-shadow cards with milled chassis assemblies (`1px` hairline borders + `inset 0 1px 0 rgba(255,255,255,0.05)` top specular edge in dark mode; crisp paper-plate borders on `#F5F6F8` desk mat in light mode).
4. **Strict Semantic Color Discipline:** `92%` of pixels are calibrated neutral obsidian/slate (or warm calibration paper in light mode). Color is **strictly functional telemetry**:
   - **Bus / Active Probe (`--signal-bus`):** `#83B5FF` (Dark) / `#1D5BC6` (Light) — active cursor, citation link, nominal carrier.
   - **Verified / Nominal (`--signal-ok`):** `#5FD39A` (Dark) / `#0D7A4A` (Light) — `99.99%` uptime, `0.95` Recall@5, passed ISO assertion, clean redacted output.
   - **Arbitration / Warning / HITL (`--signal-warn`):** `#F2B84B` (Dark) / `#9A5A00` (Light) — `CAN_H` dominant split, `202` Human-in-the-Loop hold, budget lock.
   - **Fault / Blocked Attack (`--signal-fault`):** `#FF6B6B` (Dark) / `#C2362F` (Light) — CRC bit-flip, blocked prompt injection, stripped secret token.
5. **Bilingual & RTL Optical Parity:** Arabic (`dir="rtl"`) is a first-class engineering edition—never a cramped auto-translation. Body scales from `16px/1.62` (EN/DE) to `17px/1.75` (AR), monospace uppercase micro-kicker tags automatically switch to `IBM Plex Sans Arabic` (`font-weight: 500`, `letter-spacing: 0`) so Arabic glyphs never disconnect, while hex registers (`DBTP=0x00110621`), timings (`166 ms`), and waveforms isolate strictly as `dir="ltr"`.

### 3.2 Design Token Architecture (`src/styles/global.css` Evolution)

| Token Layer | CSS Custom Property | Dark ("Obsidian Lab") | Light ("Calibration Paper") | Semantic Role |
|---|---|---|---|---|
| **Canvas L0** | `--bg-canvas` | `#080A0E` | `#F4F6F9` | Page ground / desk mat |
| **Chassis L1** | `--bg-surface` | `#0F131A` | `#FFFFFF` | Primary module surface |
| **Recessed Well** | `--bg-well` | `#05070B` | `#EBEEF3` | Inset code/trace wells & dark instrument stages |
| **Elevated L2** | `--bg-subtle` | `#151B24` | `#F0F3F7` | Control strips, pill tracks, hover fill |
| **Active L3** | `--bg-active` | `#1D2532` | `#E3E8F0` | Selected node, active tab, `CmdK` highlight |
| **Primary Ink** | `--fg-primary` | `#F1F4F8` | `#0B0F16` | Headlines, primary values (`>= 14.5:1` contrast) |
| **Secondary Ink** | `--fg-secondary` | `#A3ADBB` | `#445060` | Body prose (`>= 7.2:1` AAA contrast) |
| **Datum Ink** | `--fg-muted` | `#8591A1` | `#5A6576` | Indices, axis ticks, captions (`>= 4.8:1` AA contrast) |
| **Hairline Seam** | `--border-hairline` | `#1C2330` | `#DCE2EA` | Standard `1px` module seam |
| **Active Seam** | `--border-strong` | `#2E3A4D` | `#BAC4D2` | Hovered/focused module border |
| **Specular Edge** | `--edge-specular` | `inset 0 1px 0 rgba(255,255,255,.055)` | `inset 0 1px 0 rgba(255,255,255,.9)` | Milled top-edge micro-highlight |
| **Dot Matrix** | `--pattern-dots` | `radial-gradient(rgba(131,181,255,.11) 1px, transparent 1px)` (`16×16px`) | `radial-gradient(rgba(29,91,198,.10) 1px, transparent 1px)` | Oxide-inspired schematic backing |

### 3.3 Typographic Scale & Optical Rules
- **Display & Prose (EN/DE):** `Geist Variable` (`ss01`, `cv11`), `text-wrap: balance` on headings, `max-width: 64ch` on technical prose.
  - Hero Display: `clamp(2.45rem, 5.2vw, 4.65rem)`, `line-height: 0.99`, `letter-spacing: -0.045em`, `font-weight: 600`.
  - Section H2: `clamp(1.65rem, 2.8vw, 2.35rem)`, `line-height: 1.1`, `letter-spacing: -0.03em`.
  - Module H3: `clamp(1.125rem, 1.6vw, 1.375rem)`, `line-height: 1.25`, `letter-spacing: -0.018em`.
- **Arabic Display & Prose (`:root[lang="ar"]`):** `IBM Plex Sans Arabic` (`400`, `600`).
  - Hero Display: `clamp(2.2rem, 4.6vw, 3.9rem)`, `line-height: 1.24`, `letter-spacing: 0`.
  - Prose: `17px`, `line-height: 1.78`, zero artificial italicization or positive letter-spacing.
- **Telemetry & Datum (`--f-mono`):** `IBM Plex Mono` (`400`, `500`), `font-variant-numeric: tabular-nums`, `font-feature-settings: "zero"`. Used strictly for `[ FIG. 01 ]` callouts, timestamps, hex registers, latency waterfalls, and KPI readouts.

---

## 4. Page-by-Page & Domain-Specific Experience Architecture

```mermaid
flowchart TD
    subgraph H["A. Homepage — Digital Engineering Lab (/)"]
        H1["01 Split Lab Hero: Applied AI & Embedded Identity + 3D Constellation + 3 Domain Ledger"]
        H2["02 Fig. 01 Vernier Cross-Layer Probe (CAN FD Bus ↔ Pi 5 Infra ↔ Hybrid RAG)"]
        H3["03 Asymmetric Flagship Benches: B1 Cross-Lingual RAG · B2 Homelab Topology · B3 CAN FD Oscilloscope"]
        H4["04 Interactive Engineering Timeline & Capabilities X-Ray Bridge → /cv/?skill=..."]
        H5["05 Complete Measured Archive Ledger (All 8 Projects with Real Evidence Metrics)"]
    end

    subgraph P["Project-Specific Interactive Laboratories (/projects/[slug]/)"]
        D["B. Diag-Agent: 3D Airlock + Live Incident Replay & Redaction Diff Inspector"]
        C["C. CAN FD: 3D ECU Bench + Live Frame-to-Scope Transmitter + M_CAN Solver"]
        R["D. Home-RAG: 3D Vector/BM25 Stage + Interactive Query/RRF Explorer + 60-Query Eval Matrix"]
        I["E. Moutaz-Home: New 'infra' 3D Topology + Interactive 15-Container Dependency & Uptime Map"]
        O["Other AI Case Studies: Paperless-AI · Pi-n8n · Guarded-Agent · WhatsApp-Agent"]
    end

    H3 --> D & C & R & I & O
    H4 --> CV["/cv/ Dual-Mode: Interactive Skill-to-Proof X-Ray | DIN-A4 ISO Datasheet"]
```

### A. Homepage (`/`, `/de/`, `/ar/`)
1. **Cinematic Lab Hero (`Cinema.astro` Refined):**
   - **Unified Eyebrow & JSON-LD Fix:** Aligns with `cv.js` (`Applied AI & Embedded Systems Engineer · ISO 16845-1 & Production RAG · Wolfenbüttel, Germany`) across EN/DE/AR and `schema.org/Person` so recruiters see both pillars immediately.
   - **Oxide-Style Datum Framing:** Adds `[ FIG. 00 · SEMANTIC VERIFICATION STAGE ]` boxed callout, vernier degree scale ticks along the stage top border, and 45°-chamfered `1px` leader lines linking the 3D Semantic Constellation to the 3 independent domain pillars (`01 Applied AI · 0.95 Recall@5`, `02 Linux & Infrastructure · 99.99% Uptime`, `03 Embedded CAN FD · ISO 16845-1`). Zero CAN-on-Pi conflation.
2. **Cross-Layer Bench (`HeroFig.astro`):**
   - Adds a Rauno-inspired **top vernier µs ruler** above the `CAN_H / CAN_L` waveform so pointer/touch/keyboard scrubbing feels like sliding a physical logic-analyzer caliper across all three engineering layers.
3. **Asymmetric Flagship Benches (`#work`):**
   - Re-ordered to match Applied-AI-first positioning while keeping all three flagships equally tactile:
     - **Flagship 01 — Cross-Lingual Hybrid RAG (`home-rag`):** `AiCinema` (`rag` 3D stage) + live streaming `Ask.astro` RAG console with clickable `[1][2]` citations and RRF/latency drawers.
     - **Flagship 02 — Self-Hosted Linux & AI Lab (`moutaz-home`):** Upgraded from a static bar chart into a **2-pane Interactive Infrastructure Bench**—pairing the real 30-day Uptime Kuma bar scrubber (`238,718` checks, clickable `11-05`, `11-20`, `11-30` incident forensic notes) with a live **Zero-Trust Route & RAM Budget Gauge** (`1.8 GB used / 2.2 GB free of 4.0 GB` across 15 containers, interactive ingress toggle `Tailscale WireGuard` vs. `Cloudflare Access`).
     - **Flagship 03 — Automotive CAN FD (`can-tools`):** `AiCinema` (`ecu` 3D PCB—the **only** PCB scene site-wide) + `CanScope` live fault-injection waveform + Bosch M_CAN `40 MHz / 2 Mbit/s` sample-point micro-tuner.
4. **Interactive Engineering Timeline (`#experience` & `#education`):**
   - Replaces static stacked lists with a calibrated **vertical vernier timeline** featuring role duration bars, domain tags (`Embedded ISO 17025`, `M.Sc. AI / RAG`, `Systems`), and clickable *"Inspect verified artifacts →"* links that jump straight to matching case studies or highlight `/cv/` proof rows.
5. **Measured Archive Ledger (`#archive`):**
   - Populates real `evidence` summaries in `src/content/projects.js` for all remaining projects (`paperless-ai`: `0 tools · 1 JSON call/doc · $20/mo cap`; `pi-n8n-ai-stack`: `0.6 s e2e · 130 MB / 384 MB RAM`; `guarded-agent-template`: `12/12 CI evals · 1.9 ms block · 43 MB RAM`; `whatsapp-agent-kit`: `1.3 s voice→answer · HMAC-SHA256`) so **8 out of 8 projects** display real measured telemetry rather than generic tag strings.

---

### B. Diag-Agent (`/projects/diag-agent/`) — Living Security Boundary & Incident Replay Lab
1. **Living 3D Architecture (`AiCinema` `ops`):** Streaming log planes passing through the translucent optical redaction/RO gate (`REDACTION + RO GATE`), stripping red secret tokens before reaching the air-gapped 0-tool diagnostic octahedron.
2. **NEW Component — `DiagInspector.astro` (Zero Fake Data, 100% Real Incident Grounding):**
   - **Interactive Incident Selector:** Switch between real documented operational modes from `projects.js`:
     1. *Real Production Incident (20 Nov 2026 — Paperless HTTP 400)*: Uptime Kuma flags `DOWN` → 2-minute anti-flap recheck → whitelisted RO collector inspects container logs + mount table → deterministic redactor scrubs secrets → unprivileged LLM identifies `DisallowedHost` (`ALLOWED_HOSTS` missing internal hostname) → phone notification pushed (`0` commands executed by AI).
     2. *Low-Evidence Honesty Case (`15 / 54` "Unclear" Reports)*: Shows how the prompt contract refuses to hallucinate a root cause when logs lack causal evidence.
     3. *Secret-Scrubbing Boundary Test*: Interactive **`[ Raw Collector Snippet | Redacted LLM Payload ]` Diff Toggle** highlighting exact token/email/key patterns replaced with `[REDACTED]` before leaving the collector process, alongside the measured `54 reports / 31 high-confidence / 0 commands executed` scorecard.

---

### C. CAN FD (`/projects/can-tools/`) — Digital Oscilloscope & Protocol Workbench
1. **3D Hardware Stage (`AiCinema` `ecu`):** Dedicated automotive evaluation board (`U1 M_CAN MCU` + transceiver + `120 Ω` split termination + 3D twisted-pair `CAN_H / CAN_L` differential helix).
2. **Live Coupled Workbench (`CanFrame` → `CanScope` Live Bus Link):**
   - Adds a **`[ Transmit Frame to Oscilloscope → ]`** button inside `CanFrame.astro`! Editing the CAN ID (`11-bit`), hex payload bytes, or `BRS` toggle in `CanFrame` and clicking *Transmit* pushes that exact user-crafted frame live into `CanScope.astro` above, re-encoding all stuff bits, CRC-17/21, µs timeline, and letting the visitor inject a single-bit RX2 fault into *their own custom payload* and watch ISO 11898-1 error-frame recovery in real time.
3. **Full DE & AR Localization of `CanScope.astro` & `scope.js`:**
   - Moves all remaining English strings in `CanScope.astro` and `scope.js` (`CRC mismatch`, `ERROR FRAME`, `ACK · resent`, `dynamic stuff bit`, `dominant/recessive`) into localized `data-ui` attributes so German and Arabic engineers experience 100% native technical instrumentation.
4. **Bosch M_CAN Bit-Timing Explorer (`CanTiming.astro`):**
   - Preserves integer-exact `NBTP` / `DBTP` / `TDCR` hex calculation and adds a visual **1-Bit Time-Quanta (`Tq`) Bar** (`Sync_Seg` | `Prop + TSEG1` | `▼ Sample Point %` | `TSEG2` + `TDCO` marker) so visitors *see* why `75%–80%` sample point and `DBRP <= 2` matter physically on the wire.

---

### D. Cross-Lingual RAG & AI (`/projects/home-rag/` + Global RAG Integrity)
1. **3D Hybrid Retrieval Stage (`AiCinema` `rag`):** 3D latent vector cloud + BM25 lexical columns → RRF concentrator ring → cited answer cards + crimson optical guardrail dome.
2. **NEW Component — `RagExplorer.astro` on `/projects/home-rag/`:**
   - **Interactive Multilingual Query & Retrieval Comparator:** Visitors pick from real evaluated cross-lingual queries (in Arabic, German, and English from `rag-eval.json` / `rag-eval-bm25.json`)—or run a live query via `Ask.astro`—and toggle **`[ BM25 Lexical Only (0.83) | Hybrid BM25 + bge-m3 RRF (0.95) ]`**:
     - Visually displays why a German or Arabic semantic query (e.g. asking in Arabic about German tax-mail filing or server self-diagnosis) misses under pure keyword matching (`BM25`) yet lands rank `#1` under `bge-m3` cosine + `RRF (k=60)`.
   - **Interactive 60-Question Evaluation Breakdown:** Visual bullet/bar comparison across `EN (20)`, `DE (20)`, and `AR (20)` (`Recall@5` & `MRR`), plus transparent inspection of the `12/12` blocked prompt-injection categories and documented limitations (`1/6` benign role-hijack false positive).
3. **Corpus, Eval & GDPR Fixes (Zero-Fluff Integrity):**
   - Fix `src/rag/corpus.js` (`e.blurb` instead of `e.desc`; update `/#skills` → `/#capabilities` and `/#now` → `/#about`), update `scripts/rag-eval.mjs` skill IDs to match the AI-first `cv.js` order, update stale `141` / `n = 18` strings, and update `privacy.astro` (EN/DE/AR) to accurately state **Cloudflare Workers AI** instead of Google Gemini.

---

### E. Infrastructure (`/projects/moutaz-home/`) — Interactive Homelab Topology & Dependency Lab
1. **NEW 7th `kinetic3d.ts` Scene — `"infra"` (`< 1.2 KB` addition, Zero PCB):**
   - Gives `/projects/moutaz-home/` first-class 3D parity with every other flagship: a 3D isometric **Zero-Trust Edge-to-Node Topology** (`WireGuard / Cloudflare Access Tunnel Ring` → `Reverse Proxy & TLS Prism` → `15-Container Memory-Bounded Rack Grid` → `3-2-1 Encrypted Off-Site Backup Vaults`), with a fault switch simulating the documented **Nov 30 swap-storm / container cap & 2-minute outage alert**.
2. **NEW Component — `InfraTopology.astro`:**
   - Interactive SVG + tabular ** Homelab Dependency & Resource Map** grounded strictly in real `moutaz-home` facts (`Raspberry Pi 5 · 4 GB RAM`, `15 containers`, `2.2 GB free`, `99.99%` 30-day uptime across `238,718` checks, `3/3` quarterly `restic` restore drills).
   - Clicking any layer (`01 Identity & Ingress`, `02 Reverse Proxy & TLS`, `03 Core Services & AI Daemons`, `04 Monitoring & Diag-Agent`, `05 3-2-1 Encrypted Backups`) highlights upstream/downstream dependencies, memory cap discipline, and exact failure-mode mitigations.

---

## 5. Responsive, Accessibility & Localization Contract

| Dimension | Mandatory Engineering Specification |
|---|---|
| **Viewports** | Zero horizontal overflow (`overflow=0`) verified at `320px`, `390px`, `768px`, `1024px`, and `1440px`. Dedicated caption decks below 3D stages at `<= 680px` so text never collides with wireframes. |
| **Touch Ergonomics** | Minimum `44×44px` tap targets under `(pointer: coarse)` (except compact `30–34px` header language pills documented for `320px` AR fit); `touch-action: pan-y` on all 3D canvases and waveforms so vertical page scroll never traps the thumb; `font-size: 16px` on mobile text inputs to prevent iOS Safari auto-zoom. |
| **Keyboard & Screen Readers** | Full `Tab` / `ArrowLeft` / `ArrowRight` support on `HeroFig`, `CanScope`, `Flow`, `AiCinema` tabs, `cv.astro` X-Ray pills, and `<dialog id="cmdk">`; `aria-live="polite"` on dynamic telemetry readouts; tabular/list fallbacks beneath visual charts. |
| **Trilingual (`EN` / `DE` / `AR`)** | Logical CSS properties (`inset-inline`, `margin-inline`, `padding-inline`, `border-inline-start`) everywhere; German `+30%` text-expansion flex-wrap safety; Arabic `dir="rtl"` layout mirroring with `dir="ltr"` isolation on waveforms, hex registers, equations, and code blocks. |
| **Performance Budget** | Total client JS on `/` `< 22 KB` gzipped (`0` external runtime dependencies); locked `60–120 fps` (`0` long frames `> 50ms`); strict `'self'` CSP; instant static HTML first paint. |
