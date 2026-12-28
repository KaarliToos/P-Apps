import json,sys
exec(open('audit.py').read().split("with sync_playwright")[0].replace("sys.argv[1]","'sleep.html'"))
from PIL import Image
res=[]
def ok(n,c,x=''): res.append(c); print('OK ' if c else 'RATÉ',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(when='2026-12-28T13:00:00+01:00',raw=None,w=390,h=844,init='',scale=1):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Europe/Zurich',locale='fr-FR',device_scale_factor=scale); g=c.new_page(); g.on('pageerror',lambda e:ok('erreur JS',False,str(e))); g.clock.install(time=when)
        g.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if 'app.test' in r.request.url else r.fulfill(body=css,content_type='text/css') if 'googleapis' in r.request.url else r.abort())
        if raw is not None: g.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('sleep_protocol_v1',%s)}"%json.dumps(raw))
        if init: g.add_init_script(init)
        g.goto('https://app.test/'); g.clock.run_for(300); return g
    def k(g,q): l=g.locator(q).first; assert l.is_visible(),q; l.evaluate('e=>{e.focus();e.click()}'); g.clock.run_for(300)
    S=json.dumps(seed(12))
    g=page(raw='{oops'); ok('sauvegarde abîmée : copie gardée',g.evaluate("localStorage.getItem('sleep_protocol_v1_secours')")=='{oops')
    g=page(raw=S); ok('12 nuits gardées après mise à jour',g.evaluate("SP.D().nights.length")==12 and g.evaluate("SP.D().dustTot")==700)
    ok('rappel de sauvegarde affiché',g.locator('#main [data-a=exp]').count()==1)
    g.context.grant_permissions(['clipboard-read','clipboard-write']); k(g,'#main [data-a=exp]'); txt=g.input_value('#expt'); k(g,'[data-a=expcp]'); k(g,'#shc .x'); g.evaluate('SP.render()'); ok('rappel parti après copie',g.locator('#main [data-a=exp]').count()==0)
    k(g,'nav [data-v=moi]');k(g,'#main [data-v=prof]');k(g,'[data-a=imp]'); x=json.loads(txt); x['nights']=x['nights'][:3]; g.fill('#impt',json.dumps(x)); k(g,'[data-a=impok]'); ok('restaurer demande une confirmation',g.evaluate("SP.D().nights.length")==12)
    k(g,'[data-a=impok]'); ok('restauration faite + ancienne copie',g.evaluate("SP.D().nights.length")==3 and len(json.loads(g.evaluate("localStorage.getItem('sleep_protocol_v1_avant')"))['nights'])==12)
    g=page(raw=S); k(g,'#main [data-a=rits]'); g.locator('#shc [data-v="3"]').focus(); g.keyboard.press('Enter'); g.clock.run_for(300)
    ok('rituel : le focus reste sur l\'étape cochée',g.evaluate("document.activeElement.getAttribute('data-v')")=='3' and g.locator('#shc [data-v="3"]').get_attribute('aria-pressed')=='true')
    ok('fond bloqué pendant la fenêtre',g.evaluate("document.querySelector('.app').inert")); g.keyboard.press('Escape'); ok('fond débloqué après',not g.evaluate("document.querySelector('.app').inert"))
    # Lumi s'adapte
    def L(st,when,rit=False):
        d=seed(3); d['nights'][0]['st']=st; return page(when,json.dumps(d)).inner_text('.hero .lead')
    m=[L(0,'2026-12-28T09:00:00+01:00'),L(2,'2026-12-28T09:00:00+01:00')]; ok('Lumi : message différent selon la nuit',m[0]!=m[1],m)
    # voix
    stub="window.__say=[];window.__c=0;window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'fr-FR'}],cancel(){window.__c++},speak(u){window.__say.push(u.text);setTimeout(()=>u.onend(),1000)}}});"
    g=page(raw=S,init=stub); k(g,'nav [data-v=outils]');k(g,'[data-a=story]');n=g.locator('.story p').count();k(g,'#stv');g.clock.run_for(20000); ok('histoire lue en entier (voix simulée)',g.evaluate('__say.length')==n,n)
    k(g,'#stv');g.clock.run_for(1200);k(g,'#shc .x');a=g.evaluate('__say.length');g.clock.run_for(9000); ok('fermer coupe la voix',g.evaluate('__say.length')==a)
    g=page(raw=S,init="window.__w=[];Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{__w.push('on');return {release(){__w.push('off')}}}}})"); k(g,'nav [data-v=outils]');k(g,'[data-a=breath]');k(g,'#brgo');k(g,'#shc .x'); ok('écran gardé allumé puis relâché (simulé)',g.evaluate('__w')==['on','off'],g.evaluate('__w'))
    # grand texte
    im=[]
    for w in (320,375,390):
        d=seed(12); d['fs']=1.3; g=page(raw=json.dumps(d),w=w); bad=[]
        def ov(t):
            g.clock.run_for(3000); x=g.evaluate("[...document.querySelectorAll('#main *,#shc *,nav *')].filter(e=>e.offsetParent&&!e.closest('svg')&&!e.closest('.vh')&&!e.classList.contains('vh')&&(e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline'&&e.tagName=='BUTTON')).map(e=>e.className+'|'+e.innerText.slice(0,20))")
            if x: bad.append((t,x[:4]))
        for t in ('auj','prog','outils','moi'): k(g,f'nav [data-v={t}]'); ov(t); (w==375 and t in('auj','outils')) and (g.screenshot(path=f'shots/fs{t}.png'),im.append(f'shots/fs{t}.png'))
        for t in ('jour','adv','prof'): k(g,'nav [data-v=moi]');k(g,f'#main [data-v={t}]');ov(t)
        k(g,'nav [data-v=auj]');k(g,'#main [data-v=matin]');ov('matin')
        ok(f'texte Max, largeur {w} : rien ne dépasse',not bad,bad)
    g=page(raw=S); g.screenshot(path='shots/l1.png'); k(g,'nav [data-v=prog]'); g.screenshot(path='shots/l2.png'); k(g,'nav [data-v=moi]');k(g,'#main [data-v=prof]'); g.locator('[data-a=fs]').first.scroll_into_view_if_needed(); g.screenshot(path='shots/l3.png'); k(g,'nav [data-v=outils]');k(g,'[data-a=story]'); g.clock.run_for(3000); g.screenshot(path='shots/l4.png')
    b.close()
fs=['shots/l1.png','shots/l2.png','shots/l3.png','shots/l4.png','shots/fsauj.png','shots/fsoutils.png']
o=Image.new('RGB',(3*400,2*854),'#888')
for i,f in enumerate(fs): o.paste(Image.open(f).convert('RGB'),((i%3)*400,(i//3)*854))
o.save('shots/L.png'); print(sum(res),'/',len(res))
