// Critically damped spring stepper (zeta = 1.0, k = 380, c = 39, m = 1).
// Zero overshoot bounce, preserves momentum when retargeted mid-flight, respects prefers-reduced-motion.

export interface Spring1D {
  set(target: number, immediate?: boolean): void;
  value(): number;
}

export function createSpring(initial: number, onUpdate: (val: number) => void, stiffness = 380): Spring1D {
  let x = initial;
  let v = 0;
  let target = initial;
  let raf = 0;
  let last = 0;
  const damping = 2 * Math.sqrt(stiffness); // exact critical damping (zeta = 1.0)
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function step(now: number) {
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    const f = -stiffness * (x - target) - damping * v;
    v += f * dt;
    x += v * dt;
    if (Math.abs(x - target) < 0.15 && Math.abs(v) < 1.5) {
      x = target;
      v = 0;
      raf = 0;
      onUpdate(x);
      return;
    }
    onUpdate(x);
    raf = requestAnimationFrame(step);
  }

  return {
    set(next: number, immediate = false) {
      target = next;
      if (immediate || reduce) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        x = next;
        v = 0;
        onUpdate(x);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    value: () => x,
  };
}
