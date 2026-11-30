// moutazm.com Worker: serves the static site (dist/) and the live AI pipeline behind the "Ask" console.
// POST /api/ask {question, lang} -> text/event-stream of trace events (see worker/rag.js), then the answer tokens.
// Engine: Cloudflare Workers AI through the AI binding (no API key). Knowledge = the site's public text only.
// Nothing the visitor types is stored or logged here; a per-IP rate limit protects the free daily allowance.
import { guard, detectLang, bm25Index, loadVectors, retrieve, systemPrompt, hash, quant, EMBED_MODEL } from "./rag.js";

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

let KB = null;   // { docs, ix, vecs, built, source } per isolate
// Vectors: /rag/index.json if it matches the corpus; otherwise the Worker embeds the corpus itself through the AI
// binding (about 117 chunks, a few neurons) and keeps the result in the Cache API, keyed by a hash of the corpus.
async function knowledge(env, url, ctx) {
  if (KB) return KB;
  const docs = await (await env.ASSETS.fetch(new URL("/rag/corpus.json", url))).json();
  const key = hash(docs.map((d) => d.id + hash(d.text)).join("|"));
  let vecs = null, built = null, source = "none";
  try {
    const r = await env.ASSETS.fetch(new URL("/rag/index.json", url));
    if (r.ok) { const index = await r.json(); vecs = loadVectors(index); built = index.built; source = "static"; }
  } catch {}
  const stale = vecs ? docs.filter((d) => vecs.get(d.id)?.h !== hash(d.text)).length : docs.length;
  if (stale && env.AI) {
    const cacheKey = new Request(`https://rag-cache.moutazm.com/index/${key}`);
    let index = null;
    try { const hit = await caches.default.match(cacheKey); if (hit) { index = await hit.json(); source = "cache"; } } catch {}
    if (!index) {
      const t = Date.now(), v = [];
      for (let i = 0; i < docs.length; i += 50) {
        const r = await env.AI.run(EMBED_MODEL, { text: docs.slice(i, i + 50).map((d) => `${d.title}\n${d.text}`) });
        v.push(...r.data);
      }
      index = { model: EMBED_MODEL, dim: v[0].length, built: new Date().toISOString().slice(0, 10), ids: [], h: [], q: [], s: [], ms: Date.now() - t };
      docs.forEach((d, i) => { const { q, s } = quant(v[i]); index.ids.push(d.id); index.h.push(hash(d.text)); index.q.push(q); index.s.push(s); });
      source = "built";
      try { ctx.waitUntil(caches.default.put(cacheKey, new Response(JSON.stringify(index), { headers: { "Cache-Control": "public, max-age=2592000" } }))); } catch {}
    }
    vecs = loadVectors(index); built = index.built;
  }
  KB = { docs, ix: bm25Index(docs), vecs, built, source };
  return KB;
}

