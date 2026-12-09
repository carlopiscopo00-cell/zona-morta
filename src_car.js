/* ================= VEICOLI: auto da riparare e guidare ================= */
const CARM_ = new Map(); // id -> mesh
const CAR_Q = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck'];
let carColList = [];
function carSpot(cx, cz) {
  const rX = roadX(cx, cz), rZ = roadZ(cx, cz); if (!(rX ^ rZ) || settlementAt(cx, cz)) return null; if (Math.abs(cx) + Math.abs(cz) <= 1) return null;
  const r = rng(hi(cx, cz, G.seed + 909)); if (r() > .11) return null;
  const side = r() < .5 ? -1 : 1, a = (r() - .5) * 18, ox = cx * CS, oz = cz * CS;
  const x = rX ? ox + a : ox + side * 4.2, z = rX ? oz + side * 4.2 : oz + a, rot = (rX ? PI / 2 : 0) + (r() < .5 ? PI : 0) + (r() - .5) * .3;
  return { id: 'car' + cx + ',' + cz, x, z, rot, q: (() => { const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop')]; return L2[(r() * L2.length) | 0]; })(), w: Math.max(0, 4 - ((r() * 4.5) | 0)), bat: r() < .3 ? 1 : 0, fuel: r() < .4 ? (r() * 8) | 0 : 0, hp: 60 + ((r() * 40) | 0) };
}
function ensureStoryCar() { G.cars = G.cars || {}; if (!G.cars.storia) G.cars.storia = { id: 'storia', x: 41, z: -49.6, rot: PI / 2, q: 'q_Vehicle_Pickup', w: 2, bat: 0, fuel: 0, hp: 80 }; }
function carMesh(c) {
  let m = CARM_.get(c.id); if (m) return m;
  const g = new T.Group(), pm = PROPS[c.q] && propInst(c.q, 2.1, c.q.includes('Truck') ? 5.2 : 4.6);
  if (pm) { pm.rotation.y = PI / 2; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(pm); } else g.add(new T.Mesh(GEO.car[0], CARM));
  scene.add(g); CARM_.set(c.id, g); return g;
}
function placeCarMesh(c) { const g = carMesh(c), miss = 4 - (c.w || 0); g.position.set(c.x, -.06 * miss, c.z); g.rotation.set(miss ? .03 * miss : 0, c.rot - PI / 2, miss > 2 ? .05 : 0); if (c.hp <= 0 && !c.smk) c.smk = 1; }
const carReady = c => c.w >= 4 && c.bat && c.fuel > 0 && c.hp > 0;
function carMissing(c) { const m = []; if (c.w < 4) m.push((4 - c.w) + (4 - c.w > 1 ? ' ruote' : ' ruota')); if (!c.bat) m.push('la batteria'); if (c.fuel <= 0) m.push('benzina'); if (c.hp <= 0) m.push('un motore funzionante'); return m; }
function carMenu(c) {
  const cs = [`Ruote ${c.w}/4`, `Batteria ${c.bat ? '✔' : '✗'}`, `Benzina ${Math.round(c.fuel)}/30 L`, `Motore ${Math.max(0, Math.round(c.hp))}%`].join(' · ');
  const miss = carMissing(c), lic = hasBook('patente');
  const ops = [];
  if (c.w < 4 && count('ruota')) ops.push(['🛞 Monta una ruota', () => { take('ruota', 1); c.w++; SFX.craft(); placeCarMesh(c); save(); carMenu(c); }]);
  if (!c.bat && count('batteria')) ops.push(['🔋 Monta la batteria', () => { take('batteria', 1); c.bat = 1; SFX.craft(); save(); carMenu(c); }]);
  if (c.fuel < 29 && count('tanica')) ops.push(['⛽ Versa una tanica (+10 L)', () => { take('tanica', 1); c.fuel = Math.min(30, c.fuel + 10); SFX.drink(); save(); carMenu(c); }]);
  if (c.hp < 100 && count('metallo') >= 3) ops.push(['🔧 Ripara il motore (3 rottami)', () => { take('metallo', 3); c.hp = Math.min(100, Math.max(0, c.hp) + 40); SFX.craft(); save(); carMenu(c); }]);
  ops.push(['🧰 Bagagliaio', () => { dlgClose(); G.cont['trunk' + c.id] = G.cont['trunk' + c.id] || []; openContainer({ id: 'trunk' + c.id, k: 'auto', x: c.x, z: c.z, title: 'Bagagliaio' }, 10); }]);
  const why = !lic ? 'Ti serve il libro «La patente»' : miss.length ? 'Mancano: ' + miss.join(', ') : '';
  ops.push([why ? '🔑 ' + why : '🔑 Mettila in moto', () => { if (why) return; dlgClose(); startDrive(c); }, why ? 'dim' : '']);
  ops.push(['Chiudi', dlgClose]);
  sysDlg('🚗 Auto', c.id === 'storia' ? 'Il pickup di cui parlava Tommaso' : 'Abbandonata sul bordo della strada', cs, ops);
}
function startDrive(c) {
  S.drive = c; c.v = 0; S.yaw = c.rot + PI; hero.g.visible = false; document.body.classList.add('driving'); SFX.engine && SFX.engine(true, 0); toast('In marcia! Joystick su/giù per accelerare e frenare, a destra/sinistra per sterzare', '#9fd67a');
  if (G.mode === 'storia') SF().drove = 1; S.engT = 0;
}
function exitCar() {
  const c = S.drive; if (!c) return; S.drive = null; c.v = 0; hero.g.visible = true; document.body.classList.remove('driving'); SFX.engine && SFX.engine(false, 0);
  const sx = Math.cos(c.rot), sz = -Math.sin(c.rot); let px = c.x + sx * 2.1, pz = c.z + sz * 2.1; if (blockedAt(px, pz, .4)) { px = c.x - sx * 2.1; pz = c.z - sz * 2.1; }
  G.p.x = px; G.p.z = pz; for (const n of followers()) { n.ride = 0; n.c.g.visible = true; n.x = px + (RND() - .5) * 2; n.z = pz + (RND() - .5) * 2; }
  save();
}
function driveTick(dt, jx, jy) {
  const c = S.drive, p = G.p, road = onRoad(c.x, c.z), vmax = road ? 15 : 8.5;
  let acc = -jy; if (c.fuel <= 0 || c.hp <= 0) { acc = 0; if (!S.tipFuel) { S.tipFuel = 1; toast(c.hp <= 0 ? 'Il motore è morto' : 'Benzina finita!', '#ff6a5a'); } } else S.tipFuel = 0;
  c.v += acc * (acc * c.v < 0 ? 22 : 9) * dt; c.v -= c.v * (Math.abs(acc) < .1 ? 1.4 : .25) * dt; c.v = clamp(c.v, -5, vmax);
  if (Math.abs(c.v) < .05 && Math.abs(acc) < .1) c.v = 0;
  c.rot -= jx * dt * 2.3 * clamp(Math.abs(c.v) / 5, 0, 1) * Math.sign(c.v || 1);
  const ox = c.x, oz = c.z; c.x += Math.sin(c.rot) * c.v * dt; c.z += Math.cos(c.rot) * c.v * dt;
  const e = { x: c.x, z: c.z }; collide(e, 1.25, false); const push = Math.hypot(e.x - c.x, e.z - c.z);
  if (push > .02) { c.x = e.x; c.z = e.z; if (Math.abs(c.v) > 4) { c.hp -= Math.abs(c.v) * 1.2; S.shake = Math.min(1, .25 + Math.abs(c.v) * .04); SFX.hit(true); floater(c.x, 2, c.z, 'CRASH', '#ff6a5a'); } c.v *= -.25; }
  c.fuel = Math.max(0, c.fuel - Math.hypot(c.x - ox, c.z - oz) * .018);
  // investire gli zombie
  if (Math.abs(c.v) > 3.5) for (const z of zs.slice()) { const d = Math.hypot(z.x - c.x, z.z - c.z); if (d < 1.9) { const dmg = Math.abs(c.v) * 7; z.hp -= dmg; floater(z.x, 2.3, z.z, String(Math.round(dmg)), '#ffd36a'); blood(z.x, z.z); const ux = (z.x - c.x) / (d || 1), uz = (z.z - c.z) / (d || 1); z.x += ux * 1.6; z.z += uz * 1.6; c.v *= .8; c.hp -= 1.5; S.shake = Math.max(S.shake || 0, .35); S.hitstop = .05; SFX.hit(true); if (z.hp <= 0) killZombie(z, true); else { z.state = 'chase'; z.stun = .8; } } }
  p.x = c.x; p.z = c.z; p.rot = c.rot;
  if (Math.abs(c.v) > 1) S.yaw = lerpAngle(S.yaw, c.rot + PI, Math.min(1, dt * 1.6));
  S.engT -= dt; if (S.engT <= 0) { S.engT = .7; noise(c.x, c.z, (6 + Math.abs(c.v)) * 1.1, false); }
  SFX.engine && SFX.engine(true, Math.abs(c.v));
  for (const n of followers()) { n.ride = 1; n.c.g.visible = false; n.x = c.x; n.z = c.z; }
}
function carTick(dt) {
  if (!G) return; G.cars = G.cars || {}; if (G.mode === 'storia' && G.story && G.story.ch >= 3) ensureStoryCar();
  S.carT = (S.carT || 0) - dt;
  if (S.carT <= 0) {
    S.carT = 1; const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const sp = carSpot(pcx + i, pcz + j); if (sp && !G.cars[sp.id]) G.cars[sp.id] = sp; }
    carColList = [];
    for (const c of Object.values(G.cars)) { const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < 95) { placeCarMesh(c); if (S.drive !== c) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); carColList.push({ t: 'c', x: c.x + fx * 1.05, z: c.z + fz * 1.05, r: 1.05, car: c }, { t: 'c', x: c.x - fx * 1.05, z: c.z - fz * 1.05, r: 1.05, car: c }); } } else if (CARM_.has(c.id)) { scene.remove(CARM_.get(c.id)); CARM_.delete(c.id); } }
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
