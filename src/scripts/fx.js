/* Site-wide behaviour: theme switch (View Transition cross-fade where available) + copy-to-clipboard buttons. */
const doc = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const themeBtn = document.querySelector(".theme");
function setTheme(next) {
  const apply = () => {
    doc.dataset.theme = next;
    try { localStorage.setItem("mm_lab_theme", next); } catch (e) {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#f6f7f9" : "#040609");
  };
  if (!document.startViewTransition || reduce) return apply();
  document.startViewTransition(apply);
}
themeBtn?.addEventListener("click", () => setTheme(doc.dataset.theme === "light" ? "dark" : "light"));

/* [data-copy]: copies the value, shows data-done for 1.6 s, announces it to screen readers (aria-live on the label) */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const label = b.querySelector("[data-label]") || b;
  const before = label.textContent;
  let ok = false;
  try { await navigator.clipboard.writeText(b.dataset.copy); ok = true; } catch (err) {
    const t = Object.assign(document.createElement("textarea"), { value: b.dataset.copy });
    document.body.append(t); t.select(); try { ok = document.execCommand("copy"); } catch (e2) {} t.remove();
  }
  if (!ok) { location.href = "mailto:" + b.dataset.copy; return; }
  label.textContent = b.dataset.done || "Copied";
  b.classList.add("done");
  clearTimeout(b._t);
  b._t = setTimeout(() => { label.textContent = before; b.classList.remove("done"); }, 1600);
});