const MODELS = (env) => (env.LLM_MODELS || "@cf/meta/llama-3.3-70b-instruct-fp8-fast,@cf/meta/llama-3.1-8b-instruct-fast").split(",");

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname !== "/api/ask") return env.ASSETS.fetch(req);
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    const origin = req.headers.get("Origin");
    if (origin && new URL(origin).host !== url.host) return json({ error: "forbidden" }, 403);
    const ip = req.headers.get("CF-Connecting-IP") || "x";
    if (env.ASK_LIMIT) {
      const { success } = await env.ASK_LIMIT.limit({ key: ip });
      if (!success) return json({ error: "slow down" }, 429);
    }
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }
    const q = String(body.question || "").replace(/\s+/g, " ").trim();
    const pageLang = ["en", "de", "ar"].includes(body.lang) ? body.lang : "en";

    const { readable, writable } = new TransformStream();
    const w = writable.getWriter(), enc = new TextEncoder();
    const send = (event, data) => w.write(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
    const T0 = Date.now();
    const timed = async (stage, f) => { const t = performance.now(); const r = await f(); return [r, +(performance.now() - t).toFixed(1)]; };

    ctx.waitUntil((async () => {
      try {
        // 1 guard
        const [g, gms] = await timed("guard", () => guard(q));
        await send("stage", { stage: "guard", ms: gms, ok: g.ok, rule: g.rule, rules: g.checked || null, chars: q.length });
        if (!g.ok) { await send("done", { blocked: true, totalMs: Date.now() - T0 }); return; }
        // 2 language
        const [lg, lms] = await timed("lang", () => detectLang(q, pageLang));
        await send("stage", { stage: "language", ms: lms, lang: lg.lang, why: lg.why });
        // 3 embed
        const kb = await knowledge(env, url, ctx);
        let qVec = null, ems = 0, embedErr = null;
        if (env.AI && kb.vecs) {
          try { const [r, ms] = await timed("embed", () => env.AI.run(EMBED_MODEL, { text: [q] })); qVec = r.data[0]; ems = ms; }
          catch (e) { embedErr = String(e.message || e).slice(0, 80); }
        }
        await send("stage", { stage: "embed", ms: ems, model: EMBED_MODEL.split("/").pop(), dim: qVec ? qVec.length : null, index: kb.source, skipped: !qVec, why: embedErr || (!kb.vecs ? "no vector index" : null) });
        // 4 retrieve
        const [hits, rms] = await timed("retrieve", () => retrieve(kb.docs, kb.ix, kb.vecs, qVec, q, lg.lang));
        const top = hits.top.map((h, n) => ({ n: n + 1, id: kb.docs[h.i].id, title: kb.docs[h.i].title, url: kb.docs[h.i].url,
          rrf: +h.rrf.toFixed(4), bm25: h.bm25, vec: h.vec, cos: h.cos == null ? null : +h.cos.toFixed(3), via: h.via }));
        await send("stage", { stage: "retrieve", ms: rms, corpus: kb.docs.length, bm25Hits: hits.kwHits, vecHits: hits.vecHits, stale: hits.stale, fused: "RRF k=60", top });
        if (body.retrieveOnly) { await send("done", { totalMs: Date.now() - T0, retrieveOnly: true }); return; }   // evaluation runs: no generation
        if (!top.length) { await send("stage", { stage: "generate", ms: 0, skipped: true, why: "nothing relevant found" }); await send("done", { totalMs: Date.now() - T0, empty: true }); return; }
        // 5 generate (streamed)
        const sources = top.map((h) => `[${h.n}] ${h.title} (${h.url})\n${kb.docs.find((d) => d.id === h.id).text}`).join("\n\n");
        const messages = [{ role: "system", content: systemPrompt(lg.lang) },
          { role: "user", content: `<sources>\n${sources}\n</sources>\n\nQuestion: ${q}` }];
        let stream = null, model = null;
        const t = performance.now(); let first = null;
        if (env.AI) for (const m of MODELS(env)) {
          try { stream = await env.AI.run(m, { messages, stream: true, max_tokens: 380, temperature: 0.2 }); model = m; break; } catch {}
        }
        if (!stream) { await send("stage", { stage: "generate", ms: 0, skipped: true, why: env.AI ? "model unavailable (free daily allowance used up)" : "AI not configured" }); await send("done", { totalMs: Date.now() - T0, sourcesOnly: true }); return; }
        await send("stage", { stage: "generate", model: model.split("/").pop(), started: true });
        const rd = stream.getReader(), dec = new TextDecoder(); let buf = "", usage = null, chars = 0;
        for (;;) {
          const { value, done } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let k;
          while ((k = buf.indexOf("\n\n")) >= 0) {
            const line = buf.slice(0, k).replace(/^data: ?/, ""); buf = buf.slice(k + 2);
            if (!line || line === "[DONE]") continue;
            try { const d = JSON.parse(line); if (d.usage) usage = d.usage;
              if (d.response != null && d.response !== "") { const tok = String(d.response); if (first == null) first = performance.now() - t; chars += tok.length; await send("token", tok); } } catch {}
          }
        }
        await send("stage", { stage: "generate", ms: +(performance.now() - t).toFixed(0), firstTokenMs: first == null ? null : +first.toFixed(0),
          model: model.split("/").pop(), promptTokens: usage?.prompt_tokens ?? null, outputTokens: usage?.completion_tokens ?? null, chars, done: true });
        await send("done", { totalMs: Date.now() - T0, indexBuilt: kb.built });
      } catch (e) {
        await send("error", { message: "pipeline error" });
      } finally { await w.close(); }
    })());

    return new Response(readable, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  },
};
