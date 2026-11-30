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
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";

interface ThemePalette {
  light: boolean;
  accent: Color;
  ai: Color;
  live: Color;
  fg: Color;
  muted: Color;
  bg: Color;
}

const cv = document.getElementById("hero3d-core") as HTMLCanvasElement | null;
const box = (cv?.closest(".viz") || cv?.parentElement || null) as HTMLElement | null;

if (cv && box) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nativeDpr = window.devicePixelRatio || 1;
  let currentDpr = Math.min(nativeDpr, 1.5);

  let renderer: WebGLRenderer | null = null;
  try {
    renderer = new WebGLRenderer({
      canvas: cv,
      antialias: nativeDpr <= 1,
      alpha: true,
      depth: true,
      stencil: false,
      powerPreference: "high-performance",
    });
  } catch {
    renderer = null;
  }

  if (renderer) {
    const gl = renderer;
    gl.setPixelRatio(currentDpr);

    let disposed = false;

    const yieldStep = (): Promise<void> =>
      new Promise((resolve) => {
        const w = window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        };
        if (typeof w.requestIdleCallback === "function") {
          w.requestIdleCallback(() => resolve(), { timeout: 50 });
        } else {
          requestAnimationFrame(() => resolve());
        }
      });

    const readTheme = (): ThemePalette => {
      const root = document.documentElement;
      const light = root.dataset.theme === "light";
      const cs = getComputedStyle(root);
      const pick = (name: string, fallback: string): Color => {
        const raw = cs.getPropertyValue(name).trim();
        const c = new Color();
        if (raw) {
          try {
            c.set(raw);
            return c;
          } catch {
            // Fall through to default hex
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
    };

    const pushSeg = (out: number[], ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
      out.push(ax, ay, az, bx, by, bz);
    };

    const pushBoxLines = (out: number[], cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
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
        gl_PointSize = clamp(aSize * uPixelRatio / max(-mv.z, 0.5), 2.0, 90.0);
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
        float core = exp(-d * 5.2);
        float halo = pow(1.0 - d, 2.2) * 0.42;
        float a = (core + halo) * vAlpha;
        vec3 col = mix(vColor, vColor * 0.82, uLightMode * 0.45);
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
      }
    `;

    const STREAM_VERT = `
      attribute float aPhase;
      attribute float aLane;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uAccent;
      uniform vec3 uAi;
      uniform vec3 uLive;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float t = fract(aPhase + uTime * 0.24);
        float inv = 1.0 - t;
        vec3 p0 = vec3(-0.34, -0.66, 0.08);
        vec3 p1 = vec3(-0.12 + aLane * 0.26, -0.14, 0.16 + aLane * 0.18);
        vec3 p2 = vec3(0.32 + aLane * 0.34, 0.16 + sin(aLane * 4.0) * 0.14, -0.04 + aLane * 0.22);
        vec3 p3 = vec3(0.72 + sin(aLane * 6.2831) * 0.45, 0.36 + cos(aLane * 5.1) * 0.32, -0.05 + sin(aLane * 3.7) * 0.34);
        vec3 pos = inv * inv * inv * p0
          + 3.0 * inv * inv * t * p1
          + 3.0 * inv * t * t * p2
          + t * t * t * p3;
        vColor = t < 0.55
          ? mix(uAccent, uAi, smoothstep(0.08, 0.55, t))
          : mix(uAi, uLive, smoothstep(0.55, 0.94, t));
        vAlpha = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.84, 1.0, t)) * 0.88;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uPixelRatio / max(-mv.z, 0.5), 2.0, 44.0);
      }
    `;

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1.6, 0.1, 40);
    camera.position.set(0.0, 0.82, 5.75);
    camera.lookAt(0.06, -0.02, 0);

    const rig = new Group();
    rig.rotation.set(0.12, 0, 0);
    scene.add(rig);

    const hemi = new HemisphereLight(0xe6f0ff, 0x101820, 1.05);
    const keyLight = new DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 7, 6);
    const rimLight = new DirectionalLight(0x7fd8ff, 0.55);
    rimLight.position.set(-5, 3, -4);
    scene.add(hemi, keyLight, rimLight);

    // Shared materials (mutated in place on theme change)
    const matWireH = new MeshBasicMaterial();
    const matWireL = new MeshBasicMaterial();
    const matBody = new MeshLambertMaterial();
    const matDie = new MeshLambertMaterial({ emissiveIntensity: 0.42 });
    const matPins = new MeshLambertMaterial();
    const matHudLine = new LineBasicMaterial({ transparent: true, opacity: 0.36 });
    const matBitInst = new MeshBasicMaterial({ color: 0xffffff });
    const matNodeInst = new MeshLambertMaterial({ color: 0xffffff, emissiveIntensity: 0.25 });
    const matEdgeBase = new LineBasicMaterial({ transparent: true, opacity: 0.28 });
    const matEdgeHot = new LineBasicMaterial({ transparent: true, opacity: 0.88 });

    const streamMat = new ShaderMaterial({
      vertexShader: STREAM_VERT,
      fragmentShader: GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: currentDpr },
        uLightMode: { value: 0 },
        uAccent: { value: new Color() },
        uAi: { value: new Color() },
        uLive: { value: new Color() },
      },
    });

    const glowMat = new ShaderMaterial({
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

    // State handles populated across incremental build steps
    let bitMesh!: InstancedMesh;
    let nodeMesh!: InstancedMesh;
    let graphGroup!: Group;
    let activeEdgeGeo!: BufferGeometry;
    let glowGeo!: BufferGeometry;
    let glowPosAttr!: Float32BufferAttribute;
    let glowColAttr!: Float32BufferAttribute;
    let glowSizeAttr!: Float32BufferAttribute;
    let glowAlphaAttr!: Float32BufferAttribute;

    // CAN FD frame: 10 wide arbitration bits + 16 fast data-phase bits (bit-rate switch)
    const ARB_BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
    const DATA_BITS = [1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0];
    interface BitSpec {
      offset: number;
      width: number;
      dom: number;
      fast: boolean;
    }
    const frameBits: BitSpec[] = [];
    let frameLen = 0;
    for (const b of ARB_BITS) {
      frameBits.push({ offset: frameLen, width: 0.105, dom: b, fast: false });
      frameLen += 0.135;
    }
    frameLen += 0.04; // BRS delimiter gap
    for (const b of DATA_BITS) {
      frameBits.push({ offset: frameLen, width: 0.044, dom: b, fast: true });
      frameLen += 0.062;
    }
    frameLen += 0.18; // inter-frame space
    const BIT_COUNT = frameBits.length;
    const BUS_X0 = -2.42;
    const BUS_X1 = -0.68;
    const BUS_LEN = BUS_X1 - BUS_X0;
    const BUS_Y = -0.78;
    const BUS_Z = 0.12;

    // Retrieval graph topology
    const NODE_COUNT = 22;
    const nodePos: Vector3[] = [];
    const neighbors: number[][] = [];
    const retrievedSet: number[] = [];
    const retrievedClusters: number[][] = [];
    const MAX_HOT_EDGES = 12;
    const GLOW_SLOTS = 7; // 0: controller die, 1: BRS tap, 2..6: retrieved nodes

    let theme = readTheme();
    const tmpObj = new Object3D();
    const tmpCol = new Color();
    const tmpWorld = new Vector3();

    // Observers and loop state
    let resizeObs: ResizeObserver | null = null;
    let interObs: IntersectionObserver | null = null;
    let mutObs: MutationObserver | null = null;
    let inView = true;
    let docVisible = !document.hidden;
    let rafId = 0;
    let shown = false;
    let curW = 480;
    let curH = 300;
    let elapsed = reduce ? 2.4 : 0;
    let lastNow = 0;
    let qualityLevel = 0;
    let frameTimeSum = 0;
    let frameSamples = 0;
    let frameParity = 0;
    let tx = 0;
    let ty = 0.12;

    const updateBits = (t: number) => {
      const scroll = (t * 0.42) % frameLen;
      const cH = theme.accent;
      const cL = theme.ai;
      const cMuted = theme.muted;

      for (let i = 0; i < BIT_COUNT; i++) {
        const spec = frameBits[i];
        const raw = (spec.offset + scroll) % frameLen;
        const x = BUS_X0 + raw - 0.18;
        const inside = x >= BUS_X0 && x <= BUS_X1;
        const edgeFade = inside
          ? Math.min(1, (x - BUS_X0) / 0.16, (BUS_X1 - x) / 0.14)
          : 0;

        if (!inside || edgeFade <= 0.01) {
          tmpObj.scale.set(0, 0, 0);
          tmpObj.position.set(BUS_X0, BUS_Y, BUS_Z);
          tmpObj.updateMatrix();
          bitMesh.setMatrixAt(i * 2, tmpObj.matrix);
          bitMesh.setMatrixAt(i * 2 + 1, tmpObj.matrix);
          continue;
        }

        const swing = spec.dom ? 0.135 : 0.032;
        const barH = spec.dom ? 0.036 : 0.018;
        const barW = spec.width * edgeFade;

        // CAN_H upper trace
        tmpObj.position.set(x, BUS_Y + swing, BUS_Z + 0.05);
        tmpObj.rotation.set(0, 0, 0);
        tmpObj.scale.set(barW, barH, 0.024);
        tmpObj.updateMatrix();
        bitMesh.setMatrixAt(i * 2, tmpObj.matrix);
        tmpCol.copy(spec.dom ? cH : cMuted).lerp(cH, spec.fast && spec.dom ? 0.25 : 0);
        bitMesh.setColorAt(i * 2, tmpCol);

        // CAN_L inverted differential lower trace
        tmpObj.position.set(x, BUS_Y - swing, BUS_Z - 0.05);
        tmpObj.scale.set(barW, barH, 0.024);
        tmpObj.updateMatrix();
        bitMesh.setMatrixAt(i * 2 + 1, tmpObj.matrix);
        tmpCol.copy(spec.dom ? cL : cMuted);
        bitMesh.setColorAt(i * 2 + 1, tmpCol);
      }

      bitMesh.instanceMatrix.needsUpdate = true;
      if (bitMesh.instanceColor) bitMesh.instanceColor.needsUpdate = true;
    };

    const updateGraph = (t: number) => {
      const cycle = t / 2.8;
      const clusterIdx = Math.floor(cycle) % retrievedClusters.length;
      const localPhase = cycle - Math.floor(cycle);
      const pulse = Math.sin(Math.min(1, localPhase * 1.15) * Math.PI);
      const activeNodes = retrievedClusters[clusterIdx];

      const dimCol = tmpCol.copy(theme.muted).lerp(theme.ai, 0.35).clone();
      const hotCol = theme.live;
      const seedCol = theme.accent;

      for (let i = 0; i < NODE_COUNT; i++) {
        const rank = activeNodes.indexOf(i);
        const isHit = rank >= 0;
        const boost = isHit ? pulse * (rank === 0 ? 1.0 : 0.85) : 0;
        const s = 1.0 + boost * 0.58;
        tmpObj.position.copy(nodePos[i]);
        tmpObj.rotation.set(0, t * 0.3 + i * 0.4, 0);
        tmpObj.scale.setScalar(s);
        tmpObj.updateMatrix();
        nodeMesh.setMatrixAt(i, tmpObj.matrix);

        if (isHit) {
          tmpCol.copy(dimCol).lerp(rank === 0 ? seedCol : hotCol, 0.35 + boost * 0.65);
        } else {
          tmpCol.copy(dimCol);
        }
        nodeMesh.setColorAt(i, tmpCol);
      }
      nodeMesh.instanceMatrix.needsUpdate = true;
      if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;

      // Update highlighted retrieval edges
      const hotPos = activeEdgeGeo.getAttribute("position") as Float32BufferAttribute;
      let seg = 0;
      const seed = activeNodes[0];
      for (let k = 1; k < activeNodes.length && seg < MAX_HOT_EDGES; k++) {
        const a = nodePos[seed];
        const b = nodePos[activeNodes[k]];
        hotPos.setXYZ(seg * 2, a.x, a.y, a.z);
        hotPos.setXYZ(seg * 2 + 1, b.x, b.y, b.z);
        seg++;
      }
      for (let s = seg; s < MAX_HOT_EDGES; s++) {
        hotPos.setXYZ(s * 2, 0, 0, 0);
        hotPos.setXYZ(s * 2 + 1, 0, 0, 0);
      }
      hotPos.needsUpdate = true;
      matEdgeHot.opacity = (theme.light ? 0.68 : 0.88) * (0.25 + pulse * 0.75);

      // Update soft glow sprites (bloom replacement)
      const diePulse = 0.55 + 0.35 * Math.sin(t * 4.2);
      glowPosAttr.setXYZ(0, -0.35, -0.66, 0.08);
      glowColAttr.setXYZ(0, theme.accent.r, theme.accent.g, theme.accent.b);
      glowSizeAttr.setX(0, 125);
      glowAlphaAttr.setX(0, diePulse * (theme.light ? 0.52 : 0.72));

      // BRS transition marker glow on bus
      glowPosAttr.setXYZ(1, -1.52, BUS_Y, BUS_Z + 0.04);
      glowColAttr.setXYZ(1, theme.ai.r, theme.ai.g, theme.ai.b);
      glowSizeAttr.setX(1, 78);
      glowAlphaAttr.setX(1, (0.35 + 0.25 * Math.sin(t * 6.0)) * (theme.light ? 0.45 : 0.6));

      // Retrieved graph nodes glow
      graphGroup.updateMatrix();
      for (let k = 0; k < GLOW_SLOTS - 2; k++) {
        const slot = k + 2;
        if (k < activeNodes.length) {
          tmpWorld.copy(nodePos[activeNodes[k]]).applyMatrix4(graphGroup.matrix);
          const col = k === 0 ? theme.accent : theme.live;
          glowPosAttr.setXYZ(slot, tmpWorld.x, tmpWorld.y, tmpWorld.z);
          glowColAttr.setXYZ(slot, col.r, col.g, col.b);
          glowSizeAttr.setX(slot, k === 0 ? 150 : 120);
          glowAlphaAttr.setX(slot, pulse * (theme.light ? 0.55 : 0.82));
        } else {
          glowAlphaAttr.setX(slot, 0);
        }
      }
      glowPosAttr.needsUpdate = true;
      glowColAttr.needsUpdate = true;
      glowSizeAttr.needsUpdate = true;
      glowAlphaAttr.needsUpdate = true;
    };

    const applyTheme = () => {
      theme = readTheme();
      const { light, accent, ai, live, fg, muted, bg } = theme;
      const surface = bg.clone().lerp(fg, light ? 0.14 : 0.1);
      const metal = bg.clone().lerp(fg, light ? 0.48 : 0.58);

      matWireH.color.copy(accent);
      matWireL.color.copy(ai);
      matBody.color.copy(surface);
      matDie.color.copy(accent);
      matDie.emissive.copy(accent);
      matDie.emissiveIntensity = light ? 0.25 : 0.48;
      matPins.color.copy(metal);
      matHudLine.color.copy(muted);
      matHudLine.opacity = light ? 0.42 : 0.34;
      matEdgeBase.color.copy(ai);
      matEdgeBase.opacity = light ? 0.3 : 0.28;
      matEdgeHot.color.copy(live);

      hemi.color.setHex(light ? 0xfff8ec : 0xe2eeff);
      hemi.groundColor.setHex(light ? 0xd9cdb6 : 0x0d1520);
      hemi.intensity = light ? 1.25 : 1.0;
      rimLight.color.copy(ai);

      const blend = light ? NormalBlending : AdditiveBlending;
      streamMat.uniforms.uAccent.value.copy(accent);
      streamMat.uniforms.uAi.value.copy(ai);
      streamMat.uniforms.uLive.value.copy(live);
      streamMat.uniforms.uLightMode.value = light ? 1 : 0;
      if (streamMat.blending !== blend) {
        streamMat.blending = blend;
        streamMat.needsUpdate = true;
      }

      glowMat.uniforms.uLightMode.value = light ? 1 : 0;
      if (glowMat.blending !== blend) {
        glowMat.blending = blend;
        glowMat.needsUpdate = true;
      }

      if (bitMesh && nodeMesh) {
        updateBits(elapsed);
        updateGraph(elapsed);
      }
      if (reduce && shown) renderSingle();
    };

    const resize = () => {
      if (disposed) return;
      const r = box.getBoundingClientRect();
      curW = Math.max(240, Math.round(r.width));
      curH = Math.max(200, Math.round(r.height));
      gl.setPixelRatio(currentDpr);
      gl.setSize(curW, curH, false);
      streamMat.uniforms.uPixelRatio.value = currentDpr;
      glowMat.uniforms.uPixelRatio.value = currentDpr;
      camera.aspect = curW / curH;
      camera.updateProjectionMatrix();
      if (reduce && shown) renderSingle();
    };

    const drawFrame = (dt: number) => {
      const k = 1 - Math.exp(-dt * 5.5);
      rig.rotation.y += (tx - rig.rotation.y) * k;
      rig.rotation.x += (ty - rig.rotation.x) * k;

      if (!reduce) {
        elapsed += dt;
        graphGroup.rotation.y = elapsed * 0.14;
        graphGroup.rotation.x = Math.sin(elapsed * 0.28) * 0.08;
      } else {
        graphGroup.rotation.y = 0.35;
        graphGroup.rotation.x = 0.05;
      }

      streamMat.uniforms.uTime.value = elapsed;
      updateBits(elapsed);
      updateGraph(elapsed);

      gl.render(scene, camera);
      if (!shown) {
        shown = true;
        box.classList.add("live");
      }
    };

    const shouldRun = () => !disposed && !reduce && inView && docVisible;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastNow = 0;
    };

    const startLoop = () => {
      if (!shouldRun() || rafId) return;
      lastNow = 0;
      rafId = requestAnimationFrame(tick);
    };

    const renderSingle = () => {
      if (disposed || rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!disposed) drawFrame(0.016);
      });
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!shouldRun()) {
        lastNow = 0;
        return;
      }

      // Adaptive quality tracking (average frame time > 22ms over 60 frames)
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
                gl.setPixelRatio(1);
                gl.setSize(curW, curH, false);
                streamMat.uniforms.uPixelRatio.value = 1;
                glowMat.uniforms.uPixelRatio.value = 1;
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
      if (shouldRun()) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 0.52;
      ty = 0.12 + ((e.clientY - r.top) / r.height - 0.5) * 0.34;
    };

    const onPointerLeave = () => {
      tx = 0;
      ty = 0.12;
    };

    const onVisibility = () => {
      docVisible = !document.hidden;
      if (shouldRun()) startLoop();
      else stopLoop();
    };

    const disposeScene = () => {
      scene.traverse((obj) => {
        const anyObj = obj as Object3D & {
          geometry?: BufferGeometry;
          material?: Material | Material[];
          dispose?: () => void;
        };
        if (anyObj.geometry) anyObj.geometry.dispose();
        if (anyObj.material) {
          const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
          for (const m of mats) m.dispose();
        }
        if (typeof anyObj.dispose === "function") anyObj.dispose();
      });
    };

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      stopLoop();
      resizeObs?.disconnect();
      interObs?.disconnect();
      mutObs?.disconnect();
      box.removeEventListener("pointermove", onPointerMove);
      box.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      disposeScene();
      gl.dispose();
    };

    window.addEventListener("pagehide", cleanup, { once: true });

    // Incremental non-blocking build (< 50 ms per slice)
    const build = async () => {
      // Step 1: Twisted differential pair (CAN_H / CAN_L) + CAN FD bit pulses + HUD graticule
      const ptsH: Vector3[] = [];
      const ptsL: Vector3[] = [];
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const x = BUS_X0 + u * BUS_LEN;
        const twist = u * Math.PI * 6.0;
        const amp = 0.052;
        ptsH.push(new Vector3(x, BUS_Y + Math.sin(twist) * amp, BUS_Z + Math.cos(twist) * amp));
        ptsL.push(new Vector3(x, BUS_Y - Math.sin(twist) * amp, BUS_Z - Math.cos(twist) * amp));
      }
      const wireH = new Mesh(new TubeGeometry(new CatmullRomCurve3(ptsH), 36, 0.013, 6, false), matWireH);
      const wireL = new Mesh(new TubeGeometry(new CatmullRomCurve3(ptsL), 36, 0.013, 6, false), matWireL);
      rig.add(wireH, wireL);

      bitMesh = new InstancedMesh(new BoxGeometry(1, 1, 1), matBitInst, BIT_COUNT * 2);
      rig.add(bitMesh);

      await yieldStep();
      if (disposed) return;

      // Step 2: Automotive controller die (MCU / CAN FD transceiver) + gull-wing leads + HUD lines
      const mcuGroup = new Group();
      mcuGroup.position.set(-0.35, BUS_Y, 0.08);
      mcuGroup.rotation.y = 0.24;
      rig.add(mcuGroup);

      const pkg = new Mesh(new BoxGeometry(0.62, 0.13, 0.62), matBody);
      const die = new Mesh(new BoxGeometry(0.26, 0.035, 0.26), matDie);
      die.position.y = 0.082;
      mcuGroup.add(pkg, die);

      const pins = new InstancedMesh(new BoxGeometry(0.032, 0.022, 0.11), matPins, 16);
      let pi = 0;
      for (let i = 0; i < 4; i++) {
        const o = -0.18 + i * 0.12;
        // Front & back leads
        tmpObj.position.set(o, -0.035, 0.35);
        tmpObj.rotation.set(0, 0, 0);
        tmpObj.scale.set(1, 1, 1);
        tmpObj.updateMatrix();
        pins.setMatrixAt(pi++, tmpObj.matrix);

        tmpObj.position.set(o, -0.035, -0.35);
        tmpObj.updateMatrix();
        pins.setMatrixAt(pi++, tmpObj.matrix);

        // Left & right leads
        tmpObj.position.set(0.35, -0.035, o);
        tmpObj.rotation.set(0, Math.PI * 0.5, 0);
        tmpObj.updateMatrix();
        pins.setMatrixAt(pi++, tmpObj.matrix);

        tmpObj.position.set(-0.35, -0.035, o);
        tmpObj.updateMatrix();
        pins.setMatrixAt(pi++, tmpObj.matrix);
      }
      pins.instanceMatrix.needsUpdate = true;
      mcuGroup.add(pins);

      // Merged HUD structural lines (bus scale ticks + package rim + graph calibration ring)
      const hudVerts: number[] = [];
      pushSeg(hudVerts, BUS_X0, BUS_Y - 0.23, BUS_Z, BUS_X1, BUS_Y - 0.23, BUS_Z);
      for (let i = 0; i <= 12; i++) {
        const txPos = BUS_X0 + (i / 12) * BUS_LEN;
        const tickH = i % 4 === 0 ? 0.06 : 0.03;
        pushSeg(hudVerts, txPos, BUS_Y - 0.23, BUS_Z, txPos, BUS_Y - 0.23 - tickH, BUS_Z);
      }
      // BRS vertical reference tick
      pushSeg(hudVerts, -1.52, BUS_Y - 0.23, BUS_Z, -1.52, BUS_Y + 0.22, BUS_Z);
      // Calibration ring around retrieval graph
      const ringSegs = 40;
      const ringR = 1.18;
      for (let i = 0; i < ringSegs; i++) {
        const a0 = (i / ringSegs) * Math.PI * 2;
        const a1 = ((i + 1) / ringSegs) * Math.PI * 2;
        if (i % 5 === 0) continue; // subtle technical dash breaks
        pushSeg(
          hudVerts,
          0.72 + Math.cos(a0) * ringR,
          0.36 + Math.sin(a0) * ringR * 0.42,
          -0.05 + Math.sin(a0) * ringR * 0.9,
          0.72 + Math.cos(a1) * ringR,
          0.36 + Math.sin(a1) * ringR * 0.42,
          -0.05 + Math.sin(a1) * ringR * 0.9
        );
      }
      const hudGeo = new BufferGeometry();
      hudGeo.setAttribute("position", new Float32BufferAttribute(hudVerts, 3));
      rig.add(new LineSegments(hudGeo, matHudLine));

      // MCU wireframe rim attached to mcuGroup
      const mcuLineVerts: number[] = [];
      pushBoxLines(mcuLineVerts, 0, 0, 0, 0.64, 0.145, 0.64);
      const mcuLineGeo = new BufferGeometry();
      mcuLineGeo.setAttribute("position", new Float32BufferAttribute(mcuLineVerts, 3));
      mcuGroup.add(new LineSegments(mcuLineGeo, matHudLine));

      await yieldStep();
      if (disposed) return;

      // Step 3: Rising embedding stream + softly rotating RAG retrieval graph + glow halos
      const STREAM_COUNT = 44;
      const sPos = new Float32Array(STREAM_COUNT * 3);
      const sPhase = new Float32Array(STREAM_COUNT);
      const sLane = new Float32Array(STREAM_COUNT);
      const sSize = new Float32Array(STREAM_COUNT);
      for (let i = 0; i < STREAM_COUNT; i++) {
        sPhase[i] = i / STREAM_COUNT;
        sLane[i] = ((i * 0.6180339) % 1) * 2 - 1;
        sSize[i] = 24 + (i % 4) * 8;
      }
      const streamGeo = new BufferGeometry();
      streamGeo.setAttribute("position", new Float32BufferAttribute(sPos, 3));
      streamGeo.setAttribute("aPhase", new Float32BufferAttribute(sPhase, 1));
      streamGeo.setAttribute("aLane", new Float32BufferAttribute(sLane, 1));
      streamGeo.setAttribute("aSize", new Float32BufferAttribute(sSize, 1));
      const streamPts = new Points(streamGeo, streamMat);
      streamPts.frustumCulled = false;
      rig.add(streamPts);

      // Retrieval graph nodes (deterministic Fibonacci sphere with layered radii)
      graphGroup = new Group();
      graphGroup.position.set(0.72, 0.36, -0.05);
      rig.add(graphGroup);

      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < NODE_COUNT; i++) {
        const y = 1 - (i / (NODE_COUNT - 1)) * 2;
        const radAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        const r = i % 3 === 0 ? 0.56 : 0.94;
        nodePos.push(new Vector3(Math.cos(theta) * radAtY * r, y * r * 0.82, Math.sin(theta) * radAtY * r));
        neighbors.push([]);
      }

      // Connect each node to its 3 nearest neighbors (k-NN similarity edges)
      const edgeVerts: number[] = [];
      const edgeSeen = new Set<string>();
      for (let i = 0; i < NODE_COUNT; i++) {
        const dists = nodePos
          .map((p, j) => ({ j, d: i === j ? Infinity : p.distanceToSquared(nodePos[i]) }))
          .sort((a, b) => a.d - b.d);
        for (let k = 0; k < 3; k++) {
          const j = dists[k].j;
          if (!neighbors[i].includes(j)) neighbors[i].push(j);
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (!edgeSeen.has(key)) {
            edgeSeen.add(key);
            edgeVerts.push(
              nodePos[i].x, nodePos[i].y, nodePos[i].z,
              nodePos[j].x, nodePos[j].y, nodePos[j].z
            );
          }
        }
      }

      // Precompute 5 deterministic retrieval clusters (seed + 3 nearest hits)
      const seeds = [2, 7, 11, 15, 19];
      for (const s of seeds) {
        retrievedSet.length = 0;
        retrievedSet.push(s, ...neighbors[s].slice(0, 3));
        retrievedClusters.push([...retrievedSet]);
      }

      const baseEdgeGeo = new BufferGeometry();
      baseEdgeGeo.setAttribute("position", new Float32BufferAttribute(edgeVerts, 3));
      graphGroup.add(new LineSegments(baseEdgeGeo, matEdgeBase));

      activeEdgeGeo = new BufferGeometry();
      activeEdgeGeo.setAttribute("position", new Float32BufferAttribute(new Float32Array(MAX_HOT_EDGES * 2 * 3), 3));
      graphGroup.add(new LineSegments(activeEdgeGeo, matEdgeHot));

      nodeMesh = new InstancedMesh(new IcosahedronGeometry(0.056, 0), matNodeInst, NODE_COUNT);
      graphGroup.add(nodeMesh);

      // Soft glow halos (bloom replacement)
      glowPosAttr = new Float32BufferAttribute(new Float32Array(GLOW_SLOTS * 3), 3);
      glowColAttr = new Float32BufferAttribute(new Float32Array(GLOW_SLOTS * 3), 3);
      glowSizeAttr = new Float32BufferAttribute(new Float32Array(GLOW_SLOTS), 1);
      glowAlphaAttr = new Float32BufferAttribute(new Float32Array(GLOW_SLOTS), 1);
      glowGeo = new BufferGeometry();
      glowGeo.setAttribute("position", glowPosAttr);
      glowGeo.setAttribute("aColor", glowColAttr);
      glowGeo.setAttribute("aSize", glowSizeAttr);
      glowGeo.setAttribute("aAlpha", glowAlphaAttr);
      const glowPts = new Points(glowGeo, glowMat);
      glowPts.frustumCulled = false;
      rig.add(glowPts);

      await yieldStep();
      if (disposed) return;

      // Step 4: Populate initial matrices/colors, apply theme, size, and pre-compile once
      applyTheme();
      resize();
      updateBits(elapsed);
      updateGraph(elapsed);
      gl.compile(scene, camera);

      await yieldStep();
      if (disposed) return;

      // Observers & listeners
      mutObs = new MutationObserver(applyTheme);
      mutObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      resizeObs = new ResizeObserver(resize);
      resizeObs.observe(box);

      interObs = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (shouldRun()) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      interObs.observe(box);

      box.addEventListener("pointermove", onPointerMove, { passive: true });
      box.addEventListener("pointerleave", onPointerLeave, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      // Render first frame (and stop if reduced motion)
      if (reduce) {
        drawFrame(0.016);
      } else {
        drawFrame(0.016);
        startLoop();
      }
    };

    void build();
  }
}
