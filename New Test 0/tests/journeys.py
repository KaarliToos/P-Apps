# Parcours jour par jour, horloge simulée : python3 journeys.py <graines> <jours> [profils] (depuis tests/)
"""Labo : 20 profils fictifs x graines x jours simulés. Horloge avancée dans la page, données fictives, graines notées.
   python3 lab20.py [graines] [jours] [ans]   ->  lab.json"""
import sys,json,time,subprocess
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
SITE='..'; PORT=4311
#  nom, xp départ, options ecran, (ouvre, répond énergie, fait action, bilan soir, clics curieux), absence, réglages
IP=(390,844); SE=(320,568); PM=(430,932); PAD=(768,1024); PC=(1440,900)
PERS=[
 ('Débutant',0,IP,(.8,.8,.6,.4,3),0,{}),('Perdu dans les apps',0,SE,(.6,.4,.4,.1,1),0,{'lv':'d'}),('Expérimenté',900,IP,(.95,.9,.8,.7,6),0,{}),
 ('Fan de statistiques',900,PC,(.95,.95,.8,.8,8),0,{'lv':'m'}),('Sportif',300,PM,(.9,.8,.9,.4,4),0,{}),('Peu motivé',60,IP,(.35,.5,.25,.2,1),0,{}),
 ('Très occupé',150,IP,(.6,.3,.4,.1,0),0,{}),('Deux minutes',60,IP,(.8,.9,.35,.1,0),0,{'lv':'d'}),('Adolescent',0,IP,(.8,.6,.6,.3,6),0,{'age':'teen'}),
 ('Senior',60,PAD,(.8,.8,.7,.6,1),0,{'txt':'1.3','lv':'d'}),('Accessibilité',300,IP,(.8,.8,.6,.5,2),0,{'txt':'1.3','motion':1}),('Sans gamification',300,IP,(.7,.6,.7,.4,1),0,{'lv':'d'}),
 ('Gamer',0,PM,(1,.9,.95,.8,12),0,{}),('Retour après 30 jours',400,IP,(.8,.8,.6,.4,3),30,{}),('Fidèle depuis un an',3000,IP,(.95,.9,.85,.8,4),0,{}),
 ('Hors connexion',300,IP,(.8,.7,.6,.4,3),0,{'off':1}),('Refuse la mémoire',300,IP,(.8,0,.6,0,3),0,{'mem':0}),('Gratuit',150,IP,(.8,.7,.6,.4,3),0,{'lang':'en'}),
 ('Premium (pas encore créé)',900,PC,(.9,.8,.7,.6,5),0,{'lang':'hu','dark':1}),('Fondateur',3000,IP,(1,.9,.9,.9,10),0,{'lv':'m','dark':1}),
]
CLOCK="(()=>{const R=Date;const k='__labt';let b=+(sessionStorage.getItem(k)||0)||new R(2027,0,4,8,0).getTime();window.__set=t=>{b=t;sessionStorage.setItem(k,t)};window.__get=()=>b;window.Date=class extends R{constructor(...a){a.length?super(...a):super(b)}static now(){return b++}}})()"
RUN="""async([seed,days,pr,gap,mem])=>{
 let x=seed*48271%2147483647||1;const rnd=()=>(x=x*48271%2147483647)/2147483647,ch=p=>rnd()<p;const [pO,pE,pA,pS,cur]=pr;
 const H=3600e3,t0=__get(),bad=[],xp=[],wait=()=>new Promise(r=>setTimeout(r,0));let shown=0,open=0,act=0,back=0,backOK=0,eve=0,over=0,last=S.xp,miss=0,clicks=0;
 const $=s=>document.querySelector(s),tap=s=>{const e=$(s);if(e&&!e.disabled){e.click();return true}return false};
 const chk=w=>{const t=document.getElementById('app').innerText;if(/undefined|NaN|\\[object/.test(t))bad.push('texte cassé '+w);const g=t.match(/.{0,30}(tu as perdu|série perdue|(^|[^\\p{L}])(échec|raté|ratée|déçue)([^\\p{L}]|$)|m.as manqué).{0,30}/iu);if(g&&!/Aucune pénalité|question ratée/.test(g[0]))bad.push('ton : '+g[0]);if((window.AGEAPI?AGEAPI.get():'')!=='adult'&&/PILLZ/.test(t))bad.push('PILLZ sans âge adulte '+(S.sub||S.tab));if(S.xp<last)bad.push('XP en baisse '+w);last=S.xp;const m=document.getElementById('main');if(m.scrollWidth-m.clientWidth>2){over++;bad.push('déborde '+w+' '+(S.sub||S.tab))}};
 for(let d=0;d<days;d++){
  if(gap&&d===5){d+=gap;__set(t0+d*24*H)}
  const o=ch(pO);if(!o){miss++;continue}open++;
  __set(t0+d*24*H+(rnd()*3|0)*H);try{shClose()}catch(e){}ACT.tab('dashb');
  const vecu=Object.values(PROG.state().done||{}).some(a=>a.length);if(vecu&&(miss>=3||(gap&&d===5+gap))){back++;if(!mem||/revoir|again|Örülök/.test(($('#lmday')||{}).innerText||''))backOK++}miss=0;
  if($('#lmday'))shown++;if(ch(pE)&&tap('#lmday [data-a=lmen][data-v="'+(rnd()*3|0)+'"]')){if(ch(.4))ACT.x1set&&(ACT.x1set((rnd()*3|0)+'|'+['coffee','lunch','bed'][rnd()*3|0]),shClose())}
  for(let i=0;i<3;i++)if(ch(pA)){if(i===0&&ch(.6)&&tap('#lmday [data-a=lmdo]'))act++;else{const l=[...document.querySelectorAll('.d2rings li:not(.ok) [data-a=pact]')];if(l.length){l[rnd()*l.length|0].click();act++}}}
  chk('matin j'+d);
  for(let i=0;i<cur;i++){const s=$('#sheet').classList.contains('on'),l=[...document.querySelectorAll(s?'#sheetin [data-a]':'#main [data-a],#bnav [data-a]')].filter(e=>e.offsetParent&&!/^(doreset|asyncexp|asyncimpok|bkimp|unexp|evex|lxc|lmon|lmlv|lmdel|pact|v33txt)/.test(e.dataset.a));if(!l.length)break;l[rnd()*l.length|0].click();clicks++;if(i%3===0)await wait()}
  if(cur)chk('curieux j'+d);
  if(ch(pS)){__set(t0+d*24*H+12*H);try{shClose()}catch(e){}ACT.tab('dashb');if(tap('#lmday [data-a=lmeve][data-v="'+(rnd()*3|0)+'"]'))eve++;tap('#lmday [data-a=lmob][data-v='+['time','tired','forgot','mood','none'][Math.min(4,rnd()*rnd()*6|0)]+']');chk('soir j'+d)}
  if(window.__trace&&d%20===0)__trace.push([d,S.xp,act,PROTO.DASH2.rings.join(),(PROG.state().acts||[]).map(a=>a[1]).join('/'),PROG.state().test,!!$('#lmday'),(PROG.state().done[Object.keys(PROG.state().done).sort().pop()]||[]).join()]);if([1,7,30,100,365].includes(d+1)||d===days-1)xp.push([d+1,S.xp]);if(d%4===0)await wait()}
 for(const k in localStorage)if(/^NEWTEST__protocol_/.test(k)){const v=localStorage[k];if(/^[{[]/.test(v))try{JSON.parse(v)}catch(e){bad.push('JSON abîmé '+k)}}
 await new Promise(r=>setTimeout(r,60));const M=V34.mem();
 return {trace:window.__trace,led:(()=>{try{const u=JSON.parse(localStorage.getItem('protocol_univers_v1'));return [Object.keys(u),(u.led||[]).slice(-6),JSON.stringify(u.d||{}).slice(-300)]}catch(e){return ''+e}})(),open,act,eve,shown,back,backOK,clicks,xp,lvl:lvl(),locked:PROG.U.filter(u=>u[1]>S.xp).length,mem:Object.keys(M.d).length,bad:[...new Set(bad)].slice(0,6),pillz:null}}"""
