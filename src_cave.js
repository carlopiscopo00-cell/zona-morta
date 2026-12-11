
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
  if (DG && DG.id === 'dg4' && PROPS['w_ship-small']) { const [sx, sz] = L(-7, -2), g = propInst('w_ship-small', 5); if (g) { g.position.set(sx, -.4, sz); g.rotation.set(.18, rot + 1.2, .25); ch.group.add(g); ch.col.push({ t: 'c', x: sx, z: sz, r: 4 }); } }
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
  const DTc = DTHEME[id]; const walls = bucketGroup(b, ch); ch.group.add(walls); if (DTc && buildKitDungeon(ch, L, DTc, cpos, isO, R)) walls.visible = false;
  // torce alle pareti
  const cells = ch.caveCells.slice().sort(() => R() - .5);
  for (const [i, j] of cells.slice(0, lvl > 1 ? 4 : 6)) { const [x, z] = cpos(i, j); caveTorch(ch, x + (R() - .5) * 1.5, z + (R() - .5) * 1.5); }
  // casse: rosse rare e verdi grandi, lontano dall'ingresso
  const far = ch.caveCells.filter(([i, j]) => Math.abs(i - L.start[0]) + Math.abs(j - L.start[1]) > 3).sort(() => R() - .5);
  far.slice(0, lvl > 1 ? 5 : 4).forEach(([i, j], n) => { const [x, z] = cpos(i, j), cid = pre + '/c' + n, red = n < (lvl > 1 ? 4 : 3), px = x + (R() - .5) * 1.2, pz = z + (R() - .5) * 1.2; ch.conts.push({ id: cid, k: red ? 'cave' : 'cg', x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, red ? 'r' : 'g', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); });
  if (ch.theme && ch.theme.loot) { const [i, j] = far[far.length - 1] || L.start, [x, z] = cpos(i, j), cid = pre + '/t', px = x + .8, pz = z + .8; ch.conts.push({ id: cid, k: ch.theme.loot, x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, 'r', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); }
  { const qi = lvl === 1 && sagaItemFor(id); if (qi) { const [i, j] = far[1] || L.start, [x, z] = cpos(i, j), cid = pre + '/q_' + qi, px = x - .8, pz = z - .6; ch.conts.push({ id: cid, k: 'cave', qItem: qi, x: px, z: pz, ix: px, iz: pz, crate: placeCrate(ch.group, px, pz, R() * 6, 'r', cid) }); ch.col.push({ t: 'c', x: px, z: pz, r: .45 }); } }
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
/* ================= DUNGEON A TEMA =================
   stessa pianta delle grotte (caselle da 4 m), ma con i corridoi del kit, un colore per posto, arredi e una cassa a tema */
const DTHEME = {
  dg1: { kit: 'dk', tint: '#a4a8aa', fog: [.05, .06, .07], deco: ['q_Pipes', 'ar_barrel', 't_ExplodingBarrel', 'gen'], loot: 'ferramenta', txt: 'Le gallerie di servizio della diga: cemento, tubi e acqua che gocciola.' },
  dg2: { kit: 'dk', tint: '#eef0ee', fog: [.07, .08, .08], deco: ['bedH', 'bedH', 'shelfM', 'q_TrashBag_1'], loot: 'farmacia', txt: 'Corsie dell\'ospedale. Le barelle sono ancora rifatte.' },
  dg3: { kit: 'dk', tint: '#e6d8c0', fog: [.07, .06, .05], deco: ['shelfM', 'shelfM', 'q_PlasticBarrier', 'q_TrashBag_2', 'q_Couch'], loot: 'super', txt: 'Il magazzino sotto il centro commerciale. Scaffali rovesciati ovunque.' },
  dg4: { kit: 'dk', tint: '#9a7a62', fog: [.06, .05, .04], deco: ['ar_barrel', 'q_Container_Red', 'b_rope_bundle_A', 'q_Pallet'], loot: 'benzina', txt: 'La stiva della nave arenata. Il metallo geme a ogni onda.' },
  dg5: { kit: 'dk', tint: '#dfe8ee', fog: [.04, .07, .06], deco: ['deskL', 'deskL', 'shelfM', 't_Container_Small'], loot: 'farmacia', txt: 'Laboratorio Kronos. Luci al neon, provette rotte… e qualcosa che si muove nelle vasche.' },
  dg6: { kit: 'dk', stone: 1, tint: '#9c9c98', fog: [.05, .05, .05], deco: ['bars', 'bars', 'bench', 'ar_sleeping_bag'], loot: 'polizia', txt: 'Il braccio di massima sicurezza della prigione di Valcupa.' },
  dg7: { kit: 'ck', tint: '#a89482', fog: [.06, .04, .02], deco: ['rails', 'q_Pallet', 'b_bucket_metal', 'b_lantern'], loot: 'ferramenta', ore: 2, txt: 'La Miniera del Lupo. Le vene di ferro qui sono ricche.' },
  dg8: { kit: 'dk', tint: '#8a9270', fog: [.04, .05, .03], deco: ['t_SackTrench_Small', 'q_Container_Green', 't_GasCan', 'ar_barrel'], loot: 'militare', txt: 'Bunker della Base Echo. Porte blindate e armadietti dell\'esercito.' },
  dg9: { kit: 'dk', stone: 1, tint: '#8a6a4a', fog: [.04, .05, .03], deco: ['q_Couch', 'bench', 'table', 'b_journal_closed'], loot: 'credenza', txt: 'Le cantine della villa nella palude. Odore di muffa e di qualcos\'altro.' },
  dg10: { kit: 'ck', tint: '#a4a4a8', fog: [.04, .04, .05], deco: ['rails', 'q_TrafficCone_1', 'ar_tire', 't_Debris_Pile'], loot: 'auto', txt: 'La galleria ferroviaria. Un treno è fermo qui da mesi.' },
  dg11: { kit: 'dk', tint: '#d8d0c0', fog: [.05, .06, .08], deco: ['b_rope_bundle_A', 'b_lantern', 'ar_barrel'], loot: 'barca', txt: 'Le scale a chiocciola del faro, giù fino alla scogliera.' },
  dg12: { kit: 'dk', stone: 1, tint: '#b0705a', fog: [.06, .03, .03], deco: ['wineB', 'wineB', 'table', 'b_bucket_metal'], loot: 'frigo', txt: 'La cantina dei vigneti. Botti a perdita d\'occhio.' },
  dg13: { kit: 'dk', tint: '#76767a', fog: [.05, .04, .04], deco: ['ar_tire', 'q_Wheels_Stack', 't_GasCan', 'carS'], loot: 'benzina', txt: 'I box sotto l\'autodromo. È qui che i Corvi nascondono le auto.' },
  dg14: { kit: 'dk', stone: 1, tint: '#76668a', fog: [.04, .02, .05], deco: ['pew', 'pew', 'candle', 'candle'], loot: 'chiesa', txt: 'La cripta della Cattedrale della Cenere. Candele accese: qualcuno è stato qui da poco.' },
  dg15: { kit: 'dk', tint: '#a88058', fog: [.06, .07, .08], deco: ['bench', 'table', 'b_lantern', 'ar_sleeping_bag'], loot: 'campeggio', txt: 'I sotterranei della stazione sciistica. Fa un freddo cane.' },
  dg16: { kit: 'dk', tint: '#7a8088', fog: [.03, .05, .06], deco: ['gen', 'gen', 'q_Pipes', 't_ExplodingBarrel'], loot: 'ferramenta', txt: 'La sala turbine della centrale elettrica. Le macchine ronzano ancora.' } };
const KIT_BASE = { corridor: [[1, 0], [-1, 0]], 'corridor-end': [[1, 0]], 'corridor-corner': [[1, 0], [0, -1]], 'corridor-junction': [[0, -1], [1, 0], [-1, 0]], 'corridor-intersection': [[1, 0], [-1, 0], [0, 1], [0, -1]] };
const rotD = ([x, z], k) => { let a = x, b = z; for (let i = 0; i < k; i++) [a, b] = [b, -a]; return [Math.round(a), Math.round(b)]; };
function kitPiece(open) { const want = open.map(d => d.join()).sort().join('|'); for (const n in KIT_BASE) for (let k = 0; k < 4; k++) { const got = KIT_BASE[n].map(d => rotD(d, k).join()).sort().join('|'); if (got === want) return [n, k]; } return ['corridor-intersection', 0]; }
const KIT_MATS = {};
function kitMat(src, tint, flat) { const k = src.uuid + tint + (flat ? 'f' : ''); if (!KIT_MATS[k]) { const m = src.clone(); m.color = new T.Color(tint); if (flat) m.map = null; KIT_MATS[k] = m; } return KIT_MATS[k]; }
function decoProc(n, b, x, z, ry, R) {
  const P = (geo, c, px, py, pz) => { const s2 = Math.sin(ry), c2 = Math.cos(ry); b.add('vm', part(geo, c, x + px * c2 + pz * s2, py, z - px * s2 + pz * c2, 0, ry)); };
  if (n === 'bedH') { P(Bx(.9, .12, 2), '#8a9096', 0, .55, 0); P(Bx(.85, .18, 1.9), '#f4f4f0', 0, .7, 0); P(Bx(.8, .12, .4), '#dfe8f0', 0, .85, -.7); for (const [a, c] of [[-.4, -.9], [.4, -.9], [-.4, .9], [.4, .9]]) P(Bx(.06, .55, .06), '#6a7076', a, .27, c); return .9; }
  if (n === 'shelfM') { for (const y of [.1, .7, 1.3, 1.9]) P(Bx(1.8, .05, .55), '#8a9096', 0, y, 0); for (const a of [-.88, .88]) P(Bx(.06, 2.1, .55), '#6a7076', a, 1.05, 0); for (let k = 0; k < 5; k++) P(Bx(.3, .28, .3), ['#c89a5a', '#a87a4a', '#d8c8a0'][k % 3], -.6 + k * .3 + R() * .1, .29 + ((k * 7) % 3) * .6, (R() - .5) * .1); return 1.1; }
  if (n === 'deskL') { P(Bx(1.8, .08, .8), '#e8ecf0', 0, .9, 0); for (const a of [-.8, .8]) P(Bx(.08, .9, .7), '#9aa4ae', a, .45, 0); for (let k = 0; k < 5; k++) P(Cy(.05, .05, .25, 6), ['#6ad0a0', '#ff6a8a', '#6ab0ff'][k % 3], -.6 + k * .3, 1.06, (R() - .5) * .3); P(Bx(.5, .35, .05), '#2a3a4a', .3, 1.15, -.3); return 1; }
  if (n === 'bench' || n === 'pew') { const L2 = n === 'pew' ? 2.4 : 1.6; P(Bx(L2, .08, .45), '#7a5a3a', 0, .45, 0); for (const a of [-L2 / 2 + .1, L2 / 2 - .1]) P(Bx(.08, .45, .4), '#5a3e24', a, .22, 0); if (n === 'pew') P(Bx(L2, .5, .06), '#6a4a2a', 0, .8, .22); return L2 / 2; }
  if (n === 'table') { P(Bx(1.4, .08, .9), '#8a6232', 0, .78, 0); for (const [a, c] of [[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]]) P(Bx(.08, .78, .08), '#5a3e24', a, .39, c); return .8; }
  if (n === 'wineB') { for (const [a, c, y] of [[-.55, 0, .45], [.55, 0, .45], [0, 0, 1.25]]) { const s2 = Math.sin(ry), c2 = Math.cos(ry); b.add('vm', part(Cy(.42, .42, 1.1, 10), '#7a4a28', x + a * c2, y, z - a * s2, PI / 2, ry)); b.add('vm', part(Cy(.44, .44, .08, 10), '#3a3430', x + a * c2, y, z - a * s2, PI / 2, ry)); } return 1.1; }
  if (n === 'gen') { P(Bx(1.6, 1.3, 1), '#5a6a5a', 0, .65, 0); P(Cy(.35, .35, 1.1, 10), '#6a6e66', 0, 1.45, 0); P(Bx(.3, .3, 1.3), '#c8a040', .6, 1, 0); return 1; }
  if (n === 'rails') { for (const a of [-.55, .55]) P(Bx(.08, .08, 3.6), '#6a625a', a, .04, 0); for (let k = 0; k < 6; k++) P(Bx(1.5, .06, .2), '#5a4632', 0, .02, -1.5 + k * .6); return 0; }
  if (n === 'candle') { for (let k = 0; k < 5; k++) P(Cy(.05, .05, .3 + R() * .3, 6), '#ece4d0', (R() - .5) * .6, .2, (R() - .5) * .6); return .4; }
  if (n === 'carS') return -1;
  return null;
}
function buildKitDungeon(ch, L, DT, cpos, isO, R) {
  const kit = DT.kit; if (!PROPS[kit + '_corridor']) return false;
  ch.group.children.filter(o => o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry').forEach(o => { o.position.y = -.04; o.material = o.material.clone(); o.material.color = new T.Color(DT.tint).multiplyScalar(.45); o.material.map = null; });
  for (const [i, j] of ch.caveCells) { const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, c]) => isO(i + a, j + c)); if (!open.length) continue; const [n, k] = kitPiece(open), pm = propInst(kit + '_' + n, 4); if (!pm) continue; const [x, z] = cpos(i, j);
    pm.position.set(x, 0, z); pm.rotation.y = k * PI / 2; pm.scale.y = .58; pm.traverse(o => { if (o.isMesh) { o.material = kitMat(o.material, DT.tint, DT.kit === 'dk' && !DT.stone); o.receiveShadow = true; } }); ch.group.add(pm); }
  // le pareti del kit sono dentro la casella: le collisioni si allargano un po'
  for (const c of ch.col) if (c.t === 'b' && c.hw === CELL / 2) { c.hw += .35; c.hd += .35; }
  // arredi a tema contro le pareti, lontano dall'ingresso
  const b = buckets(), spots = ch.caveCells.filter(([i, j]) => Math.abs(i - L.start[0]) + Math.abs(j - L.start[1]) > 1).sort(() => R() - .5);
  let used = 0; for (const [i, j] of spots) { if (used >= 10) break; const walls = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, c]) => !isO(i + a, j + c)); if (!walls.length) continue; const [wa, wc] = walls[(R() * walls.length) | 0], [x0, z0] = cpos(i, j), x = x0 + wa * 1.05, z = z0 + wc * 1.05, ry = Math.atan2(-wa, -wc);
    const name = DT.deco[used % DT.deco.length]; used++;
    if (name === 'bars') { if (PROPS['dk_gate-metal-bars']) { const g = propInst('dk_gate-metal-bars', 4); g.position.set(x0 + wa * 1.6, 0, z0 + wc * 1.6); g.rotation.y = wa ? PI / 2 : 0; g.scale.y = .58; ch.group.add(g); } continue; }
    const pr = decoProc(name, b, x, z, ry, R); if (pr === -1) { const cn = N_CARS.filter(k2 => PROPS[k2]); if (cn.length) { const g = propInst(cn[(R() * cn.length) | 0], 3.6); g.position.set(x0, 0, z0); g.rotation.y = wa ? 0 : PI / 2; ch.group.add(g); ch.col.push({ t: 'b', x: x0, z: z0, hw: wa ? 2 : 1, hd: wa ? 1 : 2 }); } continue; }
    if (pr != null) { if (pr > 0) ch.col.push({ t: 'c', x, z, r: Math.min(.9, pr) }); continue; }
    if (PROPS[name]) { const g = propInst(name, name.startsWith('b_') ? .5 : 1.4); g.position.set(x, 0, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(g); if (!name.startsWith('b_')) ch.col.push({ t: 'c', x, z, r: .6 }); } }
  ch.group.add(bucketGroup(b, ch));
  ch.theme = DT; return true;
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
  const DG = ATLAS.DUNG.find(d => d.id === it.id); if (DG) { const ex = ch.far.slice(11, 11 + DG.st * 2); ex.forEach(([i, j], n) => spawnZombie(ch.ox - CS / 2 + CELL / 2 + i * CELL, ch.oz - CS / 2 + CELL / 2 + j * CELL, 'idle', DG.st >= 4 && n === 0 ? 'brute' : 'normal')); G.dgV = G.dgV || {}; if (!G.dgV[DG.id] && lvl === 1) { G.dgV[DG.id] = 1; gainXP(15 * DG.st, G.p.x, G.p.z); } toast('💀 ' + DG.n + ' ' + '★'.repeat(DG.st) + (lvl > 1 ? ' · livello 2' : ''), '#ff8a6a'); if (ch.theme && lvl === 1) setTimeout(() => { if (S.cave === ch) tipNote(ch.theme.txt, '#ffd36a'); }, 1800); save(); return; }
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
