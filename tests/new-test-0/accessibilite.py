import sys,time,subprocess,json
from playwright.sync_api import sync_playwright
v=sys.argv[1]; srv=subprocess.Popen(['python3','-m','http.server','4300','-d','site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
AXE=open('axe/axe.min.js').read()
SEED="""(xp)=>{localStorage.setItem('protocol_base_v1',JSON.stringify({lang:'fr',theme:window.__th||'',xp:xp,tab:'dashb'}));const p=JSON.parse(localStorage.getItem('protocol_prog_v1')||'{}');p.onb=true;p.seen=PROG.U.filter(u=>u[1]<=xp).map(u=>u[0]);p.acts=[['💧','Boire 1,5 L d\\'eau'],['🚶','Marcher 10 minutes'],['🫁','Respirer 2 minutes']];localStorage.setItem('protocol_prog_v1',JSON.stringify(p))}"""
S=set(); n=0
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
  for dark in(0,1):
   cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='fr-FR',color_scheme='dark' if dark else 'light',reduced_motion='reduce'); p=cx.new_page(); p.goto(f'http://localhost:4300/{v}/'); p.wait_for_timeout(500); p.evaluate(SEED,3000); p.reload(); p.wait_for_timeout(700)
   for t in p.evaluate("()=>Object.keys(PAGES)"):
    p.evaluate("t=>{try{shClose()}catch(e){};TABS.includes(t)?ACT.tab(t):ACT.sub(t)}",t); p.wait_for_timeout(500); p.evaluate("()=>{try{shClose()}catch(e){}}"); p.wait_for_timeout(350); p.evaluate(AXE)
    for a in p.evaluate("async()=>{const r=await axe.run(document,{resultTypes:['violations'],runOnly:['wcag2a','wcag2aa']});return r.violations.flatMap(v=>v.nodes.map(n=>[v.id,n.target.join(' ').slice(0,90),(n.any[0]&&n.any[0].data&&n.any[0].data.contrastRatio?n.any[0].data.contrastRatio+' '+n.any[0].data.fgColor+' sur '+n.any[0].data.bgColor:''),n.html.slice(0,90)]))}"):
     n+=1
     k=(a[0],a[1],dark)
     if k not in S: S.add(k); print(dark,t,a)
finally: srv.terminate()
print('TOTAL noeuds',n,'uniques',len(S))
