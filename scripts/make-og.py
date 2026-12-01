# Social preview cards (public/og/{en,de,ar}.png, 1200x630) in the v3 "engineering dossier" design.
"""Re-run after changing src/i18n/v3/*.json (hero/meta) or the measured snapshots, AFTER a build:
the CAN FD waveform path is copied from the built home page (dist/index.html), so card and page always match.
usage: <python with playwright> scripts/make-og.py [OUTDIR]   (default: public/og)"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
NM = REPO / "node_modules"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO / "public/og"
en = json.loads((REPO / "src/i18n/v3/en.json").read_text())
V = {l: json.loads((REPO / f"src/i18n/v3/{l}.json").read_text()) for l in ("en", "de", "ar")}
uptime = json.loads((REPO / "src/content/uptime.json").read_text())
ev = json.loads((REPO / "src/content/rag-eval.json").read_text())

html = (REPO / "dist/index.html").read_text()
wave = re.search(r'<path class="wave" d="([^"]+)"', html).group(1)
dph = re.search(r'<rect class="dph" x="([\d.]+)" y="2" width="([\d.]+)"', html)

FONTS = f"""
@font-face{{font-family:Geist;font-weight:100 900;src:url(file://{NM}/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2)}}
@font-face{{font-family:Mono;font-weight:500;src:url(file://{NM}/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2)}}
@font-face{{font-family:PlexAr;font-weight:600;src:url(file://{NM}/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2)}}
@font-face{{font-family:PlexAr;font-weight:400;src:url(file://{NM}/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2)}}
"""

def card(lang):
    t = {**en["hero"], **V[lang].get("hero", {})}
    rtl = lang == "ar"
    body = "PlexAr, Geist" if rtl else "Geist"
    disc = "".join(f'<li><span>0{i+1}</span><bdi>{d[0]}</bdi></li>' for i, d in enumerate(t["disc"]))
    up = f'{uptime["uptime"]:.2f}'.replace(".", "," if lang == "de" else ".")
    return f"""<!doctype html><html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}"><head><meta charset="utf-8"><style>{FONTS}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:#090b0f;color:#f1f4f8;font-family:{body};position:relative;overflow:hidden;
 background-image:linear-gradient(rgba(131,181,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(131,181,255,.05) 1px,transparent 1px);background-size:24px 24px}}
.top{{position:absolute;inset-inline:64px;top:52px;display:flex;justify-content:space-between;font:500 17px Mono,monospace;color:#8591a1;direction:ltr}}
.top b{{color:#f1f4f8;font:600 21px Geist}} .top span i{{display:inline-block;width:9px;height:9px;border-radius:50%;background:#5fd39a;margin-right:10px}}
h1{{position:absolute;inset-inline:64px;top:118px;font-size:{78 if not rtl else 70}px;line-height:{1.0 if not rtl else 1.3};letter-spacing:{'-.045em' if not rtl else '0'};font-weight:600;max-width:{'900px' if lang!='de' else '1000px'}}}
.wave{{position:absolute;left:0;right:0;top:388px;height:84px;border-block:1px solid #1d2430;background:#0d1117}}
.wave svg{{width:100%;height:100%}}
ul{{position:absolute;inset-inline:64px;bottom:44px;list-style:none;padding:0;display:flex;gap:28px;font-size:19px;color:#a3adbb}}
li span{{font:500 15px Mono;color:#83b5ff;margin-inline-end:10px}}
.m{{position:absolute;inset-inline-end:64px;top:340px;text-align:end;font:500 15px Mono;color:#8591a1;direction:ltr;line-height:1.5}}
.m b{{color:#f1f4f8;font-size:22px;font-weight:500}}
</style></head><body>
<div class="top"><b>Moutaz Mohammad</b><span><i></i>moutazm.com</span></div>
<h1>{t["h1"]}</h1>
<div class="wave"><svg viewBox="0 0 1000 72" preserveAspectRatio="none"><rect x="{dph.group(1)}" y="2" width="{dph.group(2)}" height="52" fill="#101c2e"/>
<path d="{wave}" fill="none" stroke="#83b5ff" stroke-width="2" vector-effect="non-scaling-stroke" transform="translate(0,6)"/></svg></div>
<ul>{disc}</ul>
<div class="m"><b>{up} %</b> uptime · <b>{ev["all"]["recall5"]:.2f}</b> Recall@5</div>
</body></html>"""

OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    for lang in ("en", "de", "ar"):
        f = OUT / f".card-{lang}.html"; f.write_text(card(lang))      # file:// page so file:// fonts may load
        pg.goto(f.as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300); f.unlink()
        pg.screenshot(path=str(OUT / f"{lang}.png"))
        print("wrote", OUT / f"{lang}.png")
    b.close()
