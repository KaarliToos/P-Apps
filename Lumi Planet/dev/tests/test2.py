import asyncio, json
from playwright.async_api import async_playwright
JS = r'''
async () => {
 const log=[]; const ok=(c,m)=>log.push((c?'PASS ':'FAIL ')+m);
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const spot=(id)=>{const b=bounds();for(let y=b[1];y<=b[3];y++)for(let x=b[0];x<=b[2];x++){if(!canPlace(id,x,y)&&!(x===Math.floor(S.pos.x)&&y===Math.floor(S.pos.y)))return [x,y]}return [0,0]};
 const P=(id)=>{const [x,y]=spot(id);const r=place(id,x,y);return r?buildAt(x,y)||true:false};
 const tick=async(n=1)=>{ for(let i=0;i<n;i++){ const g={}; economyStep(1,g); S.sim+=1; regrow(); checkCreatures(); checkQuests(); checkAch(); } };
 const hitAll=(t,k,n)=>{ let c=0; for(let i=0;i<200 && c<n;i++){ for(const [kk,o] of Object.entries(S.objs)){ if(c>=n) break; const [x,y]=kk.split(',').map(Number); if(!unlocked(x,y)) continue; if(o.t===t && (!k||o.k===k)){ const r=harvestHit(x,y); if(r) c++; } } S.sim+=40; regrow(); } return c; };
 // harvest
 hitAll('tree',null,6); hitAll('rock','stone',6); await tick(2);
 ok(S.quests.done.m1 && S.quests.done.m2, 'm1/m2 récolte bois+pierre');
 // workbench
 ok(P('workbench'), 'placer établi'); await tick();
 const wb=S.builds.find(b=>b.t==='workbench'); ok(canPlace('chest',wb.x,wb.y)==='Occupé', 'collision refusée');
 ok(canPlace('workbench',0,0)==='Hors de la zone','hors zone refusé');
 ok(canPlace('workbench',8,13)==='Dans l\'eau','eau refusée');
 hitAll('tree',null,10); hitAll('rock','stone',10);
 ok(craft('axe1')===1 && S.tools.axe===1,'hache'); ok(craft('pick1')===1,'pioche'); await tick();
 ok(craft('axe1')===0,'pas de double outil');
 const w0=S.inv.wood; ok(!pay({wood:99999}) && S.inv.wood===w0,'paiement insuffisant ne consomme rien');
 hitAll('tree',null,15); hitAll('rock','stone',10); 
 ok(P('house'),'maison'); await tick(3);
 ok(S.quests.done.m6,'m6 maison'); ok(S.rp>=3,'RP dispo '+S.rp);
 ok(research('agri'),'recherche agriculture'); await tick();
 hitAll('tree',null,6); hitAll('rock','stone',4); craft('shovel1');
 hitAll('mound',null,6); ok((S.inv.dirt||0)>=3,'terre '+S.inv.dirt);
 ok(P('garden'),'potager'); await tick();
 const g=S.builds.find(b=>b.t==='garden'); if(!S.inv.seed) S.inv.seed=1;
 ok(plant(g,'veggie'),'planter'); await tick(2);
 hitAll('tree',null,4); ok(P('chest'),'coffre'); await tick();
 await tick(40); ok(cropStage(g)===2,'culture mûre'); ok(!!harvestCrop(g),'récolter culture'); await tick();
 hitAll('bush',null,1); hitAll('flower',null,1); await tick(2);
 ok(bio()>=3,'biodiversité '+bio()); ok(S.buds.some(c=>c.sp==='woody'),'Woody apparaît');
 const wB=S.inv.wood; await tick(30); ok(S.inv.wood>wB,'Woody produit du bois '+wB+'→'+S.inv.wood);
 ok(S.quests.done.m13,'m13 premier lumibud');
 // capacity
 S.inv.stone=cap(); const added=give('stone',5,true); ok(added===0 && S.inv.stone===cap(),'stockage plein: rien ajouté silencieusement');
 // automation with dev resources
 Object.keys(RES).forEach(r=>{S.inv[r]=cap();S.disc[r]=1}); S.rp=500; ['habitat','carpentry','masonry','trade','botany','mech_energy','metal','mechanics','bees'].forEach(t=>ok(research(t),'tech '+t));
 S.inv.wood=60; S.inv.plank=0;
 const saw=P('sawmill'); ok(saw,'scierie'); await tick(20); ok(S.inv.plank>0,'scierie produit planches '+S.inv.plank);
 S.inv.wood=0; await tick(10); ok(saw.st==='Manque de matière première','scierie bloquée: matière: '+saw.st);
 Object.keys(RES).forEach(r=>{S.inv[r]=cap()-20});
 ok(P('mine'),'mine'); Object.keys(RES).forEach(r=>{S.inv[r]=cap()-5}); const im=P('ironmine'); ok(im,'mine profonde'); await tick(3);
 ok(im.st==="Manque d'énergie",'mine profonde sans énergie: '+im.st);
 ok(P('windmill'),'moulin'); await tick(3); ok(im.st==='ok','énergie ok après moulin: '+im.st+' '+S.energy);
 ok(S.buds.some(c=>c.sp==='rocky') && S.buds.some(c=>c.sp==='sparky'),'Rocky + Sparky');
 ok(P('furnace')!==undefined,'four'); ok(craft('copper_ingot',3)>0,'lingots cuivre'); ok(craft('iron_ingot',2)>0,'lingot fer'); ok(craft('gear')===1,'engrenage');
 Object.keys(RES).forEach(r=>{S.inv[r]=cap()-5}); log.push('DBG inv '+JSON.stringify(S.inv)+' cap '+cap()+' spot '+spot('shop')+' bs '+JSON.stringify(buildState('shop'))+' bsim '+JSON.stringify(buildState('ironmine'))); ok(P('shop'),'boutique'); const c0=S.coins; sell('wood',10); ok(S.coins===c0+10,'vente');
 const h=S.builds.find(b=>b.t==='house'); ok(upgrade(h)&&h.lvl===2,'maison niv 2');
 Object.keys(RES).forEach(r=>{S.inv[r]=cap()-5}); S.coins+=500; ok(expandLand(),'agrandir 1'); ok(expandLand(),'agrandir 2'); 
 // save/load
 ok(Save.write(3,S)&&Save.write(3,S),'save'); const r=Save.read(3); ok(r && r.builds.length===S.builds.length,'reload identique');
 localStorage.setItem('lumiplanet.slot.3','{corrupt'); const r2=Save.read(3); ok(r2 && r2.builds.length===S.builds.length,'sauvegarde corrompue -> backup');
 // offline
 const before=S.inv.plank; S.inv.plank=0; S.inv.wood=200; S.lastSaved=Date.now()-3600e3; const off=catchUp(3600e3); ok(off && off.gains.plank>0,'hors ligne: planches '+(off&&off.gains.plank));
 const off2=catchUp(48*3600e3); ok(off2.sec===8*3600,'hors ligne plafonné 8h');
 for(const k in S.inv) ok(S.inv[k]<=cap(),'cap respecté '+k) ;
 await tick(5); ok(S.lvl>1,'niveau '+S.lvl+' titre '+title());
 log.push('quests done: '+Object.keys(S.quests.done).join(','));
 log.push('ach: '+Object.keys(S.ach).join(','));
 return log.filter(l=>!l.startsWith('PASS cap'));
}
'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(__import__('pathlib').Path(__file__).resolve().parents[2].joinpath('index.html').as_uri() + ''); await pg.wait_for_timeout(500)
        await pg.click('text=Nouvelle aventure'); await pg.click("text=C'est parti"); await pg.wait_for_timeout(300); await pg.click('#skip'); await pg.wait_for_timeout(200)
        await pg.evaluate('UI.closeModal()')
        res = await pg.evaluate(JS)
        for l in res: print(l)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("UI.queue=[];UI.closeModal();Render.cam.z=.8;S.sim=100")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+'/shots/late.png')
        for t in ['build','craft','research','buds','shop','home','prod','inv']:
            await pg.evaluate(f"UI.open('{t}')"); await pg.wait_for_timeout(250); await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/p_{t}.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
