
/* ================= METEO ================= */
const WX = { sereno: { n: 'Sereno' }, nuvoloso: { n: 'Nuvoloso', cl: 1 }, pioggia: { n: 'Pioggia', cl: 1, rain: 1 }, nebbia: { n: 'Nebbia', cl: .6, fog: 1 }, temporale: { n: 'Temporale', cl: 1.3, rain: 1.6, storm: 1 } };
const WXMSG = { sereno: 'Il cielo si apre.', nuvoloso: 'Il cielo si copre di nuvole.', pioggia: 'Comincia a piovere. I passi si sentono meno.', nebbia: 'Sale la nebbia: non vedi lontano… e nemmeno loro.', temporale: 'Arriva un temporale!' };
const RAIN_N = 900, rainGeo = new T.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6);
rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
const rainM = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#c8d8e8', transparent: true, opacity: 0, depthWrite: false })); rainM.frustumCulled = false; scene.add(rainM);
for (let i = 0; i < RAIN_N; i++) { rainPos[i * 6 + 1] = Math.random() * 16; }
const wxSight = () => 1 - .45 * (S.fogI || 0) - .12 * Math.min(1, S.rainI || 0);
const wxNoise = () => 1 - .35 * Math.min(1, S.rainI || 0);
function wxTick(dt) {
  if (!G.wx) G.wx = { k: 'sereno', t: 150 + RND() * 150 };
  G.wx.t -= dt;
  if (G.wx.t <= 0) { const r = RND(), k = r < .4 ? 'sereno' : r < .6 ? 'nuvoloso' : r < .78 ? 'pioggia' : r < .91 ? 'nebbia' : 'temporale'; if (k !== G.wx.k) toast(WXMSG[k], '#a8c8e8'); G.wx = { k, t: (k === 'temporale' ? 70 : 120) + RND() * 180 }; }
  const W = WX[G.wx.k], k = Math.min(1, dt * .25);
  S.rainI = lerp(S.rainI || 0, W.rain || 0, k); S.fogI = lerp(S.fogI || 0, W.fog ? 1 : 0, Math.min(1, dt * .15)); S.cloudI = lerp(S.cloudI || 0, W.cl || 0, k);
  // pioggia attorno al giocatore
  const p = G.p, ri = S.inside ? 0 : Math.min(1, S.rainI), n = Math.floor(RAIN_N * Math.min(1, S.rainI / 1.6 + .2));
  rainM.visible = ri > .03 && !S.cave; rainM.material.opacity = .45 * ri;
  if (rainM.visible) {
    const wx2 = .25 + (W.storm ? .5 : 0);
    for (let i = 0; i < RAIN_N; i++) {
      const o = i * 6; if (i >= n) { rainPos[o + 1] = rainPos[o + 4] = -50; continue; }
      let x = rainPos[o], y = rainPos[o + 1], z = rainPos[o + 2];
      y -= dt * 24; x += dt * 24 * wx2 * .3;
      if (y < 0 || Math.abs(x - p.x) > 16 || Math.abs(z - p.z) > 16) { x = p.x + (Math.random() - .5) * 32; z = p.z + (Math.random() - .5) * 32; y = 10 + Math.random() * 8; }
      rainPos[o] = x; rainPos[o + 1] = y; rainPos[o + 2] = z; rainPos[o + 3] = x - wx2 * .3; rainPos[o + 4] = y + .7; rainPos[o + 5] = z;
    }
    rainGeo.attributes.position.needsUpdate = true;
    if (!S.inside) p.thi = Math.min(100, p.thi + dt * .2 * ri); // con la pioggia bevi un po'
  }
  // fulmini e tuoni
  S.flash = Math.max(0, (S.flash || 0) - dt * 3);
  if (W.storm) { S.boltT = (S.boltT || 6) - dt; if (S.boltT <= 0) { S.boltT = 5 + RND() * 12; S.flash = 1; const dl = .4 + RND() * 2.2; setTimeout(() => SFX.thunder && SFX.thunder(dl), dl * 1000); } }
  SFX.weather && SFX.weather(S.inside ? S.rainI * .35 : S.rainI, !!W.storm);
}
function wxLight() {
  const c = S.cloudI || 0, f = S.fogI || 0;
  sun.intensity *= 1 - .5 * Math.min(1, c); hemi.intensity *= 1 - .18 * Math.min(1, c);
  if (f > .01 || c > .01) { const grey = new T.Color('#a8b0ac').convertSRGBToLinear(); scene.fog.color.lerp(grey, f * .7 * (1 - nightW * .7)); scene.background.lerp(new T.Color('#a8b0ac'), f * .7 * (1 - nightW * .7)); scene.background.lerp(new T.Color('#8a948c'), Math.min(1, c) * .35 * (1 - nightW)); }
  scene.fog.near = lerp(scene.fog.near, 4, f * .85) * (1 - .15 * Math.min(1, S.rainI || 0)); scene.fog.far = lerp(scene.fog.far, 24, f * .85) * (1 - .12 * Math.min(1, S.rainI || 0));
  if (S.flash > 0) { hemi.intensity += S.flash * 2.2; }
}

