// RAG corpus: the site's public text (EN/DE/AR) split into small, citable chunks.
// Shared by the build (src/pages/rag/corpus.json.js) and the offline indexer (scripts/rag-index.mjs).
// Only text that is already public on moutazm.com goes in here.
import { ui, experience, education, languages, certifications, skills, now, LINKS, path } from "../content/site.js";
import { projects } from "../content/projects.js";
import { IG } from "../content/ig.js";

const ok = (s) => s && !String(s).includes("TODO(user)");
const L = (o, l) => (o && typeof o === "object" ? o[l] ?? o.en : o);
const flat = (x) => [].concat(x || []).map((v) => (typeof v === "object" ? Object.values(v).join(" ") : v)).join(" ");

export function buildCorpus() {
  const out = [];
  const add = (lang, id, title, url, text) => {
    text = String(text || "").replace(/\s+/g, " ").trim();
    if (text.length > 20) out.push({ id: `${lang}:${id}`, lang, title, url, text });
  };
  for (const l of ["en", "de", "ar"]) {
    const t = ui[l];
    const cv = path(l, "/cv/");
    add(l, "about", t.about.h, path(l, "/") + "#about", `${t.hero.title} ${t.hero.line} ${t.about.lead} ${t.about.body.join(" ")}`);
    add(l, "contact", t.contact.h, path(l, "/") + "#contact", `${t.contact.body} Email ${LINKS.email}. LinkedIn ${LINKS.linkedin}. GitHub ${LINKS.github}. ${t.hero.kicker}.`);
    experience.forEach((e, i) => add(l, `job${i}`, `${L(e.role, l)} · ${e.org}`, cv,
      `${L(e.role, l)}, ${e.org}, ${e.from} – ${e.to || L(t.work.present, l)}. ${L(e.place, l) || ""}. ${L(e.blurb, l) || L(e.desc, l) || ""} ${e.points[l].filter(ok).join(" ")}`));
    education.forEach((e, i) => add(l, `edu${i}`, L(e.degree, l), cv,
      `${L(e.degree, l)}, ${e.school}, ${L(e.when, l) || ""}. ${e.note ? L(e.note, l) : ""}`));
    add(l, "languages", t.about.facts?.langs || "Languages", cv, languages.map((x) => `${L(x.name, l)}: ${L(x.level, l)}`).join(", "));
    add(l, "certs", "Certifications", cv, certifications.filter((c) => ok(c.name)).map((c) => `${c.name} (${c.done ? "done" : "in progress"})`).join(". "));
    skills[l].forEach((g, i) => add(l, `skills${i}`, g.h, path(l, "/") + "#capabilities", `${g.h}: ${g.items.filter(ok).join(", ")}`));
    add(l, "now", t.now.h, path(l, "/") + "#about", now[l].map((n) => `${n.k}: ${n.v}`).join(". "));
    for (const p of projects) {
      const c = p[l], url = path(l, `/projects/${p.slug}/`), st = t.projects.status[p.status] || p.status;
      add(l, `${p.slug}:summary`, c.title, url, `${c.title} (${st}). ${c.tagline} ${c.problem || ""} ${(p.tags || []).join(", ")}${p.repo ? ". Code: " + p.repo : ""}`);
      const pl = IG[l]?.plain?.[p.slug];
      if (pl) add(l, `${p.slug}:plain`, `${c.title} · ${{ en: "In plain words", de: "Einfach erklärt", ar: "بكلمات بسيطة" }[l]}`, url, `${c.title}: ${pl.problem} ${pl.does} ${pl.matters} ${pl.bullets.map(([h, d]) => `${h}: ${d}`).join(" ")}`);
      if (c.decisions) add(l, `${p.slug}:decisions`, `${c.title} · ${t.projects.decisions}`, url, `${c.title}: ${flat(c.decisions)}`);
      if (c.learned) add(l, `${p.slug}:learned`, `${c.title} · ${t.projects.learned}`, url, `${c.title}: ${flat(c.learned)}`);
      if (c.evidence) add(l, `${p.slug}:evidence`, `${c.title} · ${t.projects.evidence}`, url,
        `${c.title} (${c.evidence.asof}): ${c.evidence.stats.map(([n, x]) => `${n} ${x}`).join("; ")}. ${c.evidence.incident ? c.evidence.incident.steps.map(([k, v]) => `${k}: ${v}`).join(" ") : ""} ${c.evidence.limits.join(" ")}`);
    }
  }
  return out;
}
