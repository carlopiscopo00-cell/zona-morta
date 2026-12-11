
/* mappa grande: si apre toccando la minimappa. Colorato = esplorato, bianco e nero = ancora da scoprire */
const BMAP = (() => {
  const st = document.createElement('style'); st.textContent = '#bmap{position:fixed;inset:0;z-index:420;background:#14120e}#bmap[hidden]{display:none}#bmap canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#bmap .bmb{position:absolute;right:calc(12px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));display:flex;gap:8px}#bmap .bmz{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}#bmap button{font:800 16px system-ui,sans-serif;background:rgba(43,38,32,.92);color:#f3e7cf;border:2px solid #6a5c48;border-radius:12px;min-width:46px;height:46px;padding:0 12px;box-shadow:0 3px 0 rgba(0,0,0,.4)}#bmap .bmt{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));color:#f3e7cf;font:900 18px system-ui,sans-serif;text-shadow:0 2px 3px #000;pointer-events:none}#bmap .bmt small{display:block;font:600 12px system-ui,sans-serif;color:#cfc4ae}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'bmap'; box.hidden = true; box.innerHTML = '<canvas></canvas><div class="bmt">Mappa<small>Colorato: già esplorato · grigio: da scoprire</small></div><div class="bmb"><button data-b="leg">?</button><button data-b="me">📍</button><button data-b="x">✕</button></div><div class="bmz"><button data-b="in">+</button><button data-b="out">−</button></div>';
  document.body.appendChild(box); const cv = box.querySelector('canvas'), c = cv.getContext('2d');
  let vx = 0, vz = 0, zm = 16, wasP = false, open = false; const BCOL = new Map();
  const COL = { forest: '#4c7a34', field: '#9aa04c', town: '#a09a7c', lake: '#6a8a3e' };
  const grey = hex => { const n = parseInt(hex.slice(1), 16), l = Math.round(((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .3 + 38); return `rgb(${l},${l},${l})`; };
  const bio = (cx, cz) => { const k = cx + ',' + cz; let b = BCOL.get(k); if (!b) { b = biomeOf(cx, cz); BCOL.set(k, b); if (BCOL.size > 60000) BCOL.clear(); } return b; };
  function draw() {
    if (!open) return; const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio, dp = devicePixelRatio, z = zm * dp;
    c.fillStyle = '#14120e'; c.fillRect(0, 0, W, H);
    const cx0 = Math.floor(vx - W / 2 / z) - 1, cx1 = Math.ceil(vx + W / 2 / z) + 1, cz0 = Math.floor(vz - H / 2 / z) - 1, cz1 = Math.ceil(vz + H / 2 / z) + 1;
    const sx = cx => W / 2 + (cx - vx) * z, sy = cz => H / 2 + (cz - vz) * z, ex = G.ex || {};
    for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) { const b = bio(cx, cz), e = ex[cx + ',' + cz]; c.fillStyle = e ? COL[b] : grey(COL[b]); c.fillRect(sx(cx - .5), sy(cz - .5), z + 1, z + 1);
      if (b === 'lake' && e) { c.fillStyle = '#3f7d8c'; c.beginPath(); c.arc(sx(cx), sy(cz), z * .28, 0, 7); c.fill(); }
      if (b === 'town') { c.fillStyle = e ? 'rgba(120,60,30,.35)' : 'rgba(255,255,255,.08)'; c.fillRect(sx(cx - .3), sy(cz - .3), z * .6, z * .6); }
      const rw = Math.max(1.5, z * .16); c.fillStyle = e ? '#3a3630' : '#2a2a2a'; if (roadX(cx, cz)) c.fillRect(sx(cx - .5), sy(cz) - rw / 2, z + 1, rw); if (roadZ(cx, cz)) c.fillRect(sx(cx) - rw / 2, sy(cz - .5), rw, z + 1); }
    // velo leggero sopra le zone non esplorate per farle sembrare carta vecchia
    const P = (x, wz) => [W / 2 + (x / CS - vx) * z, H / 2 + (wz / CS - vz) * z], r = Math.max(9, Math.min(16, z * .55)) * dp / (dp > 1 ? 1.4 : 1);
    for (const b of builds) { const [x, y] = P(b.x, b.z); c.fillStyle = '#c8a060'; c.fillRect(x - 2 * dp, y - 2 * dp, 4 * dp, 4 * dp); }
    if (z > 5 * dp) for (const k in G.kn || {}) { const [x0, z0, sp] = G.kn[k]; if (!MAPI.list[sp]) continue; const [x, y] = P(x0, z0); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; MAPI.draw(c, sp, x, y, r * .85); }
    for (const k in G.safeH || {}) { const [x, y] = P(G.safeH[k].x, G.safeH[k].z); MAPI.draw(c, 'rifugio', x, y, r); }
    if (G.spawn) { const [x, y] = P(G.spawn.x, G.spawn.z); MAPI.draw(c, 'letto', x, y, r); }
    for (const sg of S.sig || []) if (sg.s === 'quest') { const [x, y] = P(sg.x, sg.z); MAPI.draw(c, 'obiettivo', x, y, r * 1.1); }
    c.font = `900 ${12 * dp}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const mk of G.marks || []) { const [x, y] = P(mk.x, mk.z); c.fillStyle = '#6ad0ff'; c.beginPath(); c.arc(x, y, 10 * dp, 0, 7); c.fill(); c.fillStyle = '#05202c'; c.fillText(mk.n, x, y + dp); }
    { const [x, y] = P(G.p.x, G.p.z); c.save(); c.translate(x, y); c.rotate(PI - G.p.rot); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2 * dp; c.beginPath(); c.moveTo(0, -11 * dp); c.lineTo(8 * dp, 8 * dp); c.lineTo(0, 4 * dp); c.lineTo(-8 * dp, 8 * dp); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    // N in alto
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(W / 2, 30 * dp, 13 * dp, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText('N', W / 2, 31 * dp);
    // scala
    const m100 = 100 / CS * z; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(12 * dp, H - 34 * dp, m100 + 16 * dp, 24 * dp); c.fillStyle = '#f3e7cf'; c.fillRect(20 * dp, H - 20 * dp, m100, 3 * dp); c.font = `700 ${10 * dp}px system-ui`; c.textAlign = 'left'; c.fillText('100 m', 20 * dp, H - 27 * dp);
  }
  function show() { if (!G) return; open = true; wasP = S.paused; S.paused = true; vx = G.p.x / CS; vz = G.p.z / CS; box.hidden = false; draw(); }
  function hide() { open = false; box.hidden = true; S.paused = wasP; }
  const ptr = new Map(); let pd0 = 0, zm0 = zm;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zm0 = zm; } });
  cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; if (ptr.size === 1) { vx -= (e.clientX - q[0]) / zm; vz -= (e.clientY - q[1]) / zm; } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; zm = Math.max(3, Math.min(40, zm0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pd0 || 1))); } draw(); });
  const up = e => { ptr.delete(e.pointerId); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { zm = Math.max(3, Math.min(40, zm * (e.deltaY < 0 ? 1.15 : .87))); draw(); e.preventDefault(); }, { passive: false });
  box.querySelector('.bmb').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SFX.click && SFX.click(); if (b.dataset.b === 'x') hide(); else if (b.dataset.b === 'me') { vx = G.p.x / CS; vz = G.p.z / CS; draw(); } else if (b.dataset.b === 'leg') { hide(); mapLegend(); } });
  box.querySelector('.bmz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zm = Math.max(3, Math.min(40, zm * (b.dataset.b === 'in' ? 1.4 : 1 / 1.4))); draw(); });
  addEventListener('resize', draw);
  return { open: show, close: hide, draw, get isOpen() { return open; } };
})();