/* ================= ANIMALI ================= */
const ans = [];
function legMesh(g, w, h, col, x, y, z) { const pv = new T.Group(); pv.position.set(x, y, z); const geo = merge([part(Bx(w, h, w), col, 0, -h / 2, 0), part(Bx(w * 1.15, h * .14, w * 1.2), '#2a1e14', 0, -h + h * .07, .01)]); const m = new T.Mesh(geo, VM); m.castShadow = true; pv.add(m); g.add(pv); return pv; }
function mkAnimal(k, male) {
  const g = new T.Group(), A = { g, legs: [], wings: [], k, male };
  if (ANM[k] && animalModel(A)) { Object.assign(A, { cervo: { hp: 30, sp: 1.3, run: 7.4, see: 15 }, cane: { hp: 26, sp: 2, run: 6.3, see: 26 }, mucca: { hp: 45, sp: .8, run: 3.6, see: 5 } }[k]); return A; }
  const body = ps => { const geo = merge(ps); const m = new T.Mesh(geo, VM); m.castShadow = true; g.add(m); return m; };
  if (k === 'cervo') {
    const c = '#a8743e', b = '#ecdcbc';
    A.body = body([part(Bx(.44, .48, 1.05), c, 0, .98, 0), part(Bx(.38, .14, .86), b, 0, .76, 0), part(Bx(.12, .18, .06), '#f6f2e8', 0, 1.1, -.55)]);
    const hd = new T.Group(); hd.position.set(0, 1.2, .45); g.add(hd); A.head = hd;
    const hp = [part(Bx(.22, .55, .24), c, 0, .2, .08, -.45), part(Bx(.22, .24, .44), c, 0, .48, .32), part(Bx(.14, .12, .1), '#2a1e14', 0, .44, .56), part(Bx(.06, .18, .1), c, -.13, .64, .2, 0, 0, .6), part(Bx(.06, .18, .1), c, .13, .64, .2, 0, 0, -.6), part(Bx(.05, .05, .05), '#111', -.12, .54, .42), part(Bx(.05, .05, .05), '#111', .12, .54, .42)];
    if (male) for (const s of [-1, 1]) hp.push(part(Cy(.025, .035, .42, 5), '#e0d0b0', s * .1, .78, .22, 0, 0, s * .35), part(Cy(.02, .025, .22, 5), '#e0d0b0', s * .2, .9, .3, .6, 0, s * .4), part(Cy(.02, .025, .2, 5), '#e0d0b0', s * .22, .95, .12, -.5, 0, s * .5));
    const hm = new T.Mesh(merge(hp), VM); hm.castShadow = true; hd.add(hm);
    for (const [x, z] of [[-.14, .38], [.14, .38], [-.14, -.38], [.14, -.38]]) A.legs.push(legMesh(g, .09, .76, '#8a5a2e', x, .78, z));
    A.hp = 30; A.sp = 1.3; A.run = 7.4; A.see = 15;
  } else if (k === 'coniglio') {
    const c = ['#a89880', '#8a7a68', '#c8b8a0'][(RND() * 3) | 0];
    A.body = body([part(new T.IcosahedronGeometry(.22, 1), c, 0, .24, 0, 0, 0, 0, 1, .85, 1.3), part(new T.IcosahedronGeometry(.14, 1), c, 0, .42, .26), part(Bx(.05, .24, .08), c, -.05, .62, .2, -.2, 0, .12), part(Bx(.05, .24, .08), c, .05, .62, .2, -.2, 0, -.12), part(new T.IcosahedronGeometry(.07, 0), '#f6f2ea', 0, .3, -.3), part(Bx(.03, .03, .03), '#111', -.08, .46, .37), part(Bx(.03, .03, .03), '#111', .08, .46, .37)]);
    A.hp = 8; A.sp = .8; A.run = 6.6; A.see = 8;
  } else if (k === 'corvo') {
    A.body = body([part(Bx(.14, .14, .34), '#1a1a20', 0, .16, 0), part(new T.IcosahedronGeometry(.085, 1), '#1a1a20', 0, .26, .17), part(Co(.03, .12, 5), '#3a3a3a', 0, .25, .28, PI / 2), part(Bx(.12, .03, .16), '#1a1a20', 0, .16, -.22, .2)]);
    for (const s of [-1, 1]) { const pv = new T.Group(); pv.position.set(s * .06, .2, 0); const m = new T.Mesh(merge([part(Bx(.34, .025, .18), '#24242a', s * .17, 0, 0)]), VM); pv.add(m); g.add(pv); A.wings.push(pv); }
    A.hp = 3; A.sp = .6; A.run = 9; A.see = 9;
  } else if (k === 'cane') {
    const c = ['#6a5a4a', '#4a4440', '#8a6a48'][(RND() * 3) | 0];
    A.body = body([part(Bx(.32, .34, .8), c, 0, .62, 0), part(Bx(.07, .07, .38), c, 0, .78, -.52, -.7)]);
    const hd = new T.Group(); hd.position.set(0, .78, .4); g.add(hd); A.head = hd;
    hd.add(new T.Mesh(merge([part(Bx(.26, .26, .3), c, 0, .08, .1), part(Bx(.15, .13, .22), '#3a302a', 0, .02, .32), part(Bx(.05, .05, .04), '#111', 0, .07, .44), part(Co(.065, .16, 4), c, -.09, .28, .08), part(Co(.065, .16, 4), c, .09, .28, .08)]), VM));
    const eyes = new T.Mesh(merge([part(Bx(.05, .04, .02), '#ffe040', -.07, .14, .25), part(Bx(.05, .04, .02), '#ffe040', .07, .14, .25)]), new T.MeshBasicMaterial({ vertexColors: true })); hd.add(eyes); A.eyes = eyes;
    for (const [x, z] of [[-.11, .28], [.11, .28], [-.11, -.28], [.11, -.28]]) A.legs.push(legMesh(g, .08, .46, c, x, .46, z));
    A.hp = 26; A.sp = 2; A.run = 6.3; A.see = 26;
  }
  return A;
}
function spawnAnimal(k, x, z, extra) {
  const male = k === 'cervo' && RND() < .35, A = mkAnimal(k, male);
  Object.assign(A, { isAn: 1, x, z, y: 0, rot: RND() * 6.28, state: k === 'corvo' ? 'peck' : 'idle', t: RND() * 3, ph: RND() * 6, hit: 0, cd: 0, tx: x, tz: z }, extra || {});
  A.g.position.set(x, 0, z); scene.add(A.g); ans.push(A); return A;
}
function removeAnimal(a) { scene.remove(a.g); if (!a.mix) a.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); else a.mix.mixer.stopAllAction(); const i = ans.indexOf(a); if (i >= 0) ans.splice(i, 1); }
function clearAnimals() { while (ans.length) removeAnimal(ans[0]); }
function animalHit(a, dmg) {
  a.hp -= dmg; a.hit = .2;
  if (a.hp <= 0) {
    const meat = a.k === 'cervo' ? 3 : a.k === 'mucca' ? 4 : a.k === 'coniglio' ? 1 : 0;
    if (meat) gain('carne', meat, a.x, a.z, 1.6); gainXP(a.k === 'cane' ? 8 : 4, a.x, a.z);
    if (a.k === 'cane') for (const o of ans) if (o.k === 'cane' && o !== a && Math.hypot(o.x - a.x, o.z - a.z) < 15 && RND() < .5) { o.state = 'flee'; o.t = 6; }
    a.dead = 1; removeAnimal(a); return;
  }
  if (a.k !== 'cane') { a.state = 'flee'; a.t = 6; } else { a.state = 'chase'; }
}
function flush(a) { // i corvi si alzano in volo e gracchiano: gli zombie sentono
  for (const o of ans) if (o.k === 'corvo' && o.state === 'peck' && Math.hypot(o.x - a.x, o.z - a.z) < 8) { o.state = 'fly'; o.t = 0; const ang = Math.atan2(o.x - G.p.x, o.z - G.p.z) + (RND() - .5); o.vx = Math.sin(ang) * o.run; o.vz = Math.cos(ang) * o.run; o.rot = ang; }
  SFX.caw && SFX.caw(Math.hypot(a.x - G.p.x, a.z - G.p.z), panOf(a)); noise(a.x, a.z, 16 * wxNoise(), false);
}
function animalSpawner() {
  const p = G.p, pcx = Math.round(p.x / CS), pcz = Math.round(p.z / CS), b = biomeOf(pcx, pcz), night = nightW > .5;
  const cnt = k => ans.filter(a => a.k === k).length;
  const spot = (r0, r1) => { for (let t = 0; t < 8; t++) { const a = RND() * 6.28, r = r0 + RND() * (r1 - r0), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (!blockedAt(x, z, .5) && !houseAt(x, z)) return [x, z]; } return null; };
  if (!night && b !== 'town' && b !== 'lake' && cnt('cervo') < 2 && RND() < .18) { const s = spot(30, 42); if (s) { const n = 1 + (RND() < .5 ? 1 : 0); for (let i = 0; i < n; i++) spawnAnimal('cervo', s[0] + (RND() - .5) * 4, s[1] + (RND() - .5) * 4); } }
  if (!night && b === 'field' && ANM.mucca && cnt('mucca') < 2 && RND() < .12) { const s = spot(26, 40); if (s) { const n = 1 + (RND() < .6 ? 1 : 0); for (let i = 0; i < n; i++) spawnAnimal('mucca', s[0] + (RND() - .5) * 4, s[1] + (RND() - .5) * 4); } }
  if (nightW < .7 && b !== 'town' && cnt('coniglio') < 3 && RND() < .25) { const s = spot(22, 36); if (s) spawnAnimal('coniglio', s[0], s[1]); }
  if (!night && cnt('corvo') === 0 && RND() < .12) { const s = spot(18, 32); if (s) { const n = 4 + ((RND() * 3) | 0); for (let i = 0; i < n; i++) spawnAnimal('corvo', s[0] + (RND() - .5) * 3, s[1] + (RND() - .5) * 3); } }
  if (night && b !== 'town' && cnt('cane') === 0 && !S.inside) { S.dogRoll = S.dogRoll || {}; const d = Math.floor(G.t / CYC); if (!S.dogRoll[d]) { S.dogRoll[d] = RND() < .45 ? 'si' : 'no'; } if (S.dogRoll[d] === 'si' && RND() < .05) { S.dogRoll[d] = 'fatto'; const s = spot(34, 42); if (s) { const n = 2 + ((RND() * 3) | 0); for (let i = 0; i < n; i++) spawnAnimal('cane', s[0] + (RND() - .5) * 3, s[1] + (RND() - .5) * 3, { state: 'prowl' }); toast('Ululati nel buio… un branco di cani selvatici', '#ff9a6a'); SFX.growl && SFX.growl(30, 0); } } }
}
function animalTick(dt) {
  const p = G.p, night = nightW > .5;
  S.anT = (S.anT || 0) - dt; if (S.anT <= 0) { S.anT = 2; animalSpawner(); }
  for (let i = ans.length - 1; i >= 0; i--) {
    const a = ans[i], dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); a.d = d; a.t -= dt; a.hit -= dt; a.cd -= dt;
    if (d > 75 || (a.k === 'cane' && !night && a.state !== 'chase' && d > 25)) { removeAnimal(a); continue; }
    const see = a.see * (S.sneak ? .45 : 1) * wxSight() * (a.k !== 'cane' && hasBook('caccia') ? .55 : 1);
    let sp = 0, tx = a.x, tz = a.z;
    if (a.k === 'corvo') {
      if (a.state === 'peck') { if (d < see || zs.some(z => Math.abs(z.x - a.x) < 3 && Math.abs(z.z - a.z) < 3)) flush(a); else if (a.t <= 0) { a.t = .5 + RND() * 2; a.rot += (RND() - .5) * 2; a.hop = .25; } a.hop = Math.max(0, (a.hop || 0) - dt); a.y = Math.sin((a.hop || 0) * 12.5) * .12; }
      else { a.t += dt; a.x += a.vx * dt; a.z += a.vz * dt; a.y = Math.min(9, a.t * 4); if (a.t > 9) { removeAnimal(a); continue; } }
      a.ph += dt * (a.state === 'fly' ? 22 : 0); a.wings.forEach((w, k) => w.rotation.z = a.state === 'fly' ? Math.sin(a.ph) * .9 * (k ? -1 : 1) : (k ? -.15 : .15));
      a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = a.rot; a.g.rotation.x = a.state === 'peck' && a.hop <= 0 ? Math.max(0, Math.sin(G.t * 6 + a.ph)) * .4 : 0; continue;
    }
    if (a.k === 'cane') {
      let fire = null; for (const f of flames) if (Math.hypot(f.x - a.x, f.z - a.z) < 7) fire = f;
      if (a.state === 'flee') { sp = a.run; tx = a.x + dx; tz = a.z + dz; if (a.t <= 0) a.state = night ? 'prowl' : 'leave'; }
      else if (fire) { sp = a.run * .7; tx = a.x + (a.x - fire.x); tz = a.z + (a.z - fire.z); a.state = 'prowl'; }
      else if (a.state === 'chase' || (night && d < see && !S.dead)) {
        if (a.state !== 'chase') { a.state = 'chase'; SFX.growl && SFX.growl(d, panOf(a)); }
        sp = d < 1.3 ? 0 : a.run; tx = p.x; tz = p.z;
        if (d < 1.5 && a.cd <= 0 && !S.dead && !(S.inv > 0)) { a.cd = 1.1; a.bite = .3; const dmg = Math.round(7 * takenMul()); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); }
        if (d > 40) a.state = 'prowl';
      } else if (a.state === 'leave') { sp = a.run * .6; tx = a.x + dx; tz = a.z + dz; }
      else { if (a.t <= 0) { a.t = 2 + RND() * 3; a.tx = a.x + (RND() - .5) * 14 - dx * .15; a.tz = a.z + (RND() - .5) * 14 - dz * .15; } sp = a.sp; tx = a.tx; tz = a.tz; }
      if (a.eyes) a.eyes.visible = nightW > .4;
    } else {
      const fear = d < see || a.hit > 0 || zs.some(z => Math.hypot(z.x - a.x, z.z - a.z) < 5);
      if (fear && a.state !== 'flee') { a.state = 'flee'; a.t = 5 + RND() * 3; a.zig = 0; }
      if (a.state === 'flee') { sp = a.run; const zz = a.k === 'coniglio' ? Math.sin(G.t * 5 + a.ph) * .8 : 0; tx = a.x + dx / (d || 1) * 5 + dz / (d || 1) * zz * 5; tz = a.z + dz / (d || 1) * 5 - dx / (d || 1) * zz * 5; if (a.t <= 0 && d > see) a.state = 'idle'; }
      else if (a.state === 'idle') { if (a.t <= 0) { a.state = 'walk'; a.t = 2 + RND() * 4; a.tx = a.x + (RND() - .5) * 10; a.tz = a.z + (RND() - .5) * 10; } }
      else { sp = a.sp; tx = a.tx; tz = a.tz; if (a.t <= 0 || Math.hypot(tx - a.x, tz - a.z) < .4) { a.state = 'idle'; a.t = 2 + RND() * 5; } }
    }
    if (sp > 0) { const vx = tx - a.x, vz = tz - a.z, vd = Math.hypot(vx, vz); if (vd > .15) { a.x += vx / vd * sp * dt; a.z += vz / vd * sp * dt; a.rot += angDiff(Math.atan2(vx, vz), a.rot) * Math.min(1, dt * 9); } collide(a, .3, true); }
    // animazione
    a.ph += dt * (sp > 0 ? sp * 2.6 : 0);
    const sw = sp > 0 ? Math.sin(a.ph) * Math.min(.9, .25 + sp * .1) : 0;
    if (a.legs.length) { a.legs[0].rotation.x = sw; a.legs[3].rotation.x = sw; a.legs[1].rotation.x = -sw; a.legs[2].rotation.x = -sw; }
    if (a.k === 'coniglio') a.y = sp > 0 ? Math.abs(Math.sin(a.ph * .8)) * .35 : 0; else a.y = sp > 4 ? Math.abs(Math.sin(a.ph)) * .08 : 0;
    if (a.head) a.head.rotation.x = a.k === 'cervo' && a.state === 'idle' ? .9 + Math.sin(G.t * 2 + a.ph) * .1 : a.bite > 0 ? .3 : 0;
    a.bite = Math.max(0, (a.bite || 0) - dt);
    if (a.mix) { a.y = 0; animalAnim(a, a.bite > 0 ? (a.k === 'cane' ? 'Attack' : 'Attack_Headbutt') : sp > 3.2 ? 'Gallop' : sp > 0 ? 'Walk' : a.k !== 'cane' && Math.sin(G.t * .35 + a.ph * 3) > -.2 ? 'Eating' : 'Idle', dt); }
    a.g.position.set(a.x, a.y + (a.hit > 0 ? .08 : 0), a.z); a.g.rotation.y = a.rot;
  }
}
/* --- cucinare la carne al fuoco --- */
function nearFlame(r) { const p = G.p; return flames.some(f => Math.hypot(f.x - p.x, f.z - p.z) < r); }
function cookMeat() {
  let tot = 0; for (const [raw, ck] of [['carne', 'carnecotta'], ['pesce', 'pescecotto']]) { const n = count(raw); if (!n) continue; take(raw, n); const left = addItem(ck, n); if (left) { addItem(raw, left); toast('Zaino pieno: cotto solo una parte', '#ffd36a'); } tot += n - (left || 0); }
  if (!tot) return; SFX.craft(); toast('Hai cucinato ' + tot + (tot > 1 ? ' pezzi' : ' pezzo'), '#9fd67a'); gainXP(2, G.p.x, G.p.z); hotSig = '';
}
function lifeTick(dt) { wxTick(dt); animalTick(dt); }
