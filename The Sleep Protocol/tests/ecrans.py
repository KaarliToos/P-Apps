import json,sys
exec(open('audit.py').read().split("with sync_playwright")[0].replace("sys.argv[1]","'sleep.html'"))
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w,hh in ((320,568),(375,812),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)):
        for th in ('light','dark'):
            d=seed(12); d['theme']=th; d['ui']='expert'
            c=b.new_context(viewport={'width':w,'height':hh},timezone_id='Europe/Zurich',locale='fr-FR'); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.clock.install(time='2026-12-28T13:00:00+01:00')
            g.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if 'app.test' in r.request.url else r.fulfill(body=css,content_type='text/css') if 'googleapis' in r.request.url else r.abort())
            g.add_init_script("if(!localStorage.sleep_protocol_v1)localStorage.setItem('sleep_protocol_v1',%s)"%json.dumps(json.dumps(d))); g.goto('https://app.test/'); g.evaluate(axe)
            k=lambda q:(g.locator(q).first.evaluate('e=>e.click()'),g.clock.run_for(300))
            def chk(t):
                global bad
                g.clock.run_for(3200)
                x=g.evaluate("[...document.querySelectorAll('.app *,#shc *,nav *')].filter(e=>e.offsetParent&&!e.closest('svg')&&!e.classList.contains('vh')&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)).map(e=>e.className+'|'+e.tagName).slice(0,4)")
                v=[i['id']+':'+i['nodes'][0]['html'][:80] for i in g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})")['violations']] if w in(390,1440) else []
                if x or v: bad+=1; print(w,hh,th,t,x,v)
                if th=='light' and ((w,t) in((768,'auj'),(1024,'auj'),(1440,'auj'),(1440,'prog'),(1440,'jour'),(1440,'outils'),(1920,'adv'),(1440,'feuille'))): g.screenshot(path=f'shots/w{w}{t}.png')
            for t in ('auj','prog','outils','moi'): k(f'nav [data-v={t}]'); chk(t)
            for t in ('jour','adv','prof'): k('nav [data-v=moi]');k(f'#main [data-v={t}]');chk(t)
            k('nav [data-v=auj]');k('#main [data-a=day]');chk('feuille');k('#shc .x');k('#main [data-v=matin]');chk('matin')
            if w==1440 and th=='light':
                g.keyboard.press('Alt+3'); g.clock.run_for(300); print('Alt+3 ->',g.locator('nav .on').inner_text().replace('\n',' '))
            c.close()
    b.close()
print('écrans avec défaut :',bad,'sur',8*2*9)
from PIL import Image
o=Image.new('RGB',(1500,1500),'#888');pos=[('w1440auj',0,0,740),('w1440prog',750,0,740),('w1440jour',0,480,740),('w1440outils',750,480,740),('w768auj',0,960,400),('w1024auj',410,960,540),('w1440feuille',960,960,540)]
for f,x,y,W in pos:
    i=Image.open(f'shots/{f}.png').convert('RGB'); o.paste(i.resize((W,int(i.height*W/i.width))),(x,y))
o.save('shots/W.png')
