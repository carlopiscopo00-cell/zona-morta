
/* ================= MONDO VIVO: nomi, cartelli, cartelloni, luoghi tra un paese e l'altro ================= */
const TOWNS = ['Valbruna', 'Montefosco', 'Borgorotto', 'Castelvecchio', 'Pianosecco', 'Roccasalda', 'San Ferdinando', 'Villanera', 'Pontelungo', 'Fontechiara', 'Collealto', 'Poggioverde', 'Torremara', 'Pratobello', 'Acquaviva', 'Serralunga', 'Casalfreddo', 'Campodoro', 'Rivalta', 'Sassonero', 'Montecupo', 'Lagoscuro', 'Vallerana', 'Borgofranco', 'Castelnuovo', 'Pietralba', 'Malvento', 'Santa Brigida', 'San Rocco', 'Ripalta', 'Cerreto', 'Fossombra', 'Monteferro', 'Valdicorte', 'Boscorotto', 'Ventoso', 'Terranera', 'Cardeto', 'Selvapiana', 'Morrovalle'];
function townName(ix, iz) { return TOWNS[(hi(ix, iz, G.seed + 5) >>> 0) % TOWNS.length]; }
/* avviso quando cambi zona della mappa: Bosco Nero, Palude Morta, territorio di una fazione… */
function regionTick(pcx, pcz, inTown) { if (inTown || S.cave) return; const P = ATLAS.placeName(pcx, pcz), k = P.n + '|' + P.sub; if (k === S.regK) { S.regT = 0; return; } S.regT = (S.regT || 0) + 1; if (S.regT < 3 && S.regK) return; const first = S.regK == null; S.regK = k; S.regT = 0; if (first) return; G.regV = G.regV || {}; const nw = !G.regV[P.n]; G.regV[P.n] = 1; toast((nw ? '🗺️ ' : '') + P.n + (P.sub ? ' · ' + P.sub : ''), nw ? '#ffd36a' : '#c9c0aa'); if (nw) gainXP(5, G.p.x, G.p.z); }
const fmtDist = d => d >= 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(50, Math.round(d / 50) * 50) + ' m';
// il prossimo paese lungo una strada principale, nella direzione (dx,dz)
function nextTown(cx, cz, dx, dz) {
  let best = null, bd = 1e9; for (const t of ATLAS.TOWNS) { const vx = t.cx - cx, vz = t.cz - cz, d = Math.hypot(vx, vz); if (d < 1.5 || d > 170) continue; if ((vx * dx + vz * dz) / d < .55) continue; if (d < bd) { bd = d; best = t; } }
  return best ? { n: best.n, d: bd * CS, t: best.t } : null;
}
const TXM = new Map(), SIGNBACK = SM({ color: L('#8a9096') });
function textMat(key, w, h, draw) { if (TXM.has(key)) return TXM.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = SM({ map: t, roughness: .85 }); TXM.set(key, m); return m; }
// trasforma coordinate locali (ruotate di ry) in coordinate del mondo
const kit = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
function plane(ch, mat, w, h, x, y, z, ry) { const g = new T.PlaneGeometry(w, h), m = new T.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; ch.group.add(m); ch.disp.push(g); return m; }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// cartello stradale blu, come quelli veri fuori città
function roadSignMat(txt, arrow) {
  return textMat('rs|' + txt + arrow, 512, 128, (g, w, h) => {
    g.fillStyle = '#1d4e9a'; roundRect(g, 4, 4, w - 8, h - 8, 16); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 7; roundRect(g, 14, 14, w - 28, h - 28, 10); g.stroke();
    g.fillStyle = '#fff'; g.font = '800 46px system-ui,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(arrow, 30, h / 2 + 2); g.fillText(txt, 92, h / 2 + 2, w - 120);
    g.fillStyle = 'rgba(120,90,60,.25)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 2 + Math.random() * 5);
  });
}
function townSignMat(name) {
  return textMat('ts|' + name, 512, 160, (g, w, h) => {
    g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#1a1a1a'; g.font = '800 64px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), w / 2, h / 2 + 3, w - 70);
    g.strokeStyle = 'rgba(190,30,20,.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(40, h - 30); g.lineTo(w - 50, 34); g.stroke();
  });
}
function woodSignMat(txt, left) {
  return textMat('ws|' + txt + (left ? '<' : '>'), 512, 128, (g, w, h) => {
    if (left) { g.translate(w, 0); g.scale(-1, 1); }
    g.fillStyle = '#9a6a3a'; g.beginPath(); g.moveTo(0, 10); g.lineTo(w - 60, 6); g.lineTo(w - 4, h / 2); g.lineTo(w - 60, h - 6); g.lineTo(0, h - 10); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,35,15,.5)'; g.lineWidth = 3; for (let y = 30; y < h; y += 30) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 70, y + 3); g.stroke(); }
    if (left) { g.setTransform(1, 0, 0, 1, 0, 0); }
    g.fillStyle = '#2a170a'; g.font = '800 50px system-ui,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(txt, left ? 84 : 26, h / 2 + 3, w - 110);
  });
}
const ADS = [['PIZZERIA DA GINO', '#c83a2a', '#fff2d8', 'forno a legna'], ['GELATI FRIZZ', '#3aa0d8', '#fff', 'il fresco che ti salva'], ['MOTEL STELLA', '#8a3a9a', '#ffe8a0', 'camere con TV'], ['AUTO BARONI', '#e8b030', '#1a1a1a', 'usato garantito'], ['LATTE MUCCA FELICE', '#58a848', '#fff', 'dalla nostra fattoria'], ['VOTA ROSSI', '#2a4a8a', '#fff', 'per un paese sicuro'], ['CINEMA ESTIVO', '#1a1a2a', '#f0d050', 'ogni sabato sera'], ['SUPER CONVENIENZA', '#d83a5a', '#fff', 'prezzi bassi tutti i giorni']];
const GRAF = ['LORO SENTONO TUTTO', 'NON FIDARTI DI NESSUNO', 'GIULIA TI CERCO - MARCO', 'DI NOTTE CORRI', 'SIAMO ANDATI VIA', 'NON ENTRATE IN CITTÀ', 'CHI LEGGE È ANCORA VIVO', 'MIRATE ALLA TESTA', 'NESSUNO VERRÀ'];
function billboardMat(seed, msg, arrow) {
  return textMat('bb|' + seed + '|' + msg + arrow, 512, 256, (g, w, h) => {
    const R2 = rng(seed), ad = ADS[(R2() * ADS.length) | 0];
    g.fillStyle = ad[1]; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(w * .82, h * .3, 120, 0, 7); g.fill();
    g.fillStyle = ad[2]; g.font = '900 54px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(ad[0], 26, 84, w - 50);
    g.font = 'italic 600 30px system-ui,sans-serif'; g.fillText(ad[3], 30, 126, w - 60);
    // il manifesto è vecchio: strappi e sbiaditure
    g.fillStyle = 'rgba(240,235,220,.55)'; for (let i = 0; i < 7; i++) { const x = R2() * w, y = R2() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + (R2() - .3) * 90, y + (R2() - .3) * 70); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, w, h);
    if (msg) { // scritta a spray dei sopravvissuti
      g.save(); g.translate(w / 2, h * .66); g.rotate((R2() - .5) * .12); g.font = '900 ' + (msg.length > 18 ? 38 : 48) + 'px Impact,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeText(msg, 0, 0, w - 40); g.fillStyle = R2() < .6 ? '#d81e1e' : '#111'; g.fillText(msg, 0, 0, w - 40);
      if (arrow) { g.font = '900 64px system-ui,sans-serif'; g.fillText(arrow, 0, 62); }
      for (let i = 0; i < 30; i++) { g.globalAlpha = .5; g.fillRect((R2() - .5) * w * .8, (R2() - .5) * 60, 2, 4 + R2() * 14); } g.restore();
    }
  });
}

