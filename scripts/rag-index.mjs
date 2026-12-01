// Build public/rag/index.json: bge-m3 vectors for every corpus chunk, via the Workers AI REST API.
// Run on the Pi after content changes:  node scripts/rag-index.mjs   (reads CF_API_TOKEN from ~/.config/cloudflare/api.env)
// Unchanged chunks are reused (matched by text hash), so a re-run only embeds what changed.
import fs from "node:fs";
import os from "node:os";
import { buildCorpus } from "../src/rag/corpus.js";
import { hash, EMBED_MODEL } from "../worker/rag.js";

const ACCOUNT = "896be24271a8ee2ce2b0069f3746c2ef";
const OUT = new URL("../public/rag/index.json", import.meta.url);
// prefers the AI-only token (~/.config/cloudflare/ai.env, CF_AI_TOKEN); falls back to the general token
const envFile = (f) => { try { return fs.readFileSync(`${os.homedir()}/.config/cloudflare/${f}`, "utf8"); } catch { return ""; } };
const token = (envFile("ai.env").match(/CF_AI_TOKEN=(.*)/) || envFile("api.env").match(/CF_API_TOKEN=(.*)/))[1].trim();

export async function embed(texts) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/${EMBED_MODEL}`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ text: texts }) });
  const d = await r.json();
  if (!d.success) throw new Error(`Workers AI: ${JSON.stringify(d.errors)}`);
  return d.result.data;
}
const quant = (v) => {
  const n = Math.hypot(...v) || 1, u = v.map((x) => x / n);
  const s = Math.max(...u.map(Math.abs)) / 127 || 1;
  return { q: Buffer.from(Int8Array.from(u, (x) => Math.round(x / s)).buffer).toString("base64"), s: +s.toPrecision(6) };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const docs = buildCorpus();
  const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
  const reuse = new Map(old ? old.ids.map((id, i) => [id, { h: old.h[i], q: old.q[i], s: old.s[i] }]) : []);
  const todo = docs.filter((d) => reuse.get(d.id)?.h !== hash(d.text));
  console.log(`${docs.length} chunks, ${todo.length} to embed`);
  const fresh = new Map();
  for (let i = 0; i < todo.length; i += 20) {
    const part = todo.slice(i, i + 20);
    const vecs = await embed(part.map((d) => `${d.title}\n${d.text}`));
    part.forEach((d, j) => fresh.set(d.id, { h: hash(d.text), ...quant(vecs[j]) }));
    process.stdout.write(".");
  }
  const rows = docs.map((d) => fresh.get(d.id) || reuse.get(d.id));
  const dim = Buffer.from(rows[0].q, "base64").length;
  fs.writeFileSync(OUT, JSON.stringify({ model: EMBED_MODEL, dim, built: new Date().toISOString().slice(0, 10),
    ids: docs.map((d) => d.id), h: rows.map((r) => r.h), q: rows.map((r) => r.q), s: rows.map((r) => r.s) }));
  console.log(`\nwrote ${OUT.pathname} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB, dim ${dim})`);
}
