import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NormalBlending,
  Object3D,
  PerspectiveCamera,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

const LOOP = 9.0;
const X = [-6.4, -3.2, 0.0, 3.2, 6.4];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);
const ramp = (t, t0, d) => smooth(clamp((t - t0) / d));
const shortestAngle = (a) => {
  let d = ((a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

const yieldStep = () =>
  new Promise((resolve) => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(() => resolve(), { timeout: 50 });
    } else {
      requestAnimationFrame(() => resolve());
    }
  });

const pushSeg = (out, ax, ay, az, bx, by, bz) => {
  out.push(ax, ay, az, bx, by, bz);
};

const pushBoxLines = (out, cx, cy, cz, sx, sy, sz) => {
  const hx = sx * 0.5;
  const hy = sy * 0.5;
  const hz = sz * 0.5;
  const x0 = cx - hx, x1 = cx + hx;
  const y0 = cy - hy, y1 = cy + hy;
  const z0 = cz - hz, z1 = cz + hz;
  pushSeg(out, x0, y0, z0, x1, y0, z0);
  pushSeg(out, x1, y0, z0, x1, y0, z1);
  pushSeg(out, x1, y0, z1, x0, y0, z1);
  pushSeg(out, x0, y0, z1, x0, y0, z0);
  pushSeg(out, x0, y1, z0, x1, y1, z0);
  pushSeg(out, x1, y1, z0, x1, y1, z1);
  pushSeg(out, x1, y1, z1, x0, y1, z1);
  pushSeg(out, x0, y1, z1, x0, y1, z0);
  pushSeg(out, x0, y0, z0, x0, y1, z0);
  pushSeg(out, x1, y0, z0, x1, y1, z0);
  pushSeg(out, x1, y0, z1, x1, y1, z1);
  pushSeg(out, x0, y0, z1, x0, y1, z1);
};

function mergeIndexedGeoms(geoms) {
  let vertTotal = 0;
  let idxTotal = 0;
  for (const g of geoms) {
    vertTotal += g.attributes.position.count;
    idxTotal += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(vertTotal * 3);
  const norm = new Float32Array(vertTotal * 3);
  const idx = new Uint32Array(idxTotal);
  let vOff = 0;
  let iOff = 0;
  for (const g of geoms) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    pos.set(p, vOff * 3);
    norm.set(n, vOff * 3);
    if (g.index) {
      const gi = g.index.array;
      for (let i = 0; i < gi.length; i++) idx[iOff + i] = gi[i] + vOff;
      iOff += gi.length;
    } else {
      const count = g.attributes.position.count;
      for (let i = 0; i < count; i++) idx[iOff + i] = vOff + i;
      iOff += count;
    }
    vOff += g.attributes.position.count;
    g.dispose();
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new Float32BufferAttribute(norm, 3));
  out.setIndex(Array.from(idx));
  return out;
}

const GLOW_VERT = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uPixelRatio / max(-mv.z, 0.6), 2.0, 92.0);
  }
