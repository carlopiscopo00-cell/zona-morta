
/* ================= VEICOLI: auto da riparare e guidare ================= */
const CARM_ = new Map(); // id -> mesh
const CAR_Q = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck'];
let carColList = [];
function carSpot(cx, cz) {
  const rX = roadX(cx, cz), rZ = roadZ(cx, cz); if (!(rX ^ rZ) || settlementAt(cx, cz)) return null; if (Math.abs(cx) + Math.abs(cz) <= 1) return null;
  const r = rng(hi(cx, cz, G.seed + 909)); if (r() > .11) return null;
  const side = r() < .5 ? -1 : 1, a = (r() - .5) * 18, ox = cx * CS, oz = cz * CS;
  const x = rX ? ox + a : ox + side * 4.2, z = rX ? oz + side * 4.2 : oz + a, rot = (rX ? PI / 2 : 0) + (r() < .5 ? PI : 0) + (r() - .5) * .3;
  if (r() < .28) return { id: 'car' + cx + ',' + cz, x, z, rot, moto: 1, q: 'moto', col: ['#c0322a', '#2a2a30', '#2f5fa8', '#e8a020'][(r() * 4) | 0], w: Math.max(0, 2 - ((r() * 2.6) | 0)), bat: r() < .4 ? 1 : 0, fuel: r() < .5 ? (r() * 5) | 0 : 0, hp: 60 + ((r() * 40) | 0) };
  return { id: 'car' + cx + ',' + cz, x, z, rot, q: (() => { const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop'), ...V_CARS.filter(n => PROPS[n])]; return L2[(r() * L2.length) | 0]; })(), w: Math.max(0, 4 - ((r() * 4.5) | 0)), bat: r() < .3 ? 1 : 0, fuel: r() < .4 ? (r() * 8) | 0 : 0, hp: 60 + ((r() * 40) | 0) };
}
function busSpot() { const t = ATLAS.TOWNS.find(q => q.n === 'Borgo Sole'); return { x: (t.cx + 1) * CS, z: t.cz * CS + 4.6 }; }
function boatSpot() { const f = ATLAS.FACT.find(q => q.k === 'porto'); for (let d = 1; d < 40; d++) { const cx = f.cx + d, cz = f.cz; if (ATLAS.tk(cx, cz) === 'sea') return { x: cx * CS - CS / 2 + 2.2, z: cz * CS, cx, cz }; } return null; }
function ensureSpecialVehicles() { G.cars = G.cars || {}; if (!G.cars.bus && PROPS.v_Bus) { const b = busSpot(); G.cars.bus = { id: 'bus', bus: 1, q: 'v_Bus', x: b.x, z: b.z, rot: PI / 2, w: 2, bat: 0, fuel: 0, hp: 35 }; }
  if (!G.cars.barca && PROPS['w_boat-fishing-small']) { const b = boatSpot(); if (b) G.cars.barca = { id: 'barca', boat: 1, q: 'w_boat-fishing-small', x: b.x, z: b.z, rot: PI / 2, w: 4, bat: 1, fuel: 99, hp: 100 }; } }
function moveCommunity(bus) {
  const ox = G.com.x, oz = G.com.z, nx = bus.x + Math.cos(bus.rot) * 5, nz = bus.z - Math.sin(bus.rot) * 5;
  cineLines([['', 'Caricate sull\'autobus tutto quello che serve: coperte, attrezzi, la bandiera.', 3.2], ['', 'Il motore tossisce, poi parte. Qualcuno canta. Per un\'ora, nessuno pensa agli zombie.', 3.4], ['Lia', 'Casa nuova. Speriamo che duri.']], () => {
    G.com.x = nx; G.com.z = nz; const fl = builds.find(b => b.k === 'bandiera'); if (fl) { fl.x = nx; fl.z = nz; if (fl.mesh) fl.mesh.position.set(nx, fl.mesh.position.y, nz); const gb = G.builds.find(b => b.id === fl.id); if (gb) { gb.x = nx; gb.z = nz; } }
    for (const n of comMembers()) { n.x = nx + (RND() - .5) * 4; n.z = nz + (RND() - .5) * 4; }
    syncBuilds(); toast('🚌 La comunità si è trasferita. Le costruzioni vecchie restano dove sono, finché non le smonti tu.', '#9fd67a'); save(); });
}
function ensureStoryCar() { G.cars = G.cars || {}; if (!G.cars.storia) G.cars.storia = { id: 'storia', x: LIACAR.x, z: LIACAR.z, rot: LIACAR.rot, q: TOON ? 'n_car_NormalCar2' : 'q_Vehicle_Sports', w: 3, bat: 1, fuel: 0, hp: 90 }; }
function motoGeo(col) { // moto cartoon fatta a mano: davanti verso +X
  const ps = [], w = r => [part(Cy(.34, .34, .16, 14), '#1c1c1e', 0, 0, 0, PI / 2), part(Cy(.17, .17, .18, 10), '#9a9aa0', 0, 0, 0, PI / 2)];
  for (const x of [-.72, .78]) for (const p2 of w()) { p2.translate(x, .34, 0); ps.push(p2); }
  ps.push(part(Bx(1.1, .14, .16), '#3a3a3e', 0, .5, 0, 0, 0, .12), part(Bx(.62, .3, .36), col, .22, .78, 0, 0, 0, -.08), part(Bx(.6, .12, .3), '#1a1a1a', -.32, .86, 0), part(Bx(.34, .32, .3), '#55555a', -.05, .5, 0),
    part(Bx(.08, .62, .08), '#9a9aa0', .66, .62, -.1, 0, 0, -.35), part(Bx(.08, .62, .08), '#9a9aa0', .66, .62, .1, 0, 0, -.35), part(Bx(.07, .07, .62), '#2a2a2a', .62, 1.02, 0), part(Bx(.12, .14, .2), '#fff3c0', .82, .88, 0),
    part(Bx(.46, .1, .2), col, .78, .7, 0, 0, 0, -.3), part(Bx(.42, .1, .2), col, -.7, .7, 0, 0, 0, .25), part(Cy(.05, .05, .6, 8), '#b8b8be', -.45, .42, .2, 0, 0, PI / 2 - .1), part(Bx(.1, .08, .14), '#c81a12', -.92, .76, 0));
  return merge(ps);
}
function carMesh(c) {
  let m = CARM_.get(c.id); if (m) return m;
  if (c.moto) { const g2 = new T.Group(), mm = new T.Mesh(motoGeo(c.col || '#c0322a'), VM); mm.castShadow = true; mm.receiveShadow = true; g2.add(mm); scene.add(g2); CARM_.set(c.id, g2); return g2; }
  const g = new T.Group(), pm = PROPS[c.q] && (c.boat ? propInst(c.q, 1.9, 4.2) : propInst(c.q, c.bus ? 2.6 : 2.1, c.bus ? 9 : c.q.includes('Truck') ? 5.2 : 4.6));
  if (pm) { pm.rotation.y = PI / 2; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(pm); } else g.add(new T.Mesh(GEO.car[0], CARM));
  scene.add(g); CARM_.set(c.id, g); return g;
}
function placeCarMesh(c) { const g = carMesh(c); if (c.moto) { const miss = 2 - (c.w || 0), lean = S.drive === c ? clamp(-(c.steer || 0) * Math.min(1, Math.abs(c.v || 0) / 8) * .35, -.35, .35) : .28 + miss * .15; g.position.set(c.x, -.08 * miss, c.z); g.rotation.set(lean, c.rot - PI / 2, 0, 'YXZ'); return; } const miss = 4 - (c.w || 0); g.position.set(c.x, -.06 * miss, c.z); g.rotation.set(miss ? .03 * miss : 0, c.rot - PI / 2, miss > 2 ? .05 : 0); if (c.hp <= 0 && !c.smk) c.smk = 1; }
const WN = c => c.moto ? 2 : 4, FMAX = c => c.moto ? 10 : 30;
const carReady = c => c.boat || (c.w >= WN(c) && c.bat && c.fuel > 0 && c.hp > 0);
function carMissing(c) { if (c.boat) return []; const m = [], N = WN(c); if (c.w < N) m.push((N - c.w) + (N - c.w > 1 ? ' ruote' : ' ruota')); if (!c.bat) m.push('la batteria'); if (c.fuel <= 0) m.push('benzina'); if (c.hp <= 0) m.push('un motore funzionante'); return m; }
function carMenu(c) {
  if (c.boat) { sysDlg('⛵ Barca da pesca', 'Si va solo sull\'acqua', 'Una barca della Lega del Porto, col motore che ancora gira. Con questa raggiungi l\'Isola del Faro e la costa.', [['⛵ Sali a bordo', () => { dlgClose(); startDrive(c); }], ['Chiudi', dlgClose]]); return; }
  const cs = [`Ruote ${c.w}/${WN(c)}`, `Batteria ${c.bat ? '✔' : '✗'}`, `Benzina ${Math.round(c.fuel)}/${FMAX(c)} L`, `Motore ${Math.max(0, Math.round(c.hp))}%`].join(' · ');
  const miss = carMissing(c), lic = hasBook('patente');
  const ops = [];
  if (c.w < WN(c) && count('ruota')) ops.push(['🛞 Monta una ruota', () => { take('ruota', 1); c.w++; SFX.craft(); placeCarMesh(c); save(); carMenu(c); }]);
  if (!c.bat && count('batteria')) ops.push(['🔋 Monta la batteria', () => { take('batteria', 1); c.bat = 1; SFX.craft(); save(); carMenu(c); }]);
  if (c.fuel < FMAX(c) - 1 && count('tanica')) ops.push(['⛽ Versa una tanica (+10 L)', () => { take('tanica', 1); addItem('tanicav', 1); c.fuel = Math.min(FMAX(c), c.fuel + 10); SFX.drink(); save(); carMenu(c); }]);
  if (c.fuel >= 10 && count('tanicav') && !S.drive) ops.push(['🛢️ Travasa benzina (-10 L)', () => { take('tanicav', 1); if (addItem('tanica', 1)) { addItem('tanicav', 1); toast('Zaino pieno', '#ff6a5a'); return; } c.fuel -= 10; SFX.drink(); save(); carMenu(c); }]);
  if (c.w > 0 && !S.drive) ops.push(['🛞 Smonta una ruota', () => { if (addItem('ruota', 1)) { toast('Zaino pieno', '#ff6a5a'); return; } c.w--; SFX.craft(); placeCarMesh(c); save(); carMenu(c); }]);
  if (c.bat && !S.drive) ops.push(['🔋 Smonta la batteria', () => { if (addItem('batteria', 1)) { toast('Zaino pieno', '#ff6a5a'); return; } c.bat = 0; SFX.craft(); save(); carMenu(c); }]);
  if (c.hp < 100 && count('metallo') >= 3) ops.push(['🔧 Ripara il motore (3 rottami)', () => { take('metallo', 3); c.hp = Math.min(100, Math.max(0, c.hp) + 40); SFX.craft(); save(); carMenu(c); }]);
  if (c.bus && G.com && carReady(c) && hasBook('patente')) { const dd = Math.hypot(c.x - G.com.x, c.z - G.com.z); if (dd > 150) ops.push(['🚌 Trasferisci qui la comunità', () => { dlgClose(); moveCommunity(c); }]); }
  if (!c.moto) ops.push(['🧰 Bagagliaio', () => { dlgClose(); G.cont['trunk' + c.id] = G.cont['trunk' + c.id] || []; openContainer({ id: 'trunk' + c.id, k: 'auto', x: c.x, z: c.z, title: 'Bagagliaio' }, 10); }]);
  const why = !lic ? 'Ti serve il libro «La patente»' : miss.length ? 'Mancano: ' + miss.join(', ') : '';
  ops.push([why ? '🔑 ' + why : '🔑 Mettila in moto', () => { if (why) return; dlgClose(); startDrive(c); }, why ? 'dim' : '']);
  ops.push(['Chiudi', dlgClose]);
  sysDlg(c.bus ? '🚌 Autobus' : c.moto ? '🏍️ Moto' : '🚗 Auto', c.bus ? 'Un vecchio autobus di linea: con questo sposti tutta la comunità' : c.id === 'storia' ? 'L\'auto di Lia' : c.moto ? 'Veloce e leggera, ma se cadi ti fai male' : 'Abbandonata sul bordo della strada', cs, ops);
}
function startDrive(c) {
  S.drive = c; c.v = 0; S.yaw = c.rot + PI; hero.g.visible = !!c.moto || !!c.boat; document.body.classList.add('driving'); SFX.engine && SFX.engine(true, 0); toast('In marcia! Joystick su/giù per accelerare e frenare, a destra/sinistra per sterzare', '#9fd67a');
  if (G.mode === 'storia' && c.id === 'storia') SF().drove = 1; S.engT = 0;
}
function exitCar() {
  const c = S.drive; if (!c) return; S.drive = null; c.v = 0; hero.g.visible = true; document.body.classList.remove('driving'); SFX.engine && SFX.engine(false, 0);
  const sx = Math.cos(c.rot), sz = -Math.sin(c.rot), od = c.moto ? 1 : c.bus ? 2.6 : 2.1; let px = c.x + sx * od, pz = c.z + sz * od; if (blockedAt(px, pz, .4)) { px = c.x - sx * od; pz = c.z - sz * od; }
  if (c.boat) { let best = null; for (let r = 1.5; r < 9 && !best; r += .75) for (let a = 0; a < 6.28 && !best; a += .4) { const qx = c.x + Math.sin(a) * r, qz = c.z + Math.cos(a) * r; if (!ATLAS.wet(Math.round(qx / CS), Math.round(qz / CS)) && !blockedAt(qx, qz, .4)) best = [qx, qz]; } if (!best) { S.drive = c; c.v = 0; hero.g.visible = false; document.body.classList.add('driving'); toast('Avvicinati alla riva per scendere', '#c9c0aa'); return; } px = best[0]; pz = best[1]; }
  G.p.x = px; G.p.z = pz; for (const n of followers()) { n.ride = 0; n.c.g.visible = true; n.x = px + (RND() - .5) * 2; n.z = pz + (RND() - .5) * 2; }
  save();
}
function driveTick(dt, jx, jy) {
  const c = S.drive, p = G.p, road = onRoad(c.x, c.z), vmax = c.boat ? 9 : c.moto ? (road ? 19 : 10) : c.bus ? (road ? 11 : 6) : road ? 15 : 8.5; c.steer = jx;
  let acc = -jy; if (c.fuel <= 0 || c.hp <= 0) { acc = 0; if (!S.tipFuel) { S.tipFuel = 1; tipNote(c.hp <= 0 ? 'Il motore è morto' : 'Benzina finita!', '#ff6a5a'); } } else S.tipFuel = 0;
  c.v += acc * (acc * c.v < 0 ? 22 : c.moto ? 13 : 9) * dt; c.v -= c.v * (Math.abs(acc) < .1 ? 1.4 : .25) * dt; c.v = clamp(c.v, c.moto ? -2.5 : -5, vmax);
  if (Math.abs(c.v) < .05 && Math.abs(acc) < .1) c.v = 0;
  c.rot -= jx * dt * (c.moto ? 2.9 : 2.3) * clamp(Math.abs(c.v) / 5, 0, 1) * Math.sign(c.v || 1);
  const ox = c.x, oz = c.z; c.x += Math.sin(c.rot) * c.v * dt; c.z += Math.cos(c.rot) * c.v * dt;
  if (c.boat) { const fx = c.x + Math.sin(c.rot) * 2.2 * Math.sign(c.v || 1), fz = c.z + Math.cos(c.rot) * 1.6 * Math.sign(c.v || 1); if (!ATLAS.wet(Math.round(fx / CS), Math.round(fz / CS))) { c.x = ox; c.z = oz; c.v *= -.2; if (!S.tipShore || S.tipShore < G.t) { S.tipShore = G.t + 8; toast('Sei a riva: tocca il veicolo per scendere', '#c9c0aa'); } } c.fuel = 99; }
  const e = { x: c.x, z: c.z }; if (!c.boat) collide(e, c.moto ? .7 : c.bus ? 1.5 : 1.25, false); const push = Math.hypot(e.x - c.x, e.z - c.z);
  if (push > .02) { c.x = e.x; c.z = e.z; if (Math.abs(c.v) > 4) { c.hp -= Math.abs(c.v) * 1.2; if (c.moto) { const dm = Math.round(Math.abs(c.v) * 1.6 * takenMul()); p.hp -= dm; S.hurt = .4; floater(p.x, 2.4, p.z, '-' + dm, '#ff6a5a'); } S.shake = Math.min(1, .25 + Math.abs(c.v) * .04); SFX.hit(true); floater(c.x, 2, c.z, 'CRASH', '#ff6a5a'); } c.v *= -.25; }
  c.fuel = Math.max(0, c.fuel - Math.hypot(c.x - ox, c.z - oz) * (c.moto ? .008 : .018));
  // investire gli zombie
  if (Math.abs(c.v) > 3.5) for (const z of zs.slice()) { const d = Math.hypot(z.x - c.x, z.z - c.z); if (d < 1.9) { const dmg = Math.abs(c.v) * 7; z.hp -= dmg; floater(z.x, 2.3, z.z, String(Math.round(dmg)), '#ffd36a'); blood(z.x, z.z); const ux = (z.x - c.x) / (d || 1), uz = (z.z - c.z) / (d || 1); z.x += ux * 1.6; z.z += uz * 1.6; c.v *= .8; c.hp -= 1.5; S.shake = Math.max(S.shake || 0, .35); S.hitstop = .05; SFX.hit(true); if (z.hp <= 0) killZombie(z, true); else { z.state = 'chase'; z.stun = .8; } } }
  p.x = c.x; p.z = c.z; p.rot = c.rot;
  if (Math.abs(c.v) > 1) S.yaw = lerpAngle(S.yaw, c.rot + PI, Math.min(1, dt * 1.6));
  S.engT -= dt; if (S.engT <= 0) { S.engT = .7; noise(c.x, c.z, (6 + Math.abs(c.v)) * 1.1, false); }
  SFX.engine && SFX.engine(true, Math.abs(c.v));
  for (const n of followers()) { n.ride = 1; n.c.g.visible = false; n.x = c.x; n.z = c.z; }
}
function carTick(dt) {
  if (!G) return; G.cars = G.cars || {}; if (G.mode === 'storia' && G.story && G.story.ch >= 1) ensureStoryCar(); if (ASSETS.extra) ensureSpecialVehicles();
  S.carT = (S.carT || 0) - dt;
  if (S.carT <= 0) {
    S.carT = 1; const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const sp = carSpot(pcx + i, pcz + j); if (sp && !G.cars[sp.id]) G.cars[sp.id] = sp; }
    carColList = [];
    for (const c of Object.values(G.cars)) { const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < 95) { placeCarMesh(c); if (S.drive !== c) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if (c.boat) carColList.push({ t: 'c', x: c.x, z: c.z, r: .9, car: c }); else if (c.bus) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); for (const k of [-3, -1, 1, 3]) carColList.push({ t: 'c', x: c.x + fx * k, z: c.z + fz * k, r: 1.3, car: c }); } else if (c.moto) carColList.push({ t: 'c', x: c.x, z: c.z, r: .55, car: c }); else carColList.push({ t: 'c', x: c.x + fx * 1.05, z: c.z + fz * 1.05, r: 1.05, car: c }, { t: 'c', x: c.x - fx * 1.05, z: c.z - fz * 1.05, r: 1.05, car: c }); } } else if (CARM_.has(c.id)) { scene.remove(CARM_.get(c.id)); CARM_.delete(c.id); } }
    const sc = G.cars.storia; if (sc && Math.hypot(sc.x - G.p.x, sc.z - G.p.z) < 9 && G.mode === 'storia') SF().carSeen = 1;
  }
  if (S.drive) placeCarMesh(S.drive);
}
const carCols = () => carColList;
function nearCar() { let best = null, bd = 3.2; for (const c of Object.values(G.cars || {})) { const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < bd) { bd = d; best = c; } } return best; }
function clearCars() { document.body.classList.remove('driving'); for (const g of CARM_.values()) scene.remove(g); CARM_.clear(); carColList = []; }

