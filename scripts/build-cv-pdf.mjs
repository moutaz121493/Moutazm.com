// Executive Single-Page A4 CV PDF Builder (EN, DE Lebenslauf, AR السيرة الذاتية)
// v4 "Applied AI & Embedded Systems" edition: midnight/signal-blue v3 palette, measured AI KPI bar,
// AI-first skills & project showcase, clickable links, and native HarfBuzz Arabic RTL shaping.
// Supports `--html-only <dir>` when invoked inside Docker so host Playwright renders the 1-page A4 PDFs.

import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ui, experience, education, skills, languages, certifications, LINKS } from "../src/content/site.js";
import { projects } from "../src/content/projects.js";

const OUT_DIR = fileURLToPath(new URL("../public/cv/", import.meta.url));
const FONTS_DIR = fileURLToPath(new URL("./fonts/", import.meta.url));
fs.mkdirSync(OUT_DIR, { recursive: true });

const htmlOnlyIdx = process.argv.indexOf("--html-only");
const HTML_OUT_DIR = htmlOnlyIdx >= 0 ? process.argv[htmlOnlyIdx + 1] : null;
const PY_PLAYWRIGHT = "/home/pi/tools/shotenv/bin/python";
const hasAllPdfs = ["en", "de", "ar"].every((l) => fs.existsSync(`${OUT_DIR}/moutaz-mohammad-cv-${l}.pdf`));

if (!HTML_OUT_DIR && !fs.existsSync(PY_PLAYWRIGHT)) {
  if (hasAllPdfs) {
    console.log("Using pre-rendered executive CV PDFs in public/cv/ (en, de, ar).");
    process.exit(0);
  }
  throw new Error("Playwright Python env not found and pre-rendered PDFs missing.");
}

const fontBase64 = (file) => fs.readFileSync(`${FONTS_DIR}/${file}`).toString("base64");
const fChakra = fontBase64("ChakraPetch-Bold.ttf");
const fSansReg = fontBase64("IBMPlexSans-Regular.ttf");
const fSansBold = fontBase64("IBMPlexSans-SemiBold.ttf");
const fArReg = fontBase64("IBMPlexSansArabic-Regular.ttf");
const fArBold = fontBase64("IBMPlexSansArabic-SemiBold.ttf");

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const KPIS = {
  en: [
    ["0.95 Recall@5", "Cross-lingual RAG (AR/DE/EN)"],
    ["12 / 12 Blocked", "Pre-LLM injection guardrails"],
    ["54 Diagnoses", "Live server AI triage (0 exec)"],
    ["ISO 16845-1", "Accredited lab testing (2022–)"],
  ],
  de: [
    ["0,95 Recall@5", "Sprachübergreifendes RAG"],
    ["12 / 12 Gestoppt", "Prompt-Injection-Guardrails"],
    ["54 Diagnosen", "Reale KI-Diagnose (0 Exec)"],
    ["ISO 16845-1", "Akkreditiertes Prüflabor (2022–)"],
  ],
  ar: [
    ["0.95 Recall@5", "بحث RAG هجين عابر للغات"],
    ["حجب 12 / 12", "حماية مسبقة من حقن الأوامر"],
    ["54 تشخيصاً", "تشخيص آلي للأعطال (0 تنفيذ)"],
    ["ISO 16845-1", "اختبارات مختبر معتمد منذ 2022"],
  ],
};

// Top 6 highest-signal projects (4 AI systems + 2 foundational infra/embedded systems) for crisp 1-page A4 density
const PDF_SLUGS = ["home-rag", "diag-agent", "paperless-ai", "guarded-agent-template", "moutaz-home", "can-tools"];

