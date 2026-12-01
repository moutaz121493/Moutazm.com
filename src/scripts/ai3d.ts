// Cinematic 3D AI Architecture Bench (three.js, loaded on demand on capable desktops; pre-rendered WebP posters on phones).
// Built in the exact PBR visual language of ecu3d.ts: matte optical/PCB substrate with copper & fiber silkscreen,
// clearcoat prompt-injection / redaction prism gate, project-specific Stage 2 hardware (3D HNSW vector lattice + BM25 blades
// for RAG; read-only log collector rack for diag-agent/n8n; atomic SQLite budget + tool-classifier die for agents/paperless),
// QFP-128 tensor/RRF core, and clearcoat glass output plate with assembling token & citation blocks.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type AiSlug =
  | "home-rag"
  | "diag-agent"
  | "paperless-ai"
  | "guarded-agent-template"
  | "whatsapp-agent-kit"
  | "pi-n8n-ai-stack";

type Opts = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  slug: AiSlug;
  getChapter: () => number; // 0..3
  getFault: () => boolean;  // true = simulate injection / fault / guardrail block
  onReady: () => void;
};

type Archetype = {
  kind: "rag" | "ops" | "schema";
  boardCode: string;
  stdCode: string;
  s1: [string, string];
  gate: string;
  s2a: string;
  s2b: string;
  core: [string, string, string];
  cardBadge: string;
};

const ARCH: Record<AiSlug, Archetype> = {
  "home-rag": {
    kind: "rag",
    boardCode: "AI-RAG-HYBRID  REV C",
    stdCode: "AR/DE/EN · BM25 + BGE-M3 · RRF",
    s1: ["QUERY IN", "AR · DE · EN"],
    gate: "GUARD 12/12",
    s2a: "FTS5 / BM25",
    s2b: "VECTOR 1024-D",
    core: ["RRF-FUSION", "HYBRID 0.95", "MRR 0.91 · K=5"],
    cardBadge: "[1][2] CITED",
  },
  "diag-agent": {
    kind: "ops",
    boardCode: "OPS-DIAG-ISOLATED  REV B",
    stdCode: "PRIV-SEP · REDACT · 0-TOOLS",
    s1: ["KUMA ALERT", "2-MIN RECHECK"],
    gate: "REDACT SIEVE",
    s2a: "RO-COLLECTOR",
    s2b: "HOST MOUNTS",
    core: ["DIAG-LLM", "0 TOOLS · RO", "31/54 HI-CONF"],
    cardBadge: "CAUSE + FIX",
  },
  "paperless-ai": {
    kind: "schema",
    boardCode: "DOC-SCHEMA-LOCK  REV B",
    stdCode: "OCR DATA · JSON SCHEMA · CAP",
    s1: ["GERMAN DOC", "OCR STREAM"],
    gate: "DATA-ONLY",
    s2a: "BUDGET LOCK",
    s2b: "SQLITE CAP",
    core: ["SCHEMA-LLM", "0 TOOLS · 1x", "TYPED JSON"],
    cardBadge: "EUR · DEADLINE",
  },
  "guarded-agent-template": {
    kind: "schema",
    boardCode: "AGENT-GUARD-CI  REV B",
    stdCode: "SQLITE RESERVE · HITL 202 · EVALS",
    s1: ["UNTRUSTED", "JSON INPUT"],
    gate: "INJECT GUARD",
    s2a: "ATOMIC CAP",
    s2b: "RO vs MUTATE",
    core: ["AGENT-CORE", "MAX 3 STEPS", "12/12 CI EVAL"],
    cardBadge: "202 HITL GATE",
  },
  "whatsapp-agent-kit": {
    kind: "schema",
    boardCode: "WA-HMAC-WHISPER  REV A",
    stdCode: "SHA256 · E.164 ALLOW · 5M TTL",
    s1: ["WA CLOUD", "TEXT + VOICE"],
    gate: "HMAC + E.164",
    s2a: "WHISPER STT",
    s2b: "SENDER TTL",
    core: ["GUARD-AGENT", "BOUND HITL", "P50 1.6 MS"],
    cardBadge: "YES/NO VERIFIED",
  },
  "pi-n8n-ai-stack": {
    kind: "ops",
    boardCode: "ARM64-N8N-STACK  REV A",
    stdCode: "ZERO-PORT · 384MB CAP · CI SCAN",
    s1: ["WEBHOOK", "CRON 07:00"],
    gate: "CF TUNNEL",
    s2a: "QUEUE / 384M",
    s2b: "ENV BLOCKED",
    core: ["AGENT-API", "BUDGET GUARD", "3/3 CI CLEAN"],
    cardBadge: "200 / 202 OUT",
  },
};

