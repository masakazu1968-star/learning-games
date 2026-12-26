import asyncio, sys, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1280,'height':800})
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto('file:///home/claude/sugoroku/dist/index.html')
        await pg.screenshot(path='/tmp/s1_setup.png')
        await pg.click('[data-sc="fogg"]')
        await pg.click('#b-start')
        await pg.wait_for_selector('[data-m="go"]')
        await pg.screenshot(path='/tmp/s2_intro.png')
        await pg.click('[data-m="go"]')
        await pg.wait_for_selector('[data-act="go"]')
        await pg.screenshot(path='/tmp/s3_game.png')
        shots=0
        for step in range(900):
            await asyncio.sleep(0.05)
            if await pg.locator('.win').count():
                await pg.screenshot(path='/tmp/s9_result.png'); print('RESULT at step',step); break
            # modal first
            m = pg.locator('#modal:not(.hidden) [data-m]')
            if await m.count():
                txt = await pg.locator('#mcard').inner_text()
                if shots<3 and 'クイズ' in txt: await pg.screenshot(path=f'/tmp/s4_quiz{shots}.png'); shots+=1
                # prefer enabled
                cands = pg.locator('#modal:not(.hidden) button[data-m]:not([disabled])')
                n = await cands.count()
                # choose: for vehicle rows prefer last enabled (fast); else first
                if await pg.locator('#modal:not(.hidden) .vrow:not([disabled])').count():
                    rows = pg.locator('#modal:not(.hidden) .vrow:not([disabled])')
                    await rows.nth(await rows.count()-1).click()
                else:
                    await cands.first.click()
                continue
            if await pg.locator('#modal:not(.hidden)').count():
                continue
            a = pg.locator('#actions [data-dest]')
            if await a.count():
                # pick farthest dest sometimes
                await a.nth(min(2, await a.count()-1)).click(); continue
            g = pg.locator('#actions [data-act="go"]')
            if await g.count():
                # work if poor
                money = await pg.locator('.pcard .money').first.inner_text()
                await g.click(); continue
            r = pg.locator('#actions [data-act="roll"]')
            if await r.count(): await r.click(); continue
        await pg.screenshot(path='/tmp/s5_end.png')
        print('errors:',errs[:5])
        await b.close()
asyncio.run(main())
