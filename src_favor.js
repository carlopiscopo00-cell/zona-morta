
/* ================= IL FAVORE: prima di unirsi a te, un sopravvissuto ti chiede aiuto ================= */
let FAVS = null; // oggetti del luogo del favore (non salvati: si ricreano quando ti avvicini)
function favorOffer(n) {
  const M = mem(n); if (G.fav && G.fav.id !== n.id) return dlgShow(n, 'Prima finisci quello che hai promesso a ' + G.fav.name + '. Poi ne parliamo.', [{ t: 'Va bene', f: dlgClose }]);
  if (G.fav && G.fav.id === n.id) { if (G.fav.got) return favorDone(n); return dlgShow(n, G.fav.k === 'banda' ? 'Le mie cose sono ancora al campo dei banditi. Ti prego, recuperale.' : 'La mia auto è ancora circondata dagli zombie. Il mio zaino è nel bagagliaio.', [{ t: 'Ci vado', f: dlgClose }]); }
  const R = rng(strHash(n.id + 'fav')), k = R() < .5 ? 'banda' : 'auto';
  const txt = k === 'banda' ? 'Verrei con te… ma dei banditi mi hanno preso lo zaino. Sono accampati qui vicino, intorno a un fuoco. Se mi riporti le mie cose, ti seguo: e per un giorno intero non ti chiedo niente da mangiare.'
    : 'Verrei con te… ma la mia roba è rimasta nella mia auto, qui vicino, ed è circondata dagli zombie. Se la recuperi, ti seguo: e per un giorno intero non ti chiedo niente da mangiare.';
  dlgShow(n, txt, [{ t: '✔ Ti aiuto', f: () => { favorStart(n, k); dlgClose(); } }, { t: 'Non ora', f: () => talkMenu(n, 'Capisco. Io resto qui, se cambi idea.') }]);
}
function favorStart(n, k) {
  const p = G.p; let x = 0, z = 0;
  for (let t = 0; t < 40; t++) { const a = RND() * 6.28, d = 45 + RND() * 35; x = n.x + Math.cos(a) * d; z = n.z + Math.sin(a) * d; if (!houseAt(x, z) && !inRocca(x, z) && !blockedAt(x, z, 3) && Math.hypot(x - p.x, z - p.z) > 30) break; }
  G.fav = { id: n.id, name: n.name, k, x, z, hx: n.hx ?? n.x, hz: n.hz ?? n.z, got: 0, nd: { type: n.type, kind: n.kind, weapon: n.weapon } }; toast('📍 Favore per ' + n.name + ': segui la stella', '#ffd36a'); questLine(); save();
}
function favorDone(n) {
  const fv = G.fav; G.fav = null; favorClear(); mem(n).favOk = 1;
  if (followers().filter(q => !q.lia).length >= MAXF) return dlgShow(n, 'Grazie davvero. Però siete già in troppi: passa a trovarmi quando avrai posto.', [{ t: 'Va bene', f: dlgClose }]);
  joinParty(n); n.freeUntil = G.t + CYC; saveFollowers(); gainXP(15, n.x, n.z);
  dlgShow(n, 'Le mie cose! Grazie. Da adesso vengo con te: per un giorno intero non ti chiedo niente. Poi però mi serviranno cibo e acqua nel mio zaino.', [{ t: 'Andiamo', f: dlgClose }]);
}
function favorClear() { if (!FAVS) return; for (const o of FAVS.objs) scene.remove(o); FAVS.objs.length = 0; const i = corpses.indexOf(FAVS.bag); if (i >= 0) corpses.splice(i, 1); FAVS = null; }
function favorTick(dt) {
  const f = G.fav; if (!f) { if (FAVS) favorClear(); return; }
  const p = G.p, d = Math.hypot(f.x - p.x, f.z - p.z);
  if (!FAVS && d < 110 && !f.got) favorBuild(f);
  if (FAVS && d > 150) favorClear();
  // chi ti ha chiesto il favore ti aspetta dove l'hai lasciato: se il mondo l'ha tolto, lo rimettiamo lì
  if (Math.hypot(f.hx - p.x, f.hz - p.z) < 45 && !npcs.some(q => q.id === f.id)) { delete G.npcGone[f.id]; const q = spawnNpc(Object.assign({ id: f.id, chunk: 'fav', type: 'civ', name: f.name, x: f.hx, z: f.hz, hx: f.hx, hz: f.hz }, f.nd || {})); if (q) q.favKeep = 1; }
  if (FAVS && !f.got && G.cont[FAVS.bag.c.id] && FAVS.opened) { f.got = 1; toast('✔ Hai recuperato le cose di ' + f.name + ': torna da lui', '#9fe36a'); questLine(); save(); }
}
function favorBuild(f) {
  const objs = [], id = 'fav' + f.id; FAVS = { objs, bag: null, opened: 0 };
  if (f.k === 'banda') {
    const fm = new T.Mesh(GEO.falo, VM); fm.position.set(f.x, 0, f.z); scene.add(fm); objs.push(fm);
    const fl = new T.Mesh(Co(.3, .9, 6), new T.MeshBasicMaterial({ color: '#ff8a2a' })); fl.position.set(f.x, .6, f.z); scene.add(fl); objs.push(fl);
    const tm = new T.Mesh(merge([part(Cy(1.2, 1.2, 2.4, 3), '#5a5a48', 0, .6, 0, 0, 0, PI / 2, 1, 1, .9)]), VM); tm.position.set(f.x + 2.6, 0, f.z - 1); tm.castShadow = true; scene.add(tm); objs.push(tm);
    if (!f.cleared) { const n = 2 + (RND() < .5 ? 1 : 0), used = new Set(); for (let k = 0; k < n; k++) { const a = k * 2.3, nx = f.x + Math.cos(a) * 1.8, nz = f.z + Math.sin(a) * 1.8; let nm; do nm = BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0]; while (used.has(nm) && used.size < BANDIT_NAMES.length); used.add(nm);
      const b = spawnNpc({ id: id + 'b' + k, chunk: 'fav', type: 'bandit', name: nm, x: nx, z: nz, hx: f.x, hz: f.z, sit: true, weapon: RND() < .5 ? 'chiodata' : 'mazza' }); if (b) b.favGuard = 1; } }
  } else {
    const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop')], q = L2[(strHash(f.id) >>> 0) % L2.length], pm = PROPS[q] && propInst(q, 2.1, 4.6);
    if (pm) { const g = new T.Group(); pm.rotation.y = PI / 2; g.add(pm); g.position.set(f.x, 0, f.z); g.rotation.y = strHash(f.id) % 6; pm.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); objs.push(g); }
    if (!f.cleared) { const n = 5 + Math.min(3, dayN()); for (let i = 0; i < n; i++) { const a = RND() * 6.28, r = 3 + RND() * 5; const zo = spawnZombie(f.x + Math.sin(a) * r, f.z + Math.cos(a) * r, 'idle'); if (zo) { zo.guard = 1; zo.favG = 1; } } }
  }
  // lo zaino da recuperare
  const bg = new T.Mesh(merge([part(Bx(.5, .6, .32), '#8a5a2a', 0, .3, 0), part(Bx(.42, .22, .3), '#a8743a', 0, .72, 0), part(Bx(.3, .2, .06), '#6a4422', 0, .3, .19)]), VM); const bx = f.x + (f.k === 'banda' ? -1.6 : 2.2), bz = f.z + (f.k === 'banda' ? 1.2 : 0); bg.position.set(bx, 0, bz); bg.castShadow = true; scene.add(bg); objs.push(bg);
  if (!G.cont[id]) G.cont[id] = roll('npc').concat([{ id: 'cibo', n: 1 }]);
  FAVS.bag = { z: { m: { g: bg }, x: bx, z: bz }, t: 1e9, c: { id, k: 'fav', fav: 1, x: bx, z: bz, ix: bx, iz: bz, corpse: 1, title: 'Zaino di ' + f.name } }; corpses.push(FAVS.bag);
}
function favorObj() {
  const f = G.fav; if (!f) return null;
  if (!f.got) { if (FAVS && !f.cleared) { const left = f.k === 'banda' ? npcs.filter(q => q.favGuard).length : zs.filter(z => z.favG).length; if (!left && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 40) f.cleared = 1; }
    return { t: (f.k === 'banda' ? 'Recupera lo zaino di ' + f.name + ' dai banditi' : 'Recupera lo zaino di ' + f.name + ' dall\'auto'), tgt: () => [f.x, f.z] }; }
  return { t: 'Torna da ' + f.name, tgt: () => { const n = npcs.find(q => q.id === f.id); return n ? [n.x, n.z] : [f.hx, f.hz]; } };
}
