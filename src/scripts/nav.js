/* Top bar: phone menu, critically-damped spring pill highlight + scroll-spy for home sections. */
import { createSpring } from "./spring.ts";

const header = document.querySelector("header.site");
const nav = document.getElementById("nav");
const btn = header?.querySelector(".menu");
const pill = nav?.querySelector(".nav-pill");

/* ---------- sliding nav pill (critically damped spring, zero overshoot) ---------- */
let hoverTarget = null;
let initialized = false;
const spX = pill ? createSpring(0, (x) => { pill.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`; }) : null;
const spW = pill ? createSpring(0, (w) => { pill.style.width = `${Math.max(0, w).toFixed(1)}px`; }) : null;

function syncPill(immediate = false) {
  if (!nav || !pill || !spX || !spW) return;
  const target = hoverTarget || nav.querySelector("a.on, a[aria-current='page']");
  if (!target || !target.offsetWidth) {
    nav.classList.remove("pill-on");
    initialized = false;
    return;
  }
  const snap = immediate || !initialized;
  spX.set(target.offsetLeft, snap);
  spW.set(target.offsetWidth, snap);
  initialized = true;
  nav.classList.add("pill-on");
}
if (nav && pill) {
  pill.style.transition = "opacity .14s var(--ease)";
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      hoverTarget = a;
      syncPill();
    });
  });
  nav.addEventListener("pointerleave", () => {
    hoverTarget = null;
    syncPill();
  });
  addEventListener("resize", () => syncPill(true), { passive: true });
}

/* ---------- phone menu ---------- */
if (header && nav && btn) {
  const set = (on) => {
    header.classList.toggle("open", on);
    btn.setAttribute("aria-expanded", String(on));
    if (on) nav.querySelector("a")?.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => set(!header.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && header.classList.contains("open")) { set(false); btn.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (header.classList.contains("open") && !header.contains(e.target)) set(false); });
  matchMedia("(min-width: 761px)").addEventListener("change", (m) => m.matches && set(false));
}

/* ---------- scrolled state ---------- */
let ticking = false;
const onScroll = () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => { header?.classList.toggle("scrolled", scrollY > 8); ticking = false; });
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* ---------- scroll spy (home page only) ---------- */
const links = nav ? [...nav.querySelectorAll("a[data-sec]")] : [];
const secs = links.map((a) => document.getElementById(a.dataset.sec)).filter(Boolean);
if (secs.length && "IntersectionObserver" in window) {
  const vis = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
    const cur = secs.find((s) => vis.get(s.id) > 0)?.id;
    for (const a of links) a.classList.toggle("on", a.dataset.sec === cur);
    syncPill();
  }, { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.01] });
  secs.forEach((s) => io.observe(s));
}
requestAnimationFrame(() => syncPill(true));
