// Ultra-fast 60/120 fps 3D Perspective Canvas Engine (< 6 kB gzip, zero external dependencies, phone + desktop native).
// Replaces heavy 528 kB Three.js + multi-megapixel PBR shaders so pages boot in < 16 ms and animate smoothly on
// iOS Safari, Android Chrome, and desktop browsers alike.
//
// Six distinct, domain-authentic 3D scenes (circuit board used ONLY ONCE, on "ecu"):
//   1. "hero"  : 3D Geodesic Semantic Constellation & Cited Verification Sphere (Applied AI + Systems Discipline)
//   2. "ecu"   : 3D Automotive CAN FD ECU + 120Ω Termination + Helical Twisted-Pair CAN_H/CAN_L Bus (NO Raspberry Pi!)
//   3. "rag"   : 3D Latent Vector Space + Parallel BM25 Rank Columns -> RRF Ring -> Floating Cited Cards
//   4. "ops"   : 3D Streaming Log Planes -> Optical Redaction Curtain -> Air-Gapped Read-Only Diagnostic Prism
//   5. "doc"   : 3D Cascading A4 German Letters + Laser OCR Sweep -> Schema Prism -> Typed JSON Blocks
//   6. "agent" : 3D Orthogonal Gyroscopic Guardrail Rings & 202 Human-in-the-Loop Airlock

export type SceneKind = "hero" | "ecu" | "rag" | "ops" | "doc" | "agent";

export type KineticOpts = {
  canvas: HTMLCanvasElement;
  kind: SceneKind;
  getChapter?: () => number; // 0..3 camera angle & focus preset
  getFault?: () => boolean;  // true = guardrail / fault / error-frame simulation
};

type V3 = [number, number, number];
type P2 = { x: number; y: number; z: number; s: number };

const TAU = Math.PI * 2;
const C_ACC = "#83b5ff";
const C_OK = "#5fd39a";
const C_WARN = "#f2b84b";
const C_FAULT = "#ff6b6b";
const C_MUTED = "rgba(148, 166, 190, 0.34)";

