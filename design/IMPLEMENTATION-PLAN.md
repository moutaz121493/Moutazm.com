# MOUTAZM.COM — IMPLEMENTATION PLAN
## Phase 1 Deliverable: Ranked Feature Matrix, Architecture Map & Staged Rollout

> **Review Gate:** Per Phase 1 instructions, **no production files in `src/`, `public/`, `worker/`, or `scripts/` have been modified yet.** Implementation begins only after you review and approve this plan.

---

## 1. Ranked Feature Matrix (Sorted by Combined Impact-to-Cost ROI)

Every proposed upgrade is scored across **Visual Impact (`1–10`)**, **Engineering Credibility Value (`1–10`)**, **Implementation Complexity (`Low` / `Med` / `High`)**, and **Client JS / Asset Performance Cost (gzipped)**:

| Rank | ID | Feature & Target Surface | Visual Impact | Eng. Value | Complexity | Perf. Cost (gzip) | Why It Matters |
|---:|---|---|---:|---:|---|---|---|
| **1** | `F01` | **Oxide/Rauno Precision Bench v4 Pass (`global.css`, `Cinema.astro`, `HeroFig.astro`, `Home.astro`):** `[ FIG. 00..04 ]` boxed datum callouts, 45°-chamfered `1px` leader lines, vernier µs/timeline rulers, recessed `1px` Bento chassis seams, and unified *Applied AI & Embedded Systems* eyebrow + JSON-LD. | **9.6** | **9.5** | Low–Med | **`0.0 KB` JS** (`~0.8 KB` CSS) | Unifies the entire site into an unmistakable hardware-meets-AI lab language at zero JS cost. |
| **2** | `F02` | **Live `CanFrame` → `CanScope` Bus Transmitter + `Tq` Bar + Full DE/AR Scope Localization (`/projects/can-tools/`):** `[ Transmit to Oscilloscope → ]` button sends custom user-built frames onto the live waveform analyzer with single-shot trigger sweep + RX2 fault injection, visual `Tq` bit-timing bar in `CanTiming`, and 100% DE/AR localization in `scope.js`. | **9.4** | **9.8** | Med | **`+0.9 KB` JS** (on `can-tools` only) | Turns two separate widgets into a coupled digital Tektronix/Saleae bench—and eliminates English leaks on DE/AR routes. |
| **3** | `F03` | **Homelab 3D `"infra"` Scene + `InfraTopology.astro` (`Home.astro` Flagship B2 & `/projects/moutaz-home/`):** Adds the missing 7th scene to `kinetic3d.ts` (3D Zero-Trust tunnel → TLS prism → 15-container memory-bounded rack → 3-2-1 backup vaults + swap-storm fault mode) plus an interactive dependency & RAM budget gauge (`1.8 GB / 4.0 GB`, `99.99%` uptime, `3/3` restore drills). | **9.5** | **9.4** | Med | **`+1.1 KB` JS** | Eliminates the glaring asymmetry where `moutaz-home` was the only flagship without a 3D stage or interactive topology. |
| **4** | `F04` | **`DiagInspector.astro` — Interactive Incident Replay & Redaction Diff (`/projects/diag-agent/`):** Lets engineers replay the real `20 Nov 2026` Paperless `ALLOWED_HOSTS` HTTP 400 outage and toggle `[ Raw Host Log | Redacted LLM Payload ]` to inspect deterministic secret scrubbing (`31/54` hi-conf, `15/54` honest unclear, `0` AI commands run). | **9.1** | **9.7** | Med | **`+1.2 KB` JS** (on `diag-agent` only) | Proves AI safety and operational rigor interactively using 100% real documented production evidence. |
| **5** | `F05` | **`RagExplorer.astro` — Multilingual BM25 vs. Hybrid RRF Workbench (`/projects/home-rag/`):** Interactive side-by-side comparator on real evaluated AR/DE/EN queries showing FLIP-animated rank climbs from `BM25 (0.83)` to `Hybrid bge-m3 + RRF (0.95)`, per-language `Recall@5` / `MRR` bars, and live `Ask.astro` integration on the case study itself. | **9.3** | **9.8** | Med | **`+1.4 KB` JS** (on `home-rag` only) | Showcases Moutaz's M.Sc. AI thesis with tangible, interactive retrieval mechanics right on its dedicated dossier page. |
| **6** | `F06` | **Truth, Corpus, Evidence & GDPR Integrity Pass (`projects.js`, `corpus.js`, `rag-eval.mjs`, `privacy.astro`, `CmdK.astro`):** Fix `/privacy/` (Cloudflare Workers AI, not Gemini); fix `corpus.js` `e.blurb` + `#capabilities` anchor (resolving the 3 `"Where do you work?"` misses); fix `rag-eval.mjs` skill IDs; populate real `evidence` objects for all 8 projects in `projects.js`; list all 8 case studies + route-preserving language switches in `CmdK.astro`. | **8.2** | **10.0** | Low | **`0.0 KB` JS** | Closes every factual/legal/eval gap and upgrades `#archive` and `/cv/` from generic tag lists to 8/8 measured engineering proofs. |
| **7** | `F07` | **Cross-Document Shared-Element Morphing & Spring Detents (`global.css`, `spring.ts`, `nav.js`, `Home.astro`, `[slug].astro`):** Named CSS `@view-transition` bindings (`--vt-title-<slug>`, `--vt-status-<slug>`, persistent `site-header`) + critically damped `spring.ts` (`ζ = 1.0`) for the nav pill and vernier caliper cursor. | **8.8** | **8.4** | Low | **`+0.7 KB` JS** | Delivers Linear/Vercel spatial continuity across static MPA navigations without SPA hydration bloat. |
| **8** | `F08` | **Interactive Vernier Engineering Timeline (`Home.astro` `#experience` & `#education`):** Time-scaled vertical vernier rail with domain badges (`ISO 17025 Embedded`, `M.Sc. Applied AI`), duration bars, and 1-click links to verified case-study/CV proofs. | **8.5** | **8.6** | Low | **`0.0 KB` JS** (Pure CSS/HTML) | Breaks monotonous vertical list cadence in the lower half of the homepage with zero runtime cost. |
| **9** | `F09` | **Bundle & Dead-Code Cleanup (`package.json`, `AiSystemVisual.astro`, `Illo.astro`):** Remove unused `three`, `pdfkit`, and 4 unused `@fontsource/*` entries (syncing `package-lock.json` inside Docker `node:22-alpine`), strip ~90 lines of dead `.aiv3d-*` CSS in `AiSystemVisual.astro`, and remove unused `Illo.astro` (keeping backups safe in `~/backups/moutazm.com/`). | **6.5** | **8.5** | Low | **`-3.5 KB` CSS** + faster CI builds | Keeps the repository as surgical and zero-fat as the live bundle. |