const METRIC_SHORT = {
  en: {
    "home-rag": "0.95 Recall@5 · 0.91 MRR",
    "diag-agent": "31/54 hi-conf · 0 exec",
    "paperless-ai": "JSON schema · atomic cap",
    "guarded-agent-template": "12/12 CI evals · HITL",
    "moutaz-home": "99.99% 30d uptime",
    "can-tools": "1,000/1,000 frames · C99",
  },
  de: {
    "home-rag": "0,95 Recall@5 · 0,91 MRR",
    "diag-agent": "31/54 gelöst · 0 Exec",
    "paperless-ai": "JSON-Schema · Kostenlimit",
    "guarded-agent-template": "12/12 CI-Evals · HITL",
    "moutaz-home": "99,99 % Verfügbarkeit",
    "can-tools": "1.000/1.000 Frames · C99",
  },
  ar: {
    "home-rag": "0.95 Recall@5 · 0.91 MRR",
    "diag-agent": "31/54 بثقة عالية · 0 تنفيذ",
    "paperless-ai": "JSON صارم · سقف ذري",
    "guarded-agent-template": "12/12 تقييم CI · HITL",
    "moutaz-home": "99.99% نسبة التشغيل",
    "can-tools": "1,000/1,000 إطار · C99",
  },
};