/* --- luoghi tra un paese e l'altro --- */
const POI_N = { incidente: 'Incidente stradale', campeggio: 'Campeggio abbandonato', pozzo: 'Pozzo', frutteto: 'Frutteto', campi: 'Campi coltivati', torre: 'Torre di avvistamento', elicottero: 'Elicottero militare caduto', chiesa: 'Chiesetta in rovina', cadavere: 'Viaggiatore morto', antenna: 'Antenna radio', autofumo: 'Auto incidentata', pontile: 'Pontile sul lago' };
const SPEC_ICO = { super: 'cart', farmacia: 'pharm', polizia: 'siren', ferramenta: 'hammer', fattoria: 'wheat', militare: 'helmet', benzina: 'fuel', officina: 'wrench', motel: 'bed', baita: 'house', bunker: 'bunker' };
const POI_ICO = { incidente: 'boom', campeggio: 'tent', pozzo: 'drop', frutteto: 'apple', campi: 'wheat', torre: 'tower', elicottero: 'plane', chiesa: 'cross', cadavere: 'skull', antenna: 'antenna', autofumo: 'fire', pontile: 'anchor' };
// icona disegnata sulla mappa dentro un bollino
function mapIco(c, name, x, y, r, ring, alpha) { MAPI.draw(c, name, x, y, r, alpha); }
const POI_IC = { incidente: '!', campeggio: '⛺', pozzo: '💧', frutteto: '🍎', campi: '🌾', torre: 'T', elicottero: '✈', chiesa: '✝', cadavere: '☠', antenna: 'A', autofumo: '!', pontile: '⚓' };
const POI_SMOKE = { elicottero: 1, incidente: 1, autofumo: 1 };
const POI_GRAF = { pozzo: 'ACQUA PULITA', campeggio: 'CAMPO - SCORTE', frutteto: 'FRUTTA', elicottero: 'ELICOTTERO! ARMI', torre: 'TORRE: SI VEDE TUTTO', chiesa: 'RIFUGIO IN CHIESA', antenna: 'ANTENNA', campi: 'CAMPI: NASCONDETEVI NEL MAIS', pontile: 'BARCA AL LAGO' };
function poiAt(cx, cz) {
  if (cx === SCUOLA.cx && cz === SCUOLA.cz) return null;
  if (FACT_AT.has(cx + ',' + cz) || DUNG_AT.has(cx + ',' + cz) || ATLAS.wet(cx, cz)) return null;
  if (Math.abs(cx) + Math.abs(cz) <= 2 || (cx === ROCCA.cx && cz === ROCCA.cz) || (cx === DEPOT.cx && cz === DEPOT.cz)) return null;
  const b = biomeOf(cx, cz); if (b === 'town') return null;
  const rX = roadX(cx, cz), rZ = roadZ(cx, cz); if (rX && rZ) return null;
  const r = rng(hi(cx, cz, G.seed + 333)), v = r(); let k = null;
  if (b === 'lake') k = v < .5 ? 'pontile' : null;
  else if (rX || rZ) k = v < .06 ? 'incidente' : v < .1 ? 'autofumo' : v < .13 ? 'cadavere' : null;
  else if (b === 'field') k = v < .05 ? 'campeggio' : v < .09 ? 'pozzo' : v < .13 ? 'frutteto' : v < .2 ? 'campi' : v < .225 ? 'torre' : v < .245 ? 'elicottero' : v < .27 ? 'chiesa' : v < .3 ? 'cadavere' : v < .315 ? 'antenna' : v < .335 ? 'autofumo' : null;
  else k = v < .06 ? 'campeggio' : v < .09 ? 'torre' : v < .105 ? 'elicottero' : v < .14 ? 'cadavere' : v < .16 ? 'pozzo' : v < .18 ? 'autofumo' : null;
  if (!k) return null;
  const ox = cx * CS, oz = cz * CS; let x = ox + (r() - .5) * 10, z = oz + (r() - .5) * 10;
  if (rX) z = k === 'incidente' ? oz : oz + (r() < .5 ? -1 : 1) * 9; if (rZ) x = k === 'incidente' ? ox : ox + (r() < .5 ? -1 : 1) * 9;
  if (k === 'incidente') { if (rX) x = ox + (r() - .5) * 10; else z = oz + (r() - .5) * 10; }
  return { k, x, z, id: 'poi' + cx + ',' + cz, cx, cz, ry: ((r() * 4) | 0) * PI / 2, lit: r() < .55, rs: hi(cx, cz, G.seed + 334) };
}
const poiSig = P => POI_SMOKE[P.k] || (P.k === 'campeggio' && P.lit) ? 'smoke' : P.k === 'antenna' ? 'light' : null;
function addSmoke(ch, x, z, col, big) {
  const S2 = { x, z, sp: [], big: big || 1 };
  for (let i = 0; i < 12; i++) { const sp = new T.Sprite(smokeMat(col || '#3a3632', { fog: false })); sp.userData.ph = i / 12 + Math.random() * .08; sp.userData.ox = (Math.random() - .5) * .8; ch.group.add(sp); S2.sp.push(sp); }
  ch.smokes.push(S2);
}
function addFire(ch, x, z) {
  const o = { x, z, fl: [], poi: 1 };
  if (flipOk('flame')) { [[0, 0, 1.2, 2.1], [.2, .12, .85, 1.5], [-.18, -.1, .8, 1.4]].forEach(([dx, dz, w, h], i) => { const sp = flameSprite(w, h, i * 21); sp.userData.ox = dx; sp.userData.oz = dz; sp.position.set(x + dx, .25, z + dz); ch.group.add(sp); o.fl.push(sp); }); for (let i = 0; i < 5; i++) { const sp = new T.Sprite(smokeMat('#6a645c')); sp.userData = { ph: i / 5 + Math.random() * .2, smoke: 1, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; ch.group.add(sp); o.fl.push(sp); } flames.push(o); ch.flames.push(o); return; }
  for (let i = 0; i < 14; i++) { const smoke = i >= 10, sp = new T.Sprite(new T.SpriteMaterial({ map: smoke ? SMOKE_TEX : FIRE_TEX, color: smoke ? '#6a645c' : '#ffffff', transparent: true, depthWrite: false, blending: smoke ? T.NormalBlending : T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 10 + Math.random() * .3, smoke, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; sp.position.set(x, .4, z); ch.group.add(sp); o.fl.push(sp); }
  flames.push(o); ch.flames.push(o);
}
function poiCar(ch, x, z, rot, id, tilt) {
  const VQ = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck', 'ar_car', ...N_CARS.filter(n => PROPS[n])], vq = VQ[(hi(x * 10 | 0, z * 10 | 0, 3) >>> 0) % VQ.length];
  const wr = PROPS[vq] && propInst(vq, 2, vq.includes('Truck') ? 5.2 : 4.5);
  const w2 = new T.Group();
  if (wr) { wr.rotation.y = PI / 2; w2.add(wr); } else { const m = new T.Mesh(GEO.car[(hi(x | 0, z | 0, 4) >>> 0) % 5], CARM); w2.add(m); }
  w2.position.set(x, 0, z); w2.rotation.set(tilt ? tilt[0] : 0, rot, tilt ? tilt[1] : 0); w2.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(w2);
  const fx = Math.cos(rot), fz = -Math.sin(rot);
  ch.col.push({ t: 'c', x: x + fx * 1.05, z: z + fz * 1.05, r: 1.05 }, { t: 'c', x: x - fx * 1.05, z: z - fz * 1.05, r: 1.05 });
  ch.conts.push({ id, k: 'auto', x, z, ix: x - fx * 2.6, iz: z - fz * 2.6, car: 1 });
  return w2;
}
const DIARY = {
  pozzo: 'C\'è un pozzo con acqua pulita poco lontano da qui. Ci siamo riempiti le borracce e per un giorno ci siamo sentiti umani.',
  campeggio: 'Abbiamo lasciato le tende al campeggio. Le scorte sono ancora lì, nella cassa. Io non ce la faccio a tornare.',
  elicottero: 'Ho visto cadere un elicottero dell\'esercito, fumo nero. Se c\'erano armi a bordo, sono ancora lì. E anche i soldati… o quello che ne resta.',
  torre: 'Dalla torre di avvistamento si vede tutta la valle. Saliteci, ne vale la pena.',
  chiesa: 'La chiesetta in rovina sembrava sicura. Non lo era. Se ci andate, guardate dietro l\'altare.',
  frutteto: 'C\'è un frutteto qui vicino, gli alberi danno ancora qualcosa. Mangiate finché potete.',
  campi: 'Nei campi di mais nessuno ti vede, se stai basso. Mi ha salvato la vita due volte.',
  antenna: 'Di notte si vede la luce rossa dell\'antenna. Nel quadro elettrico c\'erano pile e attrezzi.',
  pontile: 'Al lago c\'è una barca legata al pontile. Qualcuno ci ha nascosto delle cose.',
  incidente: 'Sulla strada c\'è un incidente, macchine dappertutto. Nei bagagliai c\'è ancora roba, ma attenti: non tutti sono morti davvero.',
  autofumo: 'Una macchina è finita fuori strada e brucia ancora. Il guidatore non ce l\'ha fatta. Il bagagliaio era pieno.'
};
const DIARY_SAD = ['Giorno 23. Ho finito l\'acqua. Se trovate questo diario, non fate il mio errore: non restate mai fermi.', 'Ho perso tutti. Mia moglie, mio figlio. Scrivo per non dimenticare i loro nomi.', 'Mi hanno morso alla gamba. So come finisce. Spero solo che qualcuno trovi il mio zaino e ne faccia buon uso.'];

function buildPOI(ch, P, ok, occ) {
  const pb = buckets(), loc = kit(P.x, P.z, P.ry), R = rng(P.rs), id = P.id;
  const add = (geo, col, lx, y, lz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => pb.add('vm', part(geo, col, lx, y, lz, rx, ry, rz, sx, sy, sz));
  const wood = (geo, lx, y, lz, rx = 0, ry = 0, rz = 0) => pb.add('planks', tpart(1.2, geo, '#ffffff', lx, y, lz, rx, ry, rz));
  const col = (lx, lz, r) => { const [x, z] = loc(lx, lz); ch.col.push({ t: 'c', x, z, r }); };
  const cont = (lx, lz, k, extra) => { const [x, z] = loc(lx, lz); const c = Object.assign({ id: id + '/' + ch.conts.length, k, x, z, ix: x, iz: z }, extra || {}); if (CRATE_OF[k]) { c.crate = placeCrate(ch.group, x, z, P.ry, CRATE_OF[k], c.id); ch.col.push({ t: 'c', x, z, r: .42 }); } ch.conts.push(c); return c; };
  const prop = (n, w, lx, lz, ry, d) => { const pm = propInst(n, w, d); if (!pm) return null; const [x, z] = loc(lx, lz); pm.position.set(x, 0, z); pm.rotation.y = P.ry + ry; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(pm); return pm; };
  const tent = (lx, lz, ry, c) => { add(Cy(1.15, 1.15, 2.4, 3), c, lx, .58, lz, 0, ry, PI / 2, 1, 1, .9); add(Bx(.05, .06, 2.6), '#5a4a3a', lx, 1.16, lz, 0, ry); col(lx, lz, 1.1); };
  const reserve = rad => occ.push({ x: P.x, z: P.z, hx: rad, hz: rad });
  const dl = [];
  if (P.k === 'campeggio') {
    reserve(6.5);
    const TC = ['#3a7a9a', '#c84a3a', '#d8a838', '#4a8a4a'];
    tent(-2.8, -1.6, .3, TC[(R() * 4) | 0]); tent(2.7, -1.9, -.4, TC[(R() * 4) | 0]); prop('k_bedroll', 1.3, -1.2, .2, .5); prop('k_signpost', 1.2, 4.4, 3.2, -.3); if (R() < .7) tent(.2, 3.1, 1.5, TC[(R() * 4) | 0]);
    for (let i = 0; i < 9; i++) add(new T.DodecahedronGeometry(.2, 0), '#6a6a62', Math.cos(i / 9 * 6.28) * .7, .1, Math.sin(i / 9 * 6.28) * .7);
    for (let i = 0; i < 4; i++) add(Cy(.08, .09, 1, 6), '#4a3220', Math.cos(i * 1.6) * .15, .2, Math.sin(i * 1.6) * .15, PI / 2.6, i * 1.6, 0);
    add(Cy(.05, .05, 1.7), '#5a4a3a', -4.6, .85, 1.2); add(Cy(.05, .05, 1.7), '#5a4a3a', -1.8, .85, 2.6); add(Bx(.03, .03, 3.15), '#d8d0c0', -3.2, 1.62, 1.9, 0, -.46);
    for (let i = 0; i < 3; i++) add(Bx(.04, .5, .45), ['#c84a3a', '#e8e0c8', '#3a5a8a'][i], -4.1 + i * .8, 1.35, 1.45 + i * .4, 0, -.46);
    prop('ar_sleeping_bag', 1, 1.2, .9, .8); 
    cont(-1.4, 1.3, 'campeggio');
    const [fx, fz] = loc(0, 0); if (P.lit) addFire(ch, fx, fz);
    dl.push(['dirt', fx, fz, 6, R() * 6]);
  } else if (P.k === 'pozzo') {
    reserve(2.5);
    add(Cy(1, 1.08, .85, 14), '#9a948a', 0, .42, 0); add(Cy(.82, .82, .05, 14), '#2c5a6a', 0, .78, 0);
    for (let i = 0; i < 14; i++) add(Bx(.32, .12, .24), i % 2 ? '#8a8478' : '#a8a296', Math.cos(i / 14 * 6.28) * .95, .9, Math.sin(i / 14 * 6.28) * .95, 0, -i / 14 * 6.28);
    for (const sx of [-1, 1]) wood(Bx(.16, 2.2, .16), sx * .95, 1.1, 0);
    add(Cy(.95, .95, 2.5, 3), '#7a4a2a', 0, 2.45, 0, 0, 0, PI / 2, 1, .55, 1);
    add(Cy(.05, .05, 2.1, 6), '#4a4a46', 0, 1.6, 0, 0, 0, PI / 2); add(Cy(.2, .16, .3, 8), '#6a6a66', .35, 1.15, 0);
    col(0, 0, 1.1); const [x, z] = loc(0, 0); ch.ints.push({ k: 'drink', x, z, r: 1 });
    dl.push(['water', x + 1.3, z, 1.6, 0]);
  } else if (P.k === 'frutteto') {
    reserve(8);
    for (const [a, b, w2, d2] of [[0, -6, 14, .1], [0, 6, 14, .1], [-7, 0, .1, 12], [7, 1.5, .1, 9]]) { for (const y of [.45, .85]) wood(Bx(w2 || .1, .1, d2 || .1), a, y, b); }
    for (let i = -7; i <= 7; i += 2) for (const b of [-6, 6]) wood(Bx(.12, 1.1, .12), i, .55, b);
    ch.orchard = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const [x, z] = loc(i * 4.2, j * 3.6); ch.orchard.push([x, z, 'tree']); }
    for (let i = 0; i < 4; i++) { const [x, z] = loc(-2.1 + (i % 2) * 4.2, -1.8 + (i >> 1) * 3.6); ch.orchard.push([x, z, 'bush']); }
    prop('q_Pallet', 1.1, 6.6, -4.8, .3); add(Bx(.6, .12, .4), '#c83a2a', 6.6, .3, -4.8);
    cont(5.6, -4.8, 'frutteto'); col(5.6, -4.8, .5);
    // scala appoggiata a un albero
    for (const sx of [-.25, .25]) wood(Bx(.07, 2.6, .07), -4.2 + .6, 1.2, -3.6 + sx, 0, 0, -.35);
  } else if (P.k === 'campi') {
    reserve(9.5);
    const corn = R() < .55, W2 = 16, D2 = 12, hgt = corn ? 1.9 : .85;
    for (let i = 0; i < 17; i++) for (let j = 0; j < 22; j++) {
      const lx = -W2 / 2 + j * .74 + (R() - .5) * .2, lz = -D2 / 2 + i * .72 + (R() - .5) * .15; if (Math.abs(lx) < 1.1 && Math.abs(lz) < 1.1) continue; const h = hgt * (.8 + R() * .35);
      add(Co(corn ? .22 : .16, h, 5), corn ? (R() < .3 ? '#8aa848' : '#6a9a3a') : (R() < .5 ? '#d8b84a' : '#c8a83a'), lx, h / 2, lz, 0, R() * 3);
      if (corn && R() < .35) add(Cy(.05, .07, .3, 5), '#e8c850', lx + .1, h * .6, lz, 0, 0, .5);
    }
    // spaventapasseri al centro
    wood(Bx(.12, 2.4, .12), 0, 1.2, 0); wood(Bx(1.6, .1, .1), 0, 1.75, 0); add(Bx(.6, .7, .3), '#a83a2a', 0, 1.6, 0); add(new T.IcosahedronGeometry(.24, 1), '#d8c8a0', 0, 2.3, 0); add(Cy(.38, .38, .04, 10), '#6a4a2a', 0, 2.48, 0); add(Co(.2, .35, 8), '#6a4a2a', 0, 2.66, 0);
    for (const sx of [-1, 1]) add(Bx(.15, .25, .15), '#d8c070', sx * .85, 1.65, 0);
    for (let i = 0; i < 3; i++) { const lx = W2 / 2 + 1.4, lz = -3 + i * 2.6; add(Cy(.7, .7, 1.1, 12), '#d8c070', lx, .7, lz, PI / 2); add(Cy(.71, .71, .04, 12), '#b89850', lx, .7, lz + .56, PI / 2); col(lx, lz, .75); }
    if (corn) { const [a, b] = loc(-W2 / 2, -D2 / 2), [c2, d2] = loc(W2 / 2, D2 / 2); ch.hide.push({ x0: Math.min(a, c2), x1: Math.max(a, c2), z0: Math.min(b, d2), z1: Math.max(b, d2) }); }
    col(0, 0, .2);
  } else if (P.k === 'torre') {
    reserve(3);
    const H = 6.2;
    for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) { wood(Bx(.24, H + 1, .24), a, (H + 1) / 2, b); col(a, b, .25); }
    for (const y of [1.6, 3.6]) for (const [a, b, ry] of [[0, -1.3, 0], [0, 1.3, 0], [-1.3, 0, PI / 2], [1.3, 0, PI / 2]]) { wood(Bx(3.4, .1, .1), a, y + .9, b, 0, ry, .52); wood(Bx(3.4, .1, .1), a, y + .9, b, 0, ry, -.52); }
    wood(Bx(3.4, .16, 3.4), 0, H, 0);
    for (const [a, b, ry] of [[0, -1.65, 0], [0, 1.65, 0], [-1.65, 0, PI / 2], [1.65, 0, PI / 2]]) { wood(Bx(3.4, .08, .08), a, H + .9, b, 0, ry); wood(Bx(3.4, .06, .06), a, H + .5, b, 0, ry); }
    add(Co(2.7, 1.4, 4), '#6a4a2e', 0, H + 2.15, 0, 0, PI / 4); for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) wood(Bx(.1, 1.5, .1), a, H + .8, b);
    for (const sz of [-.3, .3]) wood(Bx(.08, H + .4, .08), 1.75, (H + .4) / 2, sz); for (let y = .4; y < H; y += .42) wood(Bx(.06, .06, .66), 1.75, y, 0);
    const [x, z] = loc(2.35, 0); ch.ints.push({ k: 'climb', x, z, r: .2, P });
  } else if (P.k === 'elicottero') {
    reserve(7);
    const g = '#4f5e3c', d = '#3a4630';
    add(Bx(4.2, 1.7, 2), g, 0, 1.05, 0, 0, 0, .14); add(Bx(1.5, 1.2, 1.8), '#2a3a44', 2.5, 1.25, 0, 0, 0, .14); add(new T.IcosahedronGeometry(.95, 1), g, 3.1, .95, 0, 0, 0, 0, 1, .8, 1);
    add(Cy(.38, .2, 4.6, 8), g, -4.2, 1.45, 0, 0, 0, PI / 2 + .06); add(Bx(1, 1.5, .14), d, -6.4, 2.05, 0, 0, 0, -.3); add(Bx(.9, .1, 1.4), d, -6.2, 1.5, 0);
    add(Cy(.16, .16, .6, 8), d, 0, 2.1, 0); add(Bx(5.6, .08, .38), '#2a2a26', 0, 2.38, 0, 0, .7, .05); add(Bx(3.4, .08, .38), '#2a2a26', 2.4, .08, 3.2, 0, -.5, 0); add(Bx(2.2, .08, .38), '#2a2a26', -1.6, .08, -3.4, .1, 1.1, 0);
    add(Bx(4, .1, .12), '#2a2a26', .2, .12, .95); add(Bx(3.2, .1, .12), '#2a2a26', .9, .12, -1.3, 0, .3, 0);
    add(Bx(.9, .9, .02), '#e8e0c0', -.4, 1.2, 1.01, 0, 0, .14); add(Bx(.6, .6, .03), g, -.4, 1.2, 1.02, 0, 0, .14 + PI / 4);
    for (const [a, r2] of [[1.6, 1.1], [0, 1.15], [-1.8, .8], [-3.8, .55], [-5.6, .45]]) col(a, 0, r2);
    const c0 = cont(.4, 2, 'militare');
    const [x, z] = loc(-.5, 0); addSmoke(ch, x, z, '#2a2826', 1.4); dl.push(['oil', x, z, 6, 0], ['oil', x - 2, z + 1, 4, 1]);
    P.guard = [3, 5]; void c0;
  } else if (P.k === 'chiesa') {
    reserve(8);
    const st = '#b8ae9a', st2 = '#a89e8a', W2 = 6, D2 = 10, wall = (lx, lz, w2, d2, h) => { add(Bx(w2, h, d2), R() < .5 ? st : st2, lx, h / 2, lz); const [x, z] = loc(lx, lz), rot = Math.abs(Math.sin(P.ry)) > .5; ch.col.push({ t: 'b', x, z, hw: (rot ? d2 : w2) / 2, hd: (rot ? w2 : d2) / 2 }); };
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const h = R() < .25 ? .6 + R() * .6 : 1.6 + R() * 1.8; wall(sx * W2 / 2, -D2 / 2 + 1.25 + i * 2.5, .45, 2.5, h); if (h > 2.4 && R() < .6) add(Bx(.5, 1, .8), '#2a2a2a', sx * W2 / 2, 1.9, -D2 / 2 + 1.25 + i * 2.5); }
    wall(0, -D2 / 2, W2 + .45, .45, 3.6); add(Co(3.3, 1.6, 3), st, 0, 4.4, -D2 / 2, 0, 0, 0, 1, 1, .16);
    for (const sx of [-1, 1]) wall(sx * 1.9, D2 / 2, 2.2, .45, 3.4); add(Co(3.4, 1.8, 3), st, 0, 4.3, D2 / 2, 0, 0, 0, 1, 1, .16); add(Bx(1.6, .8, .45), st, 0, 3.1, D2 / 2);
    add(Bx(.14, 1, .14), '#4a3a2a', 0, 5.6, D2 / 2); add(Bx(.6, .14, .14), '#4a3a2a', 0, 5.75, D2 / 2);
    wall(-W2 / 2 - .9, -D2 / 2 + .9, 1.9, 1.9, 5.6); add(Bx(.9, 1.2, 1.95), '#2a2622', -W2 / 2 - .9, 4.5, -D2 / 2 + .9); add(Co(1.5, 1.3, 4), '#7a4a32', -W2 / 2 - .9, 6.25, -D2 / 2 + .9, 0, PI / 4);
    for (let i = 0; i < 3; i++) wood(Bx(.22, .22, W2 + .6), (R() - .5) * 2, R() < .5 ? .12 : 3.4, -2 + i * 2.6, 0, PI / 2 + (R() - .5) * .5, 0);
    for (let i = 0; i < 6; i++) { const tip = R() < .3; wood(Bx(2, .1, .45), (i % 2 ? 1.4 : -1.4), tip ? .25 : .45, -1 + (i >> 1) * 1.8, tip ? 1.2 : 0, 0, 0); }
    add(Bx(2, 1, 1), '#d8d0c0', 0, .5, -D2 / 2 + 1.3); add(Bx(2.2, .1, 1.1), '#c8382a', 0, 1.02, -D2 / 2 + 1.3);
    for (let i = 0; i < 10; i++) add(new T.DodecahedronGeometry(.18 + R() * .25, 0), st2, (R() - .5) * W2, .12, (R() - .5) * D2);
    cont(0, -D2 / 2 + 2.2, 'chiesa'); col(0, -D2 / 2 + 1.3, .9);
    P.guard = [1, 3];
  } else if (P.k === 'cadavere') {
    reserve(2);
    const jk = ['#7a3a2a', '#3a5a4a', '#5a4a6a', '#8a6a3a'][(R() * 4) | 0];
    add(Bx(.55, .24, .75), jk, 0, .14, 0); add(new T.IcosahedronGeometry(.17, 1), '#c8a888', 0, .16, -.55); for (const sx of [-1, 1]) { add(Bx(.2, .2, .9), '#3a4a6a', sx * .15, .1, .85); add(Bx(.15, .15, .6), jk, sx * .45, .12, -.05, 0, sx * .5, 0); }
    add(Bx(.5, .32, .4), '#6a5a3a', .85, .16, .2, 0, .6, 0); add(Bx(.22, .02, .3), '#f0ead8', -.6, .03, .5, 0, .4, 0); add(Bx(.18, .02, .26), '#e8e0cc', -.8, .03, .2, 0, -.3, 0);
    const [x, z] = loc(0, 0); dl.push(['blood', x, z, 1.6, R() * 6]);
    const c = cont(.6, .5, 'npc', { diary: 1 }); ch.ints.push({ k: 'read', x, z, r: .3, c, P });
  } else if (P.k === 'antenna') {
    reserve(3.5);
    const H = 14, mt = '#c8ccd0', w0 = 1.4, w1 = .25, al = Math.atan((w0 - w1) / H), Lg = Math.hypot(H, (w0 - w1) * 1.41);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(Bx(.12, Lg, .12), mt, a * (w0 + w1) / 2, H / 2, b * (w0 + w1) / 2, -b * al, 0, a * al);
    for (let y = 1.5, i = 0; y < H; y += 1.6, i++) { const w = w0 - (w0 - w1) * y / H; for (const [a, b, ry] of [[0, -1, 0], [0, 1, 0], [-1, 0, PI / 2], [1, 0, PI / 2]]) add(Bx(w * 2, .08, .08), i % 2 ? '#d84a3a' : '#f0f0ec', a * w, y, b * w, 0, ry); }
    add(Cy(.05, .05, 2.2, 6), '#8a8e92', 0, H + 1, 0); add(Cy(.45, .1, .2, 10), '#e8e8e4', .3, H - 1, 0, 0, 0, PI / 2);
    add(new T.IcosahedronGeometry(.12, 1), '#3a3a3a', 0, H + .1, 0); add(Bx(1.3, 1.6, .8), '#8a9094', 2.6, .8, 0); add(Bx(1.32, .06, .82), '#5a5e62', 2.6, 1.62, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; add(Cy(.04, .04, 1.6, 5), '#7a7a78', Math.cos(a) * 3.3, .8, Math.sin(a) * 3.3); add(Bx(1.75, .04, .04), '#7a7a78', Math.cos(a + .26) * 3.2, 1.4, Math.sin(a + .26) * 3.2, 0, -a - .26 + PI / 2); }
    for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) col(a, b, .2);
    cont(2.6, .7, 'antenna'); col(2.6, 0, .6);
    const lm = new T.Mesh(new T.SphereGeometry(.22, 10, 8), new T.MeshBasicMaterial({ color: '#ff2a1a' })); const [x, z] = loc(0, 0); lm.position.set(x, H + .35, z); ch.group.add(lm); ch.disp.push(lm.geometry); ch.blink.push(lm);
  } else if (P.k === 'autofumo') {
    reserve(4);
    const [x, z] = loc(0, 0), rot = P.ry + .4; poiCar(ch, x, z, rot, id + '/car', [.05, .12]);
    const fx = Math.cos(rot), fz = -Math.sin(rot);
    const tr = merge([part(Cy(.32, .4, 2.2, 7), '#5a3e28', x + fx * 2.9, 1.1, z + fz * 2.9, 0, 0, .2)]); const tm = new T.Mesh(tr, VM); tm.castShadow = true; ch.group.add(tm); ch.disp.push(tr); ch.col.push({ t: 'c', x: x + fx * 2.9, z: z + fz * 2.9, r: .4 });
    addSmoke(ch, x + fx * 1.6, z + fz * 1.6, '#3a3632', 1); dl.push(['oil', x, z, 4, R() * 6]);
  } else if (P.k === 'incidente') {
    reserve(9);
    const along = roadX(P.cx, P.cz), base = along ? 0 : PI / 2;
    for (let i = 0; i < 4; i++) { const a = -6 + i * 4 + (R() - .5), b = (R() - .5) * 3.4; const x = along ? P.x + a : P.x + b, z = along ? P.z + b : P.z + a; const rot2 = base + (R() - .5) * 1.8 + (R() < .5 ? PI : 0), cg = poiCar(ch, x, z, rot2, id + '/car' + i, null); if (i !== 1) (ch.trapCars = ch.trapCars || []).push({ x, z, rot: rot2, g: cg }); if (i === 1) addSmoke(ch, x, z, '#2e2a28', 1.2); dl.push(['oil', x, z, 2 + R() * 2, R() * 6]); if (R() < .6) dl.push(['blood', x + (R() - .5) * 3, z + (R() - .5) * 3, 1.2, R() * 6]); }
    for (let i = 0; i < 3; i++) { const a = -9 + R() * 18, b = (R() < .5 ? -1 : 1) * (2.4 + R()); const x = along ? P.x + a : P.x + b, z = along ? P.z + b : P.z + a; const pm = propInst(R() < .5 ? 'q_TrafficCone_1' : 'q_TrafficCone_2', .45); if (pm) { pm.position.set(x, 0, z); pm.rotation.set(R() < .4 ? PI / 2 : 0, R() * 6, 0); ch.group.add(pm); } }
    P.guard = [1, 2]; P.trap = 1;
  } else if (P.k === 'pontile' && ch.water) {
    const W = ch.water, a = R() * 6.28, sx = W.x + Math.cos(a) * (W.r + .6), sz = W.z + Math.sin(a) * (W.r + .6), ry = Math.atan2(-(W.z - sz), W.x - sx);
    const L2 = Math.min(5.5, W.r - .8), lc = kit(sx, sz, ry);
    const pg = buckets();
    for (let i = 0; i < Math.round(L2 / .5); i++) pg.add('planks', tpart(1.2, Bx(.42, .1, 1.7), '#ffffff', -.2 + i * .5 + .25, .42 + (i % 3 === 1 ? .02 : 0), 0));
    for (let i = 0; i <= L2; i += 1.6) for (const s of [-.8, .8]) pg.add('planks', tpart(1.2, Cy(.1, .1, 1.1, 6), '#ffffff', i, .2, s));
    pg.add('vm', part(Bx(2.8, .45, 1.1), '#8a5a3a', L2 + .6, .15, 1.6)); pg.add('vm', part(Cy(.56, .56, 1.1, 3), '#8a5a3a', L2 + 2.1, .15, 1.6, PI / 2, 0, 0, .7, 1, 1)); pg.add('vm', part(Bx(2.6, .06, .9), '#5a3a22', L2 + .6, .38, 1.6)); pg.add('vm', part(Bx(.2, .2, .9), '#6a4a2a', L2 + .4, .4, 1.6));
    const gp = bucketGroup(pg, ch); gp.position.set(sx, 0, sz); gp.rotation.y = ry; ch.group.add(gp);
    const [ex, ez] = lc(L2 - .2, 0), [bx, bz] = lc(L2 + .6, 1.6);
    ch.conts.push({ id: id + '/barca', k: 'barca', x: bx, z: bz, ix: ex, iz: ez });
    const [m0x, m0z] = lc(-1, 0), [m1x, m1z] = lc(L2 + .2, 0); ch.walk.push({ x0: Math.min(m0x, m1x) - .9, x1: Math.max(m0x, m1x) + .9, z0: Math.min(m0z, m1z) - .9, z1: Math.max(m0z, m1z) + .9, ax: Math.abs(Math.cos(ry)) > .7 });
    P.x = sx; P.z = sz;
  }
  if (pb.vm || pb.planks) { const gp = bucketGroup(pb, ch); gp.position.set(P.x, 0, P.z); gp.rotation.y = P.ry; ch.group.add(gp); }
  if (dl.length) decals(ch, dl);
  // sentiero di terra battuta verso la strada più vicina, con cartello di legno
  const rX = roadX(P.cx, P.cz), rZ = roadZ(P.cx, P.cz);
  if (!rX && !rZ && P.k !== 'pontile') {
    let tx = null, tz = null, ry2 = 0;
    if (roadX(P.cx, P.cz + 1)) { tx = P.x; tz = P.cz * CS + CS - 3.4; ry2 = PI; } else if (roadX(P.cx, P.cz - 1)) { tx = P.x; tz = P.cz * CS - CS + 3.4; ry2 = 0; }
    else if (roadZ(P.cx + 1, P.cz)) { tx = P.cx * CS + CS - 3.4; tz = P.z; ry2 = -PI / 2; } else if (roadZ(P.cx - 1, P.cz)) { tx = P.cx * CS - CS + 3.4; tz = P.z; ry2 = PI / 2; }
    if (tx != null) {
      const pd = [], n = Math.ceil(Math.hypot(tx - P.x, tz - P.z) / 1.5), Rr = rng(P.rs + 7);
      for (let i = 2; i <= n; i++) { const t = i / n; pd.push(['dirt', P.x + (tx - P.x) * t + (Rr() - .5) * .8, P.z + (tz - P.z) * t + (Rr() - .5) * .8, 1.9 + Rr() * .7, Rr() * 6]); }
      decals(ch, pd);
      const sx2 = tx + (tz === P.z ? 0 : 1.8), sz2 = tz + (tz === P.z ? 1.8 : 0);
      const post = merge([part(Bx(.12, 1.7, .12), '#6a4a2a', sx2, .85, sz2)]); const pm = new T.Mesh(post, VM); pm.castShadow = true; ch.group.add(pm); ch.disp.push(post);
      const dirR = Math.atan2(P.x - tx, P.z - tz) - PI / 2, wn = POI_N[P.k].split(' ')[0], nx2 = Math.sin(dirR) * .07, nz2 = Math.cos(dirR) * .07;
      plane(ch, woodSignMat(wn), 1.5, .38, sx2 + nx2, 1.45, sz2 + nz2, dirR); plane(ch, woodSignMat(wn, 1), 1.5, .38, sx2 - nx2, 1.45, sz2 - nz2, dirR + PI); void ry2;
    }
  }
}

