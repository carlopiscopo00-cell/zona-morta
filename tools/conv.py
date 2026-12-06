"""Converte i personaggi e le animazioni di Mixamo (FBX) in file leggeri per il gioco (GLB + JSON)."""
import asyncio, base64, json, os
from playwright.async_api import async_playwright

T = '/home/claude/three-src/'
FILES = {'three.min.js': T + 'build/three.min.js', 'fflate.min.js': T + 'examples/js/libs/fflate.min.js',
         'FBXLoader.js': T + 'examples/js/loaders/FBXLoader.js', 'GLTFExporter.js': T + 'examples/js/exporters/GLTFExporter.js'}
OUT = '/home/claude/zona-morta/assets/'
os.makedirs(OUT, exist_ok=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page()
        logs = []
        pg.on('console', lambda m: logs.append(m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: logs.append('ERR ' + str(e)))

        async def route(r):
            u = r.request.url
            name = u.split('http://local/')[-1]
            if name in FILES:
                await r.fulfill(path=FILES[name], content_type='text/javascript')
            elif name.startswith('src/'):
                await r.fulfill(path='/home/claude/conv/' + name, content_type='application/octet-stream')
            else:
                await r.continue_()
        await pg.route('**/*', route)
        await pg.goto('file:///home/claude/conv/conv.html')
        await pg.wait_for_function('window.ready', timeout=30000)
        meta = {}
        for name, tex in [('survivor', 1024), ('zgirl', 512), ('zcop', 512)]:
            r = await pg.evaluate(f'convChar("{name}", {tex})')
            data = base64.b64decode(r['b64'])
            open(OUT + name + '.glb', 'wb').write(data)
            meta[name] = {'h': r['h'], 'tris': r['tris']}
            print(name, len(data) // 1024, 'KB', 'tris', r['tris'], 'h', round(r['h'], 1))
            for i in r['info']:
                print('   ', i)
        anims = []
        _a = ['p_idle', 'p_walk', 'p_run', 'p_sneak', 'p_attack', 'p_pick', 'p_die',
                 'z_walk', 'z_idle', 'z_attack', 'z_run', 'z_death', 'z_crawl', 'z_biting', 'z_scream']
        j = '{}'
        print('anims.json', len(j) // 1024, 'KB', [k for k in json.loads(j) if k.startswith('ERR')], [json.loads(j)[k] for k in json.loads(j) if k.startswith('ERR')])
        print('LOGS', [l for l in logs if 'GLTFExporter' not in l][:10])
        await b.close()

asyncio.run(main())
