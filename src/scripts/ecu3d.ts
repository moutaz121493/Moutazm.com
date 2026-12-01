// Cinematic ECU scene (three.js, loaded on demand on capable desktops only).
// A procedurally built automotive control-unit board: MCU (QFP-144) with an iridescent die under the lid, CAN FD
// transceiver, crystal, SMD parts, automotive connector, a cable to a server, and tokens that assemble into an answer.
// Scroll progress (0..1, smoothed) drives one camera path through four chapters. Renders only while the stage is
// visible; pixel ratio adapts to frame time. `#ecu-poster=<p>` freezes a frame for the pre-rendered phone stills.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Opts = { canvas: HTMLCanvasElement; stage: HTMLElement; progress: () => number; rtl: boolean; onReady: () => void };

const ACC = new THREE.Color("#83b5ff");
const MONO = '500 {S}px "IBM Plex Mono", ui-monospace, monospace';
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/* ---------- board layout (x right, z towards viewer, units ~ cm) ---------- */
const BW = 10, BD = 7;
const MCU = { x: -1.3, z: -0.3, s: 2.6 };
const XCVR = { x: 2.35, z: 0.95 };
const CONN = { x: 4.35, z: 0.3 };
const SERVER = new THREE.Vector3(10.6, 0.62, -2.6);

