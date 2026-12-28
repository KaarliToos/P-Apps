import sys,json
from playwright.sync_api import sync_playwright
html=open(sys.argv[1]).read(); key='sleep_protocol_v1'
P={ # nom:(proba note, nuit(h dormies approx), latence, réveils, qualité, rituel, jour du protocole)
'Dort bien, assidu':(1,8.3,0,0,5,1,1),'Insomnie, assidu':(1,8.3,3,3,2,1,1),'Dort mal, 1 jour sur 2':(.5,7,2,2,2,.3,.5),'Occupé, note seulement':(.8,7,1,1,3,0,0),'Rituel et action, ne note pas':(0,0,0,0,0,1,1)}
JS=r"""(async function(a){var p=a.p,seed=7;function R(){seed=seed*16807%2147483647;return seed/2147483647}
var RD=window.__RD||(window.__RD=Date),now=new RD(2026,0,5,9,0).getTime();window.Date=class extends RD{constructor(...x){if(x.length)super(...x);else super(now)}static now(){return now}};
localStorage.clear();localStorage.setItem(a.key,JSON.stringify({prof:{name:'x',goal:8,wake:'07:00',onb:1,ob2:1,age:'adulte'},nights:[]}));SP.render();
var q=x=>document.querySelector(x),ck=x=>{var e=q(x);if(e&&!e.disabled){e.click();return true}},shut=()=>{if(q('#sh').classList.contains('on'))ck('#shc .x')||ck('#shc .btn')},out={},isl=[0];
for(var j=1;j<=365;j++){now+=864e5;if(R()<p[0]){var b=new RD(now);var d=b.getFullYear()+'-'+('0'+(b.getMonth()+1)).slice(-2)+'-'+('0'+b.getDate()).slice(-2);var m=420-p[1]*60;m=(m+1440)%1440;SP.logNight(d,{bed:('0'+Math.floor(m/60)).slice(-2)+':'+('0'+Math.floor(m%60)).slice(-2),up:'07:00',lat:p[2],wk:p[3],q:p[4],mood:2,tags:[],dream:''})}
 shut();if(R()<p[6]){ck('#bn [data-v=prog]');ck('#main .btn[data-a=day]');ck('[data-a=dayok]');shut()}
 if(R()<p[5]){ck('#bn [data-v=auj]');ck('#main [data-a=rits]');for(var i=0;i<5;i++)ck('#shc [data-a=rit][data-v="'+i+'"][aria-pressed=false]');shut()}
 var D=SP.D(),k=SP.islIdx();if(k>=isl.length)isl.push(j);if([1,7,30,100,365].includes(j))out['J'+j]=D.dustTot}
var D=SP.D();window.Date=RD;return {poussiere:out,iles_jour:isl,creatures:Object.keys(D.crea).length+'/72',badges:Object.keys(D.badges).length}})"""
R={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(); g.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if 'app.test' in r.request.url else r.abort()); g.goto('https://app.test/'); g.evaluate("()=>{window.requestAnimationFrame=()=>0;const ac=document.body.appendChild.bind(document.body);document.body.appendChild=e=>e.tagName===\"CANVAS\"?e:ac(e)}")
    for k,v in P.items(): R[k]=g.evaluate(f"({JS})({json.dumps(dict(p=v,key=key))})"); print(k,json.dumps(R[k]))
    b.close()
json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False)
