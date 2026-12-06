"""Screenshot reali di vari momenti del gioco."""
import asyncio
from playwright.async_api import async_playwright

THREE = open('/home/claude/three-src/build/three.min.js').read()
STATES = {
    'esterno': "()=>{}",
    'casa': "()=>{const Z=ZM,G=Z.G,h=Z.chunks.get('0,0').houses[0],d=h.doors[0];G.p.x=d.ix;G.p.z=d.iz-1;}",
    'zaino': "()=>{const Z=ZM;Z.addItem('legno',12);Z.addItem('stoffa',7);Z.addItem('cibo',2);Z.G.eq.mano={id:'mazza',n:1,d:60};Z.G.eq.testa={id:'cappello',n:1};Z.openPanel('inv');}",
    'crea': "()=>{ZM.openPanel('craft');}",
    'notte': "()=>{const Z=ZM;document.getElementById('bClose').click();Z.G.t=380;Z.G.p.x=4;Z.G.p.z=4;}",
}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 400, 'height': 800})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))

        async def route(r):
            u = r.request.url
            if 'three' in u and u.startswith('http'):
                await r.fulfill(body=THREE, content_type='text/javascript')
            elif u.startswith('http://zm.local/'):
                import os
                path = '/home/claude/zona-morta/' + u.split('http://zm.local/')[1].split('?')[0].split('#')[0]
                ct = 'text/html' if path.endswith('.html') else 'text/javascript' if path.endswith('.js') else 'application/json' if path.endswith('.json') else 'application/octet-stream'
                await r.fulfill(path=path, content_type=ct)
            else:
                await r.fulfill(body='', status=200)
        await pg.route('**/*', route)
        await pg.goto('http://zm.local/index.html')
        await pg.wait_for_function('!document.getElementById("bNew").disabled', timeout=60000)
        await pg.wait_for_timeout(500)
        await pg.click('#bNew')
        await pg.wait_for_timeout(1500)
        for name, js in STATES.items():
            await pg.evaluate(js)
            await pg.wait_for_timeout(2200)
            await pg.screenshot(path=f'/home/claude/test/s_{name}.png')
        print('ERRORS:', errs[:8])
        await b.close()

asyncio.run(main())