---

## 2. Staged Execution Roadmap (Phase 2 Sequence)

```mermaid
flowchart LR
    S0["Stage 0: Backup + Truth, Corpus, Evidence & GDPR Fixes (F06)"] --> S1["Stage 1: Precision Bench v4 Tokens, Datum Framing, Timeline & View Transitions (F01, F07, F08)"]
    S1 --> S2["Stage 2: Homelab 'infra' 3D Scene + InfraTopology Bench (F03)"]
    S2 --> S3["Stage 3: DiagInspector Incident & Redaction Airlock (F04)"]
    S3 --> S4["Stage 4: RagExplorer Multilingual Retrieval Workbench (F05)"]
    S4 --> S5["Stage 5: Coupled CanFrame→CanScope + Tq Bar + DE/AR Scope i18n (F02)"]
    S5 --> S6["Stage 6: Dead-Code Cleanup, Build, Full 30-Route Audit & PNG Visual Gate (F09)"]
```

### Stage 0 — Safety Backup & Factual Foundation (`F06`)
1. Snapshot `src/`, `public/`, `worker/`, `scripts/`, and `package*.json` to `/home/pi/backups/moutazm.com/pre-v4-lab-YYYY-MM-DD/`.
2. Update `src/pages/[...lang]/privacy.astro` (EN/DE/AR) to accurately document Cloudflare Workers AI (`@cf/baai/bge-m3` + `@cf/meta/llama-3.3-70b-instruct-fp8-fast`) and zero persistent chat logging.
3. Add real measured `evidence` objects in `src/content/projects.js` (EN/DE/AR) for `paperless-ai`, `pi-n8n-ai-stack`, `guarded-agent-template`, and `whatsapp-agent-kit` using only already-verified metrics from `AiSystemVisual.astro` and `AiCinema.astro`.
4. Fix `src/rag/corpus.js` (`e.blurb`, `/#capabilities`, `/#about`), update `scripts/rag-eval.mjs` expected skill chunk IDs, fix stale `141` / `n = 18` strings, and expand `CmdK.astro` to cover all 8 case studies and preserve current sub-routes on language switch.