// cartelli stradali, cartelli dei paesi, cartelloni e pali della luce fuori dai centri abitati
function roadFeat(ch, cx, cz, ok, occ, rX, rZ, r) {
  if (ch.biome === 'town' || (!rX && !rZ)) return;
  const ox = ch.ox, oz = ch.oz;
  const post = (x, z, h) => { const g = merge([part(Cy(.07, .07, h, 7), '#a0a4a8', x, h / 2, z)]); const m = new T.Mesh(g, VM); m.castShadow = true; ch.group.add(m); ch.disp.push(g); ch.col.push({ t: 'c', x, z, r: .15 }); };
  const both = (mat, w, h, x, y, z, ry) => { plane(ch, mat, w, h, x + Math.sin(ry) * .03, y, z + Math.cos(ry) * .03, ry); plane(ch, SIGNBACK, w, h, x - Math.sin(ry) * .03, y, z - Math.cos(ry) * .03, ry + PI); };
  // incrocio senza paese: cartelli a freccia in tutte le direzioni
  if (rX && rZ) {
    const x = ox + 4.6, z = oz + 4.6; post(x, z, 3.4);
    const dirs = [[1, 0, 'E'], [-1, 0, 'O'], [0, 1, 'S'], [0, -1, 'N']]; let y = 3.05;
    for (const [dx, dz] of dirs) { const T2 = nextTown(cx, cz, dx, dz); if (!T2) continue; const ry = Math.atan2(dx, dz) - PI / 2, tx2 = T2.n + '  ' + fmtDist(T2.d), nx = Math.sin(ry) * .03, nz = Math.cos(ry) * .03; plane(ch, roadSignMat(tx2, '➜'), 2, .5, x + dx + nx, y, z + dz + nz, ry); plane(ch, roadSignMat(tx2, '⬅'), 2, .5, x + dx - nx, y, z + dz - nz, ry + PI); y -= .55; }
    return;
  }
  const along = rX, crs = k => { const a = along ? cx + k : cx, b = along ? cz : cz + k; return roadX(a, b) && roadZ(a, b); }, m2 = crs(-2) && !crs(-1) && !crs(0) ? 2 : crs(2) && !crs(1) && !crs(0) ? -2 : 0;
  // cartello col nome del paese all'ingresso
  for (const s of [-1, 1]) {
    const nx = along ? cx + s : cx, nz = along ? cz : cz + s; if (!settlementAt(nx, nz) || settlementAt(cx, cz)) continue;
    const TW = ATLAS.town(nx, nz), x = along ? ox + s * 11 : ox - 4.2, z = along ? oz - 4.2 : oz + s * 11;
    post(x - (along ? 0 : .7), z - (along ? .7 : 0), 2.2); post(x + (along ? 0 : .7), z + (along ? .7 : 0), 2.2);
    const ry = along ? (s > 0 ? -PI / 2 : PI / 2) : (s > 0 ? PI : 0); both(townSignMat(TW.n), 2, .62, x, 1.9, z, ry);
  }
  // cartelli con distanze appena fuori dagli incroci
  if (m2) {
    const s = m2 === 2 ? 1 : -1, T2 = nextTown(cx, cz, along ? s : 0, along ? 0 : s), T3 = nextTown(cx, cz, along ? -s : 0, along ? 0 : -s);
    const x = along ? ox : ox + 4.4 * s, z = along ? oz + 4.4 * s : oz;
    post(x, z, 2.6);
    if (T2) plane(ch, roadSignMat(T2.n + '  ' + fmtDist(T2.d), '↑'), 2.2, .55, x, 2.25, z, along ? (s > 0 ? -PI / 2 : PI / 2) : (s > 0 ? PI : 0));
    if (T3) plane(ch, roadSignMat(T3.n + '  ' + fmtDist(T3.d), '↑'), 2.2, .55, x, 2.25, z, along ? (s > 0 ? PI / 2 : -PI / 2) : (s > 0 ? 0 : PI));
  }
  // pali della luce anche lungo le strade nord-sud
  if (rZ) for (const dz of [-8, 8]) if (r() < .8) { const x = ox + (r() < .5 ? -3.9 : 3.9), z = oz + dz + (r() - .5) * 3; if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .4 }); const pm = propInst('ar_electric_pole_1', 1.6); if (pm) { pm.position.set(x, 0, z); pm.rotation.y = x > ox ? -PI / 2 : PI / 2; pm.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(pm); ch.col.push({ t: 'c', x, z, r: .2 }); } } }
  // cartellone pubblicitario, spesso con una scritta dei sopravvissuti
  const br = rng(hi(cx, cz, G.seed + 404));
  if (br() < .13 && m2 !== 0) {
    const side = br() < .5 ? -1 : 1, a = (br() - .5) * 14, x = along ? ox + a : ox + side * 7.2, z = along ? oz + side * 7.2 : oz + a;
    if (!ok(x, z, 2.2, 1)) return; occ.push({ x, z, hx: 2.5 }); ch.bb = { x, z, tr: 0 };
    const ry = along ? (side > 0 ? PI : 0) : (side > 0 ? -PI / 2 : PI / 2), fx = along ? 1 : 0, fz = along ? 0 : 1, nx = Math.sin(ry), nz = Math.cos(ry); // il cartellone guarda la strada
    const tr = br() < .25, kind = br(); let msg = '', arrow = '', target = null;
    if (tr) { msg = 'CIBO E ACQUA QUI SOTTO'; arrow = '↓'; }
    else if (kind < .6) { // indica un luogo vero vicino
      let best = null, bd = 1e9; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const Q2 = poiAt(cx + i, cz + j); if (!Q2 || !POI_GRAF[Q2.k]) continue; const d = Math.hypot(Q2.x - x, Q2.z - z); if (d < bd) { bd = d; best = Q2; } }
      if (best) { target = best; const vx = -Math.sin(ry), vz = -Math.cos(ry), rxv = -vz, rzv = vx, dot = (best.x - x) * rxv + (best.z - z) * rzv; msg = POI_GRAF[best.k] + ' ' + fmtDist(bd); arrow = dot > 0 ? '→' : '←'; }
    }
    if (!msg && kind < .9) msg = GRAF[(br() * GRAF.length) | 0];
    const R3 = rng(hi(cx, cz, 405));
    const legs = merge([part(Bx(.2, 3.2, .2), '#6a6e72', x - fx * 1.9, 1.6, z - fz * 1.9), part(Bx(.2, 3.2, .2), '#6a6e72', x + fx * 1.9, 1.6, z + fz * 1.9), part(Bx(along ? 5.2 : .25, 2.7, along ? .25 : 5.2), '#4a4e52', x, 3.95, z), part(Bx(along ? 5.2 : .5, .08, along ? .5 : 5.2), '#5a5e62', x, 2.55, z)]);
    const lm = new T.Mesh(legs, VM); lm.castShadow = true; ch.group.add(lm); ch.disp.push(legs); ch.col.push({ t: 'c', x: x - fx * 1.9, z: z - fz * 1.9, r: .2 }, { t: 'c', x: x + fx * 1.9, z: z + fz * 1.9, r: .2 });
    const mat = billboardMat(hi(cx, cz, 406), msg, arrow);
    plane(ch, mat, 5, 2.5, x + nx * .14, 3.95, z + nz * .14, ry); plane(ch, billboardMat(hi(cx, cz, 407), R3() < .5 ? GRAF[(R3() * GRAF.length) | 0] : '', ''), 5, 2.5, x - nx * .14, 3.95, z - nz * .14, ry + PI);
    ch.bb.tr = tr;
    if (tr) { // trappola: i banditi aspettano dietro il cartellone
      for (let k = 0; k < 2; k++) { const id = cx + ',' + cz + ',bb' + k; if (G.npcGone[id] || npcs.some(q => q.id === id)) continue; const bx = x - nx * 2.2 + fx * (k ? 1.2 : -1.2), bz = z - nz * 2.2 + fz * (k ? 1.2 : -1.2); spawnNpc({ id, chunk: cx + ',' + cz, type: 'bandit', name: BANDIT_NAMES[(br() * BANDIT_NAMES.length) | 0], x: bx, z: bz, hx: bx, hz: bz, sit: true, weapon: br() < .5 ? 'chiodata' : 'mazza' }); }
      addProp(ch, 'k_fence-fortified', 2, x - nx * 3.2 - fx * 2, z - nz * 3.2 - fz * 2, Math.atan2(nx, nz)); addProp(ch, 't_Debris_Tires', 1.2, x - nx * 2.6 + fx * 2.6, z - nz * 2.6 + fz * 2.6, 0, .5); addProp(ch, 't_ExplodingBarrel', .7, x - nx * 1.6 + fx * 2, z - nz * 1.6 + fz * 2, 0, .35);
      const cxx = x - nx * 1.3, czz = z - nz * 1.3; { const bid = cx + ',' + cz + ',bbc'; ch.conts.push({ id: bid, k: 'cr', x: cxx, z: czz, ix: cxx, iz: czz, crate: placeCrate(ch.group, cxx, czz, Math.atan2(nx, nz), 'r', bid) }); }
    }
    void target;
  }
}