/* ================= PIÙ SODDISFAZIONE NEI COLPI ================= */
function juiceHit(dmg, kill, big) {
  S.shake = Math.max(S.shake || 0, Math.min(.75, .18 + dmg / 55) + (kill ? .2 : 0) + (big ? .35 : 0));
  if (dmg >= 16 || kill) S.hitstop = Math.max(S.hitstop || 0, kill ? (big ? .25 : .11) : .08);
}
// i corpi colpiti forte volano indietro
function corpseFly(dt) { for (const cp of corpses) { const z = cp.z, v = z.flyV; if (!v) continue; const e = { x: z.m.g.position.x + v[0] * dt, z: z.m.g.position.z + v[1] * dt }; collide(e, .3, true); z.m.g.position.x = e.x; z.m.g.position.z = e.z; cp.c.x = cp.c.ix = e.x; cp.c.z = cp.c.iz = e.z; v[0] *= Math.pow(.02, dt); v[1] *= Math.pow(.02, dt); if (Math.hypot(v[0], v[1]) < .2) z.flyV = null; } }
function killBurst(x, z) { for (let i = 0; i < 8; i++) floater(x + (RND() - .5) * 1.1, .8 + RND() * 1.4, z + (RND() - .5) * 1.1, RND() < .5 ? '●' : '•', RND() < .5 ? '#a8201a' : '#7a120e'); }