SEEDJS="""([xp,o])=>{localStorage.setItem('protocol_base_v1',JSON.stringify({lang:o.lang||'fr',theme:o.dark?'dark':'',xp:xp,tab:'dashb'}));const p=JSON.parse(localStorage.getItem('protocol_prog_v1')||'{}');p.onb=true;p.seen=PROG.U.filter(u=>u[1]<=xp).map(u=>u[0]);p.done=xp?{'2027-01-03':[0]}:{};p.acts=[['💧',"Boire 1,5 L d'eau"],['🚶','Marcher 10 minutes'],['🫁','Respirer 2 minutes']];localStorage.setItem('protocol_prog_v1',JSON.stringify(p));localStorage.setItem('protocol_mem_v1',JSON.stringify({d:{},on:o.mem!==0,lv:o.lv||'p'}));if(o.txt)localStorage.setItem('protocol_a11y_v1',JSON.stringify({txt:o.txt}));if(o.age)localStorage.setItem('protocol_age_v1',o.age)}"""
def work(a):
  part,seeds,days=a; res=[]
  with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'))
    for i in part:
      n,xp,(w,h),pr,gap,o=PERS[i]
      for s in range(seeds):
        c=b.new_context(viewport={'width':w,'height':h},is_mobile=w<800,has_touch=w<800,locale='fr-FR',reduced_motion='reduce'); c.add_init_script(CLOCK); p=c.new_page(); er=[]; p.on('pageerror',lambda e:er.append(str(e)[:160])); p.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        p.goto(f'http://localhost:{PORT}/index.html'); p.wait_for_timeout(250); p.evaluate(SEEDJS,[xp,o]); p.reload(); p.wait_for_timeout(350)
        if o.get('off'): c.set_offline(True)
        try: r=p.evaluate(RUN,[i*1000+s+1,days,list(pr),gap,o.get('mem',1)])
        except Exception as e: r={'bad':['arrêt : '+str(e)[:200]],'open':0,'act':0,'eve':0,'shown':0,'back':0,'backOK':0,'clicks':0,'xp':[],'lvl':0,'locked':0,'mem':0}
        r.update(p=n,seed=i*1000+s+1,err=er[:4]); res.append(r); c.close()
    b.close()
  return res
