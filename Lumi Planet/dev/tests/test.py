import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs=[]
        for vp,name in [((1280,800),'desk'),((390,844),'mob')]:
            pg = await b.new_page(viewport={'width':vp[0],'height':vp[1]}, has_touch=(name=='mob'))
            pg.on('console', lambda m: errs.append((name,m.type,m.text)) if m.type in ('error','warning') else None)
            pg.on('pageerror', lambda e: errs.append((name,'pageerror',str(e))))
            await pg.goto(__import__('pathlib').Path(__file__).resolve().parents[2].joinpath('index.html').as_uri() + ''); await pg.wait_for_timeout(800)
            await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/{name}_title.png')
            print(name,'data errors', await pg.evaluate('LP.validateData()'))
            await pg.click('text=Nouvelle aventure'); await pg.wait_for_timeout(200)
            await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/{name}_new.png')
            await pg.click("text=C'est parti"); await pg.wait_for_timeout(5500)
            await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/{name}_intro.png')
            await pg.click('#skip'); await pg.wait_for_timeout(300)
            await pg.click('#modal .btn'); await pg.wait_for_timeout(600)
            await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/{name}_start.png')
            # click on the hinted tree via world->css
            pos = await pg.evaluate('(()=>{const p=LP.Render.w2css(14.5,9.5);return [p.x,p.y]})()')
            await pg.mouse.click(pos[0], pos[1]-10); await pg.wait_for_timeout(4000)
            print(name,'wood after click', await pg.evaluate('LP.S.inv.wood'), 'quest', await pg.evaluate('Object.keys(LP.S.quests.done)'))
            await pg.screenshot(path=str(__import__('pathlib').Path(__file__).parent)+f'/shots/{name}_harvest.png')
            if name=='mob': break
        await b.close()
        for e in errs: print(e)
asyncio.run(main())
