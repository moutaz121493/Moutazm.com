/* Instrument Grade: no decorative motion. This file only switches the theme (instant, or a 200 ms cross-fade where
   the View Transitions API exists) and keeps the theme-color meta in sync. */
const doc = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const themeBtn = document.querySelector(".theme");
function setTheme(next) {
  const apply = () => {
    doc.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#fafafa" : "#0c0d0f");
  };
  if (!document.startViewTransition || reduce) return apply();
  document.startViewTransition(apply);
}
themeBtn?.addEventListener("click", () => setTheme(doc.dataset.theme === "light" ? "dark" : "light"));