### Stage 1 — "Precision Bench v4" Visual System, Timeline & View Transitions (`F01`, `F07`, `F08`)
1. Add `--bg-well`, `--edge-specular`, `--pattern-dots`, motion duration/easing tokens (`--d-instant`..`--d-camera`, `--ease-out`, `--ease-detent`, `--ease-in`), and shared-element `view-transition-name` rules in `src/styles/global.css`.
2. Create `src/scripts/spring.ts` (`~45` lines, critically damped `ζ = 1.0` analytical stepper) and wire it into `nav.js` and `HeroFig.astro`.
3. Refine `Cinema.astro` (unified Applied AI & Embedded eyebrow across EN/DE/AR + `Base.astro` JSON-LD, `[ FIG. 00 ]` datum header, 45° schematic leader accents), `HeroFig.astro` (top vernier µs ruler), and `Home.astro` (asymmetric flagship bench framing + calibrated vernier timeline on `#experience` / `#education`).

### Stage 2 — Infrastructure Experience (`moutaz-home`) (`F03`)
1. Add `"infra"` scene (`SceneKind`) to `src/scripts/kinetic3d.ts` (`< 1.1 KB` gzipped) and localized EN/DE/AR stage copy in `src/components/AiCinema.astro`.
2. Build `src/components/InfraTopology.astro` (interactive 5-layer Zero-Trust topology + `1.8 GB / 4.0 GB` RAM budget gauge + 30-day Uptime Kuma forensic scrubber) and mount on Flagship B2 (`Home.astro`) and `/projects/moutaz-home/` (`[slug].astro`).

### Stage 3 — Diag-Agent Experience (`/projects/diag-agent/`) (`F04`)
1. Build `src/components/DiagInspector.astro` (trilingual EN/DE/AR): interactive replay of the real `20 Nov 2026` Paperless `ALLOWED_HOSTS` incident, low-confidence `"unclear"` honesty trace, and `[ Raw Host Log | Redacted LLM Payload ]` inline diff toggle.
2. Mount inside `/projects/diag-agent/` (`[slug].astro`) right beneath `AiCinema` (`ops`) + `Flow`.

### Stage 4 — RAG / AI Experience (`/projects/home-rag/`) (`F05`)
1. Build `src/components/RagExplorer.astro` (trilingual EN/DE/AR): interactive multilingual query selector backed by real `rag-eval.json` vs `rag-eval-bm25.json` results, FLIP-animated `[ BM25 Only | Hybrid bge-m3 + RRF ]` top-k rank comparator, and visual EN/DE/AR `Recall@5` & `MRR` scorecard.
2. Mount inside `/projects/home-rag/` (`[slug].astro`) alongside `Ask.astro` so visitors on the thesis case study can both inspect the controlled evaluation and query the live Worker directly.

### Stage 5 — CAN FD Coupled Oscilloscope Workbench (`/projects/can-tools/`) (`F02`)
1. Localize all remaining English readout/canvas labels in `src/components/CanScope.astro` and `src/scripts/scope.js` across EN, DE, and AR.
2. Wire `CanFrame.astro` → `CanScope.astro` via a custom DOM event (`canfd:transmit`) triggered by `[ Transmit Frame to Oscilloscope → ]`, updating the live waveform, stuff-bit markers, and RX2 fault simulation on any 11-bit custom payload, and cross-check via `scripts/can-crosscheck.mjs`.
3. Add the visual `1`-Bit `Tq` Time-Quanta bar (`Sync` | `TSEG1` | `Sample Point %` | `TSEG2` + `TDCO`) inside `src/components/CanTiming.astro`.

### Stage 6 — Hygiene, Rebuild, Multi-Viewport Audit & Visual Self-Critique Gate (`F09`)
1. Clean unused CSS in `AiSystemVisual.astro`, remove dead `Illo.astro`, and prune unused dependencies in `package.json` + `package-lock.json` inside `node:22-alpine`.
2. Rebuild static site (`npm run build`), regenerate OG cards (`scripts/make-og.py`) if homepage `HeroFig` markup shifted, and verify `scripts/can-crosscheck.mjs` (`1,000/1,000`).
3. Serve strictly on `127.0.0.1` and run `FPS=1 VPS=320,390,768,1440 site-audit.py` across EN, DE, and AR routes (`overflow=0`, `0` console/page errors, `60 fps`, `0` long frames).
4. Render desktop (`1440px`) + mobile (`390px`) PNGs in dark and light themes for every new interactive surface and visually inspect every PNG with `read_file` before presenting.

---

## 3. File-by-File Touch Map