const ACC = new THREE.Color("#83b5ff");
const OK = new THREE.Color("#5fd39a");
const WARN = new THREE.Color("#f2b84b");
const FAULT = new THREE.Color("#ff6b6b");
const MONO = '500 {S}px "IBM Plex Mono", ui-monospace, monospace';
const clamp = (x: number, a = 0, b = 0.9999) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

const BW = 13.2, BD = 6.8;
const X_IN = -5.1, X_GATE = -3.05, X_S2 = -0.35, X_CORE = 2.65;
const CARD = new THREE.Vector3(5.35, 1.95, 0.15);

function boardTextures(A: Archetype) {
  const W = 2048, H = Math.round((W * BD) / BW), s = W / BW;
  const P = (x: number, z: number): [number, number] => [(x + BW / 2) * s, (z + BD / 2) * s];
  const mk = () => {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    return [cv, cv.getContext("2d")!] as const;
  };
  const [cc, c] = mk(), [mc, m] = mk(), [rc, r] = mk();
  c.fillStyle = "#080d14"; c.fillRect(0, 0, W, H);
  m.fillStyle = "#050505"; m.fillRect(0, 0, W, H);
  r.fillStyle = "#787e87"; r.fillRect(0, 0, W, H);

  // Subtle matte ground planes on optical/compute carrier board
  c.fillStyle = "#0c1420";
  for (const [x, z, w, d] of [[-6.1, -2.9, 2.5, 5.8], [-2.2, -2.9, 3.6, 2.4], [-2.2, 0.5, 3.6, 2.4], [1.6, -2.8, 4.4, 5.6]]) {
    const [u, v] = P(x, z);
    c.beginPath(); c.roundRect(u, v, w * s, d * s, 10); c.fill();
  }

  // Millimeter calibration grid
  c.strokeStyle = "rgba(131,181,255,.05)"; c.lineWidth = 1.5;
  for (let gx = -6.0; gx <= 6.0; gx += 0.6) {
    const [u0, v0] = P(gx, -3.1), [u1, v1] = P(gx, 3.1);
    c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke();
  }
  for (let gz = -3.0; gz <= 3.0; gz += 0.6) {
    const [u0, v0] = P(-6.2, gz), [u1, v1] = P(6.2, gz);
    c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke();
  }

  const trace = (pts: number[][], w = 0.055, col = "#19304a") => {
    c.strokeStyle = col; c.lineWidth = w * s; c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath();
    pts.forEach(([x, z], i) => { const [u, v] = P(x, z); i ? c.lineTo(u, v) : c.moveTo(u, v); });
    c.stroke();
  };
  const pad = (x: number, z: number, w: number, d: number, round = false) => {
    const [u, v] = P(x - w / 2, z - d / 2);
    for (const [ctx, col] of [[c, "#b99649"], [m, "#ffffff"], [r, "#34383e"]] as const) {
      ctx.fillStyle = col; ctx.beginPath();
      round ? ctx.arc(u + (w * s) / 2, v + (d * s) / 2, (w * s) / 2, 0, 7) : ctx.rect(u, v, w * s, d * s);
      ctx.fill();
    }
  };
  const silk = (t: string, x: number, z: number, size = 0.14, align: CanvasTextAlign = "left", col = "rgba(214,224,236,.78)") => {
    c.fillStyle = col; c.font = MONO.replace("{S}", String(Math.round(size * s))); c.textAlign = align; c.textBaseline = "middle";
    const [u, v] = P(x, z); c.fillText(t, u, v);
  };
  const box = (x: number, z: number, w: number, d: number) => {
    const [u, v] = P(x - w / 2, z - d / 2);
    c.strokeStyle = "rgba(180,198,220,.42)"; c.lineWidth = 0.016 * s; c.strokeRect(u, v, w * s, d * s);
  };

  // High-speed differential data lanes across the 4 stages
  for (const dz of [-0.16, 0, 0.16]) {
    trace([[X_IN + 0.6, dz], [X_GATE - 0.3, dz]], 0.06, "#214266");
    trace([[X_GATE + 0.3, dz], [-2.1, dz], [-1.7, -1.25 + dz * 1.4], [X_S2 + 1.0, -1.25 + dz * 1.4], [1.4, dz], [X_CORE - 1.1, dz]], 0.055, "#1e3d5e");
    trace([[X_GATE + 0.3, dz], [-2.1, dz], [-1.7, 1.15 + dz * 1.4], [X_S2 + 1.0, 1.15 + dz * 1.4], [1.4, dz], [X_CORE - 1.1, dz]], 0.055, "#23476b");
    trace([[X_CORE + 1.1, dz], [4.55, dz]], 0.065, "#264e75");
  }

  // QFP-128 pads around Stage 03 AI Core
  for (let i = 0; i < 32; i++) {
    const o = -0.98 + i * 0.063;
    pad(X_CORE + o, -1.16, 0.034, 0.17); pad(X_CORE + o, 1.16, 0.034, 0.17);
    pad(X_CORE - 1.16, o, 0.17, 0.034); pad(X_CORE + 1.16, o, 0.17, 0.034);
  }
  // Corner mounting holes
  for (const [x, z] of [[-6.1, -2.95], [6.1, -2.95], [-6.1, 2.95], [6.1, 2.95]]) {
    pad(x, z, 0.54, 0.54, true);
    const [u, v] = P(x, z); c.fillStyle = "#030508"; c.beginPath(); c.arc(u, v, 0.18 * s, 0, 7); c.fill();
  }

  // Silkscreen callouts
  box(X_IN, 0, 1.35, 1.75); silk("S01 · INTAKE", X_IN, -1.12, 0.12, "center");
  box(X_GATE, 0, 0.65, 2.55); silk(A.gate, X_GATE, -1.52, 0.125, "center", "rgba(131,181,255,.92)");
  box(X_S2, -1.25, 2.35, 1.45); silk(A.s2a, X_S2, -2.18, 0.12, "center");
  box(X_S2, 1.15, 2.35, 1.75); silk(A.s2b, X_S2, 2.25, 0.12, "center");
  box(X_CORE, 0, 2.55, 2.55); silk("S03 · BOUNDED CORE", X_CORE, -1.52, 0.12, "center");
  silk("S04 · VERIFIED OUT", 4.95, 2.55, 0.12, "center");
  silk(A.boardCode, -5.8, 3.02, 0.155, "left");
  silk(A.stdCode, 5.8, 3.02, 0.125, "right", "rgba(163,173,187,.78)");

  const tex = (cv: HTMLCanvasElement, srgb = false) => {
    const t = new THREE.CanvasTexture(cv);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { map: tex(cc, true), metal: tex(mc), rough: tex(rc) };
}

function labelTex(lines: [string, number, string?][], w: number, h: number, bg: string, fg: string) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!;
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20);
  c.textAlign = "center"; c.textBaseline = "middle";
  const total = lines.reduce((a, [, s]) => a + s * 1.55, 0);
  let y = h / 2 - total / 2;
  for (const [t, s, col] of lines) {
    c.fillStyle = col || fg;
    c.font = MONO.replace("{S}", String(s));
    y += s * 0.78;
    c.fillText(t, w / 2, y);
    y += s * 0.77;
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

function tensorDieTex() {
  const n = 512, cv = document.createElement("canvas"); cv.width = cv.height = n;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#101520"; c.fillRect(0, 0, n, n);
  const cols = ["#1d3554", "#1b3f36", "#31294a", "#263a4f"];
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 4; k++) {
      const x = 56 + k * 102, y = 56 + r * 102;
      c.fillStyle = cols[(r + k) % cols.length]; c.fillRect(x, y, 88, 88);
      c.strokeStyle = "rgba(131,181,255,.28)"; c.lineWidth = 1.5;
      for (let l = 8; l < 88; l += 8) { c.beginPath(); c.moveTo(x, y + l); c.lineTo(x + 88, y + l); c.stroke(); }
    }
  }
  c.strokeStyle = "#c8a046"; c.lineWidth = 6; c.strokeRect(28, 28, n - 56, n - 56);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(145,195,255,.65)");
  g.addColorStop(1, "rgba(131,181,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}

function shadowTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(128, 128, 24, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,.86)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(cv);
}

