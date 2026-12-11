
/* ================= LA MAPPA DEFINITIVA: Valle di Ripalta, 12 x 8 km =================
   Tutto viene dalla cartina disegnata (3200 x 2100 px, 3,75 m per pixel): mare, laghi, monti, palude, boschi, vigneti,
   paesi, strade, basi delle fazioni e dungeon. La Rocca è il centro: (1450, 1120) px = chunk (1, -2). */
const ATLAS = (() => {
  const W = 3200, H = 2100, RX = 1450, RY = 1120, MPP = 3.75;
  let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const P = []; for (let i = 0; i < 512; i++) P.push(R());
  const h2 = (i, j) => P[((i * 73856093) ^ (j * 19349663)) & 511], sm = t => t * t * (3 - 2 * t);
  const vn2 = (px, py) => { const i = Math.floor(px), j = Math.floor(py), fx = sm(px - i), fy = sm(py - j), a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const fbm = (px, py) => { let v = 0, a = .5, f = 1; for (let k = 0; k < 5; k++) { v += vn2(px * f, py * f) * a; a *= .5; f *= 2.03; } return v; };
  const coastX = ny => .83 + (fbm(ny * 5, 3) - .5) * .12;
  const elev = (X, Y) => { const nx = X / W, ny = Y / H; let e = .42 + (fbm(nx * 5, ny * 5) - .5) * .5; const cx = coastX(ny); if (nx > cx) e -= (nx - cx) * 6;
    const isl = Math.hypot((nx - .93) * 1.3, ny - .2); if (isl < .045 + fbm(nx * 15, ny * 15) * .03) e = .4;
    const lake = Math.hypot(nx - .3, ny - .44); if (lake < .04 + fbm(nx * 20, ny * 20) * .025) e = .1;
    const lake2 = Math.hypot(nx - .58, ny - .13); if (lake2 < .028 + fbm(nx * 20, ny * 20) * .02) e = .1; return e; };
  const mtn = (X, Y) => { const nx = X / W, ny = Y / H; return Math.max(0, (.2 - ny)) * 3.6 * fbm(nx * 6 + 3, ny * 6) + Math.max(0, .13 - Math.hypot(nx - .12, ny - .9)) * 3 * fbm(nx * 8, ny * 8); };
  const forestF = (nx, ny) => fbm(nx * 7 + 11, ny * 7) + Math.max(0, .3 - nx) * .9 > .6;
  const swampF = (nx, ny) => fbm(nx * 9, ny * 9) + Math.max(0, .17 - Math.hypot(nx - .16, ny - .62)) * 2.6 > .72;
  const vineF = (nx, ny) => Math.hypot(nx - .5, ny - .82) < .12 && fbm(nx * 12, ny * 12) > .45;
  // pixel della cartina <-> metri e chunk del gioco
  const toX = x => RX + (x - 32) / MPP, toY = z => RY + (z + 64) / MPP;
  const fromX = X => (X - RX) * MPP + 32, fromY = Y => (Y - RY) * MPP - 64;
  const cOf = (X, Y) => [Math.round(fromX(X) / CS), Math.round(fromY(Y) / CS)];
  const B = { cx0: Math.ceil(fromX(60) / CS), cx1: Math.floor(fromX(W - 60) / CS), cz0: Math.ceil(fromY(60) / CS), cz1: Math.floor(fromY(H - 60) / CS) };
  B.x0 = B.cx0 * CS - CS / 2 + 2; B.x1 = B.cx1 * CS + CS / 2 - 2; B.z0 = B.cz0 * CS - CS / 2 + 2; B.z1 = B.cz1 * CS + CS / 2 - 2;
  const inB = (cx, cz) => cx >= B.cx0 && cx <= B.cx1 && cz >= B.cz0 && cz <= B.cz1;
  // paesi e città
  const TOWNS = [['Ripalta', 0, 0, 1.7, 'town'], ['Varena', ...cOf(2140, 560), 8, 'city'], ['Monteverde', ...cOf(1340, 1520), 6, 'city'], ['Borgo Sole', ...cOf(1700, 1350), 2.3, 'town'], ['Castelmonte', ...cOf(700, 430), 2.3, 'town'],
    ['Porto Vecchio', ...cOf(2560, 1180), 2.6, 'town'], ['San Lupo', ...cOf(960, 1820), 2.1, 'town'], ['Cala Rossa', ...cOf(2300, 1900), 2.1, 'town']].map(([n, x, z, r, t]) => ({ n, cx: x, cz: z, r, t }));
  // basi delle fazioni
  const FACT = [
    { k: 'rocca', n: 'La Rocca', sub: 'i sopravvissuti del Capo', X: RX, Y: RY, r: 330, col: '#f0c846', em: 'R', rel: 'casa' },
    { k: 'guarnigione', n: 'La Guarnigione', sub: 'resti dell\'esercito: ordine e armi, a caro prezzo', X: 2420, Y: 300, r: 420, col: '#6e8c50', em: 'G', rel: 'neutrale', npc: 'guard' },
    { k: 'corvi', n: 'I Corvi', sub: 'predoni in auto e a cavallo', X: 1950, Y: 1720, r: 440, col: '#c83c32', em: 'C', rel: 'ostile', npc: 'bandit' },
    { k: 'cenere', n: 'Figli della Cenere', sub: 'setta che venera gli zombie', X: 420, Y: 1280, r: 400, col: '#965aaa', em: 'F', rel: 'ostile', npc: 'bandit' },
    { k: 'porto', n: 'Lega del Porto', sub: 'mercanti e pescatori: si commercia', X: 2520, Y: 1120, r: 360, col: '#3c8cc8', em: 'L', rel: 'amica', npc: 'civ' },
    { k: 'varena', n: 'I Liberi di Varena', sub: 'vivono sui tetti della città', X: 2060, Y: 640, r: 300, col: '#e68c3c', em: 'V', rel: 'neutrale', npc: 'civ' },
    { k: 'kronos', n: 'Kronos', sub: 'scienziati: sanno da dove viene il virus', X: 360, Y: 380, r: 260, col: '#dce6f0', em: 'K', rel: 'misteriosa', npc: 'civ' }];
  for (const f of FACT) { [f.cx, f.cz] = f.k === 'rocca' ? [1, -2] : cOf(f.X, f.Y); f.x = f.cx * CS; f.z = f.cz * CS; }
  // dungeon: [X, Y, numero, nome, stelle]
  const DUNG = [[1860, 200, 1, 'La Diga', 2], [2230, 470, 2, 'Ospedale San Lazzaro', 3], [1990, 700, 3, 'Centro commerciale', 2], [2760, 1330, 4, 'La nave arenata', 3], [300, 250, 5, 'Laboratorio Kronos', 5], [1150, 1660, 6, 'Prigione di Valcupa', 4],
    [760, 180, 7, 'Miniera del Lupo', 3], [2700, 180, 8, 'Base militare Echo', 5], [330, 1480, 9, 'Villa della palude', 4], [880, 1440, 10, 'Galleria ferroviaria', 2], [2980, 250, 11, 'Il faro', 3], [1440, 1760, 12, 'Cantina dei vigneti', 2],
    [2050, 1900, 13, 'Autodromo dei Corvi', 5], [600, 1160, 14, 'Cattedrale della Cenere', 4], [1250, 480, 15, 'Stazione sciistica', 3], [1700, 980, 16, 'Centrale elettrica', 3]].map(([X, Y, i, n, st]) => { const [cx, cz] = cOf(X, Y); return { id: 'dg' + i, i, n, st, cx, cz, X, Y }; });
  // terreno di ogni chunk (memorizzato)
  const TK = new Map();
  function tkRaw(cx, cz) {
    const X = toX(cx * CS), Y = toY(cz * CS), nx = X / W, ny = Y / H;
    if (!inB(cx, cz)) return nx > .7 ? 'sea' : 'mount';
    const e = elev(X, Y); if (e < .22) return nx > .72 && Math.hypot(nx - .58, ny - .13) > .06 ? 'sea' : 'lake';
    if (e < .25) return 'beach';
    if (mtn(X, Y) > .16) return 'mount';
    if (swampF(nx, ny)) return 'swamp'; if (forestF(nx, ny)) return 'forest'; if (vineF(nx, ny)) return 'vine'; return 'field';
  }
  const tk = (cx, cz) => { const k = cx + ',' + cz; let v = TK.get(k); if (v === undefined) { v = tkRaw(cx, cz); if (TK.size > 200000) TK.clear(); TK.set(k, v); } return v; };
  const wet = (cx, cz) => { const t = tk(cx, cz); return t === 'sea' || t === 'lake'; };
  const dry = (cx, cz) => { for (let r = 0; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; if (!wet(cx + dx, cz + dz) && inB(cx + dx, cz + dz)) return [cx + dx, cz + dz]; } return [cx, cz]; };
  for (const d of DUNG) [d.cx, d.cz] = dry(d.cx, d.cz);
  // paesi: chunk -> paese
  const SET = new Map();
  for (const t of TOWNS) { const r = Math.ceil(t.r) + 1; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { const cx = t.cx + dx, cz = t.cz + dz; if (wet(cx, cz)) continue; const d = Math.hypot(dx, dz) + (h2(cx & 511, cz & 511) - .5) * (t.t === 'city' ? 1.6 : .6); if (t.t === 'town' && t.r < 2 ? Math.abs(dx) + Math.abs(dz) <= 1 : d <= t.r) SET.set(cx + ',' + cz, t); } }
  // strade: le linee della cartina diventano tratti dritti nord-sud / est-ovest
  const RD = new Map(), mark = (cx, cz, f) => { if (wet(cx, cz)) return; const k = cx + ',' + cz; RD.set(k, (RD.get(k) || 0) | f); };
  const legH = (cz, a, b) => { for (let cx = Math.min(a, b); cx <= Math.max(a, b); cx++) mark(cx, cz, 1); }, legV = (cx, a, b) => { for (let cz = Math.min(a, b); cz <= Math.max(a, b); cz++) mark(cx, cz, 2); };
  function route(pts) { // a gradini lunghi: prima orizzontale poi verticale, ogni ~14 chunk
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = cOf(...pts[i]), [bx, bz] = cOf(...pts[i + 1]); const n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(bz - az)) / 14));
      let px = ax, pz = az; for (let k = 1; k <= n; k++) { const qx = Math.round(ax + (bx - ax) * k / n), qz = Math.round(az + (bz - az) * k / n); legH(pz, px, qx); legV(qx, pz, qz); px = qx; pz = qz; } } }
  const HW = [[120, 1560], [700, 1400], [1200, 1280], [RX, RY], [1900, 860], [2140, 560], [2500, 420], [2760, 300]];
  const ROADS = [HW, [[RX, RY], [1300, 760], [1180, 420], [960, 180]], [[RX, RY], [1400, 1500], [1340, 1900]], [[RX, RY], [1900, 1300], [1950, 1720]], [[RX, RY], [2000, 1160], [2560, 1180]], [[1200, 1280], [800, 1300], [420, 1280]], [[1180, 420], [700, 420], [360, 380]],
    [[2140, 560], [2420, 300]], [[1340, 1900], [900, 1800], [540, 1900]], [[2560, 1180], [2700, 1600], [2400, 1900]], [[1700, 1350], [1900, 1300]], [[960, 1820], [1150, 1660]], [[1440, 1760], [1400, 1500]]];
  for (const r of ROADS) route(r);
  legH(0, -7, 7); legV(0, -8, 7); legV(1, -2, 0); // Ripalta e la strada per la Rocca
  for (const t of TOWNS) { const r = Math.ceil(t.r); for (let d = -r; d <= r; d++) { if (SET.get((t.cx + d) + ',' + t.cz) === t) mark(t.cx + d, t.cz, 1); if (SET.get(t.cx + ',' + (t.cz + d)) === t) mark(t.cx, t.cz + d, 2); } }
  const town = (cx, cz) => SET.get(cx + ',' + cz) || null;
  const FB = new Set(FACT.filter(f => f.k !== 'rocca').map(f => f.cx + ',' + f.cz));
  const road = (cx, cz) => { if (FB.has(cx + ',' + cz)) return 0; let f = RD.get(cx + ',' + cz) || 0; const t = town(cx, cz); if (t) { const m = t.t === 'city' ? 2 : 3; if (mod(cz - t.cz, m) === 0) f |= 1; if (mod(cx - t.cx, m) === 0) f |= 2; } return f; };
  // nome del posto (per l'avviso quando ci entri)
  const terrName = (cx, cz) => { const t = tk(cx, cz), X = toX(cx * CS), Y = toY(cz * CS), nx = X / W, ny = Y / H;
    if (t === 'mount') return ny < .3 ? 'Monti del Lupo' : 'Colline di San Lupo'; if (t === 'swamp') return 'Palude Morta'; if (t === 'vine') return 'Vigneti';
    if (t === 'lake') return Math.hypot(nx - .3, ny - .44) < .1 ? 'Lago Scuro' : 'La Diga'; if (t === 'sea' || t === 'beach') return nx > .9 && ny < .3 ? 'Isola del Faro' : 'Costa Adriatica';
    if (nx < .3 && t === 'forest') return 'Bosco Nero'; return 'Valle di Ripalta'; };
  const factAt = (cx, cz) => { const X = toX(cx * CS), Y = toY(cz * CS); let best = null, bv = 0; for (const f of FACT) { const v = 1 - Math.hypot(X - f.X, Y - f.Y) / (f.r * .75); if (v > bv) { bv = v; best = f; } } return best; };
  function placeName(cx, cz) { const t = town(cx, cz); if (t) return { n: t.n, sub: t.t === 'city' ? 'città' : 'paese' }; const f = factAt(cx, cz); return { n: terrName(cx, cz), sub: f ? 'territorio: ' + f.n : '' }; }
  return { W, H, RX, RY, MPP, toX, toY, fromX, fromY, cOf, B, inB, tk, wet, dry, town, road, TOWNS, FACT, DUNG, ROADS, placeName, factAt, terrName, elev, mtn };
})();
