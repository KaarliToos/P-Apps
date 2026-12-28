import glob,base64,sys
from playwright.sync_api import sync_playwright
from PIL import Image
css="@font-face{font-family:'Fredoka';font-weight:300 700;src:url(data:font/woff2;base64,%s)}"%base64.b64encode(open('package/files/fredoka-latin-wght-normal.woff2','rb').read()).decode()
html=open('sleep.html').read(); n=[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def mk(w=390,hh=844,when='2026-12-26T19:30:00+01:00'):
        c=b.new_context(viewport={'width':w,'height':hh},timezone_id='Europe/Paris',locale='fr-FR')
        g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('dialog',lambda d:d.accept())
        g.clock.install(time=when)
        def r(route):
            u=route.request.url
            if 'app.test' in u: route.fulfill(body=html,content_type='text/html; charset=utf-8')
            elif 'googleapis' in u: route.fulfill(body=css,content_type='text/css')
            else: route.abort()
        g.route('**/*',r); g.goto('https://app.test/'); return g
    g=mk()
    def ov(tag):
        x=g.evaluate("document.documentElement.scrollWidth-innerWidth"); 
        if x>0: print('OVERFLOW',tag,x)
    def s(full=False):
        n[0]+=1; g.clock.run_for(3500); ov(n[0]); g.screenshot(path=f'shots/n{n[0]}.png',full_page=full)
    def k(q): l=g.locator(q).first; assert l.is_visible() and l.is_enabled(),q; l.click(force=True); g.clock.run_for(300)
    N='#main .btn[data-a=onext]'
    s();k(N);s();k(N);s();k('[data-a=oegg]') if 0 else k(N); k('[data-a=oegg]'); s();k(N);s();k(N)
    g.fill('#oname','Charles');k(N);k('[data-v="age:adulte"]');s();k(N);g.fill('#owake','07:00');k(N);k('[data-v="cur:5"]');k(N);k('[data-v="issue:0"]');k(N);k('[data-v="hab:0"]');k('[data-v="hab:3"]');s();k(N);s()
    k('[data-a=ofin]'); s()
    k('#main [data-a=day]'); s(); k('[data-a=dayok]'); k('nav [data-v=prog]'); s(True)
    k('nav [data-v=outils]'); s(True)
    for t in ['breath','sounds','story','scan','vider','nuit','rits','cycles']: k(f'#main [data-a={t}]'); k('#shc .x')
    k('[data-a=scan]');k('#scg');s();k('#shc .x')
    k('nav [data-v=moi]'); s(); k('#main [data-v=jour]'); k('.back'); k('#main [data-v=adv]'); k('.back'); k('#main [data-v=prof]'); s()
    k('nav [data-v=auj]'); k('#main [data-v=matin]'); s()
    for v in ['lat:0','wk:0','q:5']: k(f'[data-v="{v}"]')
    k('[data-a=fmore]'); k('[data-v="mood:4"]'); k('[data-a=flog]'); s(); k('#shc .btn')
    k('#main [data-a=rits]')
    for i in range(5): k(f'#shc [data-v="{i}"]')
    s(); k('#shc .x'); s()
    print(g.evaluate("(()=>{const d=SP.D();return [Object.keys(d.pg.done),d.dust,d.xp,Object.keys(d.daily),d.rit]})()"))
    # le lendemain, minuit passé, puis 31 jours
    g.clock.set_fixed_time('2026-12-27T00:30:00+01:00') ; g.evaluate("SP.render()"); print('00:30', g.inner_text('.card:nth-of-type(2) h2'))
    import datetime
    for i in range(1,31):
        d=datetime.datetime(2026,12,26,12)+datetime.timedelta(days=i); g.clock.set_fixed_time(d); g.evaluate("SP.render()")
        k('nav [data-v=prog]'); k('#main .btn[data-a=day]'); ov('d%d'%i)
        if i in(6,): s()
        k('[data-a=dayok]')
    k('nav [data-v=auj]'); print('fin',g.inner_text('#main')[:300]); print('jours',g.evaluate("Object.keys(SP.D().pg.done).length"))
    d+=datetime.timedelta(days=1); g.clock.set_fixed_time(d); g.evaluate("SP.render()"); print('J+1',g.inner_text('#main').replace('\n',' | '))
    k('nav [data-v=moi]');k('[data-a=intro]');k('[data-a=ojump]');print('replay',g.locator('nav').is_visible())
    k('#main [data-v=prof]');k('[data-a=reset]');k('[data-a=reset]');print('reset',g.inner_text('.ob h1'))
    # ancien utilisateur, petit écran, ado
    g=mk(320,640); g.evaluate("localStorage.setItem('sleep_protocol_v1',JSON.stringify({prof:{name:'Zoé',goal:9,wake:'06:45',onb:1,age:'ado',issue:1},nights:[],xp:200,dustTot:300,dust:300}))"); g.reload()
    s(); 
    for i in range(12):
        if g.locator('[data-a=ofin]').count(): break
        ov('p%d'%i); k(N if not g.locator(N).count() or g.locator(N).first.is_enabled() else '.obt .link')
    s(); k('[data-a=ofin]'); print('ancien',g.evaluate("[SP.D().xp,SP.D().prof.name,SP.D().prof.age]")); s()
    b.close()
for f,(a,z) in {'A':(1,8),'B':(9,16),'C':(17,n[0])}.items():
    ims=[Image.open(f'shots/n{i}.png').convert('RGB') for i in range(a,z+1)]
    W=sum(i.width+12 for i in ims[:4]);
    rows=[ims[i:i+4] for i in range(0,len(ims),4)]
    H=sum(max(i.height for i in r)+12 for r in rows); W=max(sum(i.width+12 for i in r) for r in rows)
    o=Image.new('RGB',(W,H),'#888');y=0
    for r in rows:
        x=0
        for i in r:o.paste(i,(x,y));x+=i.width+12
        y+=max(i.height for i in r)+12
    o.save(f'shots/{f}.png')
