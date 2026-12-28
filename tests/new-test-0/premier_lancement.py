import sys,time,subprocess
from playwright.sync_api import sync_playwright
v=sys.argv[1]; srv=subprocess.Popen(['python3','-m','http.server','4300','-d','site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
LIST="""()=>[...document.querySelectorAll('button,[data-a],input')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||r.top<0||r.bottom>innerHeight+2||e.disabled)return 0;const q=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return q&&(q===e||e.contains(q))&&!e.closest('header,#bnav')}).map(e=>{const r=e.getBoundingClientRect();return [(e.innerText||e.placeholder||e.ariaLabel||'').replace(/\\n/g,' ').slice(0,34),r.left+r.width/2,r.top+r.height/2,e.tagName,e.className.toString().includes('on')]})"""
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='fr-FR'); p=c.new_page(); p.goto(f'http://localhost:4300/{v}/'); p.wait_for_timeout(1200); seen={}; shots=0; t0=time.time()
  for i in range(60):
    p.wait_for_timeout(650); L=p.evaluate(LIST); st=p.evaluate("()=>[S.tab,S.sub,PROG.state().onb,S.xp]")
    if st[2] and st[0]=='dashb': print('FINI',i,'gestes',st); break
    print(i,st,[l[0] for l in L][:9])
    if i%4==0 and shots<9: p.screenshot(path=f'sh/{v}-f{shots}.png'); shots+=1
    inp=[l for l in L if l[3]=='INPUT']
    if inp and 'inp' not in seen: p.touchscreen.tap(inp[0][1],inp[0][2]); p.keyboard.type('Zoé'); seen['inp']=1; continue
    C=[l for l in L if l[3]!='INPUT' and l[0] not in ('✕','‹','✏️') and 'Passer' not in l[0] and not l[0].startswith('📖')]
    if not C: p.mouse.move(195,400); p.mouse.wheel(0,500); continue
    import re
    C.sort(key=lambda l:(l[0]!='↓',not re.search('suivant|continuer|parti|commence|je confirme|entrer|go',l[0],re.I) if seen.get(l[0],0)<4 else True,seen.get(l[0],0),l[2])); l=C[0]; seen[l[0]]=seen.get(l[0],0)+1; p.touchscreen.tap(l[1],l[2])
  print('shots',shots); p.screenshot(path=f'sh/{v}-fend.png'); b.close()
finally: srv.terminate()
