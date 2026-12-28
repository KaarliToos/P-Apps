import subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8145','-d',__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/..'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(); res={}
  for F in ['index.html']:
   for dark in [False,True]:
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light'); pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:150])); pg.on('console',lambda m:errs.append(m.text[:150]) if m.type=='error' else None)
    t=time.time(); pg.goto(f'http://localhost:8145/{F}'); pg.wait_for_load_state('load'); lt=round(time.time()-t,2); pg.wait_for_timeout(1000)
    font=pg.evaluate("async()=>{await document.fonts.ready;return [document.fonts.check('700 20px Fredoka'),document.fonts.check('600 20px Fredoka'),[...document.fonts].filter(f=>f.family.includes('Fredoka')&&f.status==='loaded').length]}")
    pg.evaluate("()=>{try{ACT.wlquick()}catch(e){}}"); pg.wait_for_timeout(800)
    for i in range(7): pg.evaluate("()=>{[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.innerText.trim()==='Passer')?.click()}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>{try{ACT.tab('prof')}catch(e){}}"); pg.wait_for_timeout(800)
    card=pg.evaluate("()=>!!document.querySelector('.bk-card')")
    rt=None
    if F=='index.html':
      rt=pg.evaluate("""()=>{localStorage.setItem('lot1_probe','42');const c=__LOT1.code();localStorage.setItem('lot1_probe','0');const ok=__LOT1.restore(c);return [c.length, ok, localStorage.getItem('lot1_probe')]}""")
      pg.evaluate("()=>document.querySelector('.bk-card')?.scrollIntoView()"); pg.wait_for_timeout(300); pg.screenshot(path=f'/tmp/lot1_prof_{"dark" if dark else "light"}.png')
    res[F+('_dark' if dark else '')]={'load':lt,'font':font,'card':card,'roundtrip':rt,'errs':errs[:4]}
    c.close()
  print(json.dumps(res,ensure_ascii=False,indent=1)); b.close()
finally: srv.kill()
