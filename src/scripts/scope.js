// Protocol-analyzer view for ISO CAN FD (canvas 2D): decode ribbon with stuff-bit ticks, differential bus lane on a
// real µs axis (data phase shaded), RX2 monitor lane with events. Crosshair + readout (pointer or ←/→ keys),
// wheel / buttons zoom, drag to pan, double-click to fit. Redraws only on change; colours follow the theme.

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";
const GROUP = (f) => (/^D\d+$/.test(f) ? "DATA" : ["RRS", "IDE", "FDF", "res", "BRS", "ESI", "DLC"].includes(f) ? "CTRL" : f);
const L = 72;           // left margin for lane labels (time runs left -> right in every language)

/** seq: [{v, f, kind, phase, t0, t1, sp, tag}], events: [{t, text, kind:'ok'|'fault'|'info'}] */
export function createScope(canvas, { onRead, labels = {} } = {}) {
  const ctx = canvas.getContext("2d");
  let seq = [], events = [], span = [0, 1], view = [0, 1], cur = -1, dpr = 1, W = 0, H = 0, sweep = 1;

  const size = () => {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(280, r.width); H = Math.max(180, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); draw();
  };
  const X = (t) => L + ((t - view[0]) / (view[1] - view[0])) * (W - L - 12);
  const T = (x) => view[0] + ((x - L) / (W - L - 12)) * (view[1] - view[0]);

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const C = { fg: css("--fg-primary"), sec: css("--fg-secondary"), mu: css("--fg-muted"), hair: css("--border-hairline"), strong: css("--border-strong"),
      sub: css("--bg-subtle"), bus: css("--signal-bus"), ok: css("--signal-ok"), warn: css("--signal-warn"), fault: css("--signal-fault"), surf: css("--bg-surface") };
    const mono = css("--f-mono") || "monospace";
    const bodyFont = css("--f-body") || "sans-serif";
    const isAr = (s) => /[\u0600-\u06FF]/.test(s);
    const setFont = (s, px = 10.5, wt = 500) => {
      const ar = isAr(s);
      ctx.font = `${wt} ${ar ? px + 1 : px}px ${ar ? bodyFont : mono}`;
      ctx.direction = ar ? "rtl" : "ltr";
    };
    const rib = { y: 10, h: 26 }, bus = { y: 56, h: H - 56 - 78 }, rx = { y: H - 60, h: 30 }, axisY = H - 14;
    ctx.textBaseline = "middle";

    // lane labels
    const decLbl = labels.decode || "DECODE";
    setFont(decLbl); ctx.fillStyle = C.mu; ctx.textAlign = "left";
    ctx.fillText(decLbl, 8, rib.y + rib.h / 2);
    ctx.font = `500 10.5px ${mono}`; ctx.direction = "ltr";
    ctx.fillText("H−L", 8, bus.y + bus.h / 2); ctx.fillText("RX2", 8, rx.y + rx.h / 2);

    // graticule + time axis
    const step = nice((view[1] - view[0]) / Math.max(3, Math.floor((W - L) / 110)));
    ctx.strokeStyle = C.hair; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
    for (let t = Math.ceil(view[0] / step) * step; t <= view[1] + 1e-9; t += step) {
      const x = Math.round(X(t)) + .5; ctx.beginPath(); ctx.moveTo(x, rib.y); ctx.lineTo(x, rx.y + rx.h); ctx.stroke();
      ctx.fillStyle = C.mu; ctx.textAlign = "center"; ctx.fillText(`${+t.toFixed(2)} µs`, x, axisY);
    }
    ctx.setLineDash([]);
    if (!seq.length) return;
    const vis = (b) => b.t1 >= view[0] && b.t0 <= view[1];

    // data phase shading (BRS sample point -> CRC delimiter sample point)
    let ds = null;
    for (const b of seq) {
      if (b.phase === "brs") ds = b.sp;
      if (b.phase === "crcdel" && ds != null) { ctx.fillStyle = C.bus; ctx.globalAlpha = .07; ctx.fillRect(X(ds), rib.y, X(b.sp) - X(ds), rx.y + rx.h - rib.y); ctx.globalAlpha = 1; ds = null; }
    }

    // decode ribbon (grouped fields)
    let g = 0;
    for (let i = 1; i <= seq.length; i++) {
      const a = seq[g], b = seq[i];
      if (b && GROUP(b.f) === GROUP(a.f) && b.tag === a.tag) continue;
      const e = seq[i - 1], x0 = X(a.t0), x1 = X(e.t1);
      if (x1 > L && x0 < W) {
        const name = GROUP(a.f), err = a.tag === "err", bad = name === "CRC" && seq.slice(g, i).some((s) => s.crcBad);
        ctx.fillStyle = err ? C.fault : bad ? C.fault : name === "DATA" ? C.bus : C.sub;
        ctx.globalAlpha = err || bad ? .18 : name === "DATA" ? .12 : 1;
        ctx.fillRect(Math.max(L, x0) + .5, rib.y, Math.min(x1, W) - Math.max(L, x0) - 1, rib.h); ctx.globalAlpha = 1;
        ctx.strokeStyle = err || bad ? C.fault : C.strong; ctx.strokeRect(Math.max(L, x0) + .5, rib.y + .5, Math.min(x1, W) - Math.max(L, x0) - 1, rib.h - 1);
        const lab = label(seq, g, i - 1, name);
        ctx.font = `500 10.5px ${mono}`; ctx.fillStyle = err || bad ? C.fault : C.fg; ctx.textAlign = "center";
        const w = Math.min(x1, W) - Math.max(L, x0);
        if (ctx.measureText(lab).width < w - 6) ctx.fillText(lab, (Math.max(L, x0) + Math.min(x1, W)) / 2, rib.y + rib.h / 2 + .5);
      }
      g = i;
    }
    // stuff-bit ticks (diamonds on the ribbon edge)
    for (const b of seq) {
      if (!vis(b) || (b.kind !== "dstuff" && b.kind !== "fstuff")) continue;
      const x = (X(b.t0) + X(b.t1)) / 2; if (x < L) continue;
      ctx.fillStyle = b.kind === "dstuff" ? C.warn : C.ok;
      ctx.beginPath(); ctx.moveTo(x, rib.y + rib.h + 1); ctx.lineTo(x + 3, rib.y + rib.h + 4); ctx.lineTo(x, rib.y + rib.h + 7); ctx.lineTo(x - 3, rib.y + rib.h + 4); ctx.fill();
    }

    // differential bus: dominant (0) = high, recessive (1) = low; crisp steps
    const yd = bus.y + 6, yr = bus.y + bus.h - 6;
    ctx.save(); ctx.beginPath(); ctx.rect(L, bus.y - 2, (W - L) * sweep, bus.h + 4); ctx.clip();
    ctx.strokeStyle = C.bus; ctx.lineWidth = 1.5; ctx.lineJoin = "miter"; ctx.beginPath();
    let prevY = yr; ctx.moveTo(L, prevY);
    for (const b of seq) {
      if (b.t1 < view[0]) { prevY = b.v ? yr : yd; continue; } if (b.t0 > view[1]) break;
      const y = b.v ? yr : yd, x0 = Math.max(L, X(b.t0)), x1 = X(b.t1);
      ctx.lineTo(x0, prevY); ctx.lineTo(x0, y); ctx.lineTo(x1, y); prevY = y;
    }
    ctx.stroke();
    for (const b of seq) if (b.tag === "err" && vis(b)) { ctx.fillStyle = C.fault; ctx.globalAlpha = .1; ctx.fillRect(X(b.t0), bus.y, X(b.t1) - X(b.t0), bus.h); ctx.globalAlpha = 1; }
    ctx.restore();
    ctx.font = `400 10px ${mono}`; ctx.fillStyle = C.mu; ctx.textAlign = "right";
    ctx.fillText("dom", L - 8, yd); ctx.fillText("rec", L - 8, yr);

    // RX2 lane: events
    ctx.strokeStyle = C.hair; ctx.beginPath(); ctx.moveTo(L, rx.y + rx.h / 2 + .5); ctx.lineTo(W - 12, rx.y + rx.h / 2 + .5); ctx.stroke();
    // event pills: no overlaps (a pill that would collide slides right; a leader line keeps it tied to its bit)
    let right = L;
    const pills = events.filter((ev) => ev.t >= view[0] && ev.t <= view[1]).sort((a, b) => a.t - b.t).map((ev) => {
      setFont(ev.text);
      const x = X(ev.t), w = ctx.measureText(ev.text).width + 14; let bx = Math.max(right + 4, x - w / 2, L);
      bx = Math.min(bx, W - 12 - w); right = bx + w; return { ev, x, w, bx };
    });
    for (let k = pills.length - 1; k > 0; k--) if (pills[k - 1].bx + pills[k - 1].w + 4 > pills[k].bx) pills[k - 1].bx = pills[k].bx - pills[k - 1].w - 4;
    for (const { ev, x, w, bx } of pills) {
      const c = ev.kind === "fault" ? C.fault : ev.kind === "ok" ? C.ok : C.sec, py = rx.y + 4;
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + .5, bus.y); ctx.lineTo(x + .5, py - 4); ctx.lineTo(bx + w / 2, py); ctx.stroke();
      ctx.fillStyle = C.surf; ctx.fillRect(bx, py, w, rx.h - 8); ctx.strokeStyle = c; ctx.strokeRect(bx + .5, py + .5, w - 1, rx.h - 9);
      setFont(ev.text); ctx.fillStyle = c; ctx.textAlign = "center"; ctx.fillText(ev.text, bx + w / 2, rx.y + rx.h / 2 + .5);
    }
    ctx.direction = "ltr";

    // crosshair
    if (cur >= 0 && seq[cur]) {
      const b = seq[cur], x = Math.round((X(b.t0) + X(b.t1)) / 2) + .5;
      ctx.fillStyle = C.fg; ctx.globalAlpha = .06; ctx.fillRect(X(b.t0), rib.y, X(b.t1) - X(b.t0), rx.y + rx.h - rib.y); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.fg; ctx.globalAlpha = .55; ctx.beginPath(); ctx.moveTo(x, rib.y); ctx.lineTo(x, rx.y + rx.h); ctx.stroke(); ctx.globalAlpha = 1;
      if (b.sp != null) { const xs = Math.round(X(b.sp)) + .5; ctx.strokeStyle = C.ok; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(xs, bus.y); ctx.lineTo(xs, bus.y + bus.h); ctx.stroke(); ctx.setLineDash([]); }
    }
  }

  const find = (t) => { let lo = 0, hi = seq.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (seq[m].t1 < t) lo = m + 1; else if (seq[m].t0 > t) hi = m - 1; else return m; } return -1; };
  const setCur = (i) => { cur = i; draw(); onRead?.(i >= 0 ? seq[i] : null, i); };
  let drag = null;
  canvas.addEventListener("pointermove", (e) => {
    const x = e.clientX - canvas.getBoundingClientRect().left;
    if (drag && e.buttons) { const dt = ((drag.x - x) / (W - L - 12)) * (view[1] - view[0]); setView(drag.v0 + dt, drag.v1 + dt); return; }
    const i = find(T(x)); if (i !== cur) setCur(i);
  });
  canvas.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { drag = { x: e.clientX - canvas.getBoundingClientRect().left, v0: view[0], v1: view[1] }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener("pointerup", () => (drag = null));
  canvas.addEventListener("pointerleave", () => { if (!drag) setCur(-1); });
  canvas.addEventListener("wheel", (e) => { if (!e.ctrlKey && Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; e.preventDefault(); zoom(e.deltaY < 0 ? .8 : 1.25, T(e.clientX - canvas.getBoundingClientRect().left)); }, { passive: false });
  canvas.addEventListener("dblclick", () => fit());
  canvas.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault();
    let i = cur < 0 ? find(view[0]) : cur + (e.key === "ArrowRight" ? 1 : -1); i = Math.max(0, Math.min(seq.length - 1, i));
    const b = seq[i]; if (b.t0 < view[0] || b.t1 > view[1]) { const w = view[1] - view[0]; setView(b.t0 - w / 2, b.t0 + w / 2); }
    setCur(i);
  });

  function setView(a, b) { const w = Math.min(b - a, span[1] - span[0]); a = Math.max(span[0], Math.min(a, span[1] - w)); view = [a, a + w]; draw(); }
  function zoom(f, at) { at ??= (view[0] + view[1]) / 2; const w = Math.max(.5, (view[1] - view[0]) * f), k = (at - view[0]) / (view[1] - view[0]); setView(at - k * w, at - k * w + w); }
  const fit = () => setView(...span);

  new ResizeObserver(size).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return {
    show(s, ev, focus, animateSweep = false) {
      seq = s; events = ev; span = [0, s.length ? s.at(-1).t1 : 1]; cur = -1;
      if (focus && W < 700) { const w = span[1] * .45; view = [Math.max(0, focus - w / 2), 0]; view[1] = view[0] + w; setView(view[0], view[1]); }
      else { view = span.slice(); }
      if (animateSweep && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const t0 = performance.now();
        const tick = (now) => {
          sweep = Math.min(1, (now - t0) / 260);
          draw();
          if (sweep < 1) requestAnimationFrame(tick);
        };
        sweep = 0.05;
        requestAnimationFrame(tick);
      } else {
        sweep = 1;
        draw();
      }
      onRead?.(null, -1);
    },
    zoom, fit,
  };
}

function nice(x) { const p = 10 ** Math.floor(Math.log10(x)); for (const m of [1, 2, 5, 10]) if (m * p >= x) return m * p; return 10 * p; }
function label(seq, i0, i1, name) {
  const part = seq.slice(i0, i1 + 1), a = part[0];
  if (a.tag === "err") return a.f === "FLAG" ? "ERROR FLAG" : a.f === "DELIM" ? "ERR DELIM" : a.f;
  const bits = part.filter((b) => b.kind === "bit"), val = (f) => bits.filter((b) => b.f === f).reduce((x, b) => x * 2 + b.v, 0);
  if (name === "ID") return `ID 0x${val("ID").toString(16).toUpperCase().padStart(3, "0")}`;
  if (name === "CTRL") return `CTRL · BRS · DLC ${val("DLC")}`;
  if (name === "DATA") return `DATA ${new Set(bits.map((b) => b.f)).size} B`;
  if (name === "SBC") return "SBC";
  if (name === "CRC") return `CRC-${bits.length} 0x${val("CRC").toString(16)}`;
  if (name === "CRCdel") return "";
  if (name === "ACKdel") return "";
  return name;
}
