"""Capture de référence : écran d'accueil (après Bienvenue) aux 8 tailles du brief X10000.
Usage : python3 tests/baseline.py [url] [dossier]"""
import sys,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html'; OUT=sys.argv[2] if len(sys.argv)>2 else 'tests/out/baseline'
os.makedirs(OUT,exist_ok=True)
SIZES=[(320,568),(375,812),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]
with sync_playwright() as pw:
  b=pw.chromium.launch()
  for w,h in SIZES:
    mob=w<700
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob,locale='fr-FR');p=c.new_page();errs=[]
    p.on('pageerror',lambda e:errs.append(str(e)[:120]))
    p.goto(URL);p.wait_for_timeout(900);p.screenshot(path=f'{OUT}/{w}x{h}-bienvenue.png')
    try:p.locator('#wlc .wskip').click(timeout=2000);p.wait_for_timeout(500)
    except Exception:pass
    p.screenshot(path=f'{OUT}/{w}x{h}-suite.png')
    m=p.evaluate("""()=>({over:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&e.offsetParent&&(e.textContent||'').trim()&&parseFloat(getComputedStyle(e).fontSize)<11).length})""")
    print(f'{w}x{h}: débordement {m["over"]}px · textes <11px {m["small"]} · erreurs JS {len(errs)}')
    c.close()
  b.close()