`;

const GLOW_FRAG = `
  uniform float uLightMode;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = dot(p, p) * 4.0;
    if (d > 1.0) discard;
    float core = exp(-d * 5.0);
    float halo = pow(1.0 - d, 2.2) * 0.44;
    float a = (core + halo) * vAlpha;
    vec3 col = mix(vColor, vColor * 0.82, uLightMode * 0.45);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`;

function readTheme() {
  const root = document.documentElement;
  const light = root.dataset.theme === "light";
  const cs = getComputedStyle(root);
  const pick = (name, fallback) => {
    const raw = cs.getPropertyValue(name).trim();
    const c = new Color();
    if (raw) {
      try {
        c.set(raw);
        return c;
      } catch {
        // Fallback hex below
      }
    }
    c.set(fallback);
    return c;
  };
  return {
    light,
    accent: pick("--accent", light ? "#c85a17" : "#f5b83f"),
    ai: pick("--ai", light ? "#0d8a9c" : "#4fd1ff"),
    live: pick("--live", light ? "#1f8f5f" : "#45e08f"),
    fg: pick("--fg", light ? "#1f1d19" : "#e6edf3"),
    muted: pick("--muted", light ? "#7c7260" : "#5e7285"),
    bg: pick("--bg", light ? "#f3ebd9" : "#0b1118"),
  };
}

function toSpherical(pos, target) {
  const dx = pos.x - target.x;
  const dy = pos.y - target.y;
  const dz = pos.z - target.z;
  const r = Math.max(0.001, Math.hypot(dx, dy, dz));
  return {
    r,
    theta: Math.atan2(dx, dz),
    phi: clamp(Math.acos(clamp(dy / r, -1, 1)), 0.22, Math.PI * 0.47),
  };
}

export function initD3() {
  const stage = document.getElementById("d3-stage");
  const canvas = document.getElementById("d3-canvas");
  if (!stage || !canvas) return;

  let stages = [];
  try {
    stages = JSON.parse(stage.dataset.stages || "[]");
  } catch {
    stages = [];
  }

  const nativeDpr = window.devicePixelRatio || 1;
  let currentDpr = Math.min(nativeDpr, 1.5);

  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: nativeDpr <= 1,
      alpha: true,
      depth: true,
      stencil: false,
      powerPreference: "high-performance",
    });
  } catch {
    canvas.hidden = true;
    const still = document.getElementById("d3-still");
    const note = document.getElementById("d3-note");
    if (still) { if (still.dataset.src) still.src = still.dataset.src; still.hidden = false; }   // fallback picture loads only when WebGL fails
    if (note) note.hidden = false;
    return;
  }

  renderer.setPixelRatio(currentDpr);
  canvas.style.touchAction = "none";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = new URLSearchParams(location.search);
  const fixedT = q.has("t") && !Number.isNaN(Number(q.get("t"))) ? Number(q.get("t")) : null;

  let disposed = false;
  let ready = false;
  let theme = readTheme();

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 16 / 9, 0.1, 110);

  const hemi = new HemisphereLight(0xe6f0ff, 0x101820, 1.05);
  const keyLight = new DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(7, 14, 10);
  const rimLight = new DirectionalLight(0x7fd8ff, 0.55);
  rimLight.position.set(-7, 6, -9);
  scene.add(hemi, keyLight, rimLight);

  // Shared lightweight materials (updated in place on theme changes)
  const M = {
    rail: new MeshLambertMaterial(),
    plinth: new MeshLambertMaterial(),
    body: new MeshLambertMaterial(),
    metal: new MeshLambertMaterial(),
    pipe: new MeshLambertMaterial(),
    acc: new MeshLambertMaterial({ emissiveIntensity: 0.45 }),
    ai: new MeshLambertMaterial({ emissiveIntensity: 0.4 }),
    live: new MeshLambertMaterial({ emissiveIntensity: 0.45 }),
    die: new MeshLambertMaterial({ emissiveIntensity: 0.55 }),
    gate: new MeshLambertMaterial({ emissiveIntensity: 0.38 }),
    wireH: new MeshBasicMaterial(),
    wireL: new MeshBasicMaterial(),
    screenTint: new MeshBasicMaterial({ transparent: true, opacity: 0.14, depthWrite: false }),
    instColor: new MeshLambertMaterial({ color: 0xffffff, emissiveIntensity: 0.22 }),
    instBasic: new MeshBasicMaterial({ color: 0xffffff }),
    lineMuted: new LineBasicMaterial({ transparent: true, opacity: 0.34 }),
    lineAcc: new LineBasicMaterial({ transparent: true, opacity: 0.62 }),
    lineAi: new LineBasicMaterial({ transparent: true, opacity: 0.55 }),
    lineLive: new LineBasicMaterial({ transparent: true, opacity: 0.72 }),
  };

  const particleMat = new ShaderMaterial({
    vertexShader: GLOW_VERT,
    fragmentShader: GLOW_FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uPixelRatio: { value: currentDpr },
      uLightMode: { value: 0 },
    },
  });

  // Camera orbit state (lightweight custom damped spherical orbit)
  const PRESETS = {
    iso: { pos: new Vector3(0.3, 4.9, 14.8), target: new Vector3(0, -0.85, 0) },
    top: { pos: new Vector3(0.0, 15.6, 3.2), target: new Vector3(0, 0.0, 0) },
    low: { pos: new Vector3(-3.8, 2.2, 12.6), target: new Vector3(0.3, 0.25, 0) },
  };
  const initSph = toSpherical(PRESETS.iso.pos, PRESETS.iso.target);
  const camState = {
    r: initSph.r,
    theta: initSph.theta,
    phi: initSph.phi,
    tr: initSph.r,
    tTheta: initSph.theta,
    tPhi: initSph.phi,
    target: PRESETS.iso.target.clone(),
    tTarget: PRESETS.iso.target.clone(),
  };
  let autoOrbit = !reduce && fixedT === null;
  let orbitClock = 0;

  const syncCamera = () => {
    const sinPhi = Math.sin(camState.phi);
    camera.position.set(
      camState.target.x + camState.r * sinPhi * Math.sin(camState.theta),
      camState.target.y + camState.r * Math.cos(camState.phi),
      camState.target.z + camState.r * sinPhi * Math.cos(camState.theta)
    );
    camera.lookAt(camState.target);
  };
  syncCamera();

  const flyTo = (pos, target) => {
    const s = toSpherical(pos, target);
    camState.tr = clamp(s.r, 5.2, 24);
    camState.tTheta = camState.theta + shortestAngle(s.theta - camState.theta);
    camState.tPhi = s.phi;
    camState.tTarget.copy(target);
    requestWake();
  };

  const isCameraSettling = () =>
    Math.abs(camState.tr - camState.r) > 0.008 ||
    Math.abs(camState.tTheta - camState.theta) > 0.0015 ||
    Math.abs(camState.tPhi - camState.phi) > 0.0015 ||
    camState.tTarget.distanceToSquared(camState.target) > 0.0002;

  // Stage handles populated incrementally
  const hitBoxes = [];
  const conduits = [];
  let bitMesh;
  let mcuReticle;
  let vecMesh;
  let agentGroup;
  let agentNodesMesh;
  let gateTop;
  let gateBot;
  let gateRing;
  let cardsMesh;
  let barsMesh;
  let answerHalo;
  let partPosAttr;
  let partColAttr;
  let partSizeAttr;
  let partAlphaAttr;

  // Stage 01 CAN FD frame specification (arbitration slow -> BRS -> data fast)
  const ARB_BITS = [1, 0, 1, 1, 0, 1, 0, 1];
  const DATA_BITS = [1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0];
  const frameBits = [];
  let frameLen = 0;
  for (const b of ARB_BITS) {
    frameBits.push({ offset: frameLen, width: 0.11, dom: b, fast: false });
    frameLen += 0.145;
  }
  frameLen += 0.05;
  for (const b of DATA_BITS) {
    frameBits.push({ offset: frameLen, width: 0.048, dom: b, fast: true });
    frameLen += 0.068;
  }
  frameLen += 0.22;

  // Stage 03 Vector matrix cells (4x4x2 = 32 cells)
  const vecCells = [];
  for (let z = 0; z < 2; z++) {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const hot = (x + y * 2 + z) % 4 === 0 || (x === 2 && y === 2);
        const topHit = x === 2 && y === 2 && z === 1;
        vecCells.push({
          x: (x - 1.5) * 0.42,
          y: -0.58 + y * 0.36,
          z: (z - 0.5) * 0.52,
          hot,
          topHit,
          phase: x * 0.55 + y * 0.4 + z * 0.9,
        });
      }
    }
  }

  // Stage 04 Neural core nodes (12 bounded nodes inside guard ring)
  const agentNodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 12; i++) {
    const yy = 1 - (i / 11) * 2;
    const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
    const th = golden * i;
    agentNodes.push(new Vector3(Math.cos(th) * rr * 0.52, yy * 0.48, Math.sin(th) * rr * 0.52));
  }

  // Pipeline particle pool (72 traveling packets + 12 anchor glow halos = 84 points in 1 draw call)
  const FLOW_COUNT = 72;
  const HALO_COUNT = 12;
  const TOTAL_PTS = FLOW_COUNT + HALO_COUNT;
  const flowSeeds = [];
  for (let i = 0; i < FLOW_COUNT; i++) {
    flowSeeds.push({
      seg: i % 4,
      phase: (Math.floor(i / 4) / (FLOW_COUNT / 4)) % 1,
      jitter: ((i * 0.6180339) % 1) - 0.5,
      size: 38 + (i % 4) * 10,
    });
  }

  const tmpObj = new Object3D();
  const tmpCol = new Color();
  const tmpV = new Vector3();

  // DOM bindings & observers
  const labelEls = Array.from(document.querySelectorAll("#d3-labels .lab"));
  labelEls.forEach((el) => {
    el.style.left = "0px";
    el.style.top = "0px";
    el.style.willChange = "transform";
  });

  const camButtons = Array.from(document.querySelectorAll("[data-d3-cam]"));
  const orbitBtn = camButtons.find((b) => b.getAttribute("data-d3-cam") === "orbit") || null;
  const focusCards = Array.from(document.querySelectorAll("[data-d3-focus]"));
  const tip = document.getElementById("d3-tip");
  const tipTitle = tip ? tip.querySelector("b") : null;
  const tipDesc = tip ? tip.querySelector("span") : null;

  const syncOrbitButton = () => {
    if (orbitBtn) orbitBtn.classList.toggle("active", autoOrbit);
  };
  syncOrbitButton();

  let stageW = 960;
  let stageH = 540;
  let inView = true;
  let docVisible = !document.hidden;
  let rafId = 0;
  let elapsed = fixedT !== null ? fixedT : (reduce ? 6.4 : 0);
  let lastNow = 0;
  let qualityLevel = 0;
  let frameTimeSum = 0;
  let frameSamples = 0;
  let frameParity = 0;

  const updateLabels = () => {
    for (let i = 0; i < labelEls.length && i < X.length; i++) {
      const el = labelEls[i];
      tmpV.set(X[i], -1.34, 1.48).project(camera);
      const behind = tmpV.z > 1 || tmpV.z < -1;
      if (behind) {
        el.style.opacity = "0";
        el.style.visibility = "hidden";
      } else {
        const px = (tmpV.x * 0.5 + 0.5) * stageW;
        const py = (-tmpV.y * 0.5 + 0.5) * stageH;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = "1";
        el.style.visibility = "visible";
      }
    }
  };

  const updateScene = (t, dt) => {
    const fadeOut = fixedT !== null || reduce ? 1 : 1 - ramp(t, 8.35, 0.55);

    // 01 CAN FD differential pulses
    const busX0 = X[0] - 0.96;
    const busX1 = X[0] + 0.96;
    const scroll = (t * 0.56) % frameLen;
    for (let i = 0; i < frameBits.length; i++) {
      const sp = frameBits[i];
      const x = busX0 + ((sp.offset + scroll) % frameLen) - 0.16;
      const inside = x >= busX0 && x <= busX1;
      const edge = inside ? Math.min(1, (x - busX0) / 0.16, (busX1 - x) / 0.16) : 0;
      if (!inside || edge <= 0.01) {
        tmpObj.scale.set(0, 0, 0);
        tmpObj.position.set(X[0], 0.05, 0);
        tmpObj.updateMatrix();
        bitMesh.setMatrixAt(i * 2, tmpObj.matrix);
        bitMesh.setMatrixAt(i * 2 + 1, tmpObj.matrix);
        continue;
      }
      const swing = sp.dom ? 0.24 : 0.055;
      const bh = sp.dom ? 0.055 : 0.028;
      tmpObj.rotation.set(0, 0, 0);
      tmpObj.scale.set(sp.width * edge, bh, 0.045);

      tmpObj.position.set(x, 0.12 + swing, 0.12);
      tmpObj.updateMatrix();
      bitMesh.setMatrixAt(i * 2, tmpObj.matrix);
      bitMesh.setColorAt(i * 2, sp.dom ? theme.accent : theme.muted);

      tmpObj.position.set(x, 0.12 - swing, -0.12);
      tmpObj.updateMatrix();
      bitMesh.setMatrixAt(i * 2 + 1, tmpObj.matrix);
      bitMesh.setColorAt(i * 2 + 1, sp.dom ? theme.ai : theme.muted);
    }
    bitMesh.instanceMatrix.needsUpdate = true;
    if (bitMesh.instanceColor) bitMesh.instanceColor.needsUpdate = true;

    // 02 MCU silicon die activity + timing reticle
    const mcuAct = ramp(t, 1.0, 0.7) * fadeOut;
    M.die.emissiveIntensity = (theme.light ? 0.25 : 0.42) + mcuAct * (theme.light ? 0.35 : 0.65);
    if (!reduce && fixedT === null) mcuReticle.rotation.y += dt * 0.55;

    // 03 Vector matrix (embedding grid retrieval wave)
    const vecWave = ramp(t, 2.5, 0.9) * fadeOut;
    const baseCell = tmpCol.copy(theme.bg).lerp(theme.fg, theme.light ? 0.22 : 0.16).clone();
    for (let i = 0; i < vecCells.length; i++) {
      const c = vecCells[i];
      const act = c.hot ? vecWave : vecWave * 0.22;
      const lift = c.hot ? act * 0.14 + Math.sin(t * 2.2 + c.phase) * 0.025 * act : 0;
      const scale = c.hot ? 0.88 + act * 0.26 : 0.78;
      tmpObj.position.set(X[2] + c.x, 0.18 + c.y + lift, c.z);
      tmpObj.rotation.set(0, 0, 0);
      tmpObj.scale.set(scale, scale, scale);
      tmpObj.updateMatrix();
      vecMesh.setMatrixAt(i, tmpObj.matrix);

      if (c.topHit) {
        tmpCol.copy(baseCell).lerp(theme.accent, 0.35 + act * 0.65);
      } else if (c.hot) {
        tmpCol.copy(baseCell).lerp(theme.ai, 0.25 + act * 0.75);
      } else {
        tmpCol.copy(baseCell);
      }
      vecMesh.setColorAt(i, tmpCol);
    }
    vecMesh.instanceMatrix.needsUpdate = true;
    if (vecMesh.instanceColor) vecMesh.instanceColor.needsUpdate = true;

    // 04 Bounded / Guarded Neural Agent (cage opens gate only during verified emit window)
    const coreEval = ramp(t, 4.1, 0.8) * fadeOut;
    const gateOpen = ramp(t, 5.4, 0.45) * (1 - ramp(t, 7.6, 0.45));
    if (!reduce && fixedT === null) {
      agentGroup.rotation.y = Math.sin(t * 0.7) * 0.32;
    } else {
      agentGroup.rotation.y = 0.22;
    }
    // Physical iris gate jaws swing open on +X exit side
    gateTop.rotation.z = 0.22 + gateOpen * 0.62;
    gateBot.rotation.z = -0.22 - gateOpen * 0.62;
    M.gate.color.copy(theme.accent).lerp(theme.live, gateOpen);
    M.gate.emissive.copy(M.gate.color);
    M.gate.emissiveIntensity = (theme.light ? 0.2 : 0.35) + gateOpen * 0.45;
    gateRing.rotation.x = Math.PI * 0.5 + Math.sin(t * 0.9) * 0.16;

    for (let i = 0; i < agentNodes.length; i++) {
      const p = agentNodes[i];
      const pulse = 0.85 + 0.32 * coreEval * (0.5 + 0.5 * Math.sin(t * 3.4 + i));
      tmpObj.position.copy(p);
      tmpObj.rotation.set(0, t * 0.4 + i, 0);
      tmpObj.scale.setScalar(pulse);
      tmpObj.updateMatrix();
      agentNodesMesh.setMatrixAt(i, tmpObj.matrix);
      tmpCol.copy(theme.ai).lerp(gateOpen > 0.3 ? theme.live : theme.accent, 0.2 + coreEval * 0.65);
      agentNodesMesh.setColorAt(i, tmpCol);
    }
    agentNodesMesh.instanceMatrix.needsUpdate = true;
    if (agentNodesMesh.instanceColor) agentNodesMesh.instanceColor.needsUpdate = true;

    // 05 Sourced answer (stack of 3 cards + progressive text/citation bars)
    const ansAct = ramp(t, 6.0, 0.7) * fadeOut;
    const cardBase = tmpCol.copy(theme.bg).lerp(theme.fg, theme.light ? 0.14 : 0.11).clone();
    for (let i = 0; i < 3; i++) {
      const spread = ansAct * 0.08 * i;
      tmpObj.position.set(X[4] + i * 0.12, 0.26 - i * 0.09 + Math.sin(t * 1.4) * 0.02, -i * 0.26 - spread);
      tmpObj.rotation.set(0, -0.24, 0);
      tmpObj.scale.set(1, 1, 1);
      tmpObj.updateMatrix();
      cardsMesh.setMatrixAt(i, tmpObj.matrix);
      tmpCol.copy(cardBase).lerp(i === 0 ? theme.ai : theme.muted, i === 0 ? 0.16 + ansAct * 0.16 : 0.12);
      cardsMesh.setColorAt(i, tmpCol);
    }
    cardsMesh.instanceMatrix.needsUpdate = true;
    if (cardsMesh.instanceColor) cardsMesh.instanceColor.needsUpdate = true;

    const barWidths = [1.05, 0.86, 0.94, 0.66, 0.42, 0.42];
    for (let i = 0; i < barWidths.length; i++) {
      const isCite = i >= 4;
      const reveal = ramp(t, (isCite ? 6.6 : 6.1) + (i % 4) * 0.16, 0.38) * fadeOut;
      const w = barWidths[i] * (0.25 + 0.75 * reveal);
      const localX = isCite ? -0.32 + (i - 4) * 0.56 : -0.52 + w * 0.5;
      const localY = isCite ? -0.48 : 0.56 - i * 0.22;
      const cosR = Math.cos(-0.24);
      const sinR = Math.sin(-0.24);
      const lz = 0.065;
      tmpObj.position.set(
        X[4] + localX * cosR + lz * sinR,
        0.26 + localY + Math.sin(t * 1.4) * 0.02,
        -localX * sinR + lz * cosR
      );
      tmpObj.rotation.set(0, -0.24, 0);
      tmpObj.scale.set(w, isCite ? 0.15 : 0.062, 0.03);
      tmpObj.updateMatrix();
      barsMesh.setMatrixAt(i, tmpObj.matrix);
      if (isCite) {
        barsMesh.setColorAt(i, i === 4 ? theme.accent : theme.live);
      } else {
        tmpCol.copy(theme.muted).lerp(i === 0 ? theme.ai : theme.fg, 0.35 + reveal * 0.5);
        barsMesh.setColorAt(i, tmpCol);
      }
    }
    barsMesh.instanceMatrix.needsUpdate = true;
    if (barsMesh.instanceColor) barsMesh.instanceColor.needsUpdate = true;
    answerHalo.rotation.z = t * 0.4;
    M.lineLive.opacity = (theme.light ? 0.5 : 0.65) * (0.35 + ansAct * 0.65);

    // Pipeline flowing particles (9 s loop; segment 3->4 gated by Stage 04 guard gate!)
    const lightMul = theme.light ? 0.65 : 0.9;
    for (let i = 0; i < FLOW_COUNT; i++) {
      const fs = flowSeeds[i];
      const u = (fs.phase + (t / LOOP) * 2.0) % 1;
      const curve = conduits[fs.seg];
      let alpha = Math.sin(u * Math.PI) * lightMul;

      if (fs.seg === 3) {
        // Only emit across Stage 04 -> Stage 05 when the guard gate opens
        if (gateOpen < 0.08) {
          const ang = t * 2.2 + i * 0.9;
          partPosAttr.setXYZ(
            i,
            X[3] + Math.cos(ang) * 0.58,
            0.22 + Math.sin(ang * 1.3) * 0.32,
            Math.sin(ang) * 0.58
          );
          partColAttr.setXYZ(i, theme.accent.r, theme.accent.g, theme.accent.b);
          partSizeAttr.setX(i, 36);
          partAlphaAttr.setX(i, 0.55 * lightMul * coreEval);
          continue;
        }
        alpha *= gateOpen;
      }

      curve.getPoint(u, tmpV);
      partPosAttr.setXYZ(
        i,
        tmpV.x,
        tmpV.y + fs.jitter * 0.08,
        tmpV.z + fs.jitter * 0.14
      );
      const col = fs.seg === 0 ? theme.accent : fs.seg === 1 ? theme.accent : fs.seg === 2 ? theme.ai : theme.live;
      if (fs.seg === 1) {
        tmpCol.copy(theme.accent).lerp(theme.ai, u);
        partColAttr.setXYZ(i, tmpCol.r, tmpCol.g, tmpCol.b);
      } else {
        partColAttr.setXYZ(i, col.r, col.g, col.b);
      }
      partSizeAttr.setX(i, fs.size);
      partAlphaAttr.setX(i, alpha);
    }

    // Localized soft glow halos (bloom replacement)
    const setHalo = (idx, x, y, z, col, size, alpha) => {
      const slot = FLOW_COUNT + idx;
      partPosAttr.setXYZ(slot, x, y, z);
      partColAttr.setXYZ(slot, col.r, col.g, col.b);
      partSizeAttr.setX(slot, size);
      partAlphaAttr.setX(slot, alpha * lightMul);
    };
    setHalo(0, X[0] - 0.12, 0.12, 0.12, theme.accent, 130, 0.45);
    setHalo(1, X[1], -0.48, 0, theme.accent, 170, 0.4 + mcuAct * 0.45);
    setHalo(2, X[2] + 0.21, 0.34, 0.26, theme.accent, 140, 0.3 + vecWave * 0.45);
    setHalo(3, X[2] - 0.21, 0.05, -0.26, theme.ai, 140, 0.3 + vecWave * 0.42);
    setHalo(4, X[3], 0.22, 0, gateOpen > 0.3 ? theme.live : theme.ai, 185, 0.35 + coreEval * 0.45);
    setHalo(5, X[3] + 0.85, 0.22, 0, theme.live, 150, gateOpen * 0.72);
    setHalo(6, X[4] - 0.25, -0.22, 0.12, theme.accent, 125, ansAct * 0.55);
    setHalo(7, X[4] + 0.28, -0.22, 0.02, theme.live, 135, ansAct * 0.65);
    for (let h = 8; h < HALO_COUNT; h++) {
      partAlphaAttr.setX(FLOW_COUNT + h, 0);
    }

    partPosAttr.needsUpdate = true;
    partColAttr.needsUpdate = true;
    partSizeAttr.needsUpdate = true;
    partAlphaAttr.needsUpdate = true;
  };

  const applyTheme = () => {
    theme = readTheme();
    const { light, accent, ai, live, fg, muted, bg } = theme;
    const railCol = bg.clone().lerp(fg, light ? 0.09 : 0.08);
    const plinthCol = bg.clone().lerp(fg, light ? 0.15 : 0.12);
    const bodyCol = bg.clone().lerp(fg, light ? 0.2 : 0.16);
    const metalCol = bg.clone().lerp(fg, light ? 0.45 : 0.56);

    M.rail.color.copy(railCol);
    M.plinth.color.copy(plinthCol);
    M.body.color.copy(bodyCol);
    M.metal.color.copy(metalCol);
    M.pipe.color.copy(muted);
    M.acc.color.copy(accent);
    M.acc.emissive.copy(accent);
    M.ai.color.copy(ai);
    M.ai.emissive.copy(ai);
    M.live.color.copy(live);
    M.live.emissive.copy(live);
    M.die.color.copy(accent);
    M.die.emissive.copy(accent);
    M.gate.color.copy(accent);
    M.gate.emissive.copy(accent);
    M.wireH.color.copy(accent);
    M.wireL.color.copy(ai);
    M.screenTint.color.copy(light ? muted : ai);
    M.screenTint.opacity = light ? 0.12 : 0.11;

    M.lineMuted.color.copy(muted);
    M.lineMuted.opacity = light ? 0.36 : 0.32;
    M.lineAcc.color.copy(accent);
    M.lineAcc.opacity = light ? 0.68 : 0.58;
    M.lineAi.color.copy(ai);
    M.lineAi.opacity = light ? 0.6 : 0.52;
    M.lineLive.color.copy(live);

    hemi.color.setHex(light ? 0xfff8ec : 0xe4f0ff);
    hemi.groundColor.setHex(light ? 0xd9cdb6 : 0x0c141d);
    hemi.intensity = light ? 1.25 : 1.02;
    rimLight.color.copy(ai);

    const blend = light ? NormalBlending : AdditiveBlending;
    particleMat.uniforms.uLightMode.value = light ? 1 : 0;
    if (particleMat.blending !== blend) {
      particleMat.blending = blend;
      particleMat.needsUpdate = true;
    }

    if (ready) {
      updateScene(fixedT !== null ? fixedT : elapsed, 0);
      renderOnce();
    }
  };

  const resize = () => {
    if (disposed) return;
    const r = stage.getBoundingClientRect();
    stageW = Math.max(300, Math.round(r.width));
    stageH = Math.max(240, Math.round(r.height));
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(stageW, stageH, false);
    particleMat.uniforms.uPixelRatio.value = currentDpr;
    camera.aspect = stageW / stageH;
    // keep the horizontal field of view of the 16:9 design (34° vertical) on any stage shape, so all 5 stages fit on phones too
    camera.fov = Math.min(62, (2 * Math.atan(Math.tan((34 * Math.PI) / 360) * (16 / 9) / camera.aspect) * 180) / Math.PI);
    camera.updateProjectionMatrix();
    if (ready) renderOnce();
  };

  const shouldAnimate = () => {
    if (disposed || !ready || !inView || !docVisible) return false;
    if (!reduce && fixedT === null) return true;
    return isCameraSettling() || pointers.size > 0;
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastNow = 0;
  };

  const requestWake = () => {
    if (disposed || !ready) return;
    if (shouldAnimate()) {
      if (!rafId) {
        lastNow = 0;
        rafId = requestAnimationFrame(tick);
      }
    } else if (inView && docVisible) {
      renderOnce();
    }
  };

  const renderOnce = () => {
    if (disposed || !ready || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (disposed) return;
      syncCamera();
      updateScene(fixedT !== null ? fixedT : elapsed, 0);
      renderer.render(scene, camera);
      updateLabels();
    });
  };

  const drawFrame = (dt) => {
    const damp = 1 - Math.exp(-dt * 7.5);
    if (autoOrbit && !reduce && fixedT === null) {
      orbitClock += dt;
      camState.tTheta = Math.sin(orbitClock * 0.24) * 0.34;
    }
    camState.r += (camState.tr - camState.r) * damp;
    camState.theta += (camState.tTheta - camState.theta) * damp;
    camState.phi += (camState.tPhi - camState.phi) * damp;
    camState.target.lerp(camState.tTarget, damp);
    syncCamera();

    if (!reduce && fixedT === null) {
      elapsed = (elapsed + dt) % LOOP;
    }
    updateScene(fixedT !== null ? fixedT : elapsed, dt);
    renderer.render(scene, camera);
    updateLabels();
  };

  const tick = (now) => {
    rafId = 0;
    if (!shouldAnimate()) {
      lastNow = 0;
      return;
    }

    if (lastNow > 0 && qualityLevel < 2) {
      const frameMs = now - lastNow;
      if (frameMs > 0 && frameMs < 250) {
        frameTimeSum += frameMs;
        frameSamples++;
        if (frameSamples >= 60) {
          const avg = frameTimeSum / frameSamples;
          frameTimeSum = 0;
          frameSamples = 0;
          if (avg > 22) {
            if (qualityLevel === 0 && currentDpr > 1) {
              currentDpr = 1;
              qualityLevel = 1;
              renderer.setPixelRatio(1);
              renderer.setSize(stageW, stageH, false);
              particleMat.uniforms.uPixelRatio.value = 1;
            } else {
              qualityLevel = 2;
            }
          }
        }
      }
    }

    const dt = lastNow > 0 ? Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000)) : 0.016;
    lastNow = now;

    if (qualityLevel === 2) {
      frameParity ^= 1;
      if (frameParity === 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }
    }

    drawFrame(qualityLevel === 2 ? Math.min(0.05, dt * 2) : dt);
    if (shouldAnimate()) rafId = requestAnimationFrame(tick);
  };

  // --- Lightweight Custom Orbit + Hover Picking ---
  const pointers = new Map();
  let lastPinchDist = 0;
  const ray = new Raycaster();
  const mouse = new Vector2();
  let hover = -1;

  const getPinchDist = () => {
    const pts = Array.from(pointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    if (pointers.size === 2) lastPinchDist = getPinchDist();
    autoOrbit = false;
    syncOrbitButton();
    canvas.style.cursor = "grabbing";
    if (tip) tip.hidden = true;
    requestWake();
  };

  const onPointerMove = (e) => {
    if (pointers.has(e.pointerId)) {
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;

      if (pointers.size === 1) {
        camState.tTheta -= dx * 0.0065;
        camState.tPhi = clamp(camState.tPhi - dy * 0.0055, 0.22, Math.PI * 0.47);
      } else if (pointers.size === 2) {
        const dist = getPinchDist();
        if (lastPinchDist > 0 && dist > 0) {
          camState.tr = clamp(camState.tr * (lastPinchDist / dist), 5.2, 24);
        }
        lastPinchDist = dist;
      }
      requestWake();
      return;
    }

    if (!ready) return;
    const r = canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(hitBoxes)[0];
    hover = hit ? hit.object.userData.i : -1;
    canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
    if (tip && hover >= 0 && stages[hover]) {
      tip.hidden = false;
      if (tipTitle) tipTitle.textContent = `${stages[hover].n} · ${stages[hover].name}`;
      if (tipDesc) tipDesc.textContent = stages[hover].desc;
      tip.style.left = `${Math.min(r.width - 290, Math.max(12, e.clientX - r.left + 16))}px`;
      tip.style.top = `${Math.max(12, e.clientY - r.top + 16)}px`;
    } else if (tip) {
      tip.hidden = true;
    }
  };

  const onPointerUp = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinchDist = 0;
    if (pointers.size === 0) canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
  };

  const onPointerLeave = () => {
    if (tip) tip.hidden = true;
    hover = -1;
  };

  const onWheel = (e) => {
    e.preventDefault();
    autoOrbit = false;
    syncOrbitButton();
    const factor = 1 + clamp(e.deltaY, -180, 180) * 0.0014;
    camState.tr = clamp(camState.tr * factor, 5.2, 24);
    requestWake();
  };

  const onDblClick = () => {
    if (hover >= 0 && stages[hover]?.href) location.href = stages[hover].href;
  };

  // --- Camera Preset Buttons & Stage Focus Cards ---
  const camHandlers = [];
  camButtons.forEach((btn) => {
    const handler = () => {
      const k = btn.getAttribute("data-d3-cam");
      if (k === "orbit") {
        autoOrbit = !autoOrbit;
        btn.classList.toggle("active", autoOrbit);
        if (autoOrbit) requestWake();
        return;
      }
      if (PRESETS[k]) {
        autoOrbit = false;
        syncOrbitButton();
        flyTo(PRESETS[k].pos, PRESETS[k].target);
        camButtons.forEach((b) => {
          if (b.getAttribute("data-d3-cam") !== "orbit") b.classList.toggle("active", b === btn);
        });
        focusCards.forEach((c) => c.classList.remove("active"));
      }
    };
    btn.addEventListener("click", handler);
    camHandlers.push([btn, "click", handler]);
  });

  const focusStage = (idx, card) => {
    if (Number.isNaN(idx) || idx < 0 || idx >= X.length) return;
    autoOrbit = false;
    syncOrbitButton();
    flyTo(new Vector3(X[idx] * 0.9 + 0.45, 2.35, 6.4), new Vector3(X[idx], 0.18, 0));
    focusCards.forEach((c) => c.classList.toggle("active", c === card));
  };

  const cardHandlers = [];
  focusCards.forEach((card) => {
    const idx = Number(card.getAttribute("data-d3-focus"));
    const onClick = () => focusStage(idx, card);
    const onKey = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        focusStage(idx, card);
      }
    };
    card.addEventListener("click", onClick);
    card.addEventListener("keydown", onKey);
    cardHandlers.push([card, "click", onClick], [card, "keydown", onKey]);
  });

  const onVisibility = () => {
    docVisible = !document.hidden;
    if (shouldAnimate()) requestWake();
    else stopLoop();
  };

  let resizeObs = null;
  let interObs = null;
  let mutObs = null;

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    resizeObs?.disconnect();
    interObs?.disconnect();
    mutObs?.disconnect();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("dblclick", onDblClick);
    document.removeEventListener("visibilitychange", onVisibility);
    for (const [el, ev, fn] of camHandlers) el.removeEventListener(ev, fn);
    for (const [el, ev, fn] of cardHandlers) el.removeEventListener(ev, fn);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) m.dispose();
      }
      if (typeof obj.dispose === "function") obj.dispose();
    });
    renderer.dispose();
  };
  window.addEventListener("pagehide", cleanup, { once: true });

  // --- Incremental Scene Build (< 50 ms main-thread slices) ---
  const build = async () => {
    // Step 1: Optical rail, 5 instanced plinths, merged conduits, merged HUD wireframes
    const rail = new Mesh(new BoxGeometry(16.6, 0.14, 2.9), M.rail);
    rail.position.y = -1.12;
    scene.add(rail);

    const plinths = new InstancedMesh(new BoxGeometry(2.24, 0.12, 2.24), M.plinth, 5);
    for (let i = 0; i < 5; i++) {
      tmpObj.position.set(X[i], -1.0, 0);
      tmpObj.rotation.set(0, 0, 0);
      tmpObj.scale.set(1, 1, 1);
      tmpObj.updateMatrix();
      plinths.setMatrixAt(i, tmpObj.matrix);
    }
    plinths.instanceMatrix.needsUpdate = true;
    scene.add(plinths);

    const conduitGeoms = [];
    for (let i = 0; i < 4; i++) {
      const a = new Vector3(X[i] + 1.08, -0.84, 0);
      const b = new Vector3(X[i + 1] - 1.08, -0.84, 0);
      const mid = a.clone().lerp(b, 0.5);
      mid.y = -0.56;
      const curve = new CatmullRomCurve3([a, mid, b]);
      conduits.push(curve);
      conduitGeoms.push(new TubeGeometry(curve, 18, 0.028, 6, false));
    }
    scene.add(new Mesh(mergeIndexedGeoms(conduitGeoms), M.pipe));

    // Merged muted graticule + rail + plinth outlines + stage cages
    const mutedLines = [];
    const accLines = [];
    const aiLines = [];
    for (let gx = -9; gx <= 9; gx += 1.5) {
      pushSeg(mutedLines, gx, -1.2, -5.0, gx, -1.2, 5.0);
    }
    for (let gz = -4.5; gz <= 4.5; gz += 1.5) {
      pushSeg(mutedLines, -9.5, -1.2, gz, 9.5, -1.2, gz);
    }
    pushBoxLines(mutedLines, 0, -1.12, 0, 16.62, 0.15, 2.92);
    for (let i = 0; i < 5; i++) {
      pushBoxLines(i < 2 ? accLines : aiLines, X[i], -1.0, 0, 2.26, 0.13, 2.26);
    }
    // Stage 01 scope aperture & BRS guide
    pushBoxLines(accLines, X[0], 0.12, 0, 2.18, 1.38, 0.08);
    pushSeg(mutedLines, X[0] - 0.12, -0.52, 0.05, X[0] - 0.12, 0.76, 0.05);
    // Stage 02 MCU package outline
    pushBoxLines(accLines, X[1], -0.42, 0, 1.56, 0.25, 1.56);
    // Stage 03 Vector tensor bounds
    pushBoxLines(aiLines, X[2], 0.16, 0, 1.88, 1.56, 1.18);

    const gMuted = new BufferGeometry();
    gMuted.setAttribute("position", new Float32BufferAttribute(mutedLines, 3));
    scene.add(new LineSegments(gMuted, M.lineMuted));

    const gAcc = new BufferGeometry();
    gAcc.setAttribute("position", new Float32BufferAttribute(accLines, 3));
    scene.add(new LineSegments(gAcc, M.lineAcc));

    const gAi = new BufferGeometry();
    gAi.setAttribute("position", new Float32BufferAttribute(aiLines, 3));
    scene.add(new LineSegments(gAi, M.lineAi));

    await yieldStep();
    if (disposed) return;

    // Step 2: Stage 01 (CAN FD differential pair) & Stage 02 (MCU / controller die)
    const ptsH = [];
    const ptsL = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const x = X[0] - 0.96 + u * 1.92;
      const tw = u * Math.PI * 5.0;
      ptsH.push(new Vector3(x, 0.12 + Math.sin(tw) * 0.065, Math.cos(tw) * 0.065));
      ptsL.push(new Vector3(x, 0.12 - Math.sin(tw) * 0.065, -Math.cos(tw) * 0.065));
    }
    scene.add(
      new Mesh(new TubeGeometry(new CatmullRomCurve3(ptsH), 32, 0.016, 6, false), M.wireH),
      new Mesh(new TubeGeometry(new CatmullRomCurve3(ptsL), 32, 0.016, 6, false), M.wireL)
    );
    const scopeBack = new Mesh(new BoxGeometry(2.12, 1.32, 0.02), M.screenTint);
    scopeBack.position.set(X[0], 0.12, -0.02);
    scene.add(scopeBack);

    bitMesh = new InstancedMesh(new BoxGeometry(1, 1, 1), M.instBasic, frameBits.length * 2);
    scene.add(bitMesh);

    // Stage 02 MCU package + heat spreader + die + 32 instanced gull-wing leads + clock reticle
    const icBody = new Mesh(new BoxGeometry(1.52, 0.24, 1.52), M.body);
    icBody.position.set(X[1], -0.42, 0);
    const spreader = new Mesh(new BoxGeometry(1.0, 0.06, 1.0), M.metal);
    spreader.position.set(X[1], -0.27, 0);
    const dieCore = new Mesh(new BoxGeometry(0.48, 0.05, 0.48), M.die);
    dieCore.position.set(X[1], -0.22, 0);
    scene.add(icBody, spreader, dieCore);

    const leads = new InstancedMesh(new BoxGeometry(0.055, 0.045, 0.22), M.metal, 32);
    let li = 0;
    for (let i = 0; i < 8; i++) {
      const o = -0.58 + i * 0.165;
      tmpObj.rotation.set(0, 0, 0);
      tmpObj.scale.set(1, 1, 1);
      tmpObj.position.set(X[1] + o, -0.48, 0.86);
      tmpObj.updateMatrix();
      leads.setMatrixAt(li++, tmpObj.matrix);

      tmpObj.position.set(X[1] + o, -0.48, -0.86);
      tmpObj.updateMatrix();
      leads.setMatrixAt(li++, tmpObj.matrix);

      tmpObj.rotation.set(0, Math.PI * 0.5, 0);
      tmpObj.position.set(X[1] + 0.86, -0.48, o);
      tmpObj.updateMatrix();
      leads.setMatrixAt(li++, tmpObj.matrix);

      tmpObj.position.set(X[1] - 0.86, -0.48, o);
      tmpObj.updateMatrix();
      leads.setMatrixAt(li++, tmpObj.matrix);
    }
    leads.instanceMatrix.needsUpdate = true;
    scene.add(leads);

    const retVerts = [];
    for (let i = 0; i < 32; i++) {
      if (i % 4 === 0) continue;
      const a0 = (i / 32) * Math.PI * 2;
      const a1 = ((i + 1) / 32) * Math.PI * 2;
      pushSeg(retVerts, Math.cos(a0) * 0.84, 0, Math.sin(a0) * 0.84, Math.cos(a1) * 0.84, 0, Math.sin(a1) * 0.84);
    }
    const retGeo = new BufferGeometry();
    retGeo.setAttribute("position", new Float32BufferAttribute(retVerts, 3));
    mcuReticle = new LineSegments(retGeo, M.lineAcc);
    mcuReticle.position.set(X[1], 0.18, 0);
    scene.add(mcuReticle);

    await yieldStep();
    if (disposed) return;

    // Step 3: Stage 03 (Vector Matrix) & Stage 04 (Bounded / Guarded Neural Agent)
    vecMesh = new InstancedMesh(new BoxGeometry(0.28, 0.24, 0.28), M.instColor, vecCells.length);
    scene.add(vecMesh);

    agentGroup = new Group();
    agentGroup.position.set(X[3], 0.22, 0);
    scene.add(agentGroup);

    agentNodesMesh = new InstancedMesh(new IcosahedronGeometry(0.082, 0), M.instColor, agentNodes.length);
    agentGroup.add(agentNodesMesh);

    const netVerts = [];
    for (let i = 0; i < agentNodes.length; i++) {
      for (let j = i + 1; j < agentNodes.length; j++) {
        if (agentNodes[i].distanceTo(agentNodes[j]) < 0.78) {
          pushSeg(
            netVerts,
            agentNodes[i].x, agentNodes[i].y, agentNodes[i].z,
            agentNodes[j].x, agentNodes[j].y, agentNodes[j].z
          );
        }
      }
    }
    const netGeo = new BufferGeometry();
    netGeo.setAttribute("position", new Float32BufferAttribute(netVerts, 3));
    agentGroup.add(new LineSegments(netGeo, M.lineAi));

    // Bounded agent containment cage + split iris policy gate facing Stage 05 (+X)
    gateRing = new Mesh(new TorusGeometry(0.88, 0.024, 8, 32), M.ai);
    gateRing.position.set(X[3], 0.22, 0);
    scene.add(gateRing);

    const cageBack = new Mesh(new TorusGeometry(0.96, 0.03, 8, 28, Math.PI * 1.48), M.body);
    cageBack.position.set(X[3], 0.22, 0);
    cageBack.rotation.z = Math.PI * 0.26;
    scene.add(cageBack);

    const jawGeo = new TorusGeometry(0.96, 0.036, 8, 16, Math.PI * 0.24);
    gateTop = new Mesh(jawGeo, M.gate);
    gateTop.position.set(X[3], 0.22, 0);
    gateBot = new Mesh(jawGeo, M.gate);
    gateBot.position.set(X[3], 0.22, 0);
    gateBot.scale.y = -1;
    scene.add(gateTop, gateBot);

    await yieldStep();
    if (disposed) return;

    // Step 4: Stage 05 (Sourced Answer stack) + Pipeline Particle Stream + Invisible Hit Volumes
    cardsMesh = new InstancedMesh(new BoxGeometry(1.52, 1.84, 0.07), M.instColor, 3);
    scene.add(cardsMesh);

    barsMesh = new InstancedMesh(new BoxGeometry(1, 1, 1), M.instBasic, 6);
    scene.add(barsMesh);

    const haloVerts = [];
    for (let i = 0; i < 32; i++) {
      const a0 = (i / 32) * Math.PI * 2;
      const a1 = ((i + 1) / 32) * Math.PI * 2;
      pushSeg(haloVerts, Math.cos(a0) * 1.12, Math.sin(a0) * 1.12, 0, Math.cos(a1) * 1.12, Math.sin(a1) * 1.12, 0);
    }
    const haloGeo = new BufferGeometry();
    haloGeo.setAttribute("position", new Float32BufferAttribute(haloVerts, 3));
    answerHalo = new LineSegments(haloGeo, M.lineLive);
    answerHalo.position.set(X[4], 0.26, -0.18);
    answerHalo.rotation.y = -0.24;
    scene.add(answerHalo);

    // Unified pipeline particle & soft glow points
    partPosAttr = new Float32BufferAttribute(new Float32Array(TOTAL_PTS * 3), 3);
    partColAttr = new Float32BufferAttribute(new Float32Array(TOTAL_PTS * 3), 3);
    partSizeAttr = new Float32BufferAttribute(new Float32Array(TOTAL_PTS), 1);
    partAlphaAttr = new Float32BufferAttribute(new Float32Array(TOTAL_PTS), 1);
    const pGeo = new BufferGeometry();
    pGeo.setAttribute("position", partPosAttr);
    pGeo.setAttribute("aColor", partColAttr);
    pGeo.setAttribute("aSize", partSizeAttr);
    pGeo.setAttribute("aAlpha", partAlphaAttr);
    const pMesh = new Points(pGeo, particleMat);
    pMesh.frustumCulled = false;
    scene.add(pMesh);

    // Invisible hover hit volumes (0 draw calls)
    const ghostMat = new MeshBasicMaterial({ visible: false });
    const hitGeo = new BoxGeometry(2.4, 2.3, 2.1);
    for (let i = 0; i < 5; i++) {
      const hb = new Mesh(hitGeo, ghostMat);
      hb.position.set(X[i], 0.12, 0);
      hb.userData.i = i;
      scene.add(hb);
      hitBoxes.push(hb);
    }

    await yieldStep();
    if (disposed) return;

    // Step 5: Populate initial states, theme, sizing, pre-compile shaders once
    applyTheme();
    updateScene(fixedT !== null ? fixedT : elapsed, 0);
    resize();
    renderer.compile(scene, camera);
    ready = true;

    await yieldStep();
    if (disposed) return;

    // Attach observers & listeners
    mutObs = new MutationObserver(applyTheme);
    mutObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    resizeObs = new ResizeObserver(resize);
    resizeObs.observe(stage);

    interObs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (shouldAnimate()) requestWake();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    interObs.observe(stage);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("dblclick", onDblClick);
    document.addEventListener("visibilitychange", onVisibility);

    // Render initial frame (and stop if reduced motion or fixed ?t)
    drawFrame(0);
    if (shouldAnimate()) requestWake();
  };

  void build();
}
