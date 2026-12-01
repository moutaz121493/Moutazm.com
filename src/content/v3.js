// v3 "engineering dossier" copy. English is the source; DE/AR are translations (falls back to EN per key).
import en from "../i18n/v3/en.json" with { type: "json" };
import de from "../i18n/v3/de.json" with { type: "json" };
import ar from "../i18n/v3/ar.json" with { type: "json" };
const merge = (base, over) => {
  if (Array.isArray(base) || typeof base !== "object" || base === null) return over ?? base;
  const out = {};
  for (const k of Object.keys(base)) out[k] = merge(base[k], over?.[k]);
  return out;
};
export const V3 = { en, de: merge(en, de), ar: merge(en, ar) };
