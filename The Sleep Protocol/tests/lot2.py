import json
src=open('lot1.py').read().split("    S=json.dumps(seed(12))")[0]
exec(compile(src+'''
    S=json.dumps(seed(12))
    d=seed(12);d['ui']='simple'; g=page(raw=json.dumps(d))
    ok('Simple : pas de points en haut',not g.locator('#tpills [data-v=adv]').is_visible())
    k(g,'#main [data-a=day]'); ok('Simple : pas de XP sur le bouton','XP' not in g.inner_text('#shc')); k(g,'[data-a=dayok]'); ok('Simple : message sans points','XP' not in g.inner_text('#toast') and '✨' not in g.inner_text('#toast'),g.inner_text('#toast'))
    k(g,'nav [data-v=moi]'); ok('Simple : pas d\\'aventure',g.locator('#main [data-v=adv]').count()==0); k(g,'#main [data-v=prof]'); ok('Simple : pas de niveau dans les réglages','XP' not in g.inner_text('#main'))
    k(g,'[data-a=ui][data-v=jeu]'); k(g,'nav [data-v=moi]'); ok('retour en Jeu : tout revient, rien de perdu',g.locator('#main [data-v=adv]').count()==1 and g.evaluate("SP.D().dustTot")>=700)
    d=seed(3); d['nights']=[dict(n,d='2026-11-2%d'%i) for i,n in enumerate(d['nights'])]; g=page(raw=json.dumps(d)); ok('retour après 30 jours : accueil doux','Content de te revoir' in g.inner_text('.hero .lead'),g.inner_text('.hero .lead'))
    def gain(bed,lat,wk,q):
        g=page(raw=json.dumps(dict(seed(0)))); a=g.evaluate("SP.D().dustTot"); g.evaluate("f=>SP.logNight('2026-12-28',f)",dict(bed=bed,up='07:00',lat=lat,wk=wk,q=q,mood=1,tags=[],dream='')); return g.evaluate("SP.D().dustTot")-a
    x=[gain('22:45',0,0,5),gain('02:30',3,3,1)]; ok('bonne et mauvaise nuit : même gain',x[0]==x[1],x)
    g=page(raw=S); 
    d=seed(12);d['ui']='expert';g=page(raw=json.dumps(d));k(g,'nav [data-v=moi]');k(g,'#main [data-v=jour]');k(g,'[data-a=csv]');ok('Expert : tableau de 12 nuits',len(g.input_value('#expt').split(chr(10)))==13)
    b.close()
print(sum(res),'/',len(res))
''','lot2','exec'))