function pcbTextures() {
  const W = 2048, H = Math.round(W * BD / BW), s = W / BW;
  const P = (x: number, z: number): [number, number] => [(x + BW / 2) * s, (z + BD / 2) * s];
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")!] as const; };
  const [cc, c] = mk(), [mc, m] = mk(), [rc, r] = mk();
  c.fillStyle = "#0a1511"; c.fillRect(0, 0, W, H);
  m.fillStyle = "#000"; m.fillRect(0, 0, W, H);
  r.fillStyle = "#7a7a7a"; r.fillRect(0, 0, W, H);
  // ground pour islands (copper under mask reads slightly lighter)
  c.fillStyle = "#0d1a15";
  for (const [x, z, w, d] of [[-4.6, -3.1, 2.4, 1.6], [2.9, -3.1, 1.8, 2.6], [-4.6, 1.6, 2.9, 1.5], [0.6, 2.2, 3.8, 0.9]]) {
    const [u, v] = P(x, z); c.beginPath(); c.roundRect(u, v, w * s, d * s, 10); c.fill();
  }
  const trace = (pts: number[][], w = 0.05, col = "#183a2c") => {
    c.strokeStyle = col; c.lineWidth = w * s; c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); pts.forEach(([x, z], i) => { const [u, v] = P(x, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.stroke();
  };
  const pad = (x: number, z: number, w: number, d: number, round = false) => {
    const [u, v] = P(x - w / 2, z - d / 2);
    for (const [ctx, col] of [[c, "#b8923f"], [m, "#fff"], [r, "#3a3a3a"]] as const) {
      ctx.fillStyle = col; ctx.beginPath();
      round ? ctx.arc(u + w * s / 2, v + d * s / 2, w * s / 2, 0, 7) : ctx.rect(u, v, w * s, d * s); ctx.fill();
    }
  };
  const via = (x: number, z: number) => { pad(x, z, 0.12, 0.12, true); const [u, v] = P(x, z); c.fillStyle = "#050807"; c.beginPath(); c.arc(u, v, 0.03 * s, 0, 7); c.fill(); };
  const silk = (t: string, x: number, z: number, size = 0.16, align: CanvasTextAlign = "left") => {
    c.fillStyle = "rgba(214,221,229,.82)"; c.font = MONO.replace("{S}", String(Math.round(size * s))); c.textAlign = align; c.textBaseline = "middle";
    const [u, v] = P(x, z); c.fillText(t, u, v);
  };
  const box = (x: number, z: number, w: number, d: number) => {
    const [u, v] = P(x - w / 2, z - d / 2); c.strokeStyle = "rgba(214,221,229,.55)"; c.lineWidth = 0.018 * s; c.strokeRect(u, v, w * s, d * s);
  };
  // fan-out buses from the MCU, 45° jogs, ending in vias
  const half = MCU.s / 2 + 0.18;
  for (let i = 0; i < 12; i++) {
    const o = -1.05 + i * 0.19;
    trace([[MCU.x + half, MCU.z + o], [MCU.x + half + 0.35 + i * 0.03, MCU.z + o], [MCU.x + half + 0.75 + i * 0.03, MCU.z + o - 0.4], [3.0, MCU.z + o - 0.4]]); via(3.0, MCU.z + o - 0.4);
    trace([[MCU.x + o, MCU.z - half], [MCU.x + o, MCU.z - half - 0.3 - i * 0.02], [MCU.x + o - 0.5, MCU.z - half - 0.8 - i * 0.02], [MCU.x + o - 0.5, -3.1]]);
    if (i % 2 === 0) { trace([[MCU.x - half, MCU.z + o], [MCU.x - half - 0.4, MCU.z + o], [-3.6, MCU.z + o * 0.5 - 1.2]]); via(-3.6, MCU.z + o * 0.5 - 1.2); }
    if (i % 3 === 0) { trace([[MCU.x + o, MCU.z + half], [MCU.x + o, MCU.z + half + 0.4], [MCU.x + o + 0.6, 2.75]]); via(MCU.x + o + 0.6, 2.75); }
  }
  // the signal route used by the pulses: MCU TX/RX -> transceiver -> CAN_H / CAN_L -> connector
  for (const [dz, col] of [[-0.12, "#1f4a37"], [0.12, "#1f4a37"]] as const) {
    trace([[MCU.x + half, 0.6 + dz], [1.1, 0.6 + dz], [1.45, 0.95 + dz], [XCVR.x - 0.6, 0.95 + dz]], 0.07, col);
    trace([[XCVR.x + 0.6, 0.95 + dz], [3.25, 0.95 + dz], [3.5, CONN.z + 0.1 + dz * 3], [CONN.x - 0.6, CONN.z + 0.1 + dz * 3]], 0.09, col);
  }
  // pads
  for (let i = 0; i < 36; i++) {
    const o = -1.14 + i * 0.065;
    pad(MCU.x + o, MCU.z - MCU.s / 2 - 0.12, 0.035, 0.18); pad(MCU.x + o, MCU.z + MCU.s / 2 + 0.12, 0.035, 0.18);
    pad(MCU.x - MCU.s / 2 - 0.12, MCU.z + o, 0.18, 0.035); pad(MCU.x + MCU.s / 2 + 0.12, MCU.z + o, 0.18, 0.035);
  }
  for (let i = 0; i < 4; i++) { pad(XCVR.x - 0.4 + i * 0.27, XCVR.z - 0.42, 0.12, 0.2); pad(XCVR.x - 0.4 + i * 0.27, XCVR.z + 0.42, 0.12, 0.2); }
  for (let i = 0; i < 8; i++) for (const dx of [-0.25, 0.1]) pad(CONN.x + dx - 0.55, CONN.z - 1.4 + i * 0.4, 0.16, 0.16, true);
  for (const [x, z] of [[-4.55, -3.05], [4.55, -3.05], [-4.55, 3.05], [4.55, 3.05]]) { pad(x, z, 0.62, 0.62, true); const [u, v] = P(x, z); c.fillStyle = "#020303"; c.beginPath(); c.arc(u, v, 0.2 * s, 0, 7); c.fill(); }
  for (let i = 0; i < 6; i++) { pad(-4.2 + i * 0.32, 2.1, 0.16, 0.16, true); silk(`TP${i + 1}`, -4.2 + i * 0.32, 2.4, 0.09, "center"); }
  // silkscreen
  box(MCU.x, MCU.z, MCU.s + 0.55, MCU.s + 0.55); silk("U1", MCU.x - MCU.s / 2 - 0.25, MCU.z - MCU.s / 2 - 0.42, 0.18);
  box(XCVR.x, XCVR.z, 1.25, 1.05); silk("U2  CAN FD", XCVR.x - 0.6, XCVR.z - 0.72, 0.14);
  silk("CAN_H", CONN.x - 1.45, CONN.z - 0.55, 0.11); silk("CAN_L", CONN.x - 1.45, CONN.z + 0.75, 0.11);
  box(-1.3, 2.35, 1.05, 0.7); silk("Y1 40 MHz", -1.82, 2.88, 0.11);
  box(-3.6, -1.8, 1.5, 1.5); silk("U3", -4.35, -2.75, 0.14);
  silk("J1", CONN.x - 0.4, CONN.z - 2.0, 0.18);
  silk("ECU-CANFD  REV B", -4.3, 3.05, 0.17); silk("ISO 11898-1 / 16845-1", 1.0, 3.12, 0.12);
  const tex = (cv: HTMLCanvasElement, srgb = false) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: tex(cc, true), metal: tex(mc), rough: tex(rc) };
}

function labelTex(lines: [string, number][], w: number, h: number, bg: string, fg: string) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!;
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
  const total = lines.reduce((a, [, s]) => a + s * 1.5, 0); let y = h / 2 - total / 2;
  for (const [t, s] of lines) { c.font = MONO.replace("{S}", String(s)); y += s * .75; c.fillText(t, w / 2, y); y += s * .75; }
  c.beginPath(); c.arc(w * 0.12, h * 0.12, w * 0.03, 0, 7); c.fillStyle = "rgba(255,255,255,.08)"; c.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function dieTex() {
  const n = 1024, cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d")!;
  c.fillStyle = "#17120c"; c.fillRect(0, 0, n, n);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cols = ["#2e2a4f", "#23404f", "#4a3a22", "#1f3a2c", "#3b2440", "#2a2f3a"];
  for (let i = 0; i < 46; i++) {
    const x = 90 + Math.floor(rnd() * 13) * 64, y = 90 + Math.floor(rnd() * 13) * 64, w = 64 * (1 + Math.floor(rnd() * 3)), h = 64 * (1 + Math.floor(rnd() * 3));
    c.fillStyle = cols[i % cols.length]; c.fillRect(x, y, Math.min(w, n - 90 - x), Math.min(h, n - 90 - y));
    c.strokeStyle = "rgba(255,220,160,.18)"; c.lineWidth = 2;
    for (let k = 6; k < h; k += 6) { c.beginPath(); c.moveTo(x, y + k); c.lineTo(x + Math.min(w, n - 90 - x), y + k); c.stroke(); }
  }
  c.strokeStyle = "#c8a046"; c.lineWidth = 10; c.strokeRect(40, 40, n - 80, n - 80);
  c.fillStyle = "#d8b25a"; for (let i = 0; i < 40; i++) { const o = 70 + i * 22; c.fillRect(o, 52, 12, 16); c.fillRect(o, n - 68, 12, 16); c.fillRect(52, o, 16, 12); c.fillRect(n - 68, o, 16, 12); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function glowTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(160,200,255,.55)"); g.addColorStop(1, "rgba(131,181,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
}

function shadowTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(cv);
}

export function initEcu(o: Opts) {
  const poster = /ecu-poster=([\d.]+)/.exec(location.hash);
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!poster });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  let dpr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  scene.fog = new THREE.Fog(0x05070a, 34, 80);

  const key = new THREE.DirectionalLight(0xfff3e6, 2.1); key.position.set(-5, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(ACC, 2.0); rim.position.set(5, 3, -9); scene.add(rim);
  const rim2 = new THREE.PointLight(ACC, 18, 14, 2); rim2.position.set(10.6, 4.5, -5.5); scene.add(rim2);
  scene.add(new THREE.HemisphereLight(0x9fb3cc, 0x050608, 0.35));

  /* ---------- board ---------- */
  const board = new THREE.Group(); scene.add(board);
  const T = pcbTextures();
  const mask = new THREE.MeshPhysicalMaterial({ color: 0x0b1813, roughness: .5, clearcoat: .6, clearcoatRoughness: .35 });
  const pcb = new THREE.Mesh(new RoundedBoxGeometry(BW, .16, BD, 4, .08), mask); board.add(pcb);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(BW - .06, BD - .06), new THREE.MeshPhysicalMaterial({
    map: T.map, metalnessMap: T.metal, metalness: 1, roughnessMap: T.rough, roughness: 1, clearcoat: .22, clearcoatRoughness: .45,
  }));
  top.rotation.x = -Math.PI / 2; top.position.y = .081; board.add(top);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.7, BD * 1.8), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: .9 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -.25; board.add(sh);

  const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 1, roughness: .28 });
  const epoxy = (map?: THREE.Texture) => new THREE.MeshPhysicalMaterial({ color: 0xffffff, map, roughness: .55, clearcoat: .35, clearcoatRoughness: .5, transparent: true });

  // MCU: QFP-144 with a fading lid over an iridescent die
  const lidMat = epoxy(labelTex([["CANFD-MCU", 64], ["32-BIT  ·  300 MHz", 34], ["M-CAN x4  ·  2226 DE", 30]], 1024, 1024, "#111316", "#3a3f46"));
  const lid = new THREE.Mesh(new RoundedBoxGeometry(MCU.s, .22, MCU.s, 3, .04), lidMat);
  lid.position.set(MCU.x, .081 + .11, MCU.z); board.add(lid);
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.5, .03, 1.5), new THREE.MeshPhysicalMaterial({
    map: dieTex(), metalness: .85, roughness: .22, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 620], clearcoat: 1,
  }));
  die.position.set(MCU.x, .2, MCU.z); board.add(die);
  const pinG = new THREE.BoxGeometry(.034, .035, .26), pins = new THREE.InstancedMesh(pinG, metal, 144);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < 36; i++) {
    const o = -1.14 + i * .065, h = .1;
    for (const [x, z, rot] of [[MCU.x + o, MCU.z - MCU.s / 2 - .1, 0], [MCU.x + o, MCU.z + MCU.s / 2 + .1, 0], [MCU.x - MCU.s / 2 - .1, MCU.z + o, 1], [MCU.x + MCU.s / 2 + .1, MCU.z + o, 1]] as const) {
      Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot * Math.PI / 2); M4.compose(V.set(x, h, z), Q, S1); pins.setMatrixAt(k++, M4);
    }
  }
  board.add(pins);

  // transceiver SOIC-8, crystal, flash, SMD parts
  const xc = new THREE.Mesh(new RoundedBoxGeometry(1.05, .18, .6, 2, .03), epoxy(labelTex([["CAN FD", 40], ["XCVR 8M", 26]], 512, 292, "#121417", "#454a52")));
  xc.position.set(XCVR.x, .081 + .09, XCVR.z); board.add(xc);
  const xpins = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .04, .22), metal, 8); k = 0;
  for (let i = 0; i < 4; i++) for (const dz of [-.38, .38]) { M4.compose(V.set(XCVR.x - .4 + i * .27, .1, XCVR.z + dz), Q.identity(), S1); xpins.setMatrixAt(k++, M4); }
  board.add(xpins);
  const xtal = new THREE.Mesh(new RoundedBoxGeometry(.85, .2, .5, 3, .08), new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: .18 }));
  xtal.position.set(-1.3, .18, 2.35); board.add(xtal);
  const flash = new THREE.Mesh(new RoundedBoxGeometry(1.2, .12, 1.2, 2, .03), epoxy(labelTex([["QSPI 64M", 38]], 512, 512, "#121417", "#3a3f46")));
  flash.position.set(-3.6, .14, -1.8); board.add(flash);
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const caps = new THREE.InstancedMesh(new RoundedBoxGeometry(.24, .1, .13, 1, .02), new THREE.MeshStandardMaterial({ color: 0xa8916a, roughness: .55 }), 34);
  const ends = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .105, .135), metal, 68);
  for (let i = 0; i < 34; i++) {
    const ring = i < 20, a = (i / 20) * Math.PI * 2;
    const x = ring ? MCU.x + Math.cos(a) * 2.15 : -4.3 + rnd() * 3.6, z = ring ? MCU.z + Math.sin(a) * 2.0 : 0.9 + rnd() * 1.0;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ring ? -a : (rnd() > .5 ? Math.PI / 2 : 0));
    M4.compose(V.set(x, .13, z), q, S1); caps.setMatrixAt(i, M4);
    for (const s of [-1, 1]) { const off = new THREE.Vector3(.11 * s, 0, 0).applyQuaternion(q); M4.compose(V.set(x + off.x, .13, z + off.z), q, S1); ends.setMatrixAt(i * 2 + (s + 1) / 2, M4); }
  }
  board.add(caps, ends);

  // automotive connector J1
  const ribs = (() => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const c = cv.getContext("2d")!;
    c.fillStyle = "#2a2e34"; c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 32) { c.fillStyle = "#1d2025"; c.fillRect(x, 0, 10, 512); c.fillStyle = "#33383f"; c.fillRect(x + 10, 0, 3, 512); }
    c.fillStyle = "#8a929c"; c.font = MONO.replace("{S}", "44"); c.textAlign = "center"; c.fillText("J1 · 16-PIN", 256, 270);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const plastic = new THREE.MeshStandardMaterial({ color: 0xffffff, map: ribs, roughness: .7 });
  const conn = new THREE.Mesh(new RoundedBoxGeometry(1.35, 1.0, 3.5, 3, .1), plastic); conn.position.set(CONN.x + .1, .58, CONN.z); board.add(conn);
  const face = new THREE.Mesh(new RoundedBoxGeometry(.2, .72, 3.1, 2, .06), new THREE.MeshStandardMaterial({ color: 0x111316, roughness: .8 }));
  face.position.set(CONN.x + .72, .6, CONN.z); board.add(face);
  const latch = new THREE.Mesh(new RoundedBoxGeometry(.8, .16, .9, 2, .05), plastic); latch.position.set(CONN.x + .2, 1.14, CONN.z); board.add(latch);
  const cpins = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, .08, .08), metal, 16); k = 0;
  for (let i = 0; i < 8; i++) for (const dy of [.42, .76]) { M4.compose(V.set(CONN.x + .83, dy, CONN.z - 1.4 + i * .4), Q.identity(), S1); cpins.setMatrixAt(k++, M4); }
  board.add(cpins);

  /* ---------- cable + server ---------- */
  const cablePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(CONN.x + .85, .6, CONN.z), new THREE.Vector3(6.4, .35, .9), new THREE.Vector3(8.2, .2, .2),
    new THREE.Vector3(8.75, .45, -1.4), new THREE.Vector3(SERVER.x - 1.65, .55, SERVER.z + .2),
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cablePath, 80, .075, 12), new THREE.MeshPhysicalMaterial({ color: 0x15171a, roughness: .45, clearcoat: .4 }));
  scene.add(cable);
  const cableIdx = cable.geometry.index!.count;
  const alu = new THREE.MeshStandardMaterial({ color: 0xa4adb7, metalness: 1, roughness: .34 });
  const server = new THREE.Mesh(new RoundedBoxGeometry(3.3, 1.1, 2.5, 4, .12), alu); server.position.copy(SERVER); scene.add(server);
  const vents = (() => {
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 340; const c = cv.getContext("2d")!;
    c.fillStyle = "#1a1d21"; c.fillRect(0, 0, 1024, 340);
    for (let y = 40; y < 300; y += 26) for (let x = 40; x < 700; x += 30) { c.fillStyle = "#07080a"; c.beginPath(); c.roundRect(x, y, 20, 14, 4); c.fill(); }
    c.fillStyle = "#3a4048"; c.font = MONO.replace("{S}", "34"); c.fillText("PI-5 · 15 SERVICES", 735, 80);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(3.0, .9), new THREE.MeshStandardMaterial({ map: vents, metalness: .6, roughness: .5 }));
  front.position.set(SERVER.x, SERVER.y, SERVER.z + 1.255); scene.add(front);
  const ledMats: THREE.MeshBasicMaterial[] = [], ledMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x5fd39a }); ledMats.push(mat);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), mat); led.position.set(SERVER.x + 1.05 + i * .16, SERVER.y - .25, SERVER.z + 1.27); scene.add(led); ledMeshes.push(led);
  }

  /* ---------- answer card: tokens assemble from the server ---------- */
  const CARD = new THREE.Vector3(SERVER.x - .2, 3.55, SERVER.z + .4);
  const cardW = 4.2, cardH = 2.1;
  const plate = new THREE.Mesh(new RoundedBoxGeometry(cardW, cardH, .06, 3, .05), new THREE.MeshPhysicalMaterial({ color: 0x070b12, roughness: .3, metalness: .1, clearcoat: 1, transparent: true, opacity: 0 }));
  plate.position.copy(CARD); scene.add(plate);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(cardW, cardH)), new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0 }));
  edge.position.copy(CARD).add(new THREE.Vector3(0, 0, .035)); scene.add(edge);
  const tokTargets: { p: THREE.Vector3; w: number; cite: boolean }[] = [];
  const lineW = [3.4, 3.1, 3.5, 2.2];
  lineW.forEach((lw, li) => {
    let x = -cardW / 2 + .3; const y = cardH / 2 - .45 - li * .38;
    while (x < -cardW / 2 + .3 + lw) { const w = .22 + rnd() * .5; tokTargets.push({ p: new THREE.Vector3(x + w / 2, y, .06).add(CARD), w, cite: false }); x += w + .08; }
    if (li === lineW.length - 1) tokTargets.push({ p: new THREE.Vector3(x + .2, y, .06).add(CARD), w: .3, cite: true });
  });
  const tokG = new RoundedBoxGeometry(1, .1, .04, 2, .02);
  const toks = new THREE.InstancedMesh(tokG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), tokTargets.length);
  tokTargets.forEach((t, i) => toks.setColorAt(i, t.cite ? ACC : new THREE.Color(0xdfe6ef)));
  scene.add(toks);
  const tokFrom = tokTargets.map(() => new THREE.Vector3(SERVER.x + (rnd() - .5) * 1.6, SERVER.y + .6, SERVER.z + (rnd() - .5) * 1.0));

  /* ---------- signal pulses along one composite route ---------- */
  const B = (x: number, z: number, y = .095) => new THREE.Vector3(x, y, z);
  const route = new THREE.CurvePath<THREE.Vector3>();
  const poly = [B(MCU.x + 1.48, .48), B(1.1, .48), B(1.45, .83), B(XCVR.x - .6, .83), B(XCVR.x + .6, .83), B(3.25, .83), B(3.5, CONN.z - .26), B(CONN.x - .6, CONN.z - .26), B(CONN.x + .85, CONN.z - .26, .6)];
  for (let i = 1; i < poly.length; i++) route.add(new THREE.LineCurve3(poly[i - 1], poly[i]));
  route.add(cablePath as unknown as THREE.Curve<THREE.Vector3>);
  route.add(new THREE.LineCurve3(new THREE.Vector3(SERVER.x - 1.65, .55, SERVER.z + .2), new THREE.Vector3(SERVER.x, SERVER.y + .56, SERVER.z)));
  route.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(SERVER.x, SERVER.y + .56, SERVER.z), new THREE.Vector3(SERVER.x, 2.4, SERVER.z + .2), CARD.clone().add(new THREE.Vector3(-1.2, -.5, .1))));
  const NP = 44;
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xe8f1ff });
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(.032, 10, 8), pulseMat, NP);
  const haloGeo = new THREE.BufferGeometry(); const haloPos = new Float32Array(NP * 3);
  haloGeo.setAttribute("position", new THREE.BufferAttribute(haloPos, 3));
  const halos = new THREE.Points(haloGeo, new THREE.PointsMaterial({ map: glowTex(), size: .42, color: ACC, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(pulses, halos);
  route.updateArcLengths();
  const cum = route.getCurveLengths(), total = route.getLength();
  const fBoard = cum[poly.length - 2] / total, fCable = cum[poly.length - 1] / total;   // route fractions: end of board, end of cable

  /* ---------- camera path: (progress, position, target) ---------- */
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const KF: [number, number[], number[]][] = [
    [0.00, [-5.0, 9.2, 14.2], [1.9, 0, 0.5]],
    [0.12, [-3.8, 7.6, 11.6], [1.0, 0, 0.2]],
    [0.33, [-0.6, 3.4, 2.9], [-1.3, .15, -0.3]],
    [0.46, [3.4, 3.6, 7.8], [6.6, .4, -0.8]],
    [0.66, [8.0, 4.6, 8.8], [8.6, .6, -1.2]],
    [0.86, [9.2, 5.2, 7.6], [CARD.x, CARD.y - .3, CARD.z]],
    [1.00, [9.6, 5.0, 7.0], [CARD.x, CARD.y - .2, CARD.z]],
  ];
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3(), tgt = new THREE.Vector3();
  // portrait frames open on a centred, higher shot of the whole board
  const KFP: typeof KF = KF.map(([q, a, b], i) => i < 2 ? [q, i ? [-1.2, 9.0, 10.5] : [-1.8, 11.5, 12.5], [0.3, 0, 0.4]] : [q, a, b]);
  function placeCamera(p: number, t: number) {
    const K = camera.aspect < 1 ? KFP : KF;
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const [p0, a0, b0] = K[i], [p1, a1, b1] = K[i + 1];
    const u = smooth(clamp((p - p0) / (p1 - p0)));
    vA.fromArray(a0); vB.fromArray(a1); tA.fromArray(b0); tB.fromArray(b1);
    camera.position.lerpVectors(vA, vB, u); tgt.lerpVectors(tA, tB, u);
    // slow cinematic drift
    camera.position.x += Math.sin(t * .18) * .22; camera.position.y += Math.sin(t * .13) * .1;
    // narrow (portrait) frames: back off so the subject still fits
    const aspect = camera.aspect; if (aspect < 1.35) camera.position.sub(tgt).multiplyScalar(clamp(1.35 / aspect, 1, 1.9)).add(tgt);
    camera.lookAt(tgt);
  }

  /* ---------- frame ---------- */
  let w = 0, h = 0;
  function resize() {
    const r = o.stage.getBoundingClientRect(); w = Math.round(r.width); h = Math.round(r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // wide screens: push the subject towards the side opposite the captions
    if (w > 900 && camera.aspect > 1.2) camera.setViewOffset(w, h, (o.rtl ? 1 : -1) * w * .2, 0, w, h);
    else if (camera.aspect < 1) camera.setViewOffset(w, h, 0, h * .16, w, h);   // portrait: subject up, captions below
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(o.stage);

  let visible = true, running = false, ready = false, p = poster ? +poster[1] : o.progress(), last = performance.now(), slow = 0, t0 = performance.now();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "100px" });
  io.observe(o.stage);

  function frame(now: number) {
    if (!visible && !poster) { running = false; return; }
    const dt = Math.min(64, now - last); last = now;
    const t = poster ? 0 : (now - t0) / 1000;
    const target = poster ? p : o.progress();
    p += (target - p) * (poster ? 1 : 1 - Math.pow(.0008, dt / 1000));   // critically damped feel, frame-rate independent
    placeCamera(p, t);

    // chapter states
    const c1 = smooth(clamp((p - .2) / .14));                    // lid fades, die shows
    lidMat.opacity = 1 - c1 * .9; lidMat.depthWrite = lidMat.opacity > .5;
    const c3 = clamp((p - .7) / .22);                             // tokens assemble
    (plate.material as THREE.MeshPhysicalMaterial).opacity = smooth(clamp((p - .66) / .12)) * .92;
    (edge.material as THREE.LineBasicMaterial).opacity = smooth(clamp((p - .72) / .12)) * .7;
    tokTargets.forEach((tk, i) => {
      const u = smooth(clamp((c3 * 1.4 - i / tokTargets.length * .4)));
      V.lerpVectors(tokFrom[i], tk.p, u); V.y += Math.sin(u * Math.PI) * .5;
      M4.compose(V, Q.identity(), new THREE.Vector3(Math.max(.001, tk.w * u), u > .001 ? 1 : .001, 1)); toks.setMatrixAt(i, M4);
    });
    toks.instanceMatrix.needsUpdate = true;
    const reveal = clamp((p - .36) / .2);
    cable.geometry.setDrawRange(0, Math.floor(cableIdx * smooth(reveal) / 6) * 6);
    const showSrv = p > .4; server.visible = front.visible = showSrv; ledMeshes.forEach((m) => (m.visible = showSrv));
    ledMats.forEach((m, i) => m.color.setHex(Math.sin(t * 3 + i * 1.7) > .6 ? 0x9df5c4 : 0x2f8f60));

    // pulses: flow along the route, density follows the chapter
    const flow = (t * .06 + p * .5) % 1;
    for (let i = 0; i < NP; i++) {
      let u = (i / NP + flow) % 1;
      // pulses only travel where the story has reached: board → grown part of the cable → server → answer
      const lim = p < .36 ? fBoard : p < .7 ? fBoard + (fCable - fBoard) * smooth(reveal) : 1;
      u = u * lim;
      route.getPointAt(u, V);
      M4.compose(V, Q.identity(), S1); pulses.setMatrixAt(i, M4); haloPos.set([V.x, V.y, V.z], i * 3);
    }
    pulses.instanceMatrix.needsUpdate = true; haloGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    if (!ready) { ready = true; o.onReady(); if (poster) { (window as any).__ecuDone = true; } }

    // adaptive resolution: sustained slow frames lower the pixel ratio once or twice
    if (!poster) { slow = dt > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - .35); renderer.setPixelRatio(dpr); resize(); slow = 0; } }
    if (poster) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  start();
}
