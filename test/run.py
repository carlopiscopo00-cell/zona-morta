"""Test automatico di Zona Morta con il vero three.js (WebGL software): gioca uno scenario e cerca errori."""
import asyncio
from playwright.async_api import async_playwright

THREE = open('/home/claude/three-src/build/three.min.js').read()

SCENARIO = """async()=>{
  const Z=window.ZM, log=[]; const wait=ms=>new Promise(r=>setTimeout(r,ms)); const $=id=>document.getElementById(id);
  const G=Z.G; let houses=0,conts=0; for(const c of Z.chunks.values()){houses+=c.houses.length;conts+=c.conts.length}
  log.push('chunks '+Z.chunks.size+' houses '+houses+' conts '+conts+' zombies '+Z.zs.length);
  // entra nella casa iniziale
  const ch0=Z.chunks.get('0,0'), h=ch0.houses[0]; const d=h.doors[0];
  G.p.x=d.ox; G.p.z=d.oz; Z.step(.016); G.p.x=d.ix; G.p.z=d.iz; Z.step(.016);
  log.push('inside '+!!Z.S.inside+' ctx '+Z.S.ctx.k);
  const fc=ch0.conts.filter(c=>c.id.startsWith(h.id+'/')); log.push('mobili '+fc.map(c=>c.k).join(','));
  let opened=0;
  for(const c of fc){ G.p.x=c.ix; G.p.z=c.iz; Z.S.paused=false; Z.step(.016); const k=Z.S.ctx.k; Z.act(); for(let i=0;i<200&&Z.S.search;i++)Z.step(.016);
    if(!$('bag').hidden){opened++; const all=document.querySelector('[data-all]'); if(all)all.click(); $('bClose').click();} }
  log.push('aperti '+opened+' inv '+JSON.stringify(G.inv.filter(x=>x).map(x=>x.id+':'+x.n)));
  // materiali e crafting
  G.inv=[null,null,null,null]; Z.addItem('legno',20); Z.addItem('stoffa',20);
  Z.openPanel('craft'); await wait(30);
  document.querySelector('[data-craft=zaino]').click(); await wait(30);
  document.querySelector('.tab[data-t=inv]').click(); await wait(30);
  const zi=G.inv.findIndex(x=>x&&x.id==='zaino'); document.querySelector('[data-inv="'+zi+'"]').click(); await wait(30);
  document.querySelector('[data-act=equip]').click(); await wait(30);
  log.push('zaino '+(G.eq.zaino&&G.eq.zaino.id)+' cap '+G.inv.length); Z.addItem('pietra',20); Z.addItem('metallo',10);
  document.querySelector('.tab[data-t=craft]').click(); document.querySelector('[data-craft=ascia]').click(); await wait(30);
  document.querySelector('.tab[data-t=inv]').click(); const ai=G.inv.findIndex(x=>x&&x.id==='ascia'); document.querySelector('[data-inv="'+ai+'"]').click(); document.querySelector('[data-act=equip]').click();
  log.push('mano '+(G.eq.mano&&G.eq.mano.id)); $('bClose').click();
  // esci e costruisci banco
  G.p.x=0; G.p.z=12; G.p.rot=0; Z.step(.016);
  Z.openPanel('build'); await wait(30); document.querySelector('[data-build=banco]').click(); await wait(30); Z.step(.016); $('bPlace').click(); $('bStop').click();
  Z.openPanel('craft'); await wait(30); const ch=document.querySelector('[data-craft=chiodi]'); log.push('chiodi disabled '+ch.disabled); ch.click(); ch.click&&document.querySelector('[data-craft=chiodi]').click(); $('bClose').click();
  Z.openPanel('build'); await wait(30); G.p.rot=PI=3.14; document.querySelector('[data-build=muro]').click(); await wait(30); G.p.rot=3.14; Z.step(.016); $('bPlace').click(); $('bStop').click();
  log.push('builds '+Z.builds.map(b=>b.k).join(',')+' chiodi '+G.inv.filter(x=>x&&x.id==='chiodi').map(x=>x.n));
  // simulazione lunga
  for(let i=0;i<5000;i++){ G.p.x+=Math.sin(i/300)*0.5; G.p.z+=Math.cos(i/450)*0.5; Z.S.paused=false; Z.step(0.05); if(i%30==0){Z.act(); if(!$('bag').hidden)$('bClose').click();} G.p.hp=100; G.p.hun=100; G.p.thi=100;}
  log.push('t '+G.t.toFixed(0)+' zombies '+Z.zs.length+' chunks '+Z.chunks.size+' kills '+G.kills+' loots '+G.loots+' pos '+G.p.x.toFixed(0)+','+G.p.z.toFixed(0)+' mano '+(G.eq.mano&&G.eq.mano.d));
  G.p.hp=-1; Z.step(0.016); log.push('dead '+Z.S.dead);
  $('bAgain').click(); await wait(300); log.push('restart chunks '+Z.chunks.size);
  return log;}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 800})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))

        async def route(r):
            u = r.request.url
            if 'three' in u and u.startswith('http'):
                await r.fulfill(body=THREE, content_type='text/javascript')
            elif u.startswith('http://zm.local/'):
                import os
                path = '/home/claude/zona-morta/' + u.split('http://zm.local/')[1].split('?')[0].split('#')[0]
                ct = 'text/html' if path.endswith('.html') else 'text/javascript' if path.endswith('.js') else 'application/json' if path.endswith('.json') else 'image/jpeg' if path.endswith('.jpg') else 'application/octet-stream'
                await r.fulfill(path=path, content_type=ct)
            else:
                await r.fulfill(body='', status=200)
        await pg.route('**/*', route)
        await pg.goto('http://zm.local/index.html')
        await pg.wait_for_function('!document.getElementById("bNew").disabled', timeout=60000)
        await pg.wait_for_timeout(500)
        await pg.click('#bNew')
        await pg.wait_for_timeout(300)
        out = await pg.evaluate(SCENARIO)
        print('\n'.join(out))
        print('ERRORS:', errs[:10])
        await b.close()

asyncio.run(main())
