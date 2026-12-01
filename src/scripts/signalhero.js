// Hero A: the headline is decoded from real ISO CAN FD frames (canfd.js). A roll-mode scope streams the frames
// past a probe; each data byte that crosses the probe is decoded and lights up its character in the H1.
// First pass is fast (~2 s) so the headline is readable at once; afterwards the bus keeps rolling calmly.
import { encode, timeline } from "./canfd.js";

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export function signalHero(root) {
  const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  const chars = [...root.querySelectorAll("h1 .ch")];
  const text = chars.map((c) => c.dataset.c).join("");   // one .ch span per character (code point)
  const rate = root.querySelector("input[type=range]"), rateOut = root.querySelector("[data-rate]"), stat = root.querySelector("[data-stat]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seq = [], bytes = [], total = 0, W = 0, H = 0, dpr = 1, t = 0, last = 0, decoded = 0, raf = 0, visible = true;

  function build(dataRate) {
    const payload = Array.from(new TextEncoder().encode(text)); seq = []; bytes = []; let t0 = 0, nb = 0, ns = 0;
    const charOf = []; [...text].forEach((c, ci) => { for (let k = new TextEncoder().encode(c).length; k > 0; k--) charOf.push(ci); });
    const glyph = [...text];
    for (let i = 0; i < payload.length; i += 16) {
      const pl = payload.slice(i, i + 16), f = encode(0x1a4, pl), tl = timeline(f, { data: dataRate });
      f.bits.forEach((b, k) => seq.push({ v: b.v, f: b.f, kind: b.kind, phase: b.phase, t0: tl[k].t0 + t0, t1: tl[k].t1 + t0 }));
      pl.forEach((hex, j) => {
        let k = -1; f.bits.forEach((b, n) => { if (b.f === `D${j}` && b.kind === "bit") k = n; });
        bytes.push({ t: tl[k].t1 + t0, ch: charOf[i + j], hex, last: charOf[i + j + 1] !== charOf[i + j] });
      });
      nb += f.bits.length; ns += f.dynStuff + f.bits.filter((b) => b.kind === "fstuff").length;
      t0 += tl.at(-1).t1;
      for (let k = 0; k < 3; k++) seq.push({ v: 1, f: "IFS", kind: "bit", phase: "n", t0: t0 + k * 2, t1: t0 + (k + 1) * 2 }); t0 += 6;
    }
    total = t0;
    stat.textContent = `${Math.ceil(payload.length / 16)} frames · ${nb} bits · ${ns} stuff bits · CRC-17 checked · ${(total).toFixed(0)} µs`;
  }

  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); draw(); };
  const span = () => Math.max(60, Math.min(150, W / 9));          // µs visible across the width
  const probeX = () => W * 0.7;

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const C = { fg: css("--fg-primary"), mu: css("--fg-muted"), hair: css("--border-hairline"), bus: css("--signal-bus"), acc: css("--accent-primary"), ok: css("--signal-ok"), warn: css("--signal-warn") };
    const mono = css("--f-mono"), S = span(), px = W / S, X = (tt) => probeX() + (tt - t) * px;
    const top = 34, bh = H - 80, yd = top + 8, yr = top + bh - 8;
    // graticule
    ctx.strokeStyle = C.hair; ctx.lineWidth = 1;
    for (let g = Math.floor((t - S) / 10) * 10; g < t + S; g += 10) { const x = Math.round(X(g)) + .5; if (x < 0 || x > W) continue; ctx.globalAlpha = g % 50 === 0 ? 1 : .45; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + bh); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // waveform (bus time wraps so the roll never ends)
    const draw1 = (off, past) => {
      ctx.beginPath(); let started = false, py = yr;
      for (const b of seq) {
        const x0 = X(b.t0 + off), x1 = X(b.t1 + off); if (x1 < 0) { py = b.v ? yr : yd; continue; } if (x0 > W) break;
        const y = b.v ? yr : yd; if (!started) { ctx.moveTo(Math.max(0, x0), py); started = true; }
        ctx.lineTo(x0, py); ctx.lineTo(x0, y); ctx.lineTo(x1, y); py = y;
      }
      ctx.strokeStyle = past ? C.bus : C.mu; ctx.lineWidth = past ? 1.6 : 1.2; ctx.stroke();
    };
    for (const off of [-total, 0, total]) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, probeX(), H); ctx.clip(); draw1(off, true); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(probeX(), 0, W - probeX(), H); ctx.clip(); ctx.globalAlpha = .55; draw1(off, false); ctx.restore();
    }
    // byte boxes under the trace: hex before the probe, character after decoding
    ctx.font = `500 11px ${mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const off of [-total, 0, total]) for (const by of bytes) {
      const x = X(by.t + off) - 0; if (x < -20 || x > W + 20) continue;
      const passed = x <= probeX(), c = [...text][by.ch];
      ctx.fillStyle = passed ? C.fg : C.mu; ctx.globalAlpha = passed ? 1 : .6;
      if (passed && !by.last) continue;
      ctx.fillText(passed ? (c === " " ? "␣" : c) : by.hex.toString(16).padStart(2, "0"), x - 2 * px, top + bh + 18);
    }
    ctx.globalAlpha = 1;
    // field ribbon (ID · CTRL · DATA · SBC+CRC · ACK · EOF) along the top edge
    const G = (f) => (/^D\d+$/.test(f) ? "DATA" : ["RRS", "IDE", "FDF", "res", "BRS", "ESI", "DLC"].includes(f) ? "CTRL" : f === "SBC" || f === "CRC" ? "CRC" : f === "ACK" || f === "ACKdel" || f === "CRCdel" ? "ACK" : f);
    ctx.font = `500 10px ${mono}`; ctx.textBaseline = "middle";
    for (const off of [-total, 0, total]) {
      let g0 = 0;
      for (let i = 1; i <= seq.length; i++) {
        if (i < seq.length && G(seq[i].f) === G(seq[g0].f)) continue;
        const x0 = X(seq[g0].t0 + off), x1 = X(seq[i - 1].t1 + off), name = G(seq[g0].f);
        if (x1 > 0 && x0 < W && name !== "IFS" && name !== "SOF") {
          const past = x1 <= probeX();
          ctx.strokeStyle = C.hair; ctx.beginPath(); ctx.moveTo(Math.round(x0) + .5, top - 4); ctx.lineTo(Math.round(x0) + .5, top + 2); ctx.stroke();
          const lab = name === "ID" ? "ID 0x1A4" : name === "CRC" ? "SBC·CRC-17" : name;
          if (ctx.measureText(lab).width < x1 - x0 - 8) { ctx.fillStyle = past ? C.fg : C.mu; ctx.globalAlpha = past ? .8 : .5; ctx.textAlign = "center"; ctx.fillText(lab, (Math.max(0, x0) + Math.min(W, x1)) / 2, top - 8); ctx.globalAlpha = 1; }
        }
        g0 = i;
      }
    }
    // probe
    const p = Math.round(probeX()) + .5;
    ctx.strokeStyle = C.acc; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p, 8); ctx.lineTo(p, H - 8); ctx.stroke();
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.moveTo(p - 5, 6); ctx.lineTo(p + 5, 6); ctx.lineTo(p, 13); ctx.fill();
    ctx.font = `500 10.5px ${mono}`; ctx.textAlign = "left"; ctx.fillText("RX ▸ decode", p + 8, 12);
    ctx.fillStyle = C.mu; ctx.textAlign = "left"; ctx.fillText("CAN_H − CAN_L", 12, 12);
  }

  function reveal() {
    const tt = t % total + (t >= total ? total : 0);
    while (decoded < bytes.length && bytes[decoded].t <= tt) { chars[bytes[decoded].ch]?.classList.add("on"); decoded++; }
    if (decoded >= bytes.length) root.classList.add("done");
  }
  function frame(now) {
    const dt = last ? Math.min(50, now - last) : 16; last = now;
    t += dt * (decoded < bytes.length ? total / 2000 : 0.02);   // first pass: whole headline in ~2 s; then a calm roll
    if (t > total * 2) t -= total;
    if (decoded < bytes.length) reveal();
    draw();
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  rate?.addEventListener("input", () => { rateOut.textContent = `${rate.value} Mbit/s`; const k = t / total; build(+rate.value * 1e6); t = k * total; draw(); });
  new ResizeObserver(size).observe(cv);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  build(2e6);
  if (reduce) { chars.forEach((c) => c.classList.add("on")); root.classList.add("done"); t = total * .7; size(); return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(cv);
  t = 0; raf = requestAnimationFrame(frame);
}
