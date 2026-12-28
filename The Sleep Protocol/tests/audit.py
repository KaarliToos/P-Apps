import sys,json,base64,collections
from playwright.sync_api import sync_playwright
src=sys.argv[1]; html=open(src).read(); axe=open('axe/package/axe.min.js').read()
css="@font-face{font-family:'Fredoka';font-weight:300 700;src:url(data:font/woff2;base64,%s)}"%base64.b64encode(open('package/files/fredoka-latin-wght-normal.woff2','rb').read()).decode()
agg=collections.OrderedDict(); small=collections.Counter(); tiny=collections.Counter()
def seed(n):
    import datetime
    N=[]
    for i in range(n):
        d=(datetime.date(2026,12,28)-datetime.timedelta(days=i)).isoformat()
        N.append(dict(d=d,bed='22:50',up='07:05',lat=i%3,wk=i%3,q=3+i%3,mood=2,tags=[i%5],dream='un lac' if i%4==0 else '',st=i%3,isl=0,ci=i%3,dust=20))
    return dict(prof=dict(name='Charles',goal=8,wake='07:00',onb=1,ob2=1,age='adulte',issue=0,cur=6.5,hab=[]),nights=N,xp=400,dust=700,dustTot=700,crea={'0-0-1':'2026-12-20','0-1-2':'2026-12-21'},pg={'done':{'1':'2026-12-25','2':'2026-12-26'}})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(when,w=390,h=844,data=None,theme=None):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Europe/Zurich',locale='fr-FR',has_touch=True)
        g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.clock.install(time=when)
        def r(route):
            u=route.request.url
            if 'app.test' in u: route.fulfill(body=html,content_type='text/html; charset=utf-8')
            elif 'googleapis' in u: route.fulfill(body=css,content_type='text/css')
            else: route.abort()
        g.route('**/*',r)
        if data:
            data=dict(data); 
            if theme: data['theme']=theme
            g.add_init_script("if(!localStorage.getItem('sleep_protocol_v1'))localStorage.setItem('sleep_protocol_v1',%s)"%json.dumps(json.dumps(data)))
        g.goto('https://app.test/'); g.evaluate(axe); return g
    def check(g,name):
        g.clock.run_for(3500)
        r=g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})")
        for v in r['violations']:
            e=agg.setdefault(v['id'],[v['impact'],set(),{}]); e[1].add(name)
            for n in v['nodes']:
                d=(n['any'] or [{}])[0].get('data') or {}
                e[2][n['html'][:95]]=(d.get('contrastRatio'),d.get('fgColor'),d.get('bgColor')) if isinstance(d,dict) else ''
        for t in g.evaluate("""[...document.querySelectorAll('button,input,select,textarea,a')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().width<44||e.getBoundingClientRect().height<44)).map(e=>(e.className||e.id||e.tagName)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))"""): small[t]+=1
        for t in g.evaluate("""[...document.querySelectorAll('#main *,#shc *,nav *')].filter(e=>e.offsetParent&&!e.closest('svg')&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>(e.parentElement.className||e.parentElement.tagName)+'>'+e.tagName+' '+getComputedStyle(e).fontSize)"""): tiny[t]+=1
    W='2026-12-28T13:00:00+01:00'
    for th in ('light','dark'):
        g=page(W,data=seed(12),theme=th)
        k=lambda q:(g.locator(q).first.click(force=True),g.clock.run_for(300))
        for t in ('auj','prog','outils','moi'): k(f'nav [data-v={t}]'); check(g,th+':'+t)
        for t in ('jour','adv','prof'): k('nav [data-v=moi]'); k(f'#main [data-v={t}]'); check(g,th+':'+t)
        k('nav [data-v=outils]'); k('#main [data-v=coach]'); check(g,th+':coach')
        k('nav [data-v=auj]'); k('#main [data-v=matin]'); check(g,th+':matin')
        k('nav [data-v=auj]'); k('#main [data-a=day]'); check(g,th+':feuille-jour')
        print(th,'focus dans la feuille:',g.evaluate("document.activeElement.className"))
        for _ in range(12): g.keyboard.press('Tab')
        print(th,'après 12 Tab, encore dans la feuille ?',g.evaluate("!!document.activeElement.closest('#sh')"))
        g.keyboard.press('Escape'); g.clock.run_for(200); print(th,'focus après fermeture:',g.evaluate("document.activeElement.tagName+'.'+document.activeElement.className"))
    g=page(W)
    for i in range(12):
        check(g,'intro%d'%i)
        q='[data-a=onext]:not([disabled])'
        if g.locator('[data-a=ofin]').count(): break
        g.locator(q).last.click(force=True)
    # grand texte
    g=page(W,data=seed(12)); print('texte 200% : police body',g.evaluate("(()=>{document.documentElement.style.fontSize='200%';return getComputedStyle(document.querySelector('.chk')).fontSize})()"))
    for w,h in ((375,667),(393,852),(430,932),(844,390)):
        g=page(W,w,h,seed(12)); print(w,h,'débordement',g.evaluate("document.documentElement.scrollWidth-innerWidth"),'| nav haut',g.evaluate("innerHeight-document.querySelector('nav').getBoundingClientRect().top"))
    # reprise d'édition, données abîmées
    for name,raw in {'nuit sans isl':json.dumps(dict(seed(1),nights=[dict(d='2026-12-27',bed='23:00',up='07:00')])),'json cassé':'{oops','nights objet':'{"nights":{}}'}.items():
        c=b.new_context(); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:90])); g.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if 'app.test' in r.request.url else r.abort())
        g.add_init_script("localStorage.setItem('sleep_protocol_v1',%s)"%json.dumps(raw)); g.goto('https://app.test/')
        try:
            if 'isl' in name: g.locator('nav [data-v=moi]').click(); g.locator('#main [data-v=jour]').click()
        except Exception as e: er.append('clic impossible')
        print('données',name,'->',er or 'ok', '| main',len(g.inner_text('#main')))
    # perf
    g=page(W,data=seed(365)); print('perf 365 nuits, rendu ms:',g.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++)SP.render();return (performance.now()-t)/20})()"))
    b.close()
print('\nAXE')
for k,v in agg.items():
    print('-',k,v[0],len(v[2]),'éléments',sorted(v[1])[:14]); 
    for h,d in list(v[2].items())[:7]: print('     ',d,h)
print('\n<44px',small.most_common(25)); print('\n<13px',tiny.most_common(30))
