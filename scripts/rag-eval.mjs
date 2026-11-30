// Retrieval evaluation against the LIVE pipeline (https://moutazm.com/api/ask, retrieveOnly).
// 18 fixed questions (6 per language) with the chunks that should come back. Writes src/content/rag-eval.json,
// which the home page shows. Run: node scripts/rag-eval.mjs [baseUrl]   (paced for the 10/min rate limit)
import fs from "node:fs";
const BASE = process.argv[2] || "https://moutazm.com";
const SET = [
  ["en", "What do you test at C&S?", ["job0"]],
  ["en", "Which degree are you studying for?", ["edu0", "home-rag:"]],
  ["en", "How do you know your backups actually work?", ["moutaz-home:"]],
  ["en", "How does Paperless AI handle deadlines in letters?", ["paperless-ai:"]],
  ["en", "What happens when one of your services goes down at night?", ["diag-agent:"]],
  ["en", "Is there a tool for CAN FD bit timing?", ["can-tools:"]],
  ["de", "Welche Sprachen sprichst du?", ["languages", "about"]],
  ["de", "Worum geht es in deiner Masterarbeit?", ["home-rag:", "edu0"]],
  ["de", "Wie verhindert dein Agent zu hohe KI-Kosten?", ["guarded-agent-template:", "paperless-ai:"]],
  ["de", "Wo wohnst du und wie erreiche ich dich?", ["contact", "about"]],
  ["de", "Wie sicher ist der WhatsApp-Agent?", ["whatsapp-agent-kit:"]],
  ["de", "Welche Zertifikate hast du?", ["certs"]],
  ["ar", "ما هي خبرتك في شبكات السيارات؟", ["job0", "about"]],
  ["ar", "كيف يعمل الخادم الذي يشخّص نفسه؟", ["diag-agent:"]],
  ["ar", "ما هي مهاراتك في بايثون؟", ["skills1"]],
  ["ar", "ما هو مشروع n8n؟", ["pi-n8n-ai-stack:"]],
  ["ar", "كيف أتواصل معك؟", ["contact"]],
  ["ar", "ما موضوع رسالة الماجستير؟", ["home-rag:", "edu0"]],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function run(lang, q) {
  const r = await fetch(`${BASE}/api/ask`, { method: "POST", headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({ question: q, lang, retrieveOnly: true }) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const text = await r.text(), stages = {};
  for (const block of text.split("\n\n")) {
    const ev = /^event: (\w+)/m.exec(block)?.[1], data = /^data: (.*)$/m.exec(block)?.[1];
    if (ev === "stage") { const d = JSON.parse(data); stages[d.stage] = d; }
  }
  return stages;
}
const rows = [];
for (const [lang, q, expect] of SET) {
  const st = await run(lang, q);
  const ids = (st.retrieve?.top || []).map((h) => h.id.slice(3));
  const rank = ids.findIndex((id) => expect.some((e) => (e.endsWith(":") ? id.startsWith(e) : id === e))) + 1;
  rows.push({ lang, q, rank, top: ids, embedMs: st.embed?.ms ?? null, retrieveMs: st.retrieve?.ms ?? null, vectors: !st.embed?.skipped });
  console.log(`${rank ? "✓" : "✗"} ${rank || "-"}  ${lang}  ${q}  -> ${ids.slice(0, 3).join(", ")}`);
  await sleep(process.env.FAST ? 0 : 6500);
}
const med = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const per = (l) => { const r = rows.filter((x) => !l || x.lang === l); return { n: r.length, recall5: +(r.filter((x) => x.rank).length / r.length).toFixed(3), mrr: +(r.reduce((a, x) => a + (x.rank ? 1 / x.rank : 0), 0) / r.length).toFixed(3) }; };
const out = { measured: new Date().toISOString().slice(0, 10), endpoint: `${BASE}/api/ask`, vectors: rows.every((r) => r.vectors),
  all: per(), en: per("en"), de: per("de"), ar: per("ar"), embedMsMedian: med(rows.map((r) => r.embedMs)), retrieveMsMedian: med(rows.map((r) => r.retrieveMs)), rows };
fs.writeFileSync(new URL("../src/content/rag-eval.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ all: out.all, en: out.en, de: out.de, ar: out.ar, embed: out.embedMsMedian, retrieve: out.retrieveMsMedian, vectors: out.vectors }));
