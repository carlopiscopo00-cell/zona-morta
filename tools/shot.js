// node shot.js "a.json,b.json" out.png   (serve la cartella con python3 -m http.server 8765)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']}); const pg = await b.newPage({viewport: {width: 1200, height: 500}});
  pg.on('pageerror', e => console.log('E', e.message));
  await pg.goto('http://localhost:8765/view.html?f=' + process.argv[2]); await pg.waitForFunction("document.title=='done'", {timeout: 90000});
  await pg.screenshot({path: process.argv[3]}); await b.close(); })();
