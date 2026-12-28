# Teste studio.html (serveur sur le port 8765, voir AGENTS.md)
from playwright.sync_api import sync_playwright
R=[]
def ck(n,v,x=''): R.append(bool(v)); print('OK  ' if v else 'ECHEC',n,str(x)[:260])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH')); c=b.new_context(viewport={'width':1500,'height':950}); q=c.new_page(); er=[]
    q.on('pageerror',lambda e:er.append(str(e)))
    U='http://localhost:8765/'
    q.goto(U+'manifest.webmanifest'); q.evaluate("localStorage.setItem('NEWTEST__protocol_base_v1','{\"xp\":777}')")
    q.goto(U+'studio.html'); q.wait_for_timeout(3500)
    fr=lambda:[f for f in q.frames if 'index.html' in f.url][0]
    def info(): 
        f=fr(); return f.evaluate("()=>({w:innerWidth,h:new Date().getHours(),x:S.xp,t:(document.querySelector('#lmday')||{}).innerText||'',H:document.querySelector('#main').scrollHeight,o:document.documentElement.scrollWidth-innerWidth})")
    def tap(box,txt): q.locator(f'#{box} button',has_text=txt).first.click(); q.wait_for_timeout(3000)
    i=info(); ck('matin 9 h, 390 px',i['h']==9 and i['w']==390 and i['x']==320,i)
    tap('hours','Soir'); i=info(); ck('soir 20 h, Lumi change',i['h']==20,i)
    hj=i['H']; tap('views','Découvrir'); i=info(); ck('Découvrir plus court',i['H']<hj,(hj,i['H']))
    for d,w in(('iPhone SE',320),('Android',412),('iPad paysage',1024),('Ordinateur',1440)):
        tap('devs',d); i=info(); ck(d,i['w']==w and i['o']<=0,i)
    q.screenshot(path='studio35.png')
    tap('devs','iPhone 15'); q.screenshot(path='studio35b.png')
    ck('vraies données intactes',q.evaluate("localStorage.getItem('NEWTEST__protocol_base_v1')")=='{"xp":777}')
    ck('aucune autre clé réelle',q.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('NEWTEST__')).length")==1,q.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('NEWTEST__'))"))
    q.goto(U+'index.html?h=20'); q.wait_for_timeout(1500); ck('h= ignoré hors bac à sable',q.evaluate("Math.abs(Date.now()-performance.timeOrigin)<60000"))
    ck('0 erreur JS',not er,er); b.close()
print(sum(R),'/',len(R))
