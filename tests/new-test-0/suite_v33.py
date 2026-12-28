import sys,time,subprocess,json,random
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','4300','-d','site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U='http://localhost:4300/v33/'; R=[]
def ck(n,c,x=''): R.append(bool(c)); print('OK   ' if c else 'ECHEC',n,x if not c else '')
SEED=open('ax2.py').read().split('SEED="""')[1].split('"""')[0].replace("\\\\'","\\'")
KEYS="()=>{const r={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);r[k]=localStorage.getItem(k)}return r}"
def ctx(b,w=390,h=844,**k): 
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True,locale='fr-FR',**k); p=c.new_page(); p.er=[]; p.on('pageerror',lambda e:p.er.append(str(e)[:200])); return c,p
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
  # premier lancement complet au doigt
  c,p=ctx(b); p.goto(U); p.wait_for_timeout(900); ck('Fredoka chargée',p.evaluate("()=>document.fonts.check('600 16px Fredoka')&&[...document.fonts].some(f=>f.family.includes('Fredoka')&&f.status=='loaded')"))
  import re; seen={}
  LIST=open('first.py').read().split('LIST="""')[1].split('"""')[0].replace('\\\\n','\\n')
  for i in range(60):
    p.wait_for_timeout(600)
    if p.evaluate("()=>PROG.state().onb&&S.tab=='dashb'"): break
    l=p.evaluate(LIST); q=[x for x in l if x[3]=='INPUT']
    if q and 'i' not in seen: p.touchscreen.tap(q[0][1],q[0][2]); p.keyboard.type('Zoé'); seen['i']=1; continue
    C=[x for x in l if x[3]!='INPUT' and x[0] not in('✕','‹','') and 'Passer' not in x[0]]
    if not C: continue
    g=lambda x:0 if x[0]=='↓' or 'un toucher' in x[0] else 1 if re.search('suivant|continuer|parti|commence|valider|connaissance|entrer|go|jouer',x[0],re.I) else 2
    C.sort(key=lambda x:(g(x) if seen.get(x[0],0)<4 else 5,seen.get(x[0],0),x[2])); seen[C[0][0]]=seen.get(C[0][0],0)+1; p.touchscreen.tap(C[0][1],C[0][2])
  st=p.evaluate("()=>({onb:PROG.state().onb,tab:S.tab,xp:S.xp,main:document.getElementById('main').innerText.length})"); print('   parcours:',st,'étapes',i); ck('premier lancement fini au doigt, sans maintenir',st['onb'] and st['tab']=='dashb',l); ck('premier lancement sans erreur JS',not p.er,p.er); ck('pas de « undefined »',p.evaluate("()=>!/undefined|NaN/.test(document.body.innerText)")); p.screenshot(path='sh/v33-first.png'); c.close()
  # données v32 → v33
  c,p=ctx(b); p.goto('http://localhost:4300/lot1/'); p.wait_for_timeout(500); p.evaluate(SEED,3000); p.reload(); p.wait_for_timeout(500); p.evaluate("()=>{ACT.sub('evo');ACT.tab('dashb')}"); a=p.evaluate(KEYS); p.goto(U); p.wait_for_timeout(900); z=p.evaluate(KEYS); ck('sauvegarde v32 conservée',all(k in z for k in a) and p.evaluate('()=>S.xp')==json.loads(a['protocol_base_v1'])['xp'])
  # fenêtres
  ck('fenêtre fermée ignorée par VoiceOver',p.evaluate("()=>document.getElementById('sheet').inert&&!document.getElementById('main').inert"))
  p.evaluate("()=>ACT.aset()"); p.wait_for_timeout(300); ck('fenêtre ouverte : fond inactif, focus dedans, titre lu',p.evaluate("()=>{const s=document.getElementById('sheet');return !s.inert&&document.getElementById('main').inert&&s.contains(document.activeElement)&&!!document.getElementById(document.getElementById('sheetin').getAttribute('aria-labelledby'))}")); p.screenshot(path='sh/v33-set.png')
  p.touchscreen.tap(*p.evaluate("()=>{const r=document.querySelector('[data-a=v33txt][data-v=\"1.3\"]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")); p.wait_for_timeout(300); ck('texte A++ appliqué',p.evaluate("()=>getComputedStyle(document.getElementById('main')).zoom")=='1.3')
  bad=[]
  for t in p.evaluate("()=>Object.keys(PAGES)"):
    p.evaluate("t=>{shClose();TABS.includes(t)?ACT.tab(t):ACT.sub(t);shClose()}",t); p.wait_for_timeout(120)
    o=p.evaluate("()=>{const m=document.getElementById('main');return m.scrollWidth-m.clientWidth}"); 
    if o>2: bad.append((t,o))
  ck('A++ : aucune page ne déborde',not bad,bad); p.evaluate("()=>{ACT.tab('dashb');shClose()}"); p.wait_for_timeout(500); p.screenshot(path='sh/v33-big.png'); p.evaluate("()=>{ACT.v33txt('1');shClose()}")
  p.evaluate("()=>ACT.tab('shop')"); p.wait_for_timeout(300); ck('même niveau partout',p.evaluate("()=>{const a=document.getElementById('lvlbtn').innerText.match(/\\d+/)[0],m=document.getElementById('main').innerText.match(/Niv\\. ?(\\d+)/);return m&&m[1]===a}")); ck('crayon remplacé par un bouton en bas',p.evaluate("()=>!!document.getElementById('lyinl')&&getComputedStyle(document.getElementById('lyfab')).display=='none'"))
  p.evaluate("()=>ACT.lyon()"); p.wait_for_timeout(200); ck('Agencer fonctionne',p.evaluate("()=>LAYOUTAPI.on()&&!!document.querySelector('.lytb')")); p.evaluate("()=>ACT.lyoff()")
  p.evaluate("()=>ACT.tab('prof')"); ck('lot 1 gardé : carte Mes données et code de sauvegarde',p.evaluate("()=>!!document.getElementById('bkcode')&&__LOT1.code().startsWith('UNLOCK1.')&&!('__x' in __LOT1.dump())"))
  p.evaluate("()=>{const c=__LOT1.code();const x=S.xp;__LOT1.restore(c);__LOT1.restore(__LOT1.code())}"); ck('lot 1 : restaurer deux fois ne gonfle pas la copie',p.evaluate("()=>!/__lot1/.test(localStorage.getItem('__lot1_backup_before_restore'))"))
  # import
  imp="(o)=>{ACT.asyncimp();document.getElementById('aimpt').value=JSON.stringify(o);ACT.asyncimpok()}"
  a=p.evaluate(KEYS)
  for n,o in (('cassé',{'app':'THE Protocol','data':{'protocol_dash2_v1':'{"order":'}}),('vide',{'app':'THE Protocol','data':{}}),('autre app',{'app':'X','data':{}})): p.evaluate(imp,o); p.wait_for_timeout(100); ck('import '+n+' : rien ne change',p.evaluate(KEYS)==a)
  g=dict(a); g.pop('protocol_univers_v1',None); bk=json.loads(g['protocol_base_v1']); bk['xp']=1234; g['protocol_base_v1']=json.dumps(bk); p.evaluate("()=>localStorage.setItem('protocol_ideas_v1','{}')"); p.evaluate(imp,{'app':'THE Protocol','data':g}); p.wait_for_timeout(1900); ck('import valide remplace tout',p.evaluate('()=>S.xp')==1234,p.evaluate('()=>S.xp'))
  # stockage plein
  p.evaluate("()=>{const f=Storage.prototype.setItem;window.__o=f;let q='x'.repeat(200000);try{for(let i=0;;i++)f.call(sessionStorage,'z'+i,q)}catch(e){};try{for(let i=0;;i++)f.call(localStorage,'zz'+i,q)}catch(e){};try{for(let i=0;;i++)f.call(localStorage,'zy'+i,'x'.repeat(50))}catch(e){}}"); p.wait_for_timeout(200); p.evaluate("()=>{try{localStorage.setItem('protocol_x','y'.repeat(9000))}catch(e){}}"); p.wait_for_timeout(200); ck('stockage plein : message visible',p.evaluate("()=>!!document.getElementById('v33warn')")); p.screenshot(path='sh/v33-warn.png'); p.evaluate("()=>{for(const s of [localStorage,sessionStorage]){const k=[];for(let i=0;i<s.length;i++)k.push(s.key(i));k.filter(x=>/^z/.test(x)).forEach(x=>s.removeItem(x))}}")
  # effacer
  p.evaluate("()=>{localStorage.setItem('protocol_age_v1','{\"a\":\"adult\"}');localStorage.setItem('protocol_home_v1','{}');localStorage.setItem('__lot1_backup_before_restore','{\"a\":1}')}"); p.evaluate("()=>new Promise(r=>{const q=indexedDB.open('protocol_evolution_photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>{const t=q.result.transaction('p','readwrite');t.objectStore('p').put('photo','k1');t.oncomplete=()=>{q.result.close();r()}}})")
  p.evaluate("()=>ACT.reset()"); p.wait_for_timeout(300); p.screenshot(path='sh/v33-reset.png'); p.evaluate("()=>ACT.doreset()"); p.wait_for_timeout(2600); z=p.evaluate(KEYS)
  ck('Effacer : plus rien de personnel',p.evaluate('()=>S.xp')==0 and 'protocol_age_v1' not in z and 'protocol_home_v1' not in z and not json.loads(z['protocol_prog_v1'])['onb'],list(z)); ck('Effacer : photos supprimées',p.evaluate("()=>new Promise(r=>{const q=indexedDB.open('protocol_evolution_photos',1);q.onsuccess=()=>{const g=q.result.transaction('p').objectStore('p').count();g.onsuccess=()=>r(g.result)}})")==0); ck('aucune erreur JS (données)',not p.er,p.er); c.close()
  # hors connexion + mise à jour
  c,p=ctx(b); p.goto(U); p.wait_for_timeout(1500); p.reload(); p.wait_for_timeout(1200); c.set_offline(True); p.reload(); p.wait_for_timeout(900); ck('hors connexion',p.evaluate("()=>typeof S==='object'&&document.getElementById('main').children.length>0")); c.set_offline(False)
  f='site/v33/index.html'; s=open(f).read(); open(f,'w').write(s+'<!--n-->'); p.reload(); p.wait_for_timeout(2200); ck('mise à jour annoncée',p.evaluate("()=>/nouvelle version/.test((document.getElementById('v33warn')||{}).innerText||'')")); open(f,'w').write(s); c.close()
  # hasard
  tot=0; allerr=[]; und=set()
  for g in range(int(sys.argv[1])):
    random.seed(g); c,p=ctx(b,*random.choice([(390,844),(320,568),(430,932)]),color_scheme=random.choice(['light','dark']),reduced_motion='reduce'); p.goto(U); p.wait_for_timeout(300); p.evaluate(SEED,random.choice([0,150,900,3000])); p.evaluate("l=>{const o=JSON.parse(localStorage.getItem('protocol_base_v1'));o.lang=l;localStorage.setItem('protocol_base_v1',JSON.stringify(o))}",random.choice(['fr','en','hu'])); p.reload(); p.wait_for_timeout(300)
    r=p.evaluate("""async([seed,N])=>{let x=seed*7919+1;const rnd=n=>{x=(x*48271)%2147483647;return x%n};let k=0;const u=new Set();for(let i=0;i<N;i++){const s=document.getElementById('sheet').classList.contains('on');const l=[...document.querySelectorAll(s?'#sheetin [data-a]':'#main [data-a],#bnav [data-a],header [data-a]')].filter(e=>e.offsetParent&&!/^(doreset|asyncexp|asyncimpok|unexp|evex|lxc)/.test(e.dataset.a));if(!l.length){try{shClose()}catch(e){};ACT.tab('dashb');continue}l[rnd(l.length)].click();k++;if(i%5==0)await new Promise(r=>setTimeout(r,8));if(i%20==0&&/undefined|NaN/.test(document.getElementById('app').innerText))u.add(S.sub||S.tab)}await new Promise(r=>setTimeout(r,500));const sh=document.getElementById('sheet');return [k,[...u],sh.classList.contains('on')!==sh.inert]}""",[g+1,400]); tot+=r[0]; und|=set(r[1]); allerr+=p.er; 
    if not r[2]: allerr.append('inert désynchronisé graine '+str(g))
    c.close()
  ck(f'{tot} actions au hasard, 0 erreur',not allerr,allerr[:5]); ck('aucun « undefined » affiché',not und,und); b.close()
finally: srv.terminate()
print(sum(R),'/',len(R))
