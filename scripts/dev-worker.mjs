// Local harness: runs worker/index.js under Node with a fake ASSETS (dist/) and Workers AI via the REST API.
// node scripts/dev-worker.mjs [port]   -> http://127.0.0.1:8787   (no deploy needed to test the Ask pipeline)
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import worker from "../worker/index.js";

const DIST = new URL("../dist/", import.meta.url).pathname;
const ACCOUNT = "896be24271a8ee2ce2b0069f3746c2ef";
// prefers the AI-only token (~/.config/cloudflare/ai.env, CF_AI_TOKEN); falls back to the general token
const envFile = (f) => { try { return fs.readFileSync(`${os.homedir()}/.config/cloudflare/${f}`, "utf8"); } catch { return ""; } };
const token = (envFile("ai.env").match(/CF_AI_TOKEN=(.*)/) || envFile("api.env").match(/CF_API_TOKEN=(.*)/))[1].trim();
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".pdf": "application/pdf", ".txt": "text/plain" };

const ASSETS = { async fetch(req) {
  const u = new URL(req.url ?? req); let p = path.join(DIST, decodeURIComponent(u.pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
  if (!fs.existsSync(p)) return new Response("not found", { status: 404 });
  return new Response(fs.readFileSync(p), { headers: { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" } });
} };
const AI = { async run(model, input) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/${model}`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (input.stream) { if (!r.ok) throw new Error(`AI ${r.status}`); return r.body; }
  const d = await r.json(); if (!d.success) throw new Error(JSON.stringify(d.errors)); return d.result;
} };
const env = { ASSETS, AI: process.env.NO_AI ? undefined : AI, LLM_MODELS: process.env.LLM_MODELS };

http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  const waits = []; const r = await worker.fetch(request, env, { waitUntil: (p) => waits.push(p) });
  res.writeHead(r.status, Object.fromEntries(r.headers));
  if (r.body) for await (const c of r.body) res.write(c);
  res.end();
}).listen(+process.argv[2] || 8787, process.env.HOST || "127.0.0.1", () => console.log("dev worker on", process.env.HOST || "127.0.0.1", +process.argv[2] || 8787));