export function initAi3d(o: Opts) {
  const posterMatch = /ai-poster=([a-z0-9-]+)/.exec(location.hash);
  const isPoster = !!posterMatch;
  const A = ARCH[o.slug] || ARCH["home-rag"];

  const renderer = new THREE.WebGLRenderer({
    canvas: o.canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: isPoster,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  let dpr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.34;
  scene.fog = new THREE.Fog(0x05070a, 28, 72);

  const key = new THREE.DirectionalLight(0xfff4e8, 2.0); key.position.set(-6, 10, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(ACC, 2.1); rim.position.set(6, 4, -8); scene.add(rim);
  const corePt = new THREE.PointLight(ACC, 14, 12, 2); corePt.position.set(X_CORE, 2.6, 0.5); scene.add(corePt);
  scene.add(new THREE.HemisphereLight(0x9fb3cc, 0x05070a, 0.38));

  const root = new THREE.Group();
  scene.add(root);

  // Carrier board
  const T = boardTextures(A);
  const subMat = new THREE.MeshPhysicalMaterial({ color: 0x09101a, roughness: 0.48, clearcoat: 0.55, clearcoatRoughness: 0.35 });
  root.add(new THREE.Mesh(new RoundedBoxGeometry(BW, 0.16, BD, 4, 0.08), subMat));
  const top = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.06, BD - 0.06), new THREE.MeshPhysicalMaterial({
    map: T.map, metalnessMap: T.metal, metalness: 1, roughnessMap: T.rough, roughness: 1, clearcoat: 0.2, clearcoatRoughness: 0.45,
  }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.081; root.add(top);

  const sh = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.55, BD * 1.75), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.88 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.24; root.add(sh);

  const alu = new THREE.MeshStandardMaterial({ color: 0xbac3cd, metalness: 0.96, roughness: 0.3 });
  const darkAlu = new THREE.MeshStandardMaterial({ color: 0x1e2530, metalness: 0.85, roughness: 0.38 });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();

  /* ---------- Stage 01: Intake Module + Optical Safety Gate ---------- */
  const intakeCap = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.36, 1.55, 3, 0.05),
    new THREE.MeshPhysicalMaterial({
      map: labelTex([[A.s1[0], 42, "#f1f4f8"], [A.s1[1], 28, "#83b5ff"]], 512, 512, "#121722", "#a3adbb"),
      roughness: 0.45, clearcoat: 0.4,
    }),
  );
  intakeCap.position.set(X_IN, 0.26, 0); root.add(intakeCap);

  // Machined arch + optical quartz guardrail prism at X_GATE
  const gateFrame = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.14, 2.45, 2, 0.03), darkAlu);
  gateFrame.position.set(X_GATE, 0.15, 0); root.add(gateFrame);
  for (const dz of [-1.08, 1.08]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.32, 1.28, 0.24, 2, 0.03), alu);
    post.position.set(X_GATE, 0.72, dz); root.add(post);
  }
  const prismMat = new THREE.MeshPhysicalMaterial({
    color: 0x83b5ff, transmission: 0.72, opacity: 0.88, transparent: true, roughness: 0.12, ior: 1.52, clearcoat: 1,
    emissive: new THREE.Color(0x16325c), emissiveIntensity: 0.55,
  });
  const prism = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.08, 1.9, 2, 0.03), prismMat);
  prism.position.set(X_GATE, 0.72, 0); root.add(prism);

  // Deflection ring shown when fault/attack is blocked at the gate
  const shieldGeo = new THREE.RingGeometry(0.22, 0.68, 32);
  const shieldMat = new THREE.MeshBasicMaterial({ color: FAULT, side: THREE.DoubleSide, transparent: true, opacity: 0 });
  const shield = new THREE.Mesh(shieldGeo, shieldMat);
  shield.rotation.y = Math.PI / 2; shield.position.set(X_GATE - 0.16, 0.68, 0); root.add(shield);

  /* ---------- Stage 02: Project-Specific Retrieval / Collector / Ledger ---------- */
  // Back lane (z = -1.25): Brushed Blade Array (BM25 lexical rack / read-only log slots / budget cells)
  const bladeCount = 6;
  const blades = new THREE.InstancedMesh(new RoundedBoxGeometry(0.22, 0.72, 1.18, 2, 0.03), darkAlu, bladeCount);
  const bladeCaps = new THREE.InstancedMesh(new BoxCapGeo(), alu, bladeCount);
  function BoxCapGeo() { return new THREE.BoxGeometry(0.23, 0.05, 1.19); }
  for (let i = 0; i < bladeCount; i++) {
    const bx = X_S2 - 0.88 + i * 0.35;
    M4.compose(V.set(bx, 0.44, -1.25), Q.identity(), S1); blades.setMatrixAt(i, M4);
    M4.compose(V.set(bx, 0.82, -1.25), Q.identity(), S1); bladeCaps.setMatrixAt(i, M4);
  }
  root.add(blades, bladeCaps);

  // Front lane (z = +1.15):
  // - "rag": 3D HNSW Multilingual Embedding Lattice + cosine similarity beams
  // - "ops" / "schema": Precision Silicon / Quarantine Chamber + Rotary Budget / Verification Ring
  let vecMesh: THREE.InstancedMesh | null = null;
  let vecBeams: THREE.LineSegments | null = null;
  const vecBasePos: THREE.Vector3[] = [];
  let gaugeRing: THREE.Mesh | null = null;

  if (A.kind === "rag") {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.82, 48), new THREE.MeshBasicMaterial({ color: ACC, side: THREE.DoubleSide, transparent: true, opacity: 0.45 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(X_S2, 0.11, 1.15); root.add(ring);

    const NV = 42;
    vecMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.065, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NV);
    let seed = 19;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const hotSet = new Set([0, 4, 9, 15, 23, 31]); // query node 0 + top-5 nearest neighbor passages
    for (let i = 0; i < NV; i++) {
      const a = i * 2.39996, rad = i === 0 ? 0 : 0.22 + Math.sqrt(i / NV) * 0.78;
      const vx = X_S2 + Math.cos(a) * rad * 1.15;
      const vy = i === 0 ? 0.78 : 0.32 + rnd() * 0.92;
      const vz = 1.15 + Math.sin(a) * rad * 0.78;
      vecBasePos.push(new THREE.Vector3(vx, vy, vz));
      M4.compose(vecBasePos[i], Q.identity(), S1);
      vecMesh.setMatrixAt(i, M4);
      vecMesh.setColorAt(i, i === 0 ? WARN : hotSet.has(i) ? OK : new THREE.Color(0x557399));
    }
    root.add(vecMesh);

    const beamPts: number[] = [];
    for (const hi of [4, 9, 15, 23, 31]) {
      beamPts.push(vecBasePos[0].x, vecBasePos[0].y, vecBasePos[0].z, vecBasePos[hi].x, vecBasePos[hi].y, vecBasePos[hi].z);
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.Float32BufferAttribute(beamPts, 3));
    vecBeams = new THREE.LineSegments(bGeo, new THREE.LineBasicMaterial({ color: OK, transparent: true, opacity: 0.72 }));
    root.add(vecBeams);
  } else {
    const chamber = new THREE.Mesh(
      new RoundedBoxGeometry(1.95, 0.34, 1.35, 3, 0.05),
      new THREE.MeshPhysicalMaterial({
        map: labelTex([[A.s2b, 40, "#f1f4f8"], [A.kind === "ops" ? "READ-ONLY · NO EXEC" : "PRE-RESERVED CAP", 26, "#5fd39a"]], 512, 360, "#101620", "#83b5ff"),
        roughness: 0.4, clearcoat: 0.6,
      }),
    );
    chamber.position.set(X_S2, 0.25, 1.15); root.add(chamber);
    gaugeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.035, 12, 48, Math.PI * 1.65),
      new THREE.MeshBasicMaterial({ color: OK }),
    );
    gaugeRing.rotation.x = Math.PI / 2; gaugeRing.position.set(X_S2, 0.46, 1.15); root.add(gaugeRing);
  }

  /* ---------- Stage 03: Bounded AI / RRF Silicon Core (QFP-128 + Iridescent Die) ---------- */
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.04, 1.38), new THREE.MeshPhysicalMaterial({
    map: tensorDieTex(), metalness: 0.85, roughness: 0.2, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 600], clearcoat: 1,
  }));
  die.position.set(X_CORE, 0.19, 0); root.add(die);

  const coreLidMat = new THREE.MeshPhysicalMaterial({
    map: labelTex([[A.core[0], 54, "#f1f4f8"], [A.core[1], 32, "#83b5ff"], [A.core[2], 28, "#5fd39a"]], 1024, 1024, "#11161f", "#9aa6b5"),
    roughness: 0.48, clearcoat: 0.45, transparent: true, opacity: 0.94,
  });
  const coreLid = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.22, 2.1, 3, 0.04), coreLidMat);
  coreLid.position.set(X_CORE, 0.21, 0); root.add(coreLid);

  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.035, 0.22), alu, 128);
  let pk = 0;
  for (let i = 0; i < 32; i++) {
    const o = -0.98 + i * 0.063;
    for (const [px, pz, rot] of [[X_CORE + o, -1.14, 0], [X_CORE + o, 1.14, 0], [X_CORE - 1.14, o, 1], [X_CORE + 1.14, o, 1]] as const) {
      Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (rot * Math.PI) / 2);
      M4.compose(V.set(px, 0.1, pz), Q, S1);
      pins.setMatrixAt(pk++, M4);
    }
  }
  root.add(pins);

  /* ---------- Stage 04: Clearcoat Output Plate + Assembling Cited Tokens ---------- */
  const cardW = 3.25, cardH = 1.75;
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x070c14, roughness: 0.25, metalness: 0.12, clearcoat: 1, transparent: true, opacity: 0.94 });
  const plate = new THREE.Mesh(new RoundedBoxGeometry(cardW, cardH, 0.06, 3, 0.04), plateMat);
  plate.position.copy(CARD); plate.rotation.y = -0.24; root.add(plate);

  const plateEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(cardW, cardH)),
    new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.72 }),
  );
  plateEdge.position.copy(CARD); plateEdge.rotation.y = -0.24; plateEdge.translateZ(0.036); root.add(plateEdge);

  const badgePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.28),
    new THREE.MeshBasicMaterial({
      map: labelTex([[A.cardBadge, 44, "#5fd39a"]], 512, 110, "#0d1c2e", "#5fd39a"),
      toneMapped: false,
    }),
  );
  badgePlane.position.copy(CARD); badgePlane.rotation.y = -0.24;
  badgePlane.translateX(-cardW / 2 + 0.88); badgePlane.translateY(cardH / 2 - 0.26); badgePlane.translateZ(0.04);
  root.add(badgePlane);

  const tokTargets: { local: THREE.Vector3; w: number; cite: boolean }[] = [];
  let tSeed = 11;
  const trnd = () => ((tSeed = (tSeed * 16807) % 2147483647) / 2147483647);
  [2.5, 2.3, 2.6, 1.7].forEach((lw, li) => {
    let x = -cardW / 2 + 0.24;
    const y = cardH / 2 - 0.62 - li * 0.28;
    while (x < -cardW / 2 + 0.24 + lw) {
      const w = 0.2 + trnd() * 0.42;
      tokTargets.push({ local: new THREE.Vector3(x + w / 2, y, 0.045), w, cite: false });
      x += w + 0.07;
    }
    if (li >= 2) tokTargets.push({ local: new THREE.Vector3(x + 0.16, y, 0.045), w: 0.24, cite: true });
  });
  const tokMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const toks = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.09, 0.03, 2, 0.015), tokMat, tokTargets.length);
  const cardQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.24);
  const tokWorld = tokTargets.map((tk, i) => {
    toks.setColorAt(i, tk.cite ? ACC : new THREE.Color(0xdce5f2));
    return tk.local.clone().applyQuaternion(cardQuat).add(CARD);
  });
  const tokOrigin = tokTargets.map((_, i) => new THREE.Vector3(X_CORE + ((i % 5) - 2) * 0.22, 0.35, ((i % 3) - 1) * 0.22));
  root.add(toks);

  /* ---------- Signal Pulses Along Dual Bus Routes ---------- */
  const mkRoute = (zLane: number) => {
    const p = new THREE.CurvePath<THREE.Vector3>();
    const pts = [
      new THREE.Vector3(X_IN + 0.55, 0.14, 0),
      new THREE.Vector3(X_GATE, 0.16, 0),
      new THREE.Vector3(-2.1, 0.14, 0),
      new THREE.Vector3(-1.65, 0.24, zLane),
      new THREE.Vector3(X_S2 + 0.95, 0.24, zLane),
      new THREE.Vector3(1.45, 0.14, 0),
      new THREE.Vector3(X_CORE, 0.22, 0),
      new THREE.Vector3(3.95, 0.35, 0.05),
      CARD.clone().add(new THREE.Vector3(-0.9, -0.35, 0.1)),
    ];
    for (let i = 1; i < pts.length; i++) p.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
    p.updateArcLengths();
    return p;
  };
  const routeA = mkRoute(-1.25), routeB = mkRoute(1.15);
  const NP = 36;
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xeaf3ff });
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 10, 8), pulseMat, NP);
  const haloGeo = new THREE.BufferGeometry();
  const haloPos = new Float32Array(NP * 3);
  haloGeo.setAttribute("position", new THREE.BufferAttribute(haloPos, 3));
  const haloMat = new THREE.PointsMaterial({ map: glowTex(), size: 0.44, color: ACC, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const halos = new THREE.Points(haloGeo, haloMat);
  root.add(pulses, halos);

  /* ---------- Camera Keyframes Across Chapters 0..3 + Pointer Orbit ---------- */
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const KF: [number[], number[]][] = [
    [[-5.8, 6.2, 10.6], [-0.2, 0.45, 0.1]],    // 00: Full bench + Intake/Gate lead
    [[-2.2, 4.1, 6.8], [-1.35, 0.45, 0.35]],   // 01: Safety Gate + Vector/Collector close-up
    [[1.4, 3.8, 5.8], [X_CORE - 0.2, 0.28, 0]], // 02: Silicon Core / RRF die close-up
    [[3.6, 3.4, 6.4], [4.4, 1.45, 0.1]],       // 03: Assembling Cited Output Plate
  ];
  const vPos = new THREE.Vector3(...KF[0][0]), vTgt = new THREE.Vector3(...KF[0][1]);
  const goalPos = new THREE.Vector3(), goalTgt = new THREE.Vector3();

  let yaw = 0, pitch = 0, dragging = false, lx = 0, ly = 0;
  o.canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    dragging = true; lx = e.clientX; ly = e.clientY;
    o.canvas.setPointerCapture(e.pointerId);
  });
  o.canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    yaw = Math.max(-0.55, Math.min(0.55, yaw - (e.clientX - lx) * 0.004));
    pitch = Math.max(-0.25, Math.min(0.35, pitch + (e.clientY - ly) * 0.003));
    lx = e.clientX; ly = e.clientY;
  });
  const endDrag = () => { dragging = false; };
  o.canvas.addEventListener("pointerup", endDrag);
  o.canvas.addEventListener("pointercancel", endDrag);

  function resize() {
    const r = o.stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(o.stage);

  let visible = true, running = false, ready = false;
  let last = performance.now(), t0 = performance.now(), slow = 0, lidFade = 0, faultMix = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "120px" });
  io.observe(o.stage);

  function frame(now: number) {
    if (!visible && !isPoster) { running = false; return; }
    const dt = Math.max(0, Math.min(64, now - last)); last = now;
    const t = isPoster ? 1.8 : Math.max(0, (now - t0) / 1000);
    const k = 1 - Math.pow(0.0012, dt / 1000);

    const ch = isPoster ? 0 : Math.max(0, Math.min(3, o.getChapter()));
    const fault = isPoster ? false : o.getFault();
    faultMix += ((fault ? 1 : 0) - faultMix) * (isPoster ? 1 : k * 1.6);

    // Camera interpolation + subtle breathing + pointer orbit
    goalPos.fromArray(KF[ch][0]); goalTgt.fromArray(KF[ch][1]);
    if (isPoster) { vPos.copy(goalPos); vTgt.copy(goalTgt); }
    else { vPos.lerp(goalPos, k); vTgt.lerp(goalTgt, k); }

    const offset = vPos.clone().sub(vTgt);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw + Math.sin(t * 0.22) * 0.03);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    offset.applyAxisAngle(right, pitch);
    if (camera.aspect < 1.2) offset.multiplyScalar(Math.min(1.65, 1.2 / Math.max(0.5, camera.aspect)));
    camera.position.copy(vTgt).add(offset);
    camera.lookAt(vTgt);

    // Expose iridescent tensor die when inspecting Stage 02/03 (ch === 2)
    const targetFade = ch === 2 ? 0.86 : 0.08;
    lidFade += (targetFade - lidFade) * (isPoster ? 1 : k);
    coreLidMat.opacity = 1 - lidFade;
    coreLidMat.depthWrite = coreLidMat.opacity > 0.5;

    // Gate & shield response in Fault/Attack mode
    prismMat.color.lerpColors(ACC, FAULT, faultMix);
    prismMat.emissive.lerpColors(new THREE.Color(0x16325c), new THREE.Color(0x6b1414), faultMix);
    shieldMat.opacity = faultMix * (0.55 + 0.35 * Math.sin(t * 9));
    const sScale = 0.85 + 0.25 * ((t * 1.8) % 1);
    shield.scale.set(sScale, sScale, 1);

    // Stage 02 animation (vector lattice float OR budget ring pulse)
    if (vecMesh) {
      for (let i = 0; i < vecBasePos.length; i++) {
        V.copy(vecBasePos[i]);
        V.y += Math.sin(t * 1.6 + i * 0.7) * 0.035;
        M4.compose(V, Q.identity(), S1);
        vecMesh.setMatrixAt(i, M4);
      }
      vecMesh.instanceMatrix.needsUpdate = true;
      if (vecBeams) (vecBeams.material as THREE.LineBasicMaterial).opacity = (1 - faultMix) * (0.45 + 0.35 * Math.sin(t * 2.4));
    }
    if (gaugeRing) {
      gaugeRing.rotation.z = t * 0.45;
      (gaugeRing.material as THREE.MeshBasicMaterial).color.lerpColors(OK, WARN, faultMix);
    }

    // Tokens assembling onto Stage 04 glass answer plate (blocked when faultMix -> 1!)
    tokTargets.forEach((tk, i) => {
      const cyc = isPoster ? 0.92 : ((t * 0.32 - i * 0.018) % 1 + 1) % 1;
      const u = (1 - faultMix) * (ch === 3 ? 1 : smooth(Math.min(1, cyc * 1.55)));
      V.lerpVectors(tokOrigin[i], tokWorld[i], u);
      V.y += Math.sin(u * Math.PI) * 0.28;
      const sc = Math.max(0.001, u);
      M4.compose(V, cardQuat, new THREE.Vector3(tk.w * sc, sc, sc));
      toks.setMatrixAt(i, M4);
    });
    toks.instanceMatrix.needsUpdate = true;

    // Pulses along dual routes: in fault mode, pulses stop/scatter at X_GATE (u <= 0.165)!
    haloMat.color.lerpColors(ACC, FAULT, faultMix);
    pulseMat.color.lerpColors(new THREE.Color(0xeaf3ff), FAULT, faultMix);
    const gateFrac = 0.165;
    for (let i = 0; i < NP; i++) {
      const r = i % 2 === 0 ? routeA : routeB;
      const raw = ((i / NP) + t * 0.14) % 1;
      const u = clamp(fault ? raw * gateFrac : raw, 0, 0.9999);
      r.getPointAt(u, V);
      if (fault && u > gateFrac * 0.82) {
        const burst = (u - gateFrac * 0.82) / (gateFrac * 0.18);
        V.y += Math.sin(i * 2.1) * burst * 0.55;
        V.z += Math.cos(i * 1.7) * burst * 0.85;
      }
      M4.compose(V, Q.identity(), S1);
      pulses.setMatrixAt(i, M4);
      haloPos.set([V.x, V.y, V.z], i * 3);
    }
    pulses.instanceMatrix.needsUpdate = true;
    haloGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      o.onReady();
      if (isPoster) (window as any).__aiPosterDone = true;
    }

    if (!isPoster) {
      slow = dt > 28 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); renderer.setPixelRatio(dpr); resize(); slow = 0; }
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function start() {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(frame);
  }
  start();
}