/* --- il mondo che respira: segnali da lontano, scoperte, torri, diari, paesi --- */
function poiNear(rad) { const out = [], pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS); for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) { const P = poiAt(pcx + i, pcz + j); if (P) out.push(P); } return out; }
function towerView(P) {
  G.poi = G.poi || {}; let n = 0; const names = [];
  for (const Q of poiNear(8)) { if (Q.id === P.id || G.poi[Q.id] === 'f') continue; if (G.poi[Q.id] !== 'k') { G.poi[Q.id] = 'k'; n++; } }
  const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS); G.townsK = G.townsK || {};
  for (const t of ATLAS.TOWNS) if (Math.hypot(t.cx - pcx, t.cz - pcz) < 40 && !G.townsK[t.n]) { G.townsK[t.n] = 1; names.push(t.n); }
  S.tower = 6; SFX.levelup(); gainXP(10, G.p.x, G.p.z);
  toast(n || names.length ? 'Dalla torre vedi ' + (n ? n + ' luoghi' : '') + (n && names.length ? ' e ' : '') + (names.length ? names.join(', ') : '') + '. Segui i ? sulla mappa' : 'Dalla torre non vedi niente di nuovo', '#ffd36a');
  save();
}
function readDiary(it) {
  G.poi = G.poi || {}; G.poi['d' + it.P.id] = 1;
  let best = null, bd = 1e9; for (const Q of poiNear(6)) { if (Q.k === 'cadavere' || G.poi[Q.id] === 'f' || !DIARY[Q.k]) continue; const d = Math.hypot(Q.x - G.p.x, Q.z - G.p.z); if (d < bd) { bd = d; best = Q; } }
  const R2 = rng(it.P.rs + 9), day = 5 + ((R2() * 40) | 0);
  let txt = 'Giorno ' + day + '. ' + DIARY_SAD[(R2() * DIARY_SAD.length) | 0];
  if (best) { txt = 'Giorno ' + day + '. ' + DIARY[best.k] + ' (' + fmtDist(bd) + ' da qui, più o meno.)'; G.poi[best.id] = G.poi[best.id] === 'f' ? 'f' : 'k'; }
  gainXP(5, G.p.x, G.p.z); SFX.pickup();
  sysDlg('Diario strappato', best ? 'Ti indica un luogo: segui il ? sulla mappa' : 'Le ultime parole di qualcuno', txt, [['Chiudi', dlgClose]]);
}
const CMP = []; // segnaposto "?" sulla bussola
function worldTick(dt) {
  const p = G.p; G.poi = G.poi || {};
  S.tower = Math.max(0, (S.tower || 0) - dt); S.towerZ = lerp(S.towerZ || 0, S.tower > 0 ? 1 : 0, Math.min(1, dt * 2.5)); S.zoom = 1 + S.towerZ * 1.5;
  // fumo che sale e luci che lampeggiano
  const t = G.t;
  for (const ch of chunks.values()) {
    if (!ch.group.visible) continue;
    for (const s2 of ch.smokes || []) for (const m of s2.sp) { const u = m.userData, l = ((t * .07 + u.ph) % 1 + 1) % 1; m.position.set(s2.x + u.ox + Math.sin(t * .4 + u.ph * 9) * 1.2 * l, .7 + l * 9 * s2.big, s2.z + Math.cos(t * .3 + u.ph * 7) * .8 * l); m.scale.setScalar((1.2 + l * 4) * s2.big); m.material.opacity = (1 - l) * .8 * Math.min(1, l * 6); }
    for (const b of ch.blink || []) b.visible = nightW > .3 && Math.sin(t * 3) > 0;
  }
  // freccia gialla sulla cassa iniziale (e sullo zaino lasciato quando muori), finché c'è qualcosa da prendere
  for (const k in evObjs) { const o = evObjs[k]; if (!o.arrow) continue; const c = G.cont[o.cont.id] || [], show = o.ev && o.ev.bag ? c.some(x => x) : c.some(x => x && x.id === 'smartwatch'); o.arrow.ag.visible = o.arrow.ring.visible = show; if (show) { o.arrow.ag.position.y = 2.1 + Math.abs(Math.sin(t * 3)) * .6; o.arrow.ag.rotation.y = t * 1.5; o.arrow.ring.material.opacity = .35 + Math.sin(t * 4) * .2; } }
  S.wT = (S.wT || 0) - dt; if (S.wT > 0) return; S.wT = 1;
  // ingresso in un paese
  const pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), TW = ATLAS.town(pcx, pcz), st = TW && TW.t, tk = TW ? TW.n : null;
  regionTick(pcx, pcz, tk);
  if (tk !== S.townK) { S.townK = tk; if (tk) { const nm = tk; G.townsV = G.townsV || {}; if (!G.townsV[tk]) { G.townsV[tk] = 1; toast((st === 'city' ? 'Città di ' : 'Paese di ') + nm + ' — prima volta qui', '#ffd36a'); gainXP(10, p.x, p.z); } else toast('Bentornato a ' + nm, '#c9c0aa'); } }
  // luoghi vicini: scoperta e zombie di guardia
  G.guard = G.guard || {};
  for (const ch of chunks.values()) { const P = ch.poi; if (!P) continue; const d = Math.hypot(P.x - p.x, P.z - p.z);
    if (P.guard && d < 34 && !G.guard[P.id]) { G.guard[P.id] = G.t + .01; if (P.trap) trapZombies(P); const n = pick(P.guard[0], P.guard[1]) + (nightW > .5 ? 1 : 0); for (let i = 0; i < n; i++) { const a = RND() * 6.28, rr = 2 + RND() * 4; const z2 = spawnZombie(P.x + Math.cos(a) * rr, P.z + Math.sin(a) * rr, 'wander'); if (z2) z2.guard = 1; } }
    if (d < 11 && G.poi[P.id] !== 'f') { G.poi[P.id] = 'f'; gainXP(8, P.x, P.z); toast('Hai scoperto: ' + POI_N[P.k], '#9fd67a'); SFX.pickup(); } }
  // segnali visibili da lontano: fumo di giorno, luci di notte, luoghi già noti
  const sig = []; S.sigSeen = S.sigSeen || {};
  for (const P of poiNear(6)) {
    if (G.poi[P.id] === 'f') continue; const d = Math.hypot(P.x - p.x, P.z - p.z); if (d < 11) continue;
    const s = poiSig(P), vis = (s === 'smoke' && d < 190 && nightW < .7) || (s === 'light' && d < 210 && nightW > .4);
    if (G.poi[P.id] === 'k' || vis) { sig.push({ x: P.x, z: P.z, k: P.k, known: G.poi[P.id] === 'k', s }); if (vis && !S.sigSeen[P.id] && G.poi[P.id] !== 'k') { S.sigSeen[P.id] = 1;  } }
  }
  folkSignals(sig);
  if (hasBook('caccia')) for (const a of ans) if ((a.k === 'cervo' || a.k === 'coniglio') && a.d > 6 && a.d < 50) sig.push({ x: a.x, z: a.z, k: 'animale', s: 'animal' });
  storySig(sig);
  S.sig = sig;
}
// segnalino dell'obiettivo sullo schermo: stella sul punto, o freccia sul bordo se è fuori vista
function questMark() {
  let e = $('qmk'); if (!e) { e = document.createElement('div'); e.id = 'qmk'; e.innerHTML = '<i>' + ZICO.svg('star') + '</i><b></b><u></u>'; document.body.appendChild(e); }
  const q = (S.sig || []).find(s => s.s === 'quest'); if (!q || S.dead || S.paused || DLG || S.cineL || (G.intro && !G.intro.done)) { e.style.display = 'none'; return; }
  const p = G.p, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 3) { e.style.display = 'none'; return; }
  PV.set(q.x, 1.6, q.z).project(cam); const W = innerWidth, H = innerHeight, m = 42; let x = (PV.x + 1) / 2 * W, y = (1 - PV.y) / 2 * H; const behind = PV.z > 1;
  const tp = H < 500 ? 70 : 120, bt = H < 500 ? 110 : 200, inside = !behind && x > m && x < W - m && y > tp && y < H - bt;
  if (!inside) { let dx = x - W / 2, dy = y - H / 2; if (behind) { dx = -dx; dy = -dy; } const k = Math.min((W / 2 - m) / Math.abs(dx || 1e-3), (H / 2 - (H < 500 ? 90 : 160)) / Math.abs(dy || 1e-3)); x = W / 2 + dx * k; y = H / 2 + dy * k; e.lastChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; }
  if (!inside && x < W * .3 && $('party').childElementCount) { x = Math.max(x, 104); } e.className = inside ? '' : 'edge'; e.style.display = 'block'; e.style.transform = `translate(${x | 0}px,${y | 0}px)`; e.children[1].textContent = Math.round(d) + ' m';
}
function compassMarks() {
  const box = $('compass'); if (!box || box.hidden) return; const sig = S.sig || [], p = G.p, cy = Math.cos(camYaw), sy = Math.sin(camYaw);
  while (CMP.length < Math.min(8, sig.length)) { const e = document.createElement('b'); e.className = 'cmk'; box.appendChild(e); CMP.push(e); }
  CMP.forEach((e, i) => { const s = sig[i]; if (!s) { e.style.display = 'none'; return; } const dx = s.x - p.x, dz = s.z - p.z, mx = dx * cy - dz * sy, my = dx * sy + dz * cy, a = Math.atan2(my, mx); e.style.display = ''; e.textContent = s.s === 'quest' ? '★' : s.s === 'animal' ? '🐾' : s.known ? '?' : s.s === 'smoke' ? '≋' : '✦'; e.style.left = (30 + Math.cos(a) * 28) + 'px'; e.style.top = (30 + Math.sin(a) * 28) + 'px'; e.style.color = s.s === 'quest' ? '#ffcc00' : s.s === 'animal' ? '#c9a070' : s.known ? '#ffd36a' : s.s === 'smoke' ? '#c9c0aa' : '#ff6a5a'; e.style.fontSize = s.s === 'quest' ? '15px' : ''; });
}