| File Path | Action | Scope Summary |
|---|---|---|
| `src/styles/global.css` | Edit | Precision Bench v4 surface/dot-matrix tokens, motion duration/easing tokens, `@view-transition` shared-element rules |
| `src/scripts/spring.ts` | **Create** | `~45`-line zero-dep critically damped (`ζ = 1.0`) spring helper |
| `src/scripts/kinetic3d.ts` | Edit | Add 7th `"infra"` 3D Zero-Trust & 15-container topology scene (`+~65` lines) |
| `src/scripts/nav.js` | Edit | Wire `spring.ts` detent pill & unify `760px` mobile menu media listener |
| `src/scripts/scope.js` | Edit | Full EN/DE/AR label dictionary + `canfd:transmit` dynamic frame reload + trigger sweep |
| `src/components/Cinema.astro` | Edit | Unified AI+Embedded eyebrow, `[ FIG. 00 ]` Oxide datum framing & 45° schematic leaders |
| `src/components/HeroFig.astro` | Edit | Top vernier µs caliper ruler + spring cursor interpolation |
| `src/components/Home.astro` | Edit | Asymmetric flagship benches (incorporating `InfraTopology` preview), vernier timeline, shared-element names |
| `src/components/AiCinema.astro` | Edit | Add `"moutaz-home"` (`"infra"`) EN/DE/AR stages; remove stale Three.js header comment |
| `src/components/InfraTopology.astro` | **Create** | Interactive 5-layer homelab dependency map + `4 GB` RAM gauge + 30d incident scrubber |
| `src/components/DiagInspector.astro` | **Create** | Interactive `20 Nov` incident trace replay + `[ Raw | Redacted ]` deterministic diff toggle |
| `src/components/RagExplorer.astro` | **Create** | Interactive EN/DE/AR `BM25` vs. `Hybrid RRF` rank comparator + 60-query eval breakdown |
| `src/components/CanScope.astro` | Edit | Pass DE/AR localized UI strings + accept live frames from `CanFrame` |
| `src/components/CanFrame.astro` | Edit | Add `[ Transmit Frame to Oscilloscope → ]` bus link button |
| `src/components/CanTiming.astro` | Edit | Add visual `Tq` bit-timing & sample-point proportion bar |
| `src/components/AiSystemVisual.astro` | Edit | Strip dead legacy `.aiv3d-*` CSS (`-90` lines) |
| `src/components/CmdK.astro` | Edit | Add all 8 case studies + preserve current sub-route on language switch |
| `src/components/Illo.astro` | Delete | Dead component (`0` imports; backed up first) |
| `src/pages/[...lang]/projects/[slug].astro` | Edit | Mount `AiCinema` (`infra`) + `InfraTopology` on `moutaz-home`, `DiagInspector` on `diag-agent`, `RagExplorer` + `Ask` on `home-rag`, shared-element names |
| `src/pages/[...lang]/privacy.astro` | Edit | Update EN/DE/AR AI processor disclosure to Cloudflare Workers AI |
| `src/layouts/Base.astro` | Edit | Update `schema.org/Person` `jobTitle` to match unified Applied AI & Embedded positioning; persistent `site-header` transition name |
| `src/content/projects.js` | Edit | Add verified EN/DE/AR `evidence` blocks for `paperless-ai`, `pi-n8n-ai-stack`, `guarded-agent-template`, `whatsapp-agent-kit`; sync `147` chunk count |
| `src/i18n/v3/{en,de,ar}.json` & `ig/*.json` | Edit | Align hero eyebrow/meta with Applied AI & Embedded identity; fix `n = 60` eval footnote |
| `src/rag/corpus.js` & `scripts/rag-eval.mjs` | Edit | Fix `e.blurb`, `/#capabilities` anchor, and skill chunk ID assertions |
| `package.json` & `package-lock.json` | Edit | Prune unused `three`, `pdfkit`, and unused `@fontsource/*` packages |

---

## 4. Non-Negotiable Guardrails & Verification Checklist

- [ ] **Zero Invented Telemetry:** Every single number (`0.95` Recall@5, `0.91` MRR, `99.99%` uptime, `238,718` checks, `54` diag reports, `31/54` high-confidence, `1,000/1,000` CAN frames, `43 MB` / `130 MB` / `2.2 GB free` RAM) comes directly from verified repository scripts and production logs.
- [ ] **`cv.js` Validator Intact:** If `cv.js` is ever touched, validate against `/home/pi/cv-admin/server.py` (`validate_cv`).
- [ ] **Single Circuit Rule Preserved:** `ecu` PCB scene appears **strictly** on CAN FD (`can-tools` / Flagship C)—never on the Raspberry Pi homelab or AI projects.
- [ ] **Mobile & RTL First-Class:** `overflow=0` at `320px`, `390px`, `768px`, and `1440px` across `/`, `/de/`, and `/ar/`; `44×44px` coarse-pointer targets; `touch-action: pan-y` everywhere.
- [ ] **Frame-Time & Bundle Gate:** Total `/` JS `<= 22 KB` gzipped, `60 fps` (`0` long frames), `0` console/page/CSP errors, and visual `read_file` inspection of every rendered light/dark mobile & desktop screenshot before completion.