if __name__=='__main__':
  seeds,days=int(sys.argv[1]),int(sys.argv[2]); srv=subprocess.Popen(['python3','-m','http.server',str(PORT),'-d',SITE],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1); t=time.time()
  try:
    only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(20))
    with ProcessPoolExecutor(3) as ex: R=[r for l in ex.map(work,[(only[k::3],seeds,days) for k in range(3) if only[k::3]]) for r in l]
  finally: srv.terminate()
  json.dump(R,open(f'lab-{days}.json','w'),ensure_ascii=False)
  for n,*_ in PERS:
    q=[r for r in R if r['p']==n]
    if q: m=lambda k:round(sum(r[k] for r in q)/len(q),1); print(f"{n:26} parcours {len(q)} jours {m('open')} actions {m('act')} soirs {m('eve')} retours {sum(r['backOK'] for r in q)}/{sum(r['back'] for r in q)} niv {m('lvl')} verrous {m('locked')} xp {q[0]['xp']} {'!! '+str([(r['seed'],r['bad'],r['err']) for r in q if r['bad'] or r['err']][:2]) if any(r['bad'] or r['err'] for r in q) else ''}")
  print('TOTAL',len(R),'parcours,',sum(r['open'] for r in R),'jours joués,',sum(r['clicks'] for r in R),'clics curieux, problèmes',sum(bool(r['bad'] or r['err']) for r in R),'en',round(time.time()-t),'s')
