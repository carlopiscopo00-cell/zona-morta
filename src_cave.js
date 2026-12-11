
/* ================= GROTTE: sotto terra, al buio, con casse rare, vene di ferro e zombie ================= */
LOOT.cave = { n: 'Cassa rossa della grotta', empty: 0, t: [['pompa', 1, 1, .06], ['cecchino', 1, 1, .03], ['lingotto', 1, 2, .5], ['metallo', 2, 4, .6], ['munizioni', 3, 8, .45], ['medkit', 1, 1, .35], ['pile', 1, 2, .3], ['torcia', 1, 3, .4], ['pistola', 1, 1, .08], ['fucile', 1, 1, .04], ['giubbotto', 1, 1, .06], ['elmetto', 1, 1, .08]] };
CRATE_OF.cave = 'r'; BOOKLOOT.cave = [['fabbro', .08], ['scasso', .05], ['caccia', .04]];
const CAVE_BASE = 1300, CELL = 4, CN = 8;
const caveAt = (cx, cz) => { if (DUNG_AT.has(cx + ',' + cz)) return true; if (ATLAS.wet(cx, cz) || FACT_AT.has(cx + ',' + cz) || Math.hypot(cx, cz) < 1.5 || biomeOf(cx, cz) === 'town' || biomeOf(cx, cz) === 'lake') return false; return ((hi(cx, cz, G.seed + 717) >>> 0) % 100) < 11; };
// ingresso in superficie: rocce grandi attorno a un buco nero
function caveEntrance(ch, x, z, rot) {
  const b = buckets(), R = rng(hi(ch.cx, ch.cz, 55)), s = Math.sin(rot), c = Math.cos(rot), L = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32, rr = 1 + R() * .7, [px, pz] = L(Math.sin(a) * 2.6, -Math.cos(a) * 1.4 - .6), v = (R() * 30) | 0; b.add('vm', part(new T.DodecahedronGeometry(rr, 0), `rgb(${96 + v},${90 + v},${82 + v})`, px, rr * .55 + (i > 2 && i < 6 ? 1.2 : 0), pz, R(), R() * 6, R(), 1.1, .9, 1)); }
  { const [px, pz] = L(0, -1.1); b.add('vm', part(new T.DodecahedronGeometry(2.1, 0), '#6e665c', px, 1.7, pz, .3, rot, .2, 1.4, .8, 1)); }
  const hole = new T.Mesh(new T.CircleGeometry(1.15, 10, 0, PI), new T.MeshBasicMaterial({ color: '#050403', side: T.DoubleSide })); const [hx, hz] = L(0, .15); hole.position.set(hx, .02, hz); hole.rotation.y = rot; hole.scale.set(1, 1.45, 1); ch.group.add(hole); ch.disp.push(hole.geometry);
  { const [px, pz] = L(0, .35); b.add('vm', part(Bx(2.6, .06, 1.2), '#2a241e', px, .03, pz, 0, rot)); }
  ch.group.add(bucketGroup(b, ch));
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32, [px, pz] = L(Math.sin(a) * 2.6, -Math.cos(a) * 1.4 - .6); ch.col.push({ t: 'c', x: px, z: pz, r: 1 }); }
  const DG = DUNG_AT.get(ch.cx + ',' + ch.cz), [ix, iz] = L(0, .9), id = DG ? DG.id : 'cv' + ch.cx + ',' + ch.cz;
  if (DG) { const [sx, sz] = L(2.6, 1.6); genDungeonSign(ch, DG, sx, sz); }
  ch.ints.push({ k: 'cave', x: ix, z: iz, r: .6, id, ex: ix + s * 1.2, ez: iz + c * 1.2 });
  ch.caveE = { x, z, id };
}
// pianta della grotta: un cammino casuale su una griglia 8x8 di caselle da 4 m, con qualche sala più larga
function caveLayout(id, lvl = 1) {
  const R = rng(hi(id.length + lvl * 101, [...id].reduce((a, ch2) => a * 31 + ch2.charCodeAt(0) | 0, 7), G.seed + 9)), open = new Set(), K = (i, j) => i + ',' + j;
  let i = 1, j = 3; open.add(K(i, j)); const path = [[i, j]];
  for (let n = 0; n < (lvl > 1 ? 44 : 34); n++) { const d = [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 0]][(R() * 5) | 0]; const ni = Math.max(1, Math.min(CN - 2, i + d[0])), nj = Math.max(1, Math.min(CN - 2, j + d[1])); i = ni; j = nj; open.add(K(i, j)); path.push([i, j]); }
  for (let k = 0; k < 3; k++) { const [a, b2] = path[(R() * path.length) | 0]; for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const ni = Math.min(CN - 2, a + di), nj = Math.min(CN - 2, b2 + dj); open.add(K(ni, nj)); } }
  return { open, start: [1, 3], R };
}
function buildCave(id, lvl = 1) {
  const idx = (hi([...id].reduce((a, ch2) => a * 31 + ch2.charCodeAt(0) | 0, 3), 1, 1) >>> 0) % 300, cx = CAVE_BASE + idx * 2, cz = CAVE_BASE + (lvl - 1) * 2, ox = cx * CS, oz = cz * CS, pre = lvl > 1 ? id + '/L' + lvl : id;
  const key = cx + ',' + cz; if (chunks.has(key)) return chunks.get(key);
  const ch = { cx, cz, ox, oz, biome: 'cave', cave: id, lvl, res: [], conts: [], cars: [], houses: [], col: [], water: null, group: Object.assign(new T.Group(), { userData: { chunkGroup: 1 } }), disp: [], zsp: true, ints: [], hide: [], smokes: [], flames: [], blink: [], walk: [], picks: [] };
  scene.add(ch.group); chunks.set(key, ch);
  const L = caveLayout(id, lvl), R = L.R, cpos = (i, j) => [ox - CS / 2 + CELL / 2 + i * CELL, oz - CS / 2 + CELL / 2 + j * CELL], isO = (i, j) => L.open.has(i + ',' + j);
  ch.caveCells = [...L.open].map(s2 => s2.split(',').map(Number));
  const fg = new T.PlaneGeometry(CS, CS); fg.rotateX(-PI / 2); fg.translate(ox, 0, oz); { const p = fg.attributes.position, uv = fg.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / 4, p.getZ(k) / 4); }
  const floor = new T.Mesh(fg, new T.MeshToonMaterial({ color: '#4a4038', gradientMap: GRAD, map: PTEX.concrete })); floor.receiveShadow = true; ch.group.add(floor); ch.disp.push(fg);
  const b = buckets();
  for (let i = 0; i < CN; i++) for (let j = 0; j < CN; j++) { if (isO(i, j)) continue; let edge = false; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (isO(i + di, j + dj)) edge = true; if (!edge) continue;
    const [x, z] = cpos(i, j); ch.col.push({ t: 'b', x, z, hw: CELL / 2, hd: CELL / 2 });
    for (let k = 0; k < 3; k++) { const v = (R() * 26) | 0, rr = 1.5 + R() * .8; b.add('vm', part(new T.DodecahedronGeometry(rr, 0), `rgb(${62 + v},${56 + v},${50 + v})`, x + (R() - .5) * 1.6, rr * .25, z + (R() - .5) * 1.6, R() * .3, R() * 6, R() * .3, 1.2, .85 + R() * .35, 1.2)); } }
  // massi e stalagmiti nelle gallerie, solo decorazione
  for (const [i, j] of ch.caveCells) { if (R() < .35) { const [x, z] = cpos(i, j), v = (R() * 20) | 0; b.add('vm', part(new T.ConeGeometry(.25 + R() * .2, .8 + R() * .9, 5), `rgb(${90 + v},${84 + v},${74 + v})`, x + (R() - .5) * 2.6, .5, z + (R() - .5) * 2.6)); } }
  ch.group.add(bucketGroup(b, ch));
  // torce alle pareti
  const cells = ch.caveCells.slice().sort(() => R() - .5);
  for (const [i, j] of cells.slice(0, lvl > 1 ? 4 : 6)) { const [x, z] = cpos(i, j); caveTorch(ch, x + (R() - .5) * 1.5, z + (R() - .5) * 1.5); }
  // casse: rosse rare e verdi grandi, lontano dall'ingresso
  const far = ch.caveCells.filter(([i, j]) => Math.abs(i - L.start[0]) + Math.abs(j - L.start[1]) > 3).sort(() => R() - .5);
  far.slice(0, lvl > 1 ? 5 : 4).forEach(([i, j], n) => { const [x, z] = cpos(i, j), cid = pre + '/c' + n, red = n < (lvl > 1 ? 4 : 3), px = x + (R() - .5) * 1.2, pz = z + (R() - .5) * 1.2; ch.conts.push({ id: cid, k: red ? 'cave' : 'cg', x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, red ? 'r' : 'g', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); });
  // vene di ferro: si scavano col piccone
  far.slice(lvl > 1 ? 5 : 4, lvl > 1 ? 11 : 8).forEach(([i, j], n) => { const [x, z] = cpos(i, j), oid = pre + '/o' + n; if (G.taken[oid] != null && G.t - G.taken[oid] < CYC * 3) return; const px = x + (R() - .5) * 1.4, pz = z + (R() - .5) * 1.4, g2 = oreMesh(); g2.position.set(px, 0, pz); g2.rotation.y = R() * 6; ch.group.add(g2); const it = { k: 'ore', x: px, z: pz, r: .7, id: oid, hp: 3, mesh: g2 }; ch.ints.push(it); ch.col.push({ t: 'c', x: px, z: pz, r: .65, ore: it }); });
  const [sx, sz] = cpos(L.start[0], L.start[1]); ch.caveStart = { x: sx, z: sz };
  ch.ints.push({ k: lvl > 1 ? 'caveup' : 'caveexit', x: sx - 1.4, z: sz, r: .5 });
  // livello 1: un pozzo con la scala porta più giù, dove è più buio e il bottino è migliore
  if (lvl === 1) { const dn = ch.caveCells.slice().sort((a, b) => (Math.abs(b[0] - L.start[0]) + Math.abs(b[1] - L.start[1])) - (Math.abs(a[0] - L.start[0]) + Math.abs(a[1] - L.start[1])))[0], [dx, dz] = cpos(dn[0], dn[1]);
    const pit = new T.Mesh(new T.CircleGeometry(1.1, 16), new T.MeshBasicMaterial({ color: '#040302' })); pit.rotation.x = -PI / 2; pit.position.set(dx, .03, dz); ch.group.add(pit); ch.disp.push(pit.geometry);
    const lb = buckets(); for (const sx2 of [-.3, .3]) lb.add('vm', part(Bx(.07, 1.6, .07), '#6b4a26', dx + sx2, .6, dz - .7, -.35)); for (let k = 0; k < 5; k++) lb.add('vm', part(Bx(.6, .05, .06), '#8a6232', dx, .1 + k * .32, dz - .62 + k * .11)); ch.group.add(bucketGroup(lb, ch));
    ch.ints.push({ k: 'cavedown', x: dx, z: dz, r: 1.1 }); ch.downAt = { x: dx, z: dz }; }
  { const g2 = new T.Mesh(new T.PlaneGeometry(1.6, 2.6), new T.MeshBasicMaterial({ color: '#d8e8f0', transparent: true, opacity: .55, depthWrite: false })); g2.position.set(sx - 1.95, 1.3, sz); g2.rotation.y = PI / 2; ch.group.add(g2); ch.disp.push(g2.geometry); }
  ch.far = far;
  return ch;
}
const ORE_GEO = (() => { const P = [part(new T.DodecahedronGeometry(.75, 0), '#5e5850', 0, .5, 0, .3, .2, 0, 1.2, .9, 1)]; for (let k = 0; k < 7; k++) { const a = k * .9; P.push(part(new T.DodecahedronGeometry(.13, 0), k % 2 ? '#d88a4a' : '#c9b8a0', Math.cos(a) * .62, .35 + (k % 3) * .22, Math.sin(a) * .55)); } return merge(P); })();
const oreMesh = () => { const m = new T.Mesh(ORE_GEO, VM); m.castShadow = true; return m; };
function caveTorch(ch, x, z) {
  const m = new T.Mesh(BUILD_GEO.torcia, VM); m.position.set(x, 0, z); ch.group.add(m);
  const o = { x, z, small: 1, fl: [] };
  for (let i = 0; i < 6; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: FIRE_TEX, color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 6 + Math.random() * .2, ox: (Math.random() - .5) * .08, oz: (Math.random() - .5) * .08 }; ch.group.add(sp); o.fl.push(sp); }
  flames.push(o); ch.flames.push(o);
}
function enterCave(it, lvl = 1, back) {
  const ch = buildCave(it.id, lvl); G.cave = { id: it.id, rx: it.ex, rz: it.ez, lvl }; S.cave = ch; S.inside = null;
  for (const [k, c2] of chunks) if (c2 !== ch) dropChunk(k, c2);
  while (zs.length) killZombie(zs[0], false);
  if (back && ch.downAt) { G.p.x = ch.downAt.x + 1.6; G.p.z = ch.downAt.z; } else { G.p.x = ch.caveStart.x; G.p.z = ch.caveStart.z; } G.p.rot = PI / 2; S.yaw = G.p.rot + PI;
  for (const n of npcs) if (n.follow) { n.x = G.p.x - 1 - RND(); n.z = G.p.z + (RND() - .5) * 2; }
  // zombie nelle sale lontane, uno grosso in fondo
  const cand = ch.far.slice(0, 8); cand.forEach(([i, j], n) => { const x = ch.ox - CS / 2 + CELL / 2 + i * CELL, z = ch.oz - CS / 2 + CELL / 2 + j * CELL; spawnZombie(x + (RND() - .5), z + (RND() - .5), 'idle', n === 0 || (lvl > 1 && n === 4) ? 'brute' : n % 3 === 1 ? 'crawler' : 'normal'); });
  if (lvl > 1) { const ex = ch.far.slice(8, 11); ex.forEach(([i, j]) => spawnZombie(ch.ox - CS / 2 + CELL / 2 + i * CELL, ch.oz - CS / 2 + CELL / 2 + j * CELL, 'idle', 'normal')); }
  const DG = ATLAS.DUNG.find(d => d.id === it.id); if (DG) { const ex = ch.far.slice(11, 11 + DG.st * 2); ex.forEach(([i, j], n) => spawnZombie(ch.ox - CS / 2 + CELL / 2 + i * CELL, ch.oz - CS / 2 + CELL / 2 + j * CELL, 'idle', DG.st >= 4 && n === 0 ? 'brute' : 'normal')); G.dgV = G.dgV || {}; if (!G.dgV[DG.id] && lvl === 1) { G.dgV[DG.id] = 1; gainXP(15 * DG.st, G.p.x, G.p.z); } toast('💀 ' + DG.n + ' ' + '★'.repeat(DG.st) + (lvl > 1 ? ' · livello 2' : ''), '#ff8a6a'); save(); return; }
  SFX.door && SFX.door(); toast(lvl > 1 ? 'Livello 2: più buio, più zombie, bottino migliore' : back ? 'Di nuovo al primo livello' : 'Sei sotto terra. Tieni la torcia accesa e non fare rumore.', '#ffd36a');
  if (!G.tipCave) { G.tipCave = 1; tipNote('Grotte: casse rosse rare e vene di ferro da scavare col piccone. L\'uscita è la luce da dove sei entrato.', '#ffd36a'); }
  save();
}
function caveLevel(d) { const c = G.cave; if (!c) return; const nl = Math.max(1, (c.lvl || 1) + d); for (const [k, c2] of chunks) dropChunk(k, c2); while (zs.length) killZombie(zs[0], false); enterCave({ id: c.id, ex: c.rx, ez: c.rz }, nl, d < 0); }
function exitCave() {
  if (!G.cave) return; const c = G.cave; G.cave = null; S.cave = null;
  for (const [k, c2] of chunks) dropChunk(k, c2); while (zs.length) killZombie(zs[0], false);
  G.p.x = c.rx; G.p.z = c.rz; updateChunks();
  for (const n of npcs) if (n.follow) { n.x = G.p.x - 1 - RND(); n.z = G.p.z - 1 - RND(); }
  toast('Di nuovo all\'aria aperta', '#9fd67a'); save();
}
function mineOre(it) {
  const w = G.eq.mano && IT[G.eq.mano.id]; if (!w || w.tool !== 'pick') { toast('Serve un piccone per il ferro', '#ffb050'); S.cd = .8; return; }
  SFX.stone(); FX.burst(it.x, .7, it.z, '#d88a4a', 6, 2.4, 2.2); S.cd = .6; const n = G.eq.mano.id === 'picconef' ? 3 : 2; gain('metallo', n, it.x, it.z, 1.5); gainXP(2); wear && wear(); noise(G.p.x, G.p.z, 8, true);
  if (--it.hp <= 0) { G.taken[it.id] = G.t; it.mesh.visible = false; const ch = S.cave; if (ch) { ch.ints.splice(ch.ints.indexOf(it), 1); const ci = ch.col.findIndex(q => q.ore === it); if (ci >= 0) ch.col.splice(ci, 1); } floater(it.x, 1.4, it.z, 'vena esaurita', '#a89f8a'); }
}
