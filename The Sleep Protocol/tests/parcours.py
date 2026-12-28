# Parcours fictifs dans la vraie app. Usage : sim.py fichier.html graine_debut nombre
import sys,json,collections
from playwright.sync_api import sync_playwright
src,s0,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); html=open(src).read()
JS=r"""
(async function(a){
 var seed=a.seed;function R(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 var pick=function(x){return x[Math.floor(R()*x.length)]},errs=[],w=[];
 window.onerror=function(m,f,l){errs.push(m+' @'+l)};
 // horloge fictive
 var RD=window.__RD||(window.__RD=Date),now=new RD(2026,0,5,9,0).getTime()+Math.floor(R()*300)*864e5;
 window.Date=class extends RD{constructor(...x){if(x.length)super(...x);else super(now)}static now(){return now}};
 localStorage.clear();SP.reset0&&SP.reset0();
 var age=pick(['ado','adulte','senior','']),P={name:pick(['','Zoé','<b>x</b>',"L'Été",'😀😀']),goal:pick([7,8,9]),wake:pick(['05:30','07:00','11:45','00:30']),onb:1,ob2:1,age:age||'adulte',issue:pick([0,1,2,3,4,'']),cur:pick([5,6.5,8.5,'']),hab:[]};
 localStorage.setItem(a.key,JSON.stringify({prof:P,nights:[],ui:pick(['simple','jeu','expert'])}));SP.render();
 var steps=0,lastD=0;
 function click(){var on=document.querySelector('#sh').classList.contains('on'),L=[].filter.call(document.querySelectorAll(on?'#shc [data-a]':'#main [data-a],#bn [data-a],#tpills [data-a]'),function(e){return !e.disabled&&['reset','ndel','imp','impok','snd','voice','brgo','scango'].indexOf(e.dataset.a)<0});if(!L.length){if(on)errs.push('fenêtre sans bouton');return}
  var e=pick(L),k=e.dataset.a+':'+(e.dataset.v||'');try{e.click()}catch(x){errs.push(k+' '+x.message)}steps++;
  if(!document.querySelector('#main').innerText.trim())errs.push('écran vide après '+k);
  var t=q('#main').textContent+q('#shc').textContent+q('#toast').textContent;if(/undefined|NaN|\[object/.test(t))errs.push('texte cassé après '+k+' : '+(t.match(/.{0,25}(undefined|NaN|\[object).{0,15}/)||[''])[0]);
  var d=SP.D();if(d.dustTot<lastD)errs.push('poussière perdue '+k);lastD=d.dustTot;}
 var q=function(x){return document.querySelector(x)},ck=function(x){var e=q(x);if(e&&!e.disabled){e.click();steps++;return true}};
 function shut(){if(q('#sh').classList.contains('on'))ck('#shc .x')||ck('#shc .btn')}
 var tm=function(h0,span){var m=Math.floor(h0*60+R()*span*60)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)};
 function macro(m){try{shut();if(m==='nuit'){ck('#bn [data-v=auj]');ck('#main [data-v=matin]');if(!q('#fbed'))return;q('#fbed').value=tm(20,8);q('#fup').value=tm(4,9);['lat','wk'].forEach(function(k){ck('[data-v="'+k+':'+Math.floor(R()*4)+'"]')});ck('[data-v="q:'+(1+Math.floor(R()*5))+'"]');if(R()<.4&&ck('[data-a=fmore]')){ck('[data-a=ftag][data-v="'+Math.floor(R()*10)+'"]');var f=q('#fdream');if(f)f.value=pick(['un lac','<img src=x onerror=1>',''])}ck('[data-a=flog]');shut()}
  if(m==='jour'){ck('#bn [data-v=prog]');ck('#main .btn[data-a=day]');ck('[data-a=dayok]');shut()}
  if(m==='rituel'){ck('#bn [data-v=auj]');ck('#main [data-a=rits]');for(var i=0;i<5;i++)if(R()<.85)ck('#shc [data-a=rit][data-v="'+i+'"][aria-pressed=false]');shut()}
  if(m==='oubli'){ck('#bn [data-v=moi]');ck('#main [data-v=jour]');if(ck('[data-a=addpast]'))ck('[data-a=pastok]');shut()}}catch(x){errs.push('macro '+m+' '+x.message)}
  if(q('.hi b,.ins img,.night img'))errs.push('texte non protégé')}
 for(var j=0;j<a.days;j++){now+=864e5*(R()<.12?1+Math.floor(R()*35):1);var b=new RD(now);b.setHours(pick([0,1,3,5,7,9,14,20,23]),Math.floor(R()*60));now=b.getTime();if(R()<.75)macro('nuit');if(R()<.6)macro('jour');if(R()<.5)macro('rituel');if(R()<.1)macro('oubli');var c=2+Math.floor(R()*14);while(c--)click()}
 var d=SP.D();try{JSON.parse(localStorage.getItem(a.key))}catch(e){errs.push('sauvegarde illisible')}
 var ds=d.nights.map(function(n){return n.d});if(new Set(ds).size!==ds.length)errs.push('nuit en double');
 window.Date=RD;return {errs:errs,steps:steps,nights:d.nights.length,pg:Object.keys((d.pg&&d.pg.done)||{}).length};
})"""
key='sleep2_protocol_v1' if 'sleep2_protocol_v1' in html else 'sleep_protocol_v1'
E=collections.Counter();ex={};st=ni=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=None
    for i in range(n):
        if i%200==0:
            if g: g.close()
            g=b.new_page(viewport={'width':[320,390,430,1024][(i//200)%4],'height':844}); g.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if 'app.test' in r.request.url else r.abort()); g.goto('https://app.test/')
            g.add_style_tag(content='*{animation:none!important;transition:none!important}'); g.evaluate("()=>{window.requestAnimationFrame=()=>0;const ac=document.body.appendChild.bind(document.body);document.body.appendChild=e=>e.tagName===\"CANVAS\"?e:ac(e)}")
        r=g.evaluate(f"({JS})({json.dumps(dict(seed=s0+i,days=14,key=key))})"); st+=r['steps'];ni+=r['nights']
        for e in r['errs']:
            E[e[:110]]+=1; ex.setdefault(e[:110],s0+i)
    b.close()
print(json.dumps(dict(parcours=n,graines=[s0,s0+n-1],actions=st,nuits=ni,erreurs=sum(E.values())),ensure_ascii=False))
for k,v in E.most_common(15): print(v,'graine',ex[k],k)