export function mountKinetic3d(opts: KineticOpts) {
  const cv = opts.canvas;
  const ctx = cv.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 1, h = 1, dpr = 1;

  function resize() {
    const r = cv.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    if (reduce) drawFrame(1.4);
  }

  // Camera presets per chapter [yaw, pitch, zoom]
  const CAM_PRESETS: [number, number, number][] = [
    [-0.48, 0.36, 1.0],
    [-0.18, 0.28, 1.14],
    [0.24, 0.42, 1.16],
    [0.52, 0.26, 1.08],
  ];

  let yaw = CAM_PRESETS[0][0];
  let pitch = CAM_PRESETS[0][1];
  let zoom = CAM_PRESETS[0][2];
  let userYaw = 0;
  let userPitch = 0;
  let pulseBoost = 0;

  // Touch-safe horizontal orbit (touch-action: pan-y lets vertical phone scroll pass straight through!)
  let dragging = false, sx = 0, sy = 0, moved = false;
  cv.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false;
    sx = e.clientX; sy = e.clientY;
  }, { passive: true });

  addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    // On touch, only orbit when horizontal swipe dominates so vertical scroll feels native
    if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) * 1.2) return;
    userYaw = Math.max(-0.9, Math.min(0.9, userYaw + dx * 0.0055));
    userPitch = Math.max(-0.35, Math.min(0.45, userPitch + dy * 0.004));
    sx = e.clientX; sy = e.clientY;
    if (reduce) drawFrame(1.4);
  }, { passive: true });

  const stopDrag = () => {
    if (dragging && !moved) pulseBoost = 1;
    dragging = false;
  };
  addEventListener("pointerup", stopDrag, { passive: true });
  addEventListener("pointercancel", stopDrag, { passive: true });

  // Deterministic pseudo-random cloud points
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const spherePts: { p: V3; grp: number }[] = [];
  for (let i = 0; i < 46; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 46);
    const th = Math.PI * (1 + Math.sqrt(5)) * i;
    const rad = 1.65 + (rnd() - 0.5) * 0.32;
    spherePts.push({
      p: [rad * Math.sin(phi) * Math.cos(th), rad * Math.cos(phi) * 0.85, rad * Math.sin(phi) * Math.sin(th)],
      grp: i % 3,
    });
  }

  let cy = Math.cos(yaw), syaw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  let fov = 420;

  function project(x: number, y: number, z: number): P2 {
    const x1 = x * cy - z * syaw;
    const z1 = x * syaw + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp + 6.2;
    const inv = fov / Math.max(0.8, z2);
    return { x: w * 0.5 + x1 * inv, y: h * 0.5 - y2 * inv, z: z2, s: inv };
  }

  function line3(a: V3, b: V3, col: string, lw = 1) {
    const pa = project(a[0], a[1], a[2]);
    const pb = project(b[0], b[1], b[2]);
    ctx!.strokeStyle = col;
    ctx!.lineWidth = lw;
    ctx!.beginPath();
    ctx!.moveTo(pa.x, pa.y);
    ctx!.lineTo(pb.x, pb.y);
    ctx!.stroke();
  }

  function poly3(pts: V3[], fill: string, stroke?: string, lw = 1) {
    if (!pts.length) return;
    ctx!.beginPath();
    pts.forEach((p, i) => {
      const q = project(p[0], p[1], p[2]);
      i ? ctx!.lineTo(q.x, q.y) : ctx!.moveTo(q.x, q.y);
    });
    ctx!.closePath();
    if (fill) { ctx!.fillStyle = fill; ctx!.fill(); }
    if (stroke) { ctx!.strokeStyle = stroke; ctx!.lineWidth = lw; ctx!.stroke(); }
  }

  function box3(cx: number, cy0: number, cz: number, bw: number, bh: number, bd: number, topCol: string, sideCol: string, edgeCol: string) {
    const hw = bw / 2, hh = bh / 2, hd = bd / 2;
    const top: V3[] = [
      [cx - hw, cy0 + hh, cz - hd], [cx + hw, cy0 + hh, cz - hd],
      [cx + hw, cy0 + hh, cz + hd], [cx - hw, cy0 + hh, cz + hd],
    ];
    const front: V3[] = [
      [cx - hw, cy0 - hh, cz + hd], [cx + hw, cy0 - hh, cz + hd],
      [cx + hw, cy0 + hh, cz + hd], [cx - hw, cy0 + hh, cz + hd],
    ];
    const right: V3[] = [
      [cx + hw, cy0 - hh, cz - hd], [cx + hw, cy0 - hh, cz + hd],
      [cx + hw, cy0 + hh, cz + hd], [cx + hw, cy0 + hh, cz - hd],
    ];
    const left: V3[] = [
      [cx - hw, cy0 - hh, cz - hd], [cx - hw, cy0 - hh, cz + hd],
      [cx - hw, cy0 + hh, cz + hd], [cx - hw, cy0 + hh, cz - hd],
    ];
    poly3(front, sideCol, edgeCol, 1);
    poly3(syaw >= 0 ? left : right, sideCol, edgeCol, 1);
    poly3(top, topCol, edgeCol, 1.1);
  }

  function dot3(p: V3, rPx: number, col: string, glow = false) {
    const q = project(p[0], p[1], p[2]);
    const rad = Math.max(1.4, rPx * (q.s / 70));
    if (glow) {
      const g = ctx!.createRadialGradient(q.x, q.y, 0, q.x, q.y, rad * 3.8);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = g;
      ctx!.beginPath();
      ctx!.arc(q.x, q.y, rad * 3.8, 0, TAU);
      ctx!.fill();
    }
    ctx!.fillStyle = col;
    ctx!.beginPath();
    ctx!.arc(q.x, q.y, rad, 0, TAU);
    ctx!.fill();
    return q;
  }

  let placedTags: { x: number; y: number; w: number }[] = [];

  function tag3(p: V3, text: string, col = C_ACC) {
    const q = project(p[0], p[1], p[2]);
    ctx!.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
    const tw = ctx!.measureText(text).width + 10;
    let bx = Math.max(8 + tw / 2, Math.min(w - 8 - tw / 2, q.x));
    let by = Math.max(14, Math.min(h - 14, q.y));
    for (const prev of placedTags) {
      if (Math.abs(bx - prev.x) < (tw + prev.w) * 0.5 + 6 && Math.abs(by - prev.y) < 22) {
        by = Math.min(h - 14, prev.y + 23);
      }
    }
    placedTags.push({ x: bx, y: by, w: tw });
    ctx!.fillStyle = "rgba(8, 13, 22, 0.88)";
    ctx!.strokeStyle = col;
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.roundRect(bx - tw / 2, by - 9, tw, 18, 3);
    ctx!.fill();
    ctx!.stroke();
    ctx!.fillStyle = col;
    ctx!.textAlign = "center";
    ctx!.textBaseline = "middle";
    ctx!.fillText(text, bx, by + 0.5);
  }

  function ring3(cx: number, cy0: number, cz: number, rad: number, axis: "x" | "y" | "z", rot: number, col: string, lw = 1.2, segs = 48) {
    ctx!.strokeStyle = col;
    ctx!.lineWidth = lw;
    ctx!.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU;
      let rx = Math.cos(a) * rad, ry = 0, rz = Math.sin(a) * rad;
      if (axis === "x") { ry = Math.sin(a + rot) * rad; rz = Math.cos(a + rot) * rad; rx = 0; }
      else if (axis === "z") { rx = Math.cos(a) * rad; ry = Math.sin(a) * rad * Math.cos(rot); rz = Math.sin(a) * rad * Math.sin(rot); }
      else { const c = Math.cos(rot), s = Math.sin(rot); const ny = ry * c - rz * s; rz = ry * s + rz * c; ry = ny; }
      const q = project(cx + rx, cy0 + ry, cz + rz);
      i ? ctx!.lineTo(q.x, q.y) : ctx!.moveTo(q.x, q.y);
    }
    ctx!.stroke();
  }

  function floorGrid(spanX = 3.2, spanZ = 2.0, y = -1.35) {
    for (let x = -spanX; x <= spanX + 0.01; x += 0.8) line3([x, y, -spanZ], [x, y, spanZ], "rgba(131,181,255,0.06)", 1);
    for (let z = -spanZ; z <= spanZ + 0.01; z += 0.8) line3([-spanX, y, z], [spanX, y, z], "rgba(131,181,255,0.06)", 1);
  }

  /* ---------- 1. HERO: 3D Semantic Knowledge & Cited Verification Constellation ---------- */
  function drawHero(t: number) {
    ring3(0, 0, 0, 2.15, "y", 0.22, "rgba(131,181,255,0.22)", 1.2, 60);
    ring3(0, 0, 0, 1.85, "z", t * 0.18 + 0.6, "rgba(95,211,154,0.16)", 1, 52);

    const qAngle = t * 0.45;
    const qPos: V3 = [Math.cos(qAngle) * 2.15, Math.sin(qAngle * 0.7) * 0.45, Math.sin(qAngle) * 2.15];

    // Rotate constellation slowly
    const rot = t * 0.16;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const transformed: V3[] = spherePts.map(({ p }) => [p[0] * cr - p[2] * sr, p[1], p[0] * sr + p[2] * cr]);

    // Subtle geodesic neighbor links
    for (let i = 0; i < transformed.length; i++) {
      for (let j = i + 1; j < transformed.length; j++) {
        const dx = transformed[i][0] - transformed[j][0];
        const dy = transformed[i][1] - transformed[j][1];
        const dz = transformed[i][2] - transformed[j][2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 0.82) line3(transformed[i], transformed[j], "rgba(131,181,255,0.11)", 0.8);
      }
    }

    // Find 4 nearest semantic neighbors to active query vector
    const dists = transformed.map((p, idx) => ({
      idx,
      d: Math.hypot(p[0] - qPos[0], p[1] - qPos[1], p[2] - qPos[2]),
    })).sort((a, b) => a.d - b.d);
    const topHits = new Set(dists.slice(0, 4).map((d) => d.idx));

    transformed.forEach((p, idx) => {
      const hit = topHits.has(idx);
      if (hit) {
        line3(qPos, p, "rgba(95,211,154,0.62)", 1.4);
        dot3(p, 4.4, C_OK, true);
      } else {
        const col = spherePts[idx].grp === 0 ? "rgba(131,181,255,0.75)" : spherePts[idx].grp === 1 ? "rgba(241,244,248,0.6)" : "rgba(95,211,154,0.55)";
        dot3(p, 2.3, col, false);
      }
    });

    dot3(qPos, 5.2, C_WARN, true);
    tag3([qPos[0], qPos[1] + 0.34, qPos[2]], "QUERY · AR/DE/EN", C_WARN);
    const best = transformed[dists[0].idx];
    tag3([best[0], best[1] + 0.3, best[2]], "[1] 0.95 RRF", C_OK);
  }

  /* ---------- 2. ECU (USED ONLY ONCE): Honest 3D CAN FD Board + Twisted-Pair Bus ---------- */
  function drawEcu(t: number, fault: boolean) {
    floorGrid(3.4, 2.1, -0.7);
    // Matte green/dark automotive evaluation PCB (NO Raspberry Pi, NO server!)
    box3(-0.75, -0.35, 0, 3.8, 0.16, 2.5, "#0d1f18", "#07120e", "rgba(95,211,154,0.38)");

    // U1: Automotive MCU (QFP)
    box3(-1.55, -0.14, -0.1, 1.25, 0.24, 1.25, "#151b24", "#0d1118", "rgba(163,173,187,0.55)");
    for (let i = -4; i <= 4; i++) {
      const o = i * 0.12;
      line3([-1.55 + o, -0.24, -0.74], [-1.55 + o, -0.26, -0.88], "#b8c2ce", 1.2);
      line3([-1.55 + o, -0.24, 0.54], [-1.55 + o, -0.26, 0.68], "#b8c2ce", 1.2);
    }
    tag3([-1.55, 0.28, -0.1], "U1 · M_CAN MCU", C_ACC);

    // U2: CAN FD Transceiver + 120 Ohm termination
    box3(0.15, -0.17, 0.1, 0.72, 0.18, 0.52, "#171e28", "#0e131b", "rgba(131,181,255,0.55)");
    box3(0.88, -0.2, 0.1, 0.24, 0.12, 0.42, "#2b2418", "#1c170f", C_WARN);
    line3([-0.92, -0.24, 0.04], [-0.22, -0.24, 0.04], C_ACC, 1.6);
    line3([-0.92, -0.24, 0.16], [-0.22, -0.24, 0.16], C_OK, 1.6);

    // Helical 3D Twisted-Pair Differential Bus (CAN_H amber + CAN_L blue) extending right to ISO 16845-1 Tester Probe
    const segs = 44;
    let prevH: V3 | null = null, prevL: V3 | null = null;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = 1.05 + u * 2.45;
      const ang = u * Math.PI * 5 - t * 2.2;
      const amp = fault && u > 0.35 && u < 0.65 ? 0.36 : 0.22;
      const pH: V3 = [x, -0.12 + Math.sin(ang) * amp, 0.1 + Math.cos(ang) * amp];
      const pL: V3 = [x, -0.12 - Math.sin(ang) * amp, 0.1 - Math.cos(ang) * amp];
      if (prevH && prevL) {
        line3(prevH, pH, fault && u > 0.4 ? C_FAULT : C_WARN, 1.9);
        line3(prevL, pL, fault && u > 0.4 ? C_FAULT : C_ACC, 1.9);
      }
      prevH = pH; prevL = pL;
    }

    // Travelling differential bit frames along the twisted pair
    for (let k = 0; k < 4; k++) {
      const u = ((t * 0.42 + k * 0.25) % 1);
      const x = 1.05 + u * 2.45;
      dot3([x, -0.12, 0.1], 3.8, fault && k === 1 ? C_FAULT : C_OK, true);
    }
    tag3([2.45, 0.48, 0.1], fault ? "✕ CRC MISMATCH · ERROR FRAME" : "CAN_H / CAN_L · 2 Mbit/s FD", fault ? C_FAULT : C_OK);
  }

  /* ---------- 3. RAG (home-rag): 3D Latent Vector Cloud + BM25 Columns -> RRF -> Cited Cards ---------- */
  function drawRag(t: number, fault: boolean) {
    floorGrid(3.4, 2.0, -1.25);

    // Query vector origin on left
    const qIn: V3 = [-2.75, 0.15, 0];
    dot3(qIn, 5.0, fault ? C_FAULT : C_WARN, true);
    tag3([-2.75, 0.62, 0], fault ? "⚠ INJECTION" : "AR / DE QUERY", fault ? C_FAULT : C_WARN);

    if (fault) {
      // Crimson 3D geodesic guardrail dome blocking adversarial query before vector space!
      ring3(-1.75, 0.15, 0, 0.85, "x", t * 1.4, C_FAULT, 2.0, 40);
      ring3(-1.75, 0.15, 0, 0.62, "x", -t * 1.8, "rgba(255,107,107,0.55)", 1.3, 32);
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.9 + i * 0.16) % 1);
        const px = -2.75 + u * 0.95;
        const spread = u > 0.78 ? (u - 0.78) * 3.2 : 0;
        dot3([px, 0.15 + Math.sin(i * 1.9) * spread, Math.cos(i * 1.9) * spread], 3.4, C_FAULT, true);
      }
      tag3([-1.75, 1.18, 0], "GUARD 12/12 · 0 TOKENS", C_FAULT);
    }

    // Back row: 5 3D BM25 Lexical Rank Columns
    for (let i = 0; i < 5; i++) {
      const hBar = fault ? 0.18 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.3));
      box3(-0.65 + i * 0.34, -1.25 + hBar / 2, -0.95, 0.22, hBar, 0.22, "#1b2c44", "#101a29", fault ? C_MUTED : C_ACC);
    }

    // Front cluster: 3D Embedding Latent Space
    const cloudCenter: V3 = [0.0, 0.15, 0.55];
    ring3(cloudCenter[0], -0.65, cloudCenter[2], 1.05, "y", 0, "rgba(131,181,255,0.22)", 1, 40);
    for (let i = 0; i < 26; i++) {
      const p = spherePts[i].p;
      const vx = cloudCenter[0] + p[0] * 0.58;
      const vy = cloudCenter[1] + p[1] * 0.48 + Math.sin(t * 1.4 + i) * 0.04;
      const vz = cloudCenter[2] + p[2] * 0.52;
      const isHit = !fault && i < 4;
      if (isHit) {
        line3(qIn, [vx, vy, vz], "rgba(131,181,255,0.35)", 1);
        line3([vx, vy, vz], [1.65, 0.15, 0], "rgba(95,211,154,0.58)", 1.3);
      }
      dot3([vx, vy, vz], isHit ? 4.2 : 2.1, isHit ? C_OK : "rgba(131,181,255,0.45)", isHit);
    }

    // RRF Concentrator Ring + Cited Floating Answer Cards on right
    ring3(1.65, 0.15, 0, 0.52, "x", t * 0.8, fault ? C_MUTED : C_ACC, 1.8, 36);
    for (let c = 0; c < 2; c++) {
      const cyCard = 0.45 - c * 0.68;
      box3(2.75, cyCard, c * 0.18 - 0.1, 1.15, 0.48, 0.06, "#101926", "#0b121c", fault ? C_MUTED : C_OK);
      if (!fault) tag3([2.75, cyCard, c * 0.18 - 0.02], c === 0 ? "[1] RRF 0.95" : "[2] MRR 0.91", C_OK);
    }
  }

  /* ---------- 4. OPS (diag-agent / n8n): 3D Log Planes -> Optical Redaction Curtain -> Sealed Prism ---------- */
  function drawOps(t: number, fault: boolean) {
    floorGrid(3.4, 1.9, -1.2);

    // Optical Redaction / Zero-Trust Curtain at x = -0.35
    const curtainCol = fault ? "rgba(255,107,107,0.22)" : "rgba(131,181,255,0.16)";
    const curtainEdge = fault ? C_FAULT : C_ACC;
    poly3([[-0.35, -1.1, -1.25], [-0.35, 1.15, -1.25], [-0.35, 1.15, 1.25], [-0.35, -1.1, 1.25]], curtainCol, curtainEdge, 1.6);
    tag3([-0.35, 1.38, 0], fault ? "SECRET SCRUBBED" : "REDACTION + RO GATE", fault ? C_FAULT : C_ACC);

    // Streaming 3D log cards passing left -> right through the curtain
    for (let i = 0; i < 4; i++) {
      const u = ((t * 0.28 + i * 0.25) % 1);
      const x = -2.9 + u * 4.4;
      const pastGate = x > -0.35;
      const y = -0.25 + Math.sin(u * TAU + i) * 0.18;
      poly3(
        [[x - 0.38, y - 0.28, -0.55], [x + 0.38, y - 0.28, -0.55], [x + 0.38, y + 0.28, 0.55], [x - 0.38, y + 0.28, 0.55]],
        "rgba(16, 24, 38, 0.78)",
        pastGate ? C_OK : "rgba(163,173,187,0.45)",
        1.1,
      );
      // Red secret token present BEFORE the curtain, stripped AFTER the curtain!
      if (!pastGate) {
        dot3([x, y + 0.05, 0.15], 4.0, C_FAULT, true);
      } else {
        dot3([x, y + 0.05, 0.15], 3.4, C_OK, false);
      }
    }

    // Air-gapped Read-Only Diagnostic Octahedron / Prism on right (0 outbound wires!)
    const cx = 2.25, r = 0.72;
    const topP: V3 = [cx, 0.85, 0], botP: V3 = [cx, -0.55, 0];
    for (let i = 0; i < 4; i++) {
      const a0 = t * 0.45 + (i * Math.PI) / 2, a1 = a0 + Math.PI / 2;
      const p0: V3 = [cx + Math.cos(a0) * r, 0.15, Math.sin(a0) * r];
      const p1: V3 = [cx + Math.cos(a1) * r, 0.15, Math.sin(a1) * r];
      line3(topP, p0, C_ACC, 1.3);
      line3(botP, p0, "rgba(131,181,255,0.5)", 1.1);
      line3(p0, p1, C_OK, 1.3);
    }
    tag3([cx, -0.92, 0], "0 TOOLS · CAUSE + FIX", C_OK);
  }

  /* ---------- 5. DOC (paperless-ai): 3D Cascading A4 Letters + Scan Plane -> Typed JSON Stack ---------- */
  function drawDoc(t: number, fault: boolean) {
    floorGrid(3.2, 1.9, -1.2);

    // 3 cascading 3D A4 document sheets on left
    for (let i = 2; i >= 0; i--) {
      const x = -2.15 + i * 0.28, y = -0.1 + i * 0.12, z = -0.25 + i * 0.25;
      poly3(
        [[x - 0.55, y - 0.78, z], [x + 0.55, y - 0.78, z + 0.18], [x + 0.55, y + 0.78, z + 0.18], [x - 0.55, y + 0.78, z]],
        i === 0 ? "rgba(22, 32, 48, 0.92)" : "rgba(15, 21, 32, 0.7)",
        i === 0 ? C_ACC : "rgba(131,181,255,0.3)",
        1.2,
      );
    }
    // Sweeping laser OCR scan line across front A4 sheet
    const scanY = -0.68 + ((Math.sin(t * 2.1) + 1) * 0.5) * 1.36;
    line3([-2.72, scanY, -0.22], [-1.55, scanY, 0.0], fault ? C_FAULT : C_WARN, 2.4);

    // Center: Atomic Budget Ring + Data-Only Schema Prism
    ring3(0.05, 0.05, 0, 0.78, "z", t * 0.35, fault ? C_FAULT : C_OK, 1.8, 44);
    tag3([0.05, 1.05, 0], fault ? "QUARANTINED AS DATA" : "JSON SCHEMA · $20 CAP", fault ? C_FAULT : C_ACC);

    // Right: 4 neatly stacked 3D Typed JSON Field Blocks
    const labels = ["title · sender", "amount: EUR", "deadline_iso", "summary_ar"];
    labels.forEach((lbl, idx) => {
      const by = 0.68 - idx * 0.44;
      const pulse = !fault && Math.floor((t * 1.5) % 4) === idx;
      box3(2.25, by, 0, 1.45, 0.28, 0.36, pulse ? "#19324d" : "#111926", "#0b111b", pulse ? C_OK : "rgba(131,181,255,0.45)");
      if (idx === 0 || pulse) tag3([2.25, by, 0.25], lbl, pulse ? C_OK : C_ACC);
    });
  }

  /* ---------- 6. AGENT (guarded-agent / whatsapp): 3D Gyroscopic Guardrail Rings & 202 HITL Airlock ---------- */
  function drawAgent(t: number, fault: boolean) {
    floorGrid(3.2, 2.0, -1.3);

    // Three orthogonal 3D gimbal guardrail rings
    ring3(0, 0.05, 0, 1.65, "z", t * 0.32, fault ? C_FAULT : C_ACC, 1.8, 52);
    ring3(0, 0.05, 0, 1.22, "x", -t * 0.48, C_OK, 1.5, 44);
    ring3(0, 0.05, 0, 0.78, "y", t * 0.6, C_WARN, 1.5, 36);
    dot3([0, 0.05, 0], 6.5, fault ? C_WARN : C_OK, true);

    // Incoming request orbs from left -> gated through center -> verified output right
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.34 + i * 0.2) % 1);
      if (fault) {
        // Blocked at outer 1.65 radius ring!
        const x = -3.1 + u * 1.45;
        const bounce = u > 0.8 ? (u - 0.8) * 3.5 : 0;
        dot3([x, 0.05 + Math.sin(i * 2.2) * bounce, Math.cos(i * 2.2) * bounce], 4.0, C_FAULT, true);
      } else {
        const mutating = i === 0;
        if (mutating) {
          // Mutating tool request held safely in the inner 202 HITL orbit!
          const a = t * 1.6;
          dot3([Math.cos(a) * 0.78, 0.05, Math.sin(a) * 0.78], 4.6, C_WARN, true);
        } else {
          const x = -3.1 + u * 6.2;
          dot3([x, 0.05 + Math.sin(u * Math.PI) * 0.18, 0], 3.6, x > 0 ? C_OK : C_ACC, true);
        }
      }
    }

    tag3([0, 1.92, 0], fault ? "BLOCKED 1.9 ms · $0.0000" : "200 READ · 202 HITL GATE", fault ? C_FAULT : C_OK);
  }

  let visible = true, running = false, last = performance.now(), elapsed = 0;

  function drawFrame(dtSec: number) {
    if (!ctx) return;
    const ch = Math.max(0, Math.min(3, opts.getChapter ? opts.getChapter() : 0));
    const fault = opts.getFault ? opts.getFault() : false;
    const preset = CAM_PRESETS[ch];

    const k = Math.min(1, dtSec * 5.5);
    yaw += (preset[0] + userYaw - yaw) * k;
    pitch += (preset[1] + userPitch - pitch) * k;
    zoom += (preset[2] - zoom) * k;
    pulseBoost = Math.max(0, pulseBoost - dtSec * 1.8);

    cy = Math.cos(yaw); syaw = Math.sin(yaw);
    cp = Math.cos(pitch); sp = Math.sin(pitch);
    const fitW = w * (opts.kind === "hero" ? 0.94 : 0.72);
    fov = Math.min(fitW, h * 1.32) * 0.92 * zoom;
    placedTags = [];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = elapsed + pulseBoost * 0.35;
    switch (opts.kind) {
      case "hero": drawHero(t); break;
      case "ecu": drawEcu(t, fault); break;
      case "rag": drawRag(t, fault); break;
      case "ops": drawOps(t, fault); break;
      case "doc": drawDoc(t, fault); break;
      case "agent": drawAgent(t, fault); break;
    }
  }

  function loop(now: number) {
    if (!visible || reduce) { running = false; return; }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    elapsed += dt;
    drawFrame(dt);
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduce) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }

  resize();
  new ResizeObserver(resize).observe(cv);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      if (reduce) drawFrame(1);
      else start();
    }
  }, { rootMargin: "120px" });
  io.observe(cv);
}