function renderHtml(lang) {
  const isRtl = lang === "ar";
  const dir = isRtl ? "rtl" : "ltr";
  const t = ui[lang];
  const c = t.cv;
  const featuredProjects = PDF_SLUGS.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  const kpis = KPIS[lang];
  const mShort = METRIC_SHORT[lang];

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'CVDisplay'; src: url(data:font/ttf;base64,${fChakra}) format('truetype'); font-weight: 700; }
  @font-face { font-family: 'CVSans'; src: url(data:font/ttf;base64,${fSansReg}) format('truetype'); font-weight: 400; }
  @font-face { font-family: 'CVSans'; src: url(data:font/ttf;base64,${fSansBold}) format('truetype'); font-weight: 600; }
  @font-face { font-family: 'CVArabic'; src: url(data:font/ttf;base64,${fArReg}) format('truetype'); font-weight: 400; }
  @font-face { font-family: 'CVArabic'; src: url(data:font/ttf;base64,${fArBold}) format('truetype'); font-weight: 600; }

  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    background: #ffffff;
    color: #0f1724;
    font-family: ${isRtl ? "'CVArabic', 'CVSans', sans-serif" : "'CVSans', sans-serif"};
    font-size: ${isRtl ? "8.5pt" : "8.35pt"};
    line-height: ${isRtl ? "1.44" : "1.38"};
  }
  a { color: inherit; text-decoration: none; }

  /* Executive Top Banner (v3 Midnight + Signal Blue) */
  .banner {
    background: linear-gradient(135deg, #090c12 0%, #111826 100%);
    color: #f1f4f8;
    padding: 5.6mm 10.5mm 5mm;
    border-top: 1.3mm solid #1d5bc6;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 7mm;
  }
  .ban-main { flex: 1; }
  .kicker {
    display: inline-block;
    font-size: 6.9pt;
    font-weight: 600;
    letter-spacing: ${isRtl ? "0" : "0.12em"};
    text-transform: uppercase;
    color: #83b5ff;
    margin-bottom: 1mm;
  }
  .name {
    font-family: 'CVDisplay', 'CVSans', sans-serif;
    font-size: 20pt;
    font-weight: 700;
    letter-spacing: 0.01em;
    color: #ffffff;
    line-height: 1.04;
  }
  .role {
    margin-top: 1.2mm;
    font-size: 9.3pt;
    font-weight: 600;
    color: #e2e8f0;
  }
  .role span { color: #94a3b8; font-weight: 400; }

  .ban-contact {
    display: grid;
    gap: 0.85mm;
    font-family: 'CVSans', sans-serif;
    font-size: 7.4pt;
    color: #cbd5e1;
    text-align: ${isRtl ? "left" : "right"};
    direction: ltr;
  }
  .ban-contact a { color: #83b5ff; font-weight: 600; }

  /* Measured AI & Engineering Proof Strip */
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    background: #f1f5fb;
    border-bottom: 0.3mm solid #d5dfec;
    padding: 2.1mm 10.5mm;
    gap: 3mm;
  }
  .kpi-cell { display: flex; flex-direction: column; gap: 0.2mm; }
  .kpi-val { font-family: ${isRtl ? "'CVArabic', 'CVSans'" : "'CVSans'"}, sans-serif; font-weight: 600; font-size: 8pt; color: #1d5bc6; unicode-bidi: plaintext; text-align: ${isRtl ? "right" : "left"}; }
  .kpi-lbl { font-size: 6.8pt; color: #475569; line-height: 1.2; }

  /* Asymmetric 2-Column Executive Grid */
  .sheet {
    display: grid;
    grid-template-columns: 1.54fr 1fr;
    height: calc(297mm - 43.5mm);
  }
  .main-col {
    padding: 4.5mm 7.5mm 4.5mm 10.5mm;
    display: flex;
    flex-direction: column;
    gap: 3.9mm;
  }
  html[dir="rtl"] .main-col {
    padding: 4.5mm 10.5mm 4.5mm 7.5mm;
  }
  .side-col {
    background: #f7f9fc;
    border-inline-start: 0.3mm solid #dde4ec;
    padding: 4.2mm 9.5mm 4.2mm 6.8mm;
    display: flex;
    flex-direction: column;
    gap: 3.1mm;
  }
  html[dir="rtl"] .side-col {
    padding: 4.2mm 6.8mm 4.2mm 9.5mm;
  }

  .sec { display: flex; flex-direction: column; gap: 1.5mm; }
  .sec-h {
    display: flex;
    align-items: center;
    gap: 1.8mm;
    font-family: ${isRtl ? "'CVArabic'" : "'CVDisplay', 'CVSans'"}, sans-serif;
    font-size: ${isRtl ? "9pt" : "8.2pt"};
    font-weight: 700;
    letter-spacing: ${isRtl ? "0" : "0.08em"};
    text-transform: uppercase;
    color: #0b131e;
    padding-bottom: 0.9mm;
    border-bottom: 0.32mm solid #d5dde6;
  }
  .sec-h::before {
    content: "";
    width: 1mm;
    height: 3.2mm;
    border-radius: 0.4mm;
    background: #1d5bc6;
    flex: none;
  }

  /* Summary */
  .lead { font-weight: 600; color: #0f172a; font-size: 8.4pt; margin-bottom: 0.8mm; }
  .summary-p { color: #334155; font-size: 7.75pt; line-height: ${isRtl ? "1.42" : "1.35"}; }

  /* Projects 2-Column Compact Cards (AI-First!) */
  .pgrid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2mm;
  }
  .pcard {
    border: 0.28mm solid #d8e1ec;
    border-radius: 1.4mm;
    padding: 1.9mm 2.4mm;
    background: #fbfcfe;
    display: flex;
    flex-direction: column;
    gap: 0.65mm;
  }
  .pcard.ai-lead {
    border-color: #b7cef5;
    background: #f6f9ff;
  }
  .ptop {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5mm;
  }
  .ptitle { font-weight: 600; font-size: 7.95pt; color: #0f172a; }
  .pbadge {
    font-family: 'CVSans', sans-serif;
    font-size: 6.1pt;
    font-weight: 600;
    color: #0d7a4a;
    background: #e6f6ef;
    padding: 0.25mm 1.4mm;
    border-radius: 1mm;
    white-space: nowrap;
    direction: ltr;
  }
  .ptag {
    color: #475569;
    font-size: 7.15pt;
    line-height: 1.28;
  }

  /* Experience */
  .exp-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 3mm;
  }
  .exp-title { font-weight: 600; font-size: 8.8pt; color: #0f172a; }
  .exp-org { color: #475569; font-weight: 400; }
  .pill-date {
    font-family: 'CVSans', sans-serif;
    font-size: 7.1pt;
    font-weight: 600;
    color: #1d5bc6;
    background: #eaf1fd;
    padding: 0.35mm 1.8mm;
    border-radius: 1mm;
    white-space: nowrap;
    direction: ltr;
  }
  .exp-sub { color: #64748b; font-size: 7.4pt; margin: 0.4mm 0 1mm; }
  .bullets {
    padding-inline-start: 3.6mm;
    display: grid;
    gap: 0.85mm;
    color: #1e293b;
    font-size: 7.75pt;
  }
  .bullets li::marker { color: #1d5bc6; }

  /* Sidebar: Skills (AI-first!), Education, Languages, Certs */
  .sk-group { display: grid; gap: 0.6mm; }
  .sk-h { font-weight: 600; font-size: 7.35pt; color: #0f172a; }
  .sk-group.ai-sk .sk-h { color: #1d5bc6; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.75mm; }
  .chip {
    font-size: 6.5pt;
    color: #1e293b;
    background: #ffffff;
    border: 0.24mm solid #cbd5e1;
    border-radius: 0.9mm;
    padding: 0.2mm 1.25mm;
    line-height: 1.2;
  }
  .sk-group.ai-sk .chip {
    border-color: #b7cef5;
    background: #eff5ff;
    color: #0f2547;
    font-weight: 600;
  }

  .edu-item { display: grid; gap: 0.4mm; padding-bottom: 1.6mm; border-bottom: 0.24mm dashed #dde4ec; }
  .edu-item:last-child { padding-bottom: 0; border-bottom: 0; }
  .edu-deg { font-weight: 600; font-size: 8pt; color: #0f172a; }
  .edu-meta { display: flex; justify-content: space-between; gap: 2mm; font-size: 7.15pt; color: #64748b; }
  .edu-when { color: #1d5bc6; font-weight: 600; white-space: nowrap; }
  .edu-note { font-size: 7.1pt; color: #334155; margin-top: 0.3mm; line-height: 1.28; }

  .lang-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2mm; }
  .lang-row {
    display: flex;
    flex-direction: column;
    background: #ffffff;
    border: 0.24mm solid #dde4ec;
    border-radius: 1mm;
    padding: 0.8mm 1.6mm;
    font-size: 7.1pt;
  }
  .lang-lvl { color: #1d5bc6; font-weight: 600; font-size: 6.7pt; }

  .cert-item {
    background: #ffffff;
    border: 0.24mm solid #dde4ec;
    border-radius: 1mm;
    padding: 0.9mm 1.8mm;
    font-size: 7pt;
    color: #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2mm;
  }
  .cert-st { font-size: 6.4pt; color: #9a5a00; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
</style>
</head>
<body>
  <header class="banner">
    <div class="ban-main">
      <span class="kicker">${esc(c.h)} · APPLIED AI &amp; EMBEDDED SYSTEMS</span>
      <div class="name">Moutaz Mohammad</div>
      <div class="role">${esc(t.hero.title)} <span>— ${esc(t.hero.line)}</span></div>
    </div>
    <div class="ban-contact">
      <span>${esc(t.hero.kicker)}</span>
      <a href="mailto:${esc(LINKS.email)}">${esc(LINKS.email)}</a>
      <a href="https://moutazm.com">moutazm.com</a>
      <a href="${esc(LINKS.github)}">github.com/moutaz121493</a>
      <a href="${esc(LINKS.linkedin)}">linkedin.com/in/moutaz-mohammad-728356347</a>
    </div>
  </header>

  <div class="kpi-strip">
    ${kpis
      .map(
        ([v, l]) => `<div class="kpi-cell"><span class="kpi-val">${esc(v)}</span><span class="kpi-lbl">${esc(l)}</span></div>`,
      )
      .join("")}
  </div>

  <div class="sheet">
    <main class="main-col">
      <section class="sec">
        <h2 class="sec-h">${esc(c.summary || t.about.h)}</h2>
        <div>
          <p class="lead">${esc(t.about.lead)}</p>
          <p class="summary-p">${esc(t.about.body.join(" "))}</p>
        </div>
      </section>

      <section class="sec">
        <h2 class="sec-h">${esc(c.projects)}</h2>
        <div class="pgrid">
          ${featuredProjects
            .map(
              (p, idx) => `
            <div class="pcard ${idx < 4 ? "ai-lead" : ""}">
              <div class="ptop">
                <a class="ptitle" href="${esc(p.repo || `https://moutazm.com/projects/${p.slug}/`)}">${esc(p[lang].title)}</a>
                <span class="pbadge">${esc(mShort[p.slug] || "Verified")}</span>
              </div>
              <p class="ptag">${esc(p[lang].tagline)}</p>
            </div>`,
            )
            .join("")}
        </div>
      </section>

      <section class="sec">
        <h2 class="sec-h">${esc(c.exp)}</h2>
        ${experience
          .map(
            (e) => `
          <div>
            <div class="exp-head">
              <div class="exp-title">${esc(e.role[lang])} <span class="exp-org">· ${esc(e.org)}</span></div>
              <span class="pill-date">${esc(e.from)} – ${esc(e.to ?? t.work.present)}</span>
            </div>
            <div class="exp-sub">${esc(e.place[lang])} — ${esc(e.blurb[lang])}</div>
            <ul class="bullets">
              ${e.points[lang].map((pt) => `<li>${esc(pt)}</li>`).join("")}
            </ul>
          </div>`,
          )
          .join("")}
      </section>
    </main>

    <aside class="side-col">
      <section class="sec">
        <h2 class="sec-h">${esc(c.skills)}</h2>
        ${skills[lang]
          .map(
            (g, gi) => `
          <div class="sk-group ${gi === 0 ? "ai-sk" : ""}">
            <div class="sk-h">${esc(g.h)}</div>
            <div class="chips">
              ${g.items.map((it) => `<span class="chip">${esc(it)}</span>`).join("")}
            </div>
          </div>`,
          )
          .join("")}
      </section>

      <section class="sec">
        <h2 class="sec-h">${esc(c.edu)}</h2>
        ${education
          .map(
            (e) => `
          <div class="edu-item">
            <div class="edu-deg">${esc(e.degree[lang])}</div>
            <div class="edu-meta">
              <span>${esc(e.school)}</span>
              <span class="edu-when">${esc(e.when[lang])}</span>
            </div>
            ${e.note ? `<div class="edu-note">${esc(e.note[lang])}</div>` : ""}
          </div>`,
          )
          .join("")}
      </section>

      <section class="sec">
        <h2 class="sec-h">${esc(c.langs)}</h2>
        <div class="lang-grid">
          ${languages
            .map(
              (l) => `
            <div class="lang-row">
              <strong>${esc(l.name[lang])}</strong>
              <span class="lang-lvl">${esc(l.level[lang])}</span>
            </div>`,
            )
            .join("")}
        </div>
      </section>

      <section class="sec">
        <h2 class="sec-h">${esc(c.certs)}</h2>
        ${certifications
          .map(
            (x) => `
          <div class="cert-item">
            <strong>${esc(x.name)}</strong>
            <span class="cert-st">${esc(x.target ? c.planned : c.inProgress)}</span>
          </div>`,
          )
          .join("")}
      </section>
    </aside>
  </div>
</body>
</html>`;
}

if (HTML_OUT_DIR) {
  fs.mkdirSync(HTML_OUT_DIR, { recursive: true });
  for (const lang of ["en", "de", "ar"]) {
    fs.writeFileSync(`${HTML_OUT_DIR}/cv-print-${lang}.html`, renderHtml(lang), "utf-8");
  }
  console.log(`Wrote HTML print templates (en, de, ar) to ${HTML_OUT_DIR}`);
  process.exit(0);
}

const jobs = ["en", "de", "ar"].map((lang) => {
  const htmlPath = `/tmp/cv-print-${lang}.html`;
  const pdfPath = `${OUT_DIR}/moutaz-mohammad-cv-${lang}.pdf`;
  fs.writeFileSync(htmlPath, renderHtml(lang), "utf-8");
  return { lang, htmlPath, pdfPath };
});

const pyScript = `
import json, sys
from playwright.sync_api import sync_playwright

jobs = json.loads(sys.argv[1])
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page()
    for j in jobs:
        page.goto("file://" + j["htmlPath"], wait_until="networkidle")
        page.pdf(path=j["pdfPath"], format="A4", print_background=True, prefer_css_page_size=True)
    b.close()
`;

const res = spawnSync(PY_PLAYWRIGHT, ["-c", pyScript, JSON.stringify(jobs)], { stdio: "inherit" });
if (res.status !== 0) {
  throw new Error(`Playwright PDF generation failed with exit code ${res.status}`);
}
console.log("Executive single-page CV PDFs (en, de, ar) rendered to public/cv/");
