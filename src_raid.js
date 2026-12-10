
/* ================= BANDITI IN AUTO (sulle strade) E A CAVALLO (nei boschi) ================= */
let RAID = null;
const raidCrew = () => RAID ? RAID.crew.filter(n => npcs.includes(n)) : [];
function raidStart(kind) {
  const p = G.p; if (S.inside || S.drive) return;
  if (kind === 'car') {
    const R = nearestRoad(p.x, p.z); if (!R) return; const along = R.ax, dir = RND() < .5 ? 1 : -1, lane = along ? R.cz * CS + dir * 1.7 : R.cx * CS - dir * 1.7;
    const x = along ? p.x - dir * 80 : lane, z = along ? lane : p.z - dir * 80; if (Math.hypot(x - p.x, z - p.z) < 50) return;
    const L2 = [...CAR_Q, ...N_CARS.filter(n => n !== 'n_car_Cop')], c = { id: 'raid' + Math.round(G.t), x, z, rot: along ? (dir > 0 ? PI / 2 : -PI / 2) : (dir > 0 ? 0 : PI), q: L2[(RND() * L2.length) | 0], w: 4, bat: 1, fuel: 4 + ((RND() * 6) | 0), hp: 70, bandit: 1 };
    G.cars[c.id] = c; RAID = { kind, c, v: 14, dir, along, st: 'go', crew: [], t: 0 };
  } else {
    const a0 = RND() * 6.28, sx = p.x + Math.cos(a0) * 75, sz = p.z + Math.sin(a0) * 75, side = (RND() - .5) * 40, ex = p.x - Math.cos(a0) * 75 + Math.sin(a0) * side, ez = p.z - Math.sin(a0) * 75 - Math.cos(a0) * side;
    const n = 2 + (RND() < .45 ? 1 : 0), horses = [];
    for (let k = 0; k < n; k++) { const A = mkAnimal('cavallo'); if (!A.mix) { scene.remove(A.g); return; } const ox = (k - (n - 1) / 2) * 2.2; A.x = sx + Math.sin(a0) * ox - Math.cos(a0) * k * 1.5; A.z = sz - Math.cos(a0) * ox - Math.sin(a0) * k * 1.5; A.rot = Math.atan2(ex - sx, ez - sz); A.y = 0; A.ox = ox; scene.add(A.g); horses.push(A); }
    RAID = { kind, horses, tx: ex, tz: ez, st: 'go', crew: [], t: 0, v: 8.5 };
  }
  const n = RAID.kind === 'car' ? 2 + (RND() < .4 ? 1 : 0) : RAID.horses.length, id0 = 'rd' + Math.round(G.t);
  for (let k = 0; k < n; k++) {
    const H = RAID.horses && RAID.horses[k], x = H ? H.x : RAID.c.x, z = H ? H.z : RAID.c.z;
    const nn = spawnNpc({ id: id0 + k, chunk: 'tr', type: 'bandit', name: BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0], x, z, hx: x, hz: z, weapon: RND() < .5 ? 'chiodata' : 'mazza' }); if (!nn) continue;
    nn.raid = 1; if (H) { nn.mount = H; H.rider = nn; } else { nn.ride = 1; nn.c.g.visible = false; } RAID.crew.push(nn);
  }
}
function raidHome(n) { if (!RAID) return n; if (RAID.kind === 'car') return RAID.c; return RAID.horses.find(h => h.rider === n || (!h.rider && !h.gone)) || RAID.horses[0]; }
function raidBoard(n) { if (RAID.kind === 'car') { n.ride = 1; n.c.g.visible = false; n.lab.style.display = 'none'; } else { const H = raidHome(n); if (H.rider && H.rider !== n) return; H.rider = n; n.mount = H; } }
function raidDismount(n) { const H = n.mount; if (!H) return; n.mount = null; n.x = H.x + Math.cos(H.rot) * 1.2; n.z = H.z - Math.sin(H.rot) * 1.2; H.rider = null; }
function raidEnd(keepCar) {
  if (!RAID) return;
  for (const n of RAID.crew) if (npcs.includes(n) && (n.ride || n.mount || Math.hypot(n.x - G.p.x, n.z - G.p.z) > 40)) removeNpc(n); else { n.raid = 0; n.ride = 0; n.mount = null; n.c.g.visible = true; }
  if (RAID.kind === 'car' && !keepCar) { const m = CARM_.get(RAID.c.id); if (m) scene.remove(m); CARM_.delete(RAID.c.id); delete G.cars[RAID.c.id]; }
  if (RAID.horses) for (const H of RAID.horses) scene.remove(H.g);
  SFX.farEngine && SFX.farEngine(0, 0); RAID = null;
}
function raidTick(dt) {
  // un raid rimasto a metà in un salvataggio: l'auto dei banditi sparisce
  if (!RAID) { for (const c of Object.values(G.cars || {})) if (c.bandit) { const m = CARM_.get(c.id); if (m) scene.remove(m); CARM_.delete(c.id); delete G.cars[c.id]; } return; }
  const p = G.p, R = RAID; R.t += dt; const crew = raidCrew(), hidden = S.hiddenNow;
  const pos = R.kind === 'car' ? R.c : R.horses[0], d = Math.hypot(pos.x - p.x, pos.z - p.z);
  if (d > 140 || R.t > 300 || S.dead) return raidEnd();
  if (R.st === 'go') {
    // ti vedono? arrivano dritti verso di te
    if (d < (nightW > .5 ? 22 : 34) && !S.inside && !hidden && !S.drive) { R.st = 'chase'; floater(pos.x, 2.8, pos.z, '!', '#ff6a5a'); toast(R.kind === 'car' ? '🚗 Un\'auto di banditi ti ha visto e sta arrivando!' : '🐎 Banditi a cavallo ti hanno visto!', '#ff6a5a'); SENSE.ping(pos.x, pos.z, 'passi', 2); }
  }
  if (R.kind === 'car') {
    const c = R.c; let goal = null;
    if (R.st === 'chase') { const fx = Math.sin(c.rot), fz = Math.cos(c.rot), ahead = (p.x - c.x) * fx + (p.z - c.z) * fz; goal = ahead - 6; if (goal <= .3) { R.st = 'stop'; R.v = 0; dismountCar(); } }
    if (R.st === 'go') { R.v = Math.min(15, R.v + dt * 4); const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if ((c.x - p.x) * fx + (c.z - p.z) * fz > 70) return raidEnd(); }
    if (R.st === 'chase') R.v = Math.max(2, Math.min(15, goal * 1.4));
    if (R.st === 'leave') { R.v = Math.min(16, R.v + dt * 5); const fx = Math.sin(c.rot), fz = Math.cos(c.rot); if (d > 70 && (c.x - p.x) * fx + (c.z - p.z) * fz > 0) return raidEnd(); }
    if (R.st !== 'stop') { c.x += Math.sin(c.rot) * R.v * dt; c.z += Math.cos(c.rot) * R.v * dt; placeCarMesh(c);
      if (Math.hypot(c.x - p.x, c.z - p.z) < 2 && R.v > 4 && !S.inv) { const dmg = Math.round(R.v * 1.6); p.hp -= dmg; S.hurt = .4; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); S.shake = .6; } }
    SFX.farEngine && !S.drive && SFX.farEngine(R.st === 'stop' ? 0 : .12 * Math.max(0, 1 - d / 60), R.v);
  } else {
    for (const H of R.horses) {
      let tx = R.tx + H.ox * .5, tz = R.tz, sp = R.v;
      if (R.st === 'chase') { tx = p.x + Math.cos(H.ox) * 1.5; tz = p.z + Math.sin(H.ox) * 1.5; const hd = Math.hypot(tx - H.x, tz - H.z); sp = hd > 7 ? 9 : 0; if (hd <= 7 && H.rider) { raidDismount(H.rider); H.stop = 1; } }
      if (R.st === 'stop' || H.stop) sp = 0;
      if (R.st === 'leave') { tx = H.x + Math.sin(H.rot) * 20; tz = H.z + Math.cos(H.rot) * 20; sp = H.rider || H.flee ? 9.5 : 0; if (!H.rider && !H.flee) H.rot += angDiff(Math.atan2(H.x - p.x, H.z - p.z), H.rot) * Math.min(1, dt * 3); }
      if (H.flee) { tx = H.x + (H.x - p.x); tz = H.z + (H.z - p.z); sp = 10; }
      const vx = tx - H.x, vz = tz - H.z, vd = Math.hypot(vx, vz); if (sp && vd > .5) { H.x += vx / vd * sp * dt; H.z += vz / vd * sp * dt; H.rot += angDiff(Math.atan2(vx, vz), H.rot) * Math.min(1, dt * 4); const e = { x: H.x, z: H.z }; collide(e, .6, true); H.x = e.x; H.z = e.z; }
      H.g.position.set(H.x, 0, H.z); H.g.rotation.y = H.rot; animalAnim(H, sp > 6 ? 'Gallop' : sp > 0 ? 'Walk' : 'Idle', dt);
      if (sp > 6 && Math.hypot(H.x - p.x, H.z - p.z) < 25 && RND() < dt * 3) SFX.step && SFX.step('grass', true);
    }
    if (R.st === 'chase' && R.horses.every(H => H.stop || !H.rider)) { R.st = 'stop'; for (const n of crew) { n.alert = true; n.sit = false; } }
    if (R.st === 'go' && Math.hypot(R.tx - R.horses[0].x, R.tz - R.horses[0].z) < 4) return raidEnd();
  }
  if (R.st === 'stop' || R.st === 'leave') {
    if (!crew.length) { // tutti a terra
      if (R.kind === 'car') { delete R.c.bandit; toast('🚗 I banditi sono a terra: la loro auto ora è tua!', '#9fe36a'); gainXP(20); RAID.crew = []; return raidEnd(true); }
      if (R.st !== 'leave') { R.st = 'leave'; for (const H of R.horses) { H.flee = 1; H.stop = 0; } }
      return;
    }
    if (R.st === 'stop' && crew.every(n => n.paid && (n.ride || n.mount))) { R.st = 'leave'; R.v = 0; if (R.horses) for (const H of R.horses) H.stop = 0; }
  }
}
function dismountCar() { const c = RAID.c, fx = Math.sin(c.rot), fz = Math.cos(c.rot); RAID.crew.forEach((n, k) => { if (!npcs.includes(n)) return; n.ride = 0; n.c.g.visible = true; const sd = (k % 2 ? 1 : -1) * 1.5; n.x = c.x + fz * sd - fx * (k > 1 ? 1.5 : 0); n.z = c.z - fx * sd - fz * (k > 1 ? 1.5 : 0); n.alert = true; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z); }); floater(c.x, 2.6, c.z, 'SCRIIIC!', '#ffb48a'); }
