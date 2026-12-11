
/* ================= ZOMBIE CHE FANNO COSE, SOPRAVVISSUTI IN GIRO ================= */
const feasts = [];
const BLOODG = new T.CircleGeometry(.9, 14), BLOODM = new T.MeshBasicMaterial({ color: '#5a0f0c', transparent: true, opacity: .75, depthWrite: false });
function corpseMesh(x, z, ry) {
  // un vero sopravvissuto a terra (stesso modello delle persone), non un pupazzo di blocchi
  const ko = (NPC_KIND.civ || []).filter(k => ASSETS.chars[k]), c = ASSETS.ok && ko.length && npcModel('civ', ko[(RND() * ko.length) | 0], RND);
  if (c && c.acts && c.acts.die) { playA(c, 'die', 0, true); const a = c.acts.die; a.time = a.getClip().duration; c.mixer.update(0); a.paused = true;
    tintModel(c, '#b89a90'); c.g.position.set(x, 0, z); c.g.rotation.y = ry; c.g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    const blood = new T.Mesh(BLOODG, BLOODM); blood.rotation.x = -PI / 2; blood.position.set(0, .03, 0); c.g.add(blood); scene.add(c.g);
    c.g.geometry = { dispose() {} }; return c.g; }
  const jk = ['#7a3a2a', '#3a5a4a', '#5a4a6a', '#8a6a3a'][(RND() * 4) | 0];
  const geo = merge([part(Bx(.55, .22, .75), jk, 0, .12, 0), part(new T.IcosahedronGeometry(.17, 1), '#c8a888', 0, .14, -.55), part(Bx(.2, .18, .9), '#3a4a6a', -.15, .1, .82), part(Bx(.2, .18, .9), '#3a4a6a', .15, .1, .82), part(Bx(.6, .02, .9), '#7a1a14', 0, .02, .1), part(Bx(.4, .02, .5), '#8a1e18', .4, .02, -.3, 0, .6, 0)]);
  const m = new T.Mesh(geo, VM); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = true; scene.add(m); return m;
}
// zombie chini su un cadavere: distratti, li puoi sorprendere
function spawnFeast() {
  const p = G.p; for (let t = 0; t < 8; t++) {
    const a = RND() * 6.28, r = 24 + RND() * 10, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (blockedAt(x, z, 1) || houseAt(x, z)) continue;
    const id = 'feast' + Math.round(G.t), m = corpseMesh(x, z, RND() * 6.28), n = 2 + (RND() < .4 ? 1 : 0), zz = [];
    for (let i = 0; i < n; i++) { const ang = i / n * 6.28 + RND() * .5, zx = x + Math.sin(ang) * .95, zzz = z + Math.cos(ang) * .95, zb = spawnZombie(zx, zzz, 'feed'); if (zb) { zb.rot = Math.atan2(x - zx, z - zzz); zb.feed = 1; zb.horde = 1; zz.push(zb); } }
    feasts.push({ x, z, m, zz, t: 0, c: { id, k: 'npc', x, z, ix: x, iz: z } });
    return true;
  }
  return false;
}
// orda di passaggio: attraversa la zona, se ti vede ti insegue
function spawnMigration() {
  const p = G.p, a = RND() * 6.28, side = RND() < .5 ? 1 : -1, dirx = Math.cos(a), dirz = -Math.sin(a), cx = p.x + Math.sin(a) * side * 26, cz = p.z + Math.cos(a) * side * 26;
  const n = 9 + ((RND() * 6) | 0); let k = 0;
  for (let i = 0; i < n; i++) { const off = (RND() - .5) * 8, back = 50 + RND() * 14, x = cx - dirx * back + Math.sin(a) * off, z = cz - dirz * back + Math.cos(a) * off; const zb = spawnZombie(x, z, 'migr'); if (zb) { zb.mx = dirx; zb.mz = dirz; zb.horde = 1; zb.migr = G.t; k++; } }
  if (k) { G.migr = { x: cx, z: cz, dx: dirx, dz: dirz, t: G.t }; toast('🧟 Un\'orda si sta spostando qui vicino. Nasconditi o allontanati!', '#ff6a5a'); SFX.groan(20, 0); setTimeout(() => SFX.groan(25, .4), 700); setTimeout(() => SFX.groan(22, -.4), 1400); }
}
// zombie chiusi nelle auto dell'incidente: battono sul vetro finché non ti avvicini
function trapZombies(P) {
  const ch = chunks.get(P.cx + ',' + P.cz); if (!ch || !ch.trapCars) return;
  for (const tc of ch.trapCars.slice(0, 2)) { const zb = spawnZombie(tc.x, tc.z, 'trap'); if (zb) { zb.trap = tc; zb.horde = 1; zb.rot = tc.rot + PI / 2; } }
}
function releaseTrapped(z) {
  const tc = z.trap; z.trap = null; const fx = Math.cos(tc.rot + PI / 2), fz = -Math.sin(tc.rot + PI / 2);
  z.x = tc.x + fx * 1.7; z.z = tc.z + fz * 1.7; z.state = 'chase'; z.tx = G.p.x; z.tz = G.p.z; z.last = G.t; if (tc.g) tc.g.rotation.z = 0;
  floater(z.x, 2.6, z.z, 'CRASH!', '#ff6a5a'); SENSE.ping(z.x, z.z, 'colpi', 2); SFX.hit(true); SFX.scream(z.d || 5, panOf(z)); noise(z.x, z.z, 12, false);
}
function nearestRoad(x, z) {
  let best = null, bd = 1e9; const cx0 = Math.round(x / CS), cz0 = Math.round(z / CS);
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const cx = cx0 + i, cz = cz0 + j; if (roadX(cx, cz) && !roadZ(cx, cz)) { const d = Math.abs(cz * CS - z) + Math.abs(cx * CS - x) * .2; if (d < bd) { bd = d; best = { cx, cz, ax: 1 }; } } if (roadZ(cx, cz) && !roadX(cx, cz)) { const d = Math.abs(cx * CS - x) + Math.abs(cz * CS - z) * .2; if (d < bd) { bd = d; best = { cx, cz, ax: 0 }; } } }
  return best;
}
// viaggiatori sulle strade e pattuglie di banditi
function spawnTraveler(civ) {
  const p = G.p, R = nearestRoad(p.x, p.z); if (!R) return;
  const ox = R.cx * CS, oz = R.cz * CS, along = R.ax, dir = RND() < .5 ? 1 : -1, back = 42;
  const x = along ? p.x - dir * back : ox + (RND() < .5 ? -1.5 : 1.5), z = along ? oz + (RND() < .5 ? -1.5 : 1.5) : p.z - dir * back;
  if (Math.hypot(x - p.x, z - p.z) < 25 || blockedAt(x, z, .5)) return;
  const bandit = !civ && RND() < .35, n = bandit ? 2 + (RND() < .4 ? 1 : 0) : 1 + (RND() < .3 ? 1 : 0), id0 = 'tr' + Math.round(G.t);
  for (let k = 0; k < n; k++) {
    const tx = x - (along ? dir * k * 1.6 : 0), tz = z - (along ? 0 : dir * k * 1.6);
    const nn = spawnNpc({ id: id0 + k, chunk: 'tr', type: bandit ? 'bandit' : 'civ', name: bandit ? BANDIT_NAMES[(RND() * BANDIT_NAMES.length) | 0] : NAMES[(RND() * NAMES.length) | 0], x: tx, z: tz, hx: tx, hz: tz, weapon: bandit ? (RND() < .5 ? 'chiodata' : 'mazza') : (RND() < .4 ? 'ascia' : null), travel: { dx: along ? dir : 0, dz: along ? 0 : dir } });
    if (nn) nn.free = 0;
  }
  
}
// case con la luce accesa: ci vive qualcuno
const litHouses = new Map(), GLOW_TEX = FIRE_TEX;
function houseLights() {
  const p = G.p;
  for (const ch of chunks.values()) for (const h of ch.houses) {
    if (h.spec || h.ruin || litHouses.has(h.id)) continue;
    if ((hi(Math.round(h.x * 10), Math.round(h.z * 10), G.seed + 808) >>> 0) % 100 >= 4) { litHouses.set(h.id, null); continue; }
    const sp = new T.Sprite(new T.SpriteMaterial({ map: GLOW_TEX, color: '#ffc870', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.scale.set(7, 7, 1); sp.position.set(h.x, 2.2, h.z); scene.add(sp);
    const sm = []; for (let i = 0; i < 6; i++) { const s2 = new T.Sprite(new T.SpriteMaterial({ map: SMOKE_TEX, color: '#9a948c', transparent: true, depthWrite: false, opacity: 0 })); s2.userData.ph = i / 6; scene.add(s2); sm.push(s2); }
    litHouses.set(h.id, { h, sp, sm, ch });
  }
  for (const [k, L] of litHouses) {
    if (!L) continue; if (!chunks.has(L.ch.cx + ',' + L.ch.cz)) { scene.remove(L.sp); L.sm.forEach(s2 => scene.remove(s2)); litHouses.delete(k); continue; }
    const d = Math.hypot(L.h.x - p.x, L.h.z - p.z);
    // l'abitante: compare quando ti avvicini
    const id = 'casa' + L.h.id; if (d < 30 && !G.npcGone[id] && !npcs.some(q => q.id === id)) { const rm = L.h.rooms[0]; const R2 = rng(hi(Math.round(L.h.x), Math.round(L.h.z), 31)); spawnNpc({ id, chunk: L.ch.cx + ',' + L.ch.cz, type: 'civ', name: NAMES[(R2() * NAMES.length) | 0], x: rm.x, z: rm.z, hx: rm.x, hz: rm.z, sit: true, home: L.h.id }); }
  }
}
function houseLightAnim() {
  const t = G.t;
  for (const L of litHouses.values()) { if (!L) continue; L.sp.material.opacity = nightW * (.55 + Math.sin(t * 3.1) * .04 + Math.sin(t * 7.7) * .03) * (L.ch.group.visible ? 1 : 0);
    L.sm.forEach(s2 => { const l = ((t * .12 + s2.userData.ph) % 1 + 1) % 1; s2.position.set(L.h.x + L.h.hw * .4 + Math.sin(t + s2.userData.ph * 6) * .3 * l, 4.6 + l * 4, L.h.z); s2.scale.setScalar(.8 + l * 2.2); s2.material.opacity = (1 - l) * .45 * Math.min(1, l * 5) * (L.ch.group.visible ? 1 : 0); }); }
}
function folkSignals(sig) {
  if (nightW < .4) return; const p = G.p;
  for (const L of litHouses.values()) { if (!L) continue; const d = Math.hypot(L.h.x - p.x, L.h.z - p.z); if (d > 14 && d < 200) sig.push({ x: L.h.x, z: L.h.z, k: 'casa', known: false, s: 'light' }); }
}
function folkTick(dt) {
  const p = G.p; houseLightAnim(); FUMO.tick(G.t);
  // auto che sobbalzano: dentro c'è qualcuno che batte
  for (const z of zs) if (z.state === 'trap' && z.trap) { const tc = z.trap; z.x = tc.x; z.z = tc.z; z.bang = (z.bang || 0) - dt; if (tc.g) tc.g.rotation.z = Math.sin(G.t * 26) * .02 * (z.bang > 1.4 ? 1 : 0);
    if (z.bang <= 0) { z.bang = 2 + RND() * 2.5; if ((z.d || 99) < 22) { SENSE.ping(z.x, z.z, 'colpi', 1.5); SFX.hit(false); setTimeout(() => SFX.hit(false), 160); if (RND() < .5) SFX.groan(z.d || 10, panOf(z)); } }
    if ((z.d || 99) < 2.8 || z.hit > 0) releaseTrapped(z); }
  // zombie che mangiano: masticano rumorosamente
  for (let i = feasts.length - 1; i >= 0; i--) { const f = feasts[i], d = Math.hypot(f.x - p.x, f.z - p.z); f.t += dt;
    f.zz = f.zz.filter(z => zs.includes(z)); if (f.zz.some(z => z.state === 'feed') && d < 18 && RND() < dt * .6) { SFX.eat(); SFX.groan(d, panOf(f)); }
    if (d > 80) { scene.remove(f.m); f.m.geometry.dispose(); for (const z of f.zz) killZombie(z, false); feasts.splice(i, 1); } }
  // orda di passaggio: chi esce dalla zona sparisce
  for (const z of zs.slice()) if (z.migr) { const dd = Math.hypot(z.x - p.x, z.z - p.z); if ((z.state === 'migr' && (G.t - z.migr > 120 || dd > 95)) || (z.state !== 'chase' && G.t - z.migr > 220 && dd > 40)) killZombie(z, false); }
  S.fkT = (S.fkT || 0) - dt; if (S.fkT > 0) return; S.fkT = 2;
  houseLights();
  const pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), town = biomeOf(pcx, pcz) === 'town';
  if (!S.inside && feasts.length < 1 && RND() < .04) spawnFeast();
  G.migrD = G.migrD || {}; const day = Math.floor(G.t / CYC);
  if (day >= 1 && !town && !S.inside && G.migrD[day] == null) G.migrD[day] = RND() < .45 ? 1 : 0;
  if (G.migrD[day] === 1 && nightW < .6 && RND() < .02 && !zs.some(z => z.migr)) { G.migrD[day] = 2; spawnMigration(); }
  if (!RAID && !npcs.some(n => n.travel) && RND() < .009) { const town2 = biomeOf(pcx, pcz) === 'town', R0 = nearestRoad(p.x, p.z), nearRoad = R0 && (R0.ax ? Math.abs(R0.cz * CS - p.z) : Math.abs(R0.cx * CS - p.x)) < 30;
    const r = RND(); if (r < .45) spawnTraveler(true); else if (nearRoad && (r < .8 || town2)) raidStart('car'); else if (!town2 && ANM.cavallo && nightW < .5) raidStart('horse'); else spawnTraveler(true); }
  // spari lontani: qualcuno, da qualche parte, sta combattendo
  S.shotT = (S.shotT || 60 + RND() * 90) - 2; if (S.shotT <= 0) { S.shotT = 70 + RND() * 160; const ga = RND() * 6.283, gx = G.p.x + Math.cos(ga) * 150, gz = G.p.z + Math.sin(ga) * 150, pan = panOf({ x: gx, z: gz }) * 1.6, n = 1 + ((RND() * 5) | 0), rifle = RND() < .3; for (let k = 0; k < n; k++) setTimeout(() => { SFX.distantGun && SFX.distantGun(rifle, pan); SENSE.ping(gx, gz, 'spari', 1.6, 'gun'); }, k * (250 + RND() * 600)); }
  // i luoghi saccheggiati, col tempo, tornano a riempirsi (e gli zombie tornano)
  G.guard = G.guard || {}; for (const k in G.guard) if (G.guard[k] > 1 && G.t - G.guard[k] > 2 * CYC) delete G.guard[k];
}
function clearFolk() { for (const f of feasts) { scene.remove(f.m); f.m.geometry.dispose(); } feasts.length = 0; for (const L of litHouses.values()) if (L) { scene.remove(L.sp); L.sm.forEach(s2 => scene.remove(s2)); } litHouses.clear(); }
