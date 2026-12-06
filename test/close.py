import asyncio, sys
from playwright.async_api import async_playwright
THREE = open('/home/claude/three-src/build/three.min.js').read()
JS = sys.argv[1]; OUT = sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':400,'height':800})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    async def route(r):
      u=r.request.url
      if 'three' in u and 'zm.local' not in u: await r.fulfill(body=THREE, content_type='text/javascript')
      elif u.startswith('http://zm.local/'):
        path='/home/claude/zona-morta/'+u.split('http://zm.local/')[1]
        await r.fulfill(path=path, content_type='text/javascript' if path.endswith('.js') else 'text/html' if path.endswith('html') else 'image/jpeg' if path.endswith('.jpg') else 'application/octet-stream')
      else: await r.fulfill(body='',status=200)
    await pg.route('**/*',route)
    await pg.goto('http://zm.local/index.html')
    await pg.wait_for_function('!document.getElementById("bNew").disabled',timeout=60000)
    await pg.click('#bNew'); await pg.wait_for_timeout(500)
    await pg.evaluate(JS)
    await pg.wait_for_timeout(1500)
    await pg.screenshot(path=OUT)
    print('ERR', errs[:5])
    await b.close()
asyncio.run(main())
