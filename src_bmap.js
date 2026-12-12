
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
  const TCOL = { sea: '#3a6a86', lake: '#3f7d8c', beach: '#d6c690', mount: '#9a9484', swamp: '#5e6c3c', forest: '#4c7a34', vine: '#a8a446', field: '#a8a856', town: '#a89e84', road: '#3a3630' };
  const LABELS = [['MONTI DEL LUPO', 1500, 120, 1.25], ['BOSCO NERO', 330, 800, 1.15], ['PALUDE MORTA', 560, 1400, 1.05], ['VIGNETI', 1600, 1780, 1], ['MARE ADRIATICO', 2950, 900, 1.15], ['Isola del Faro', 2980, 420, .8], ['Lago Scuro', 960, 880, .8], ['La Diga', 1860, 140, .75]];
  let IMGc = null, IMGg = null, OX = 0, OZ = 0;
  function buildImg() { const B = ATLAS.B, m = 6; OX = B.cx0 - m; OZ = B.cz0 - m; const w = B.cx1 - B.cx0 + 1 + 2 * m, h = B.cz1 - B.cz0 + 1 + 2 * m;
    const mk = () => { const cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h; return cv2; }; IMGc = mk(); IMGg = mk(); const ic = IMGc.getContext('2d'), ig = IMGg.getContext('2d'), dc = ic.createImageData(w, h), dg = ig.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const cx = OX + i, cz = OZ + j, t = ATLAS.tk(cx, cz), rd = ATLAS.road(cx, cz), tw = ATLAS.town(cx, cz); const hex = rd && t !== 'sea' && t !== 'lake' ? TCOL.road : tw ? TCOL.town : TCOL[t]; const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = (j * w + i) * 4;
      const sh = ((cx * 7 + cz * 13) & 7) - 3.5; dc.data[k] = r + sh; dc.data[k + 1] = g + sh; dc.data[k + 2] = b + sh; dc.data[k + 3] = 255;
      const l = (r * .3 + g * .59 + b * .11) * .42 + 30 + sh, wl = t === 'sea' || t === 'lake'; dg.data[k] = wl ? l * .8 : l; dg.data[k + 1] = wl ? l * .9 : l; dg.data[k + 2] = wl ? l * 1.15 : l; dg.data[k + 3] = 255; }
    ic.putImageData(dc, 0, 0); ig.putImageData(dg, 0, 0); }
  const hexB = (c, x, y, r, col, em) => { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2; c.lineTo(x + Math.cos(a) * r + 2, y + Math.sin(a) * r + 3); } c.fill(); c.fillStyle = col; c.strokeStyle = '#1e1610'; c.lineWidth = r * .14; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1e1610'; c.font = `900 ${r}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(em, x, y + r * .06); };
  const lab = (c, t, x, y, sz, col) => { c.font = `900 ${sz}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = sz / 4; c.strokeStyle = 'rgba(20,14,8,.85)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  function draw() {
    if (!open) return; if (!IMGc) buildImg(); const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio, dp = devicePixelRatio, z = zm * dp;
    c.fillStyle = '#14120e'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = zm < 3.5;
    const sx = cx => W / 2 + (cx - vx) * z, sy = cz => H / 2 + (cz - vz) * z, ex = G.ex || {};
    c.drawImage(IMGg, sx(OX - .5), sy(OZ - .5), IMGg.width * z, IMGg.height * z);
    // le zone esplorate a colori
    const cx0 = vx - W / 2 / z - 1, cx1 = vx + W / 2 / z + 1, cz0 = vz - H / 2 / z - 1, cz1 = vz + H / 2 / z + 1;
    for (const k in ex) { const q = k.indexOf(','), cx = +k.slice(0, q), cz = +k.slice(q + 1); if (cx < cx0 || cx > cx1 || cz < cz0 || cz > cz1) continue; const i = cx - OX, j = cz - OZ; if (i < 0 || j < 0 || i >= IMGc.width || j >= IMGc.height) continue; c.drawImage(IMGc, i, j, 1, 1, sx(cx - .5), sy(cz - .5), z + .6, z + .6); }
    const P = (x, wz) => [W / 2 + (x / CS - vx) * z, H / 2 + (wz / CS - vz) * z], PI2 = (X, Y) => P(ATLAS.fromX(X), ATLAS.fromY(Y)), r = Math.max(9, Math.min(16, z * .55)) * dp / (dp > 1 ? 1.4 : 1);
    // nomi della cartina
    for (const [t, X, Y, k] of LABELS) { const [x, y] = PI2(X, Y); lab(c, t, x, y, Math.max(11, Math.min(30, zm * 2.2)) * k * dp, '#efe6d2'); }
    for (const t of ATLAS.TOWNS) { const [x, y] = P(t.cx * CS, t.cz * CS); lab(c, t.n, x, y - Math.max((t.t === 'city' ? t.r : 2.4) * z, 22 * dp), (t.t === 'city' ? 15 : 12) * dp, '#fff2d0'); }
    for (const b of builds) { const [x, y] = P(b.x, b.z); c.fillStyle = '#c8a060'; c.fillRect(x - 2 * dp, y - 2 * dp, 4 * dp, 4 * dp); }
    if (z > 5 * dp) for (const k in G.kn || {}) { const [x0, z0, sp] = G.kn[k]; if (!MAPI.list[sp]) continue; const [x, y] = P(x0, z0); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; MAPI.draw(c, sp, x, y, r * .85); }
    // basi delle fazioni (la Rocca la conosci, le altre quando le hai viste) e dungeon scoperti
    for (const f of ATLAS.FACT) { const known = f.k === 'rocca' || (G.kn && G.kn['fb_' + f.k]); const [x, y] = P(f.x, f.z); if (!known) continue; hexB(c, x, y, 15 * dp, f.col, f.em); lab(c, f.n.toUpperCase(), x, y + 26 * dp, 11 * dp, '#fff'); }
    for (const d of ATLAS.DUNG) { const kn = G.kn && G.kn[d.id]; if (!kn) continue; const [x, y] = P(kn[0], kn[1]); MAPI.draw(c, 'dungeon', x, y, r); lab(c, d.n, x, y + r + 9 * dp, 10 * dp, '#fff'); lab(c, '★'.repeat(d.st), x, y + r + 21 * dp, 10 * dp, '#ffcf4a'); }
    for (const k in G.safeH || {}) { const [x, y] = P(G.safeH[k].x, G.safeH[k].z); MAPI.draw(c, 'rifugio', x, y, r); }
    if (G.spawn) { const [x, y] = P(G.spawn.x, G.spawn.z); MAPI.draw(c, 'letto', x, y, r); }
    for (const sg of S.sig || []) if (sg.s === 'quest') { const [x, y] = P(sg.x, sg.z); MAPI.draw(c, 'obiettivo', x, y, r * 1.1); }
    c.font = `900 ${12 * dp}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const mk of G.marks || []) { const [x, y] = P(mk.x, mk.z); c.fillStyle = '#6ad0ff'; c.beginPath(); c.arc(x, y, 10 * dp, 0, 7); c.fill(); c.fillStyle = '#05202c'; c.fillText(mk.n, x, y + dp); }
    { const [x, y] = P(G.p.x, G.p.z); c.save(); c.translate(x, y); c.rotate(PI - G.p.rot); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2 * dp; c.beginPath(); c.moveTo(0, -11 * dp); c.lineTo(8 * dp, 8 * dp); c.lineTo(0, 4 * dp); c.lineTo(-8 * dp, 8 * dp); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    if (S.bmFocus) { const [x, y] = P(S.bmFocus[0], S.bmFocus[1]); MAPI.draw(c, 'obiettivo', x, y, r * 1.3); }
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(W / 2, 30 * dp, 13 * dp, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${12 * dp}px system-ui,sans-serif`; c.textAlign = 'center'; c.fillText('N', W / 2, 31 * dp);
    const unit = z * 31.25 > 160 * dp ? 100 : z * 31.25 > 40 * dp ? 500 : 1000, mpx = unit / CS * z; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(12 * dp, H - 34 * dp, mpx + 16 * dp, 24 * dp); c.fillStyle = '#f3e7cf'; c.fillRect(20 * dp, H - 20 * dp, mpx, 3 * dp); c.font = `700 ${10 * dp}px system-ui`; c.textAlign = 'left'; c.fillText(unit >= 1000 ? '1 km' : unit + ' m', 20 * dp, H - 27 * dp);
    const PN = ATLAS.placeName(Math.round(G.p.x / CS), Math.round(G.p.z / CS)); box.querySelector('.bmt').innerHTML = (PN.n || 'Mappa') + '<small>' + (PN.sub ? PN.sub + ' · ' : '') + 'colorato: esplorato · grigio: da scoprire</small>';
  }
  function show(fx, fz) { if (!G) return; open = true; wasP = S.paused; S.paused = true; vx = (fx ?? G.p.x) / CS; vz = (fz ?? G.p.z) / CS; S.bmFocus = fx != null ? [fx, fz] : null; if (fx != null) zm = 7; box.hidden = false; draw(); }
  function hide() { open = false; box.hidden = true; S.paused = wasP; }
  const ptr = new Map(); let pd0 = 0, zm0 = zm;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pd0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zm0 = zm; } });
  cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; if (ptr.size === 1) { vx -= (e.clientX - q[0]) / zm; vz -= (e.clientY - q[1]) / zm; } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; zm = Math.max(1.2, Math.min(40, zm0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pd0 || 1))); } draw(); });
  const up = e => { ptr.delete(e.pointerId); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { zm = Math.max(1.2, Math.min(40, zm * (e.deltaY < 0 ? 1.15 : .87))); draw(); e.preventDefault(); }, { passive: false });
  box.querySelector('.bmb').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SFX.click && SFX.click(); if (b.dataset.b === 'x') hide(); else if (b.dataset.b === 'me') { vx = G.p.x / CS; vz = G.p.z / CS; draw(); } else if (b.dataset.b === 'leg') { hide(); mapLegend(); } });
  box.querySelector('.bmz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zm = Math.max(1.2, Math.min(40, zm * (b.dataset.b === 'in' ? 1.4 : 1 / 1.4))); draw(); });
  addEventListener('resize', draw);
  return { open: show, close: hide, draw, get isOpen() { return open; } };
})();
