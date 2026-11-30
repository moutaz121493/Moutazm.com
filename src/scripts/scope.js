// Scope view for CAN FD bit sequences: CAN_H / CAN_L with real bit times, decode row, stuff-bit markers,
// hover readout, wheel / button zoom and drag to pan. Plain canvas 2D, redraws only when something changes.

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";
const FIELD_GROUP = (f) => (/^D\d+$/.test(f) ? "DATA" : ["RRS", "IDE", "FDF", "res", "ESI"].includes(f) ? "CTRL" : f);

/** seq: [{v, f, kind, t0, t1, sp, tag, rxFlip?}] (t in µs) */
export function createScope(canvas, readout) {
  const ctx = canvas.getContext("2d");
  let seq = [], span = [0, 1], view = [0, 1], hover = -1, reveal = 1, dpr = 1, W = 0, H = 0, raf = 0, info = null;

  const size = () => {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(200, r.width); H = Math.max(140, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); draw();
  };
  const X = (t) => ((t - view[0]) / (view[1] - view[0])) * (W - 56) + 48;
  const T = (x) => view[0] + ((x - 48) / (W - 56)) * (view[1] - view[0]);

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const C = { fg: css("--fg"), mu: css("--muted"), ln: css("--line"), hi: css("--accent"), lo: css("--ai"), ok: css("--live") };
    const top = 10, plotH = H - 74, vy = (v) => top + plotH - ((v - 1.2) / (3.8 - 1.2)) * plotH;   // volts -> y
    ctx.font = "10px " + css("--f-mono"); ctx.textBaseline = "middle";

    // grid + axis
    ctx.strokeStyle = C.ln; ctx.lineWidth = 1; ctx.globalAlpha = .7;
    const stepUs = niceStep((view[1] - view[0]) / 8);
    for (let t = Math.ceil(view[0] / stepUs) * stepUs; t <= view[1]; t += stepUs) {
      const x = Math.round(X(t)) + .5; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + plotH); ctx.stroke();
      ctx.fillStyle = C.mu; ctx.textAlign = "center"; ctx.fillText(`${+t.toFixed(2)} µs`, x, top + plotH + 9);
    }
    for (const v of [1.5, 2.5, 3.5]) { const y = Math.round(vy(v)) + .5; ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(W - 8, y); ctx.stroke();
      ctx.fillStyle = C.mu; ctx.textAlign = "right"; ctx.fillText(`${v} V`, 42, y); }
    ctx.globalAlpha = 1;
    if (!seq.length) return;

    // data-phase shading
    ctx.fillStyle = C.lo; ctx.globalAlpha = .07;
    let ds = null;
    seq.forEach((b, i) => { const d = b.phase === "d" || b.phase === "brs"; if (d && ds == null) ds = b.sp ?? b.t0;
      if (ds != null && (!d || i === seq.length - 1)) { const e = b.phase === "crcdel" ? b.sp : b.t0; ctx.fillRect(X(ds), top, X(e) - X(ds), plotH); ds = null; } });
    ctx.globalAlpha = 1;

    // waveforms (dominant: H 3.5 V / L 1.5 V, recessive 2.5 V), finite edges + small ringing after dominant->recessive
    const tEnd = view[0] + (view[1] - view[0]) * reveal;
    for (const [hiSide, col] of [[1, C.hi], [0, C.lo]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath();
      let started = false;
      for (let i = 0; i < seq.length; i++) {
        const b = seq[i]; if (b.t1 < view[0]) continue; if (b.t0 > tEnd) break;
        const lvl = b.v === 0 ? (hiSide ? 3.5 : 1.5) : 2.5, prev = i ? (seq[i - 1].v === 0 ? (hiSide ? 3.5 : 1.5) : 2.5) : 2.5;
        const x0 = X(b.t0), x1 = Math.min(X(b.t1), X(tEnd)), rise = Math.min(2.2, (x1 - x0) * .25);
        if (!started) { ctx.moveTo(x0, vy(prev)); started = true; }
        ctx.lineTo(x0 + rise, vy(lvl));
        if (prev !== lvl && lvl === 2.5 && x1 - x0 > 8) {                     // recessive edge: damped ringing
          for (let k = 1; k <= 6; k++) ctx.lineTo(x0 + rise + k * 1.6, vy(lvl + (hiSide ? .18 : -.18) * Math.exp(-k * .7) * (k % 2 ? 1 : -1)));
        }
        ctx.lineTo(x1, vy(lvl));
      }
      ctx.stroke();
    }

    // decode row: grouped fields
    const ry = top + plotH + 22, rh = 18;
    let g0 = 0;
    for (let i = 1; i <= seq.length; i++) {
      const a = seq[g0], b = seq[i];
      const same = b && FIELD_GROUP(b.f) === FIELD_GROUP(a.f) && b.tag === a.tag;
      if (same) continue;
      const end = seq[i - 1], x0 = X(a.t0), x1 = X(end.t1);
      if (x1 > 0 && x0 < W && a.t0 <= tEnd) {
        const name = FIELD_GROUP(a.f), err = a.tag === "err";
        ctx.fillStyle = err ? C.hi : name === "DATA" ? C.lo : name === "CRC" || name === "SBC" ? C.ok : C.mu;
        ctx.globalAlpha = err ? .35 : .16; ctx.fillRect(x0 + .5, ry, Math.max(1, x1 - x0 - 1), rh); ctx.globalAlpha = 1;
        ctx.strokeStyle = ctx.fillStyle; ctx.strokeRect(x0 + .5, ry + .5, Math.max(1, x1 - x0 - 1), rh - 1);
        const label = labelFor(a, info, seq, g0, i - 1);
        ctx.fillStyle = C.fg; ctx.textAlign = "center";
        if (ctx.measureText(label).width < x1 - x0 - 4) ctx.fillText(label, (x0 + x1) / 2, ry + rh / 2 + .5);
        else if (ctx.measureText(name).width < x1 - x0 - 2) ctx.fillText(name.slice(0, Math.floor((x1 - x0) / 6)), (x0 + x1) / 2, ry + rh / 2 + .5);
      }
      g0 = i;
    }
    // stuff-bit and fault markers
    for (const b of seq) {
      if (b.t0 > tEnd || b.t1 < view[0] || b.t0 > view[1]) continue;
      const x = (X(b.t0) + X(b.t1)) / 2;
      if (b.kind === "dstuff" || b.kind === "fstuff") { ctx.fillStyle = b.kind === "dstuff" ? C.hi : C.ok; ctx.beginPath(); ctx.arc(x, top + 4, 2.6, 0, 7); ctx.fill(); }
      if (b.rxFlip) { ctx.strokeStyle = C.hi; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + plotH); ctx.stroke();
        ctx.fillStyle = C.hi; ctx.textAlign = "left"; ctx.fillText("⚡ RX2", Math.min(x + 4, W - 40), top + 12); }
    }
    // hover cursor
    if (hover >= 0 && seq[hover]) {
      const b = seq[hover], x0 = X(b.t0), x1 = X(b.t1);
      ctx.fillStyle = C.fg; ctx.globalAlpha = .08; ctx.fillRect(x0, top, x1 - x0, plotH); ctx.globalAlpha = 1;
      if (b.sp != null) { const xs = X(b.sp); ctx.strokeStyle = C.ok; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(xs, top); ctx.lineTo(xs, top + plotH); ctx.stroke(); ctx.setLineDash([]); }
    }
  }

  const findBit = (t) => { let lo = 0, hi = seq.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (seq[m].t1 < t) lo = m + 1; else if (seq[m].t0 > t) hi = m - 1; else return m; } return -1; };
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left;
    if (drag) { const dt = ((drag.x - x) / (W - 56)) * (view[1] - view[0]); setView(drag.v0 + dt, drag.v1 + dt); return; }
    const i = findBit(T(x)); if (i !== hover) { hover = i; draw(); readout?.(i >= 0 ? seq[i] : null, i); }
  });
  canvas.addEventListener("pointerleave", () => { hover = -1; draw(); readout?.(null, -1); });
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX - canvas.getBoundingClientRect().left, v0: view[0], v1: view[1] }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointerup", () => (drag = null));
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); const r = canvas.getBoundingClientRect(); zoom(e.deltaY < 0 ? 0.8 : 1.25, T(e.clientX - r.left)); }, { passive: false });
  canvas.addEventListener("dblclick", () => setView(...span));

  function setView(a, b) { const w = Math.min(b - a, span[1] - span[0]); a = Math.max(span[0], Math.min(a, span[1] - w)); view = [a, a + w]; draw(); }
  function zoom(f, at) { at ??= (view[0] + view[1]) / 2; const w = Math.max(0.4, (view[1] - view[0]) * f); setView(at - (at - view[0]) * (w / (view[1] - view[0])), at - (at - view[0]) * (w / (view[1] - view[0])) + w); }

  new ResizeObserver(size).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return {
    show(s, meta, { animate = true } = {}) {
      seq = s; info = meta; span = [0, s.length ? s.at(-1).t1 : 1]; view = span.slice(); hover = -1;
      cancelAnimationFrame(raf);
      if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { reveal = 1; draw(); return Promise.resolve(); }
      return new Promise((res) => { const t0 = performance.now(), dur = 900;
        const step = (n) => { reveal = Math.min(1, (n - t0) / dur); draw(); if (reveal < 1) raf = requestAnimationFrame(step); else res(); };
        raf = requestAnimationFrame(step); });
    },
    zoom, reset: () => setView(...span), redraw: draw,
  };
}

function niceStep(x) { const p = 10 ** Math.floor(Math.log10(x)); for (const m of [1, 2, 5, 10]) if (m * p >= x) return m * p; return 10 * p; }
function labelFor(a, info, seq, i0, i1) {
  const g = FIELD_GROUP(a.f), bits = seq.slice(i0, i1 + 1).filter((b) => b.kind === "bit").map((b) => b.v);
  const val = bits.reduce((x, b) => x * 2 + b, 0);
  if (a.tag === "err") return a.f;
  if (g === "ID") return `ID 0x${val.toString(16).toUpperCase().padStart(3, "0")}`;
  if (g === "DLC") return `DLC ${val}`;
  if (g === "DATA") return `DATA ${info?.bytes ?? ""} B`;
  if (g === "CRC") return `CRC-${bits.length} 0x${val.toString(16)}`;
  if (g === "SBC") return `SBC ${bits.join("")}`;
  if (g === "BRS") return "BRS";
  return g;
}
