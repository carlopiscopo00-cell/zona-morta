import asyncio
from playwright.async_api import async_playwright
THREE = open('/home/claude/three-src/build/three.min.js').read()
SC = """async()=>{const Z=ZM,G=Z.G,log=[],w=ms=>new Promise(r=>setTimeout(r,ms)),$=id=>document.getElementById(id);
 log.push('encounters npcs '+Z.npcs.length+' '+Z.npcs.map(n=>n.type+':'+n.name).join(','));
 const p=G.p; const c=Z.spawnNpc({id:'t1',chunk:'x',type:'civ',name:'Test',x:p.x+1.5,z:p.z,hx:p.x,hz:p.z});
 Z.addItem('cibo',3); Z.addItem('acqua',2); Z.addItem('legno',10);
 Z.step(.016); log.push('ctx '+Z.S.ctx.k);
 Z.act(); await w(50); log.push('dlg open '+!$('dlg').hidden+' text '+$('dText').textContent);
 const btn=t=>[...document.querySelectorAll('#dOpts button')].find(b=>b.textContent.includes(t));
 btn('Osserva').click(); await w(20); log.push('obs '+$('dText').textContent);
 btn('Scambiamo').click(); await w(20); log.push('trade '+[...document.querySelectorAll('#dOpts button')].map(b=>b.textContent).join(' | '));
 document.querySelectorAll('#dOpts button')[0].click(); await w(20); btn('Basta').click(); await w(20);
 btn('Unisciti').click(); await w(20); log.push('rec '+$('dText').textContent); document.querySelectorAll('#dOpts button')[0].click(); await w(20);
 log.push('follow '+c.follow+' dlg hidden '+$('dlg').hidden);
 for(let i=0;i<100;i++){p.x+=.1;Z.step(.05);} log.push('dist follower '+Math.hypot(c.x-p.x,c.z-p.z).toFixed(1));
 const t=Z.spawnNpc({id:'t2',chunk:'x',type:'trait',name:'Trad',x:p.x-1.5,z:p.z,hx:p.x,hz:p.z}); t.follow=true; t.betrayT=.1;
 for(let i=0;i<10;i++)Z.step(.05); log.push('stealing '+t.stealing+' inv '+t.inv.length);
 const b=Z.spawnNpc({id:'t3',chunk:'x',type:'bandit',name:'Band',x:p.x+5,z:p.z+0.5,hx:p.x,hz:p.z,weapon:'mazza'}); b.rot=Math.atan2(p.x-b.x,p.z-b.z);
 for(let i=0;i<80&&$('dlg').hidden;i++)Z.step(.05); log.push('demand '+!$('dlg').hidden+' '+$('dText').textContent);
 btn('Rifiuta').click(); for(let i=0;i<60;i++){Z.step(.05); G.p.hp=100;} log.push('bandit hostile '+b.hostile+' d '+b.d.toFixed(1));
 for(let i=0;i<20;i++){Z.S.cd=0; Z.step(.016); Z.act();} log.push('bandit hp '+b.hp+' dead '+!!b.dead);
 Z.save&&0; for(let i=0;i<2000;i++){p.x+=Math.sin(i/200)*.5;p.z+=.5;Z.step(.05);G.p.hp=100;}
 log.push('npcs now '+Z.npcs.length+' gone '+Object.keys(G.npcGone).length+' followers '+G.followers.length);
 return log.join('\\n');}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':400,'height':800}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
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
    print(await pg.evaluate(SC)); print('ERR',errs[:6])
    await b.close()
asyncio.run(main())
