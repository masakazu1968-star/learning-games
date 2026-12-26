import asyncio, sys
from playwright.async_api import async_playwright
SC = sys.argv[1] if len(sys.argv)>1 else 'kublai'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto('file:///home/claude/sugoroku/dist/index.html')
        await pg.click(f'[data-sc="{SC}"]'); await pg.click('[data-level="strong"]')
        await pg.click('#b-start'); await pg.click('[data-m="go"]')
        await pg.wait_for_selector('[data-act="go"]')
        shots=0; steps=0
        while steps<3000:
            steps+=1
            await asyncio.sleep(0.04)
            if await pg.locator('.win').count():
                await pg.screenshot(path='/tmp/p_result.png'); print('RESULT after steps',steps); print(await pg.locator('#mcard').inner_text()); break
            m = pg.locator('#modal:not(.hidden)')
            if await m.count():
                btn = pg.locator('#modal:not(.hidden) button[data-m]:not([disabled])')
                if await btn.count():
                    txt = await pg.locator('#mcard').inner_text()
                    if 'クイズ' in txt and shots<1: await pg.screenshot(path='/tmp/p_quiz.png'); shots+=1
                    if '到着カード' in txt: pass
                    if 'せいかい' in txt or 'ざんねん' in txt:
                        if shots<2: await pg.screenshot(path='/tmp/p_reveal.png'); shots+=1
                    # quiz option buttons: click correct sometimes (first)
                    await btn.first.click()
                continue
            go = pg.locator('#actions [data-act="go"]')
            if await go.count():
                ch = await pg.evaluate("(()=>{const c=cpuChoose(S,S.players[0]);return c.work?{work:1}:{to:c.e.b,k:c.e.k,v:c.v}})()")
                if ch.get('work'):
                    await pg.click('[data-act="work"]')
                else:
                    await pg.click('[data-act="go"]')
                    await pg.click(f'#actions [data-dest="{ch["to"]}"]')
                    await pg.click(f'.vrow[data-m="{ch["k"]}|{ch["v"]}"]')
                continue
            r = pg.locator('#actions [data-act="roll"]')
            if await r.count(): await r.click(); continue
        print('errors:',errs[:5])
        await b.close()
asyncio.run(main())
