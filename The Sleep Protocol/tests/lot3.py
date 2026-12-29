import json
src=open('lot1.py').read().split("    S=json.dumps(seed(12))")[0]
exec(compile(src+'''
    N='2026-12-28T21:30:00+01:00'
    g=page(N); ok('premier lancement, 21 h 30 : clair',g.evaluate("document.documentElement.dataset.theme")=='light'); g.screenshot(path='shots/k1.png')
    k(g,'#main .btn');k(g,'#main .btn');k(g,'#main .btn');g.screenshot(path='shots/k2.png');k(g,'[data-a=oegg]');g.clock.run_for(3000);ok('étoile : niveau 2','Niveau 2' in g.inner_text('#main'));k(g,'[data-a=onext]');k(g,'[data-a=oquick]')
    ok('après l\\'intro, le soir : toujours clair',g.evaluate("document.documentElement.dataset.theme")=='light')
    k(g,'#thm');ok('bouton : nuit',g.evaluate("document.documentElement.dataset.theme")=='dark');k(g,'#thm');ok('bouton : clair',g.evaluate("document.documentElement.dataset.theme")=='light')
    k(g,'#main [data-v=matin]')
    for v in ('lat:0','wk:0','q:5'): k(g,f'[data-v="{v}"]')
    k(g,'[data-a=flog]');g.clock.run_for(3000);ok('nuit notée : message simple','Nuit notée' in g.inner_text('#shc') and 'XP' in g.inner_text('#shc'));g.screenshot(path='shots/k3.png');k(g,'#shc .btn')
    d=seed(12);S=json.dumps(d);g=page(raw=S);t=''
    for v in ('auj','prog','outils','moi'): k(g,f'nav [data-v={v}]');t+=g.inner_text('body')
    k(g,'#main [data-v=jour]');g.clock.run_for(3000);t+=g.inner_text('#main');ok('calendrier : 12 nuits du mois',g.locator('button.cd').count()==12);g.screenshot(path='shots/k4.png');k(g,'button.cd');ok('une nuit s\\'ouvre depuis le calendrier','Nuit du' in g.inner_text('#shc'));t+=g.inner_text('#shc');k(g,'#shc .x')
    k(g,'[data-a=cal][data-v="-1"]');ok('mois précédent','novembre' in g.inner_text('.calh').lower());k(g,'nav [data-v=moi]');g.screenshot(path='shots/k5.png');k(g,'#main [data-v=adv]');g.clock.run_for(3000);t+=g.inner_text('#main');g.screenshot(path='shots/k6.png')
    import re
    bad=re.findall('poussi|lantern|bestiaire|quête|île|créature|carte des|pleine lune',t.lower());ok('plus rien de l\\'ancien univers',not bad,bad)
    ok('récompense ouverte : lance l\\'histoire',(k(g,'[data-a=rw][data-v="st:3"]'),'hibou' in g.inner_text('#shc').lower())[1])
    ok('anciennes données gardées',g.evaluate("SP.D().dustTot")==700 and len(g.evaluate("SP.D().crea"))==2)
    b.close()
print(sum(res),'/',len(res))
o=Image.new('RGB',(1200,1708),'#888')
for i in range(6): o.paste(Image.open(f'shots/k{i+1}.png').convert('RGB'),((i%3)*400,(i//3)*854))
o.save('shots/K.png')
''','lot3','exec'))
