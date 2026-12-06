'use strict';
/* Zona Morta — fase 1: mondo infinito, furtività, saccheggio, crafting, base, sopravvivenza. */
{
const T = THREE, $ = id => document.getElementById(id);
const CS = 32, CYC = 480, SAVE = 'zm3d_save', RESPAWN = 600;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
function hi(x, z, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; }
const h01 = (x, z, s) => hi(x, z, s) / 4294967296;
function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function vn(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(h01(xi, zi, s), h01(xi + 1, zi, s), u), lerp(h01(xi, zi + 1, s), h01(xi + 1, zi + 1, s), u), v);
}

/* ---------- dati di gioco ---------- */
const ITEMS = { legno: 'Legno', pietra: 'Pietra', metallo: 'Metallo', stoffa: 'Stoffa', bacche: 'Bacche', cibo: 'Scatolette', acqua: 'Acqua', bende: 'Bende' };
const USE = { bacche: { hun: 10, thi: 3, t: 'Mangi le bacche' }, cibo: { hun: 35, t: 'Mangi una scatoletta' }, acqua: { thi: 40, t: 'Bevi' }, bende: { hp: 35, t: 'Ti fasci le ferite' } };
const TOOLS = {
  ascia: { n: 'Ascia', dmg: 18, rng: 1.9, d: 'Doppio legno, buona arma' },
  piccone: { n: 'Piccone', dmg: 12, rng: 1.8, d: 'Doppia pietra' },
  mazza: { n: 'Mazza da baseball', dmg: 22, rng: 2, d: 'Trovata frugando' },
  lancia: { n: 'Lancia', dmg: 26, rng: 2.6, d: 'Colpisci da lontano' },
  chiodata: { n: 'Mazza chiodata', dmg: 32, rng: 2.1, d: 'Il meglio per ora' }
};
const RECIPES = [
  { id: 'ascia', c: { legno: 3, pietra: 3 } }, { id: 'piccone', c: { legno: 3, pietra: 5 } },
  { id: 'lancia', c: { legno: 5, metallo: 2 } }, { id: 'chiodata', c: { legno: 4, metallo: 5, stoffa: 1 } },
  { id: 'bende', c: { stoffa: 3 }, item: 1, n: 'Bende', d: '+35 vita' }
];
const PIECES = {
  muro: { n: 'Muro di pali', c: { legno: 4 }, hp: 140, d: 'Blocca gli zombie' },
  porta: { n: 'Porta', c: { legno: 5, metallo: 1 }, hp: 170, d: 'Tu passi, loro no' },
  pavimento: { n: 'Pavimento', c: { legno: 3 }, hp: 999, d: 'Per una base ordinata' },
  falo: { n: 'Falò', c: { legno: 5, pietra: 3 }, hp: 999, d: 'Luce e cure; gli zombie lo evitano' }
};

/* ---------- stato ---------- */
let G = null; // salvato
const S = { sneak: false, search: null, build: null, hold: false, cd: 0, sw: 0, hurt: 0, walk: 0, noiseT: 0, paused: true, dead: false, joy: { x: 0, y: 0 }, keys: {}, msgT: 0, uiT: 0, mapT: 0, saveT: 0, ctx: null };
function newG() {
  return { v: 1, seed: (Math.random() * 1e9) | 0, t: 20, p: { x: 0, z: 7, rot: Math.PI, hp: 100, hun: 85, thi: 80 }, inv: { legno: 0, pietra: 0, metallo: 0, stoffa: 0, bacche: 2, cibo: 1, acqua: 1, bende: 0 }, tools: {}, taken: {}, builds: [], kills: 0, loots: 0 };
}

/* ---------- renderer ---------- */
const cv = $('c'), ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(1.6, devicePixelRatio || 1)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .5, 160);
scene.fog = new T.Fog('#c9d6b8', 24, 60);
const VM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .92 });
const WATER = new T.MeshStandardMaterial({ color: '#3f7d8c', transparent: true, opacity: .86, roughness: .15, metalness: .1 });
const GHOST_OK = new T.MeshBasicMaterial({ color: '#7dff6a', transparent: true, opacity: .45 }), GHOST_NO = new T.MeshBasicMaterial({ color: '#ff4a3a', transparent: true, opacity: .45 });

/* ---------- geometrie (fuse, con colori per vertice) ---------- */
const V3 = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), M4 = new T.Matrix4(), SC = new T.Vector3();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz)); g.applyMatrix4(M4);
  const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
function merge(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const Bx = (w, h, d) => new T.BoxGeometry(w, h, d), Cy = (a, b, h, s = 7) => new T.CylinderGeometry(a, b, h, s), Co = (r, h, s = 7) => new T.ConeGeometry(r, h, s), Ic = r => new T.IcosahedronGeometry(r, 0);
const GR = rng(99), PI = Math.PI;
function rockGeo(v) {
  const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + .4 * h01(Math.round(x * 50) + Math.round(z * 50) * 131, Math.round(y * 50), v + 3); p.setXYZ(i, x * k, y * k * .62, z * k); }
  return merge([part(g, ['#7b7b72', '#68695f', '#86847a'][v], 0, .3, 0)]);
}
function carGeo(col, open) {
  const ps = [part(Bx(4, .8, 1.9), col, 0, .75), part(Bx(2.1, .7, 1.7), col, -.3, 1.5), part(Bx(2.16, .46, 1.62), '#10161a', -.3, 1.52),
    part(Bx(.9, .06, .6), '#8a4a2a', 1.2, 1.16, .4), part(Bx(.7, .06, .5), '#8a4a2a', -1.5, .8, -.6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, .6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, -.6)];
  for (const [x, z] of [[1.3, 1], [-1.3, 1], [1.3, -1], [-1.3, -1]]) ps.push(part(Cy(.42, .42, .3, 10), '#1c1c1a', x, .4, z, PI / 2));
  if (open) { ps.push(part(Bx(.9, .08, 1.8), col, -2.3, 1.45, 0, 0, 0, -1.1)); ps.push(part(Bx(.9, .7, .08), col, .4, .8, 1.5, 0, -.9, 0)); }
  return merge(ps);
}
function houseGeo(wall, roof, open) {
  const ps = [part(Bx(6, 2.8, 5), wall, 0, 1.4), part(Cy(2.4, 2.4, 6.6, 3), roof, 0, 4.0, 0, -PI / 2, 0, PI / 2, 1.35, 1, 1),
    part(Bx(.5, 1.1, .5), '#5a4a42', 1.8, 4.3, -.7), part(Bx(1.7, .2, .9), '#8c8478', 0, .1, 2.95), part(Bx(1.2, 2.05, .08), '#2a2018', 0, 1.02, 2.5)];
  for (const x of [-1.9, 1.9]) ps.push(part(Bx(1.1, .85, .08), '#1a2228', x, 1.7, 2.52), part(Bx(1.1, .85, .08), '#1a2228', x, 1.7, -2.52));
  for (const z of [-1.2, 1.2]) ps.push(part(Bx(.08, .85, 1), '#1a2228', 3.02, 1.7, z), part(Bx(.08, .85, 1), '#1a2228', -3.02, 1.7, z));
  ps.push(open ? part(Bx(1, 1.95, .1), '#6b4a26', -.95, .98, 3.0, 0, 1.3, 0) : part(Bx(1, 1.95, .1), '#6b4a26', 0, .98, 2.56));
  return merge(ps);
}
const GEO = {
  pine: [0, 1].map(v => merge([part(Cy(.15, .22, 1.2, 6), '#5a3d22', 0, .6), part(Co(1.5, 1.9), v ? '#2b4a26' : '#244020', 0, 1.5), part(Co(1.15, 1.6), '#355a2c', 0, 2.5, 0, 0, .4), part(Co(.75, 1.3), v ? '#2b4a26' : '#1f3a1e', 0, 3.4, 0, 0, .8)])),
  oak: [0, 1].map(v => { const pal = v ? ['#8a7a2e', '#a3612a', '#5d7a2e'] : ['#4f6a2a', '#5d7a2e', '#6b7a2e']; const ps = [part(Cy(.18, .28, 1.8, 6), '#4f3520', 0, .9)]; for (let i = 0; i < 4; i++) ps.push(part(Ic(.9 + GR() * .4), pal[i % 3], (GR() - .5) * 1.3, 2.2 + GR() * .7, (GR() - .5) * 1.3, GR() * 3, GR() * 3, 0)); return merge(ps); }),
  rock: [0, 1, 2].map(rockGeo),
  bush: merge([part(Ic(.5), '#335226', -.3, .35, 0), part(Ic(.55), '#2c4820', .3, .38, .1), part(Ic(.45), '#3a5c2a', 0, .55, -.25)]),
  berry: merge([[-.4, .5, .3], [.2, .75, .3], [.45, .4, -.2], [-.1, .6, -.45], [.05, .35, .5]].map(([x, y, z]) => part(new T.SphereGeometry(.09, 6, 4), '#d23a3a', x, y, z))),
  grass: merge([part(Co(.07, .5, 3), '#7f8f3e', 0, .25), part(Co(.06, .4, 3), '#6f7f34', .12, .2, .05, .2), part(Co(.06, .42, 3), '#8f9a48', -.1, .21, -.06, -.2)]),
  crate: [0, 1].map(o => merge([part(Bx(1, .8, .8), '#8a6232', 0, .4), part(Bx(1.04, .1, .84), '#5a3d1c', 0, .4), ...(o ? [part(Bx(1, .08, .8), '#8a6232', -.2, 1, -.35, -1.1)] : [part(Bx(1.04, .06, .84), '#6b4a26', 0, .82)])])),
  car: ['#4f7a78', '#8a4a2a', '#6a6a70', '#9a8a5a', '#3a4a6a'].map(c => [carGeo(c, 0), carGeo(c, 1)]),
  house: [['#c9b48a', '#6b3a2a'], ['#a8b3a0', '#4a4a4e'], ['#b98a6a', '#4a3a2e'], ['#d6cfc0', '#7a5a3a']].map(([w, r]) => [houseGeo(w, r, 0), houseGeo(w, r, 1)]),
  muro: merge([...[-.8, -.4, 0, .4, .8].map((x, i) => part(Cy(.19, .21, 2.1 + (i % 2) * .2, 6), i % 2 ? '#7d5a30' : '#6b4a26', x, 1.05)), ...[-.8, -.4, 0, .4, .8].map(x => part(Co(.19, .4, 6), '#8a6a3c', x, 2.35)), part(Bx(2, .14, .1), '#4a321a', 0, .7, .2), part(Bx(2, .14, .1), '#4a321a', 0, 1.6, .2)]),
  porta: merge([part(Bx(.22, 2.4, .22), '#5a3d22', -.9, 1.2), part(Bx(.22, 2.4, .22), '#5a3d22', .9, 1.2), part(Bx(2, .2, .22), '#5a3d22', 0, 2.3), part(Bx(1.55, 1.9, .12), '#8a6232', 0, 1.0), part(Bx(1.6, .12, .16), '#77776e', 0, .5), part(Bx(1.6, .12, .16), '#77776e', 0, 1.5)]),
  pavimento: merge([part(Bx(2, .1, .62), '#8a6232', 0, .05, -.66), part(Bx(2, .1, .62), '#7d5a30', 0, .05, 0), part(Bx(2, .1, .62), '#8a6a3c', 0, .05, .66)]),
  falo: merge([...Array.from({ length: 9 }, (_, i) => part(new T.DodecahedronGeometry(.2, 0), '#5c5c55', Math.cos(i / 9 * 6.28) * .7, .1, Math.sin(i / 9 * 6.28) * .7)), ...[0, 1, 2, 3].map(i => part(Cy(.09, .11, 1.1, 6), '#4a321a', Math.cos(i * PI / 2) * .2, .2, -Math.sin(i * PI / 2) * .2, 0, i * PI / 2, PI / 2.6))])
};

/* ---------- luci ---------- */
const hemi = new T.HemisphereLight('#ffffff', '#3a4a2a', .6); scene.add(hemi);
const sun = new T.DirectionalLight('#ffffff', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); scene.add(sun, sun.target);
const torch = new T.SpotLight('#ffe9b8', 0, 16, .5, .6, 1.4); scene.add(torch, torch.target);
const fireLights = [0, 1, 2].map(() => { const l = new T.PointLight('#ff7a2a', 0, 14, 2); scene.add(l); return l; });
const PAL = {
  day: { bg: new T.Color('#c9d6b8'), sky: new T.Color('#fff3dc'), gr: new T.Color('#4a5a32'), sun: new T.Color('#fff1d6'), hi: .62, si: 1.55, exp: 1.0 },
  dusk: { bg: new T.Color('#e3a06a'), sky: new T.Color('#ffd2a1'), gr: new T.Color('#3a4a2a'), sun: new T.Color('#ffb070'), hi: .5, si: 1.25, exp: 1.05 },
  night: { bg: new T.Color('#0a0f1e'), sky: new T.Color('#3a4e7a'), gr: new T.Color('#0e140c'), sun: new T.Color('#7f9bd6'), hi: .3, si: .35, exp: 1.2 }
};
const cBg = new T.Color(), cSky = new T.Color(), cGr = new T.Color(), cSun = new T.Color();
let nightW = 0;

/* ---------- personaggi ---------- */
const MAT = {}; const mat = c => MAT[c] || (MAT[c] = new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9 }));
function mk(geo, m, x, y, z, parent) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; }
function person(o) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const legs = [1, -1].map(s => { const l = new T.Group(); l.position.set(s * .14, .76, 0); mk(Bx(.22, .76, .24), mat(o.pants), 0, -.38, 0, l); body.add(l); return l; });
  mk(Bx(.6, .72, .36), mat(o.shirt), 0, 1.12, 0, body);
  if (o.vest) mk(Bx(.62, .12, .38), mat('#e2662b'), 0, 1.27, 0, body);
  if (o.pack) mk(Bx(.48, .55, .24), mat('#5a4426'), 0, 1.15, -.3, body);
  const head = new T.Group(); head.position.set(0, 1.7, 0); body.add(head);
  mk(Bx(.42, .42, .42), mat(o.skin), 0, 0, 0, head);
  if (o.hair) mk(Bx(.46, .14, .46), mat(o.hair), 0, .23, 0, head);
  for (const s of [-1, 1]) { const e = new T.Mesh(Bx(.07, .05, .02), o.eyes ? new T.MeshBasicMaterial({ color: '#ff2a1a' }) : mat('#1a1410')); e.position.set(s * .1, .04, .215); head.add(e); }
  const arms = [1, -1].map(s => { const a = new T.Group(); a.position.set(s * .4, 1.42, 0); mk(Bx(.18, .66, .2), mat(o.arms || o.shirt), 0, -.3, 0, a); body.add(a); return a; });
  scene.add(g); return { g, body, legs, arms, head };
}
function weaponMesh() {
  const w = new T.Group(), t = bestTool(), k = t ? t.k : null;
  if (!k) return w;
  const L = k === 'lancia' ? 1.8 : 1;
  mk(Cy(.04, .04, L, 6), mat('#5a3d22'), 0, -L / 2, 0, w);
  if (k === 'ascia') mk(Bx(.06, .26, .3), mat('#b8b8ae'), 0, -.85, .14, w);
  else if (k === 'piccone') mk(Bx(.06, .1, .7), mat('#9a9a90'), 0, -.92, 0, w);
  else if (k === 'lancia') mk(Co(.07, .3, 5), mat('#cfcfc4'), 0, -L - .1, 0, w).rotation.x = PI;
  else { mk(Cy(.09, .05, .7, 7), mat(k === 'chiodata' ? '#6b4a26' : '#c9a46a'), 0, -.7, 0, w); if (k === 'chiodata') for (let i = 0; i < 5; i++) mk(Bx(.24, .03, .03), mat('#9a9a90'), 0, -.5 - i * .09, 0, w).rotation.y = i; }
  w.position.set(0, -.58, 0); w.rotation.x = 1.25; return w;
}
let hero, heroWeapon;
function makeHero() {
  if (hero) scene.remove(hero.g);
  hero = person({ pants: '#2f3b4a', shirt: '#6b5a3a', skin: '#d9b48a', hair: '#3a2a1a', vest: 1, pack: 1 });
  refreshWeapon();
}
function refreshWeapon() { if (heroWeapon) hero.arms[0].remove(heroWeapon); heroWeapon = weaponMesh(); hero.arms[0].add(heroWeapon); }
function bestTool() { let b = null; for (const k in G.tools) { const t = TOOLS[k]; if (t && (!b || t.dmg > b.dmg)) b = Object.assign({ k }, t); } return b; }

/* ---------- mondo a blocchi ---------- */
const chunks = new Map();
function biomeOf(cx, cz) {
  if (Math.abs(cx) + Math.abs(cz) === 0) return 'field';
  if (vn(cx * .42 + 3.1, cz * .42 - 7.3, G.seed + 7) > .66) return 'town';
  if (h01(cx, cz, G.seed + 13) > .87) return 'lake';
  return vn(cx * .3, cz * .3, G.seed) > .47 ? 'forest' : 'field';
}
const roadX = (cx, cz) => mod(cz, 3) === 0 || biomeOf(cx, cz) === 'town';
const roadZ = (cx, cz) => mod(cx, 4) === 0;
const GROUND = { forest: ['#3f5229', '#34461f', '#4a5a2c'], field: ['#6b7a36', '#7d8740', '#5d6c30'], town: ['#6b7050', '#77785a', '#5f6648'], lake: ['#5a6c34', '#6b7a3a', '#8a8a5a'] };

function genChunk(cx, cz) {
  const ox = cx * CS, oz = cz * CS, biome = biomeOf(cx, cz), r = rng(hi(cx, cz, G.seed)), rX = roadX(cx, cz), rZ = roadZ(cx, cz);
  const ch = { cx, cz, ox, oz, biome, res: [], loot: [], col: [], water: null, group: new T.Group(), disp: [] };
  scene.add(ch.group);
  // terreno
  const gg = new T.PlaneGeometry(CS, CS, 8, 8); gg.rotateX(-PI / 2);
  const pal = GROUND[biome].map(c => new T.Color(c)), cols = [], pc = gg.attributes.position, tc = new T.Color();
  for (let i = 0; i < pc.count; i++) {
    const wx = pc.getX(i) + ox, wz = pc.getZ(i) + oz, n = vn(wx * .12, wz * .12, G.seed + 1);
    const bio = biomeOf(Math.round(wx / CS), Math.round(wz / CS)), bp = GROUND[bio].map(c => new T.Color(c));
    tc.copy(bp[0]).lerp(bp[1], n).lerp(bp[2], h01(Math.round(wx), Math.round(wz), G.seed) * .5);
    cols.push(tc.r, tc.g, tc.b);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); gg.translate(ox, 0, oz);
  const ground = new T.Mesh(gg, VM); ground.receiveShadow = true; ch.group.add(ground); ch.disp.push(gg);
  // strade
  const roadParts = [];
  if (rX) { roadParts.push(part(Bx(CS, .04, 6), '#3d3c38', ox, .02, oz)); for (let i = 0; i < 4; i++) roadParts.push(part(Bx(3, .05, .18), '#c9b45a', ox - 12 + i * 8, .03, oz)); }
  if (rZ) { roadParts.push(part(Bx(6, .045, CS), '#3d3c38', ox, .025, oz)); for (let i = 0; i < 4; i++) roadParts.push(part(Bx(.18, .055, 3), '#c9b45a', ox, .035, oz - 12 + i * 8)); }
  if (roadParts.length) { const rg = merge(roadParts), rm = new T.Mesh(rg, VM); rm.receiveShadow = true; ch.group.add(rm); ch.disp.push(rg); }
  // occupazione
  const occ = [], spawn0 = cx === 0 && cz === 0;
  const ok = (x, z, rad, onRoad) => {
    if (Math.abs(x - ox) > CS / 2 - rad || Math.abs(z - oz) > CS / 2 - rad) return false;
    if (!onRoad && ((rX && Math.abs(z - oz) < 3 + rad) || (rZ && Math.abs(x - ox) < 3 + rad))) return false;
    if (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + rad + 1) return false;
    if (spawn0 && Math.hypot(x, z - 7) < 5 + rad) return false;
    for (const o of occ) if (Math.hypot(x - o.x, z - o.z) < o.r + rad) return false;
    return true;
  };
  // lago
  if (biome === 'lake') {
    const off = rX || rZ ? 9 : 0, wr = off ? 5 : 8.5, wx = ox + (r() < .5 ? -off : off), wz = oz + (r() < .5 ? -off : off);
    ch.water = { x: wx, z: wz, r: wr };
    const wm = new T.Mesh(new T.CircleGeometry(wr, 28), WATER); wm.rotation.x = -PI / 2; wm.position.set(wx, .06, wz); wm.receiveShadow = true; ch.group.add(wm); ch.disp.push(wm.geometry);
    const sg = merge([part(new T.CircleGeometry(wr + 1.2, 28), '#9a8c5e', wx, .04, wz, -PI / 2)]); ch.group.add(new T.Mesh(sg, VM)); ch.disp.push(sg);
    ch.col.push({ t: 'c', x: wx, z: wz, r: wr - .4, water: 1 });
  }
  const addLoot = (k, x, z, rot, v, extra) => {
    const id = cx + ',' + cz + ',' + k + ch.loot.length, done = !!G.taken[id];
    const geo = k === 'car' ? GEO.car[v][done ? 1 : 0] : k === 'house' ? GEO.house[v][done ? 1 : 0] : GEO.crate[done ? 1 : 0];
    const m = new T.Mesh(geo, VM); m.position.set(x, 0, z); m.rotation.y = rot; m.castShadow = m.receiveShadow = true; ch.group.add(m);
    const L = Object.assign({ id, k, x, z, rot, v, done, mesh: m }, extra); ch.loot.push(L); return L;
  };
  // case
  if (biome === 'town') {
    for (const side of [-1, 1]) for (const dx of [-10, 0, 10]) {
      if (!rX || r() < .22) continue;
      const x = ox + dx + (r() - .5) * 1.2, z = oz + side * 6.3;
      if (rZ && Math.abs(x - ox) < 7) continue;
      if (!ok(x, z, 2.6)) continue;
      occ.push({ x, z, r: 3.6 });
      const rot = side > 0 ? PI : 0, L = addLoot('house', x, z, rot, (r() * 4) | 0);
      L.ix = x; L.iz = z - side * 3.4; ch.col.push({ t: 'b', x, z, hw: 3.05, hd: 2.55 });
    }
  }
  // auto
  const carsOn = (along, n) => {
    for (let i = 0; i < n; i++) {
      for (let tries = 0; tries < 6; tries++) {
        const a = (r() - .5) * (CS - 6), b = (r() - .5) * 3, x = along ? ox + a : ox + b, z = along ? oz + b : oz + a;
        if (!ok(x, z, 2.2, 1)) continue;
        const rot = (along ? 0 : PI / 2) + (r() < .5 ? 0 : PI) + (r() - .5) * .9;
        occ.push({ x, z, r: 2.3 }); const L = addLoot('car', x, z, rot, (r() * 5) | 0);
        L.ix = x; L.iz = z;
        const fx = Math.cos(rot) * 1.05, fz = -Math.sin(rot) * 1.05;
        ch.col.push({ t: 'c', x: x + fx, z: z + fz, r: 1.05 }, { t: 'c', x: x - fx, z: z - fz, r: 1.05 });
        break;
      }
    }
  };
  const town = biome === 'town';
  if (rX) carsOn(1, (town ? 2 : 0) + (r() < .7 ? 1 : 0) + (spawn0 ? 1 : 0));
  if (rZ) carsOn(0, (town ? 1 : 0) + (r() < .5 ? 1 : 0));
  // casse
  const nCr = town ? 2 : biome === 'field' ? (r() < .6 ? 1 : 0) : (r() < .35 ? 1 : 0);
  for (let i = 0; i < nCr; i++) for (let t = 0; t < 8; t++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, 1)) continue; occ.push({ x, z, r: 1 }); const L = addLoot('crate', x, z, r() * 6, 0); L.ix = x; L.iz = z; ch.col.push({ t: 'c', x, z, r: .6 }); break; }
  // risorse
  const N = { forest: [40, 6, 9], field: [8, 8, 10], town: [4, 2, 3], lake: [12, 6, 7] }[biome];
  const inst = {};
  const addRes = (k, key, x, z, s, extra) => {
    const id = cx + ',' + cz + ',' + k + ch.res.length, tk = G.taken[id], alive = !(tk != null && G.t - tk < RESPAWN);
    const R = Object.assign({ id, k, x, z, s, rot: r() * 6.28, alive, hp: k === 'tree' ? 5 : k === 'rock' ? 6 : 1 }, extra);
    ch.res.push(R); (inst[key] = inst[key] || []).push(R);
    if (k === 'tree') ch.col.push({ t: 'c', x, z, r: .45 * s, res: R }); else if (k === 'rock') ch.col.push({ t: 'c', x, z, r: .85 * s, res: R });
    return R;
  };
  for (let i = 0; i < N[0]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .8 + r() * .6; if (!ok(x, z, 1.2 * s)) continue; occ.push({ x, z, r: 1.1 * s }); const pine = biome === 'forest' ? r() < .65 : r() < .45; addRes('tree', (pine ? 'pine' : 'oak') + ((r() * 2) | 0), x, z, s); }
  for (let i = 0; i < N[1]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .45 + r() * .7; if (!ok(x, z, s)) continue; occ.push({ x, z, r: s }); addRes('rock', 'rock' + ((r() * 3) | 0), x, z, s); }
  for (let i = 0; i < N[2]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .9 + r() * .4; if (!ok(x, z, .8)) continue; occ.push({ x, z, r: .8 }); const R = addRes('bush', 'bush', x, z, s); R.berries = R.alive; R.alive = true; if (R.berries) (inst.berry = inst.berry || []).push(R); }
  // instanze
  const dm = new T.Object3D();
  for (const key in inst) {
    const list = inst[key], geo = key === 'berry' ? GEO.berry : key === 'bush' ? GEO.bush : GEO[key.slice(0, -1)][+key.slice(-1)];
    const im = new T.InstancedMesh(geo, VM, list.length); im.castShadow = key !== 'berry'; im.receiveShadow = true; im.frustumCulled = false;
    list.forEach((R, i) => { dm.position.set(R.x, 0, R.z); dm.rotation.set(0, R.rot, 0); dm.scale.setScalar((key === 'berry' ? R.berries : R.alive) ? R.s : 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); if (key === 'berry') { R.bim = im; R.bii = i; } else { R.im = im; R.ii = i; } });
    ch.group.add(im);
  }
  // erba decorativa
  const ng = biome === 'town' ? 25 : 70, gm = new T.InstancedMesh(GEO.grass, VM, ng); gm.frustumCulled = false; gm.receiveShadow = true;
  for (let i = 0; i < ng; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; const bad = (rX && Math.abs(z - oz) < 3.2) || (rZ && Math.abs(x - ox) < 3.2) || (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1.3); dm.position.set(x, 0, z); dm.rotation.set(0, r() * 6, 0); dm.scale.setScalar(bad ? 0 : .7 + r() * .8); dm.updateMatrix(); gm.setMatrixAt(i, dm.matrix); }
  ch.group.add(gm);
  chunks.set(cx + ',' + cz, ch);
  return ch;
}
function setInst(R, show, berry) { const im = berry ? R.bim : R.im, ii = berry ? R.bii : R.ii; if (!im) return; const d = new T.Object3D(); d.position.set(R.x, 0, R.z); d.rotation.set(0, R.rot, 0); d.scale.setScalar(show ? R.s : 0); d.updateMatrix(); im.setMatrixAt(ii, d.matrix); im.instanceMatrix.needsUpdate = true; }
function updateChunks() {
  const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (!chunks.has((pcx + dx) + ',' + (pcz + dz))) genChunk(pcx + dx, pcz + dz);
  for (const ch of chunks.values()) ch.group.visible = Math.abs(ch.cx - pcx) <= 1 && Math.abs(ch.cz - pcz) <= 1;
  for (const [k, ch] of chunks) if (Math.abs(ch.cx - pcx) > 2 || Math.abs(ch.cz - pcz) > 2) {
    scene.remove(ch.group); ch.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const g of ch.disp) g.dispose(); chunks.delete(k);
  }
}
const chunkAt = (x, z) => chunks.get(Math.round(x / CS) + ',' + Math.round(z / CS));

/* ---------- collisioni ---------- */
function pushOut(e, rad, c) {
  if (c.t === 'c') { const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz), m = rad + c.r; if (d < m) { const k = d > 1e-4 ? 1 / d : 0; e.x = c.x + (k ? dx * k : 1) * m; e.z = c.z + (k ? dz * k : 0) * m; return true; } return false; }
  const dx = e.x - c.x, dz = e.z - c.z, px = c.hw + rad - Math.abs(dx), pz = c.hd + rad - Math.abs(dz);
  if (px > 0 && pz > 0) { if (px < pz) e.x += (dx < 0 ? -1 : 1) * px; else e.z += (dz < 0 ? -1 : 1) * pz; return true; }
  return false;
}
function collide(e, rad, zomb) {
  let hitB = null;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.ox - e.x) > CS || Math.abs(ch.oz - e.z) > CS) continue;
    for (const c of ch.col) { if (c.res && !c.res.alive) continue; if (Math.abs(c.x - e.x) > 5 || Math.abs(c.z - e.z) > 5) continue; pushOut(e, rad, c); }
  }
  for (const b of builds) { if (!b.col || (b.k === 'porta' && !zomb)) continue; if (Math.abs(b.x - e.x) > 3 || Math.abs(b.z - e.z) > 3) continue; if (pushOut(e, rad, b.col)) hitB = b; }
  return hitB;
}
const blockedAt = (x, z, rad) => { const e = { x, z }; collide(e, rad, true); return Math.hypot(e.x - x, e.z - z) > .01; };

/* ---------- costruzioni ---------- */
const builds = [], flames = [];
function pieceCol(k, x, z, rot) {
  if (k === 'muro' || k === 'porta') return rot % 2 ? { t: 'b', x, z, hw: .22, hd: 1 } : { t: 'b', x, z, hw: 1, hd: .22 };
  if (k === 'falo') return { t: 'c', x, z, r: .7 };
  return null;
}
function addBuild(b) {
  const m = new T.Mesh(GEO[b.k], VM); m.position.set(b.x, 0, b.z); m.rotation.y = b.rot * PI / 2; m.castShadow = m.receiveShadow = true; scene.add(m);
  const o = Object.assign({}, b, { mesh: m, col: pieceCol(b.k, b.x, b.z, b.rot) });
  if (b.k === 'falo') { o.fl = [['#ff5a1a', .4, 1.2], ['#ff9a2a', .28, .9], ['#ffe07a', .15, .6]].map(([c, rr, h]) => { const f = new T.Mesh(Co(rr, h, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .92 })); f.position.set(b.x, .3 + h / 2, b.z); scene.add(f); return f; }); flames.push(o); }
  builds.push(o); return o;
}
function removeBuild(o) {
  scene.remove(o.mesh); if (o.fl) o.fl.forEach(f => scene.remove(f));
  builds.splice(builds.indexOf(o), 1); const i = flames.indexOf(o); if (i >= 0) flames.splice(i, 1);
  G.builds = builds.map(b => ({ k: b.k, x: b.x, z: b.z, rot: b.rot, hp: b.hp }));
}

/* ---------- zombie ---------- */
const zs = [];
const ZC = [['#3a3a44', '#6a6a62'], ['#4a3a2a', '#5b6e7a'], ['#2f3b4a', '#7a5a4a'], ['#45452f', '#4d5a3a'], ['#3a2a2a', '#8a7a6a']];
function spawnZombie(x, z) {
  const c = ZC[(Math.random() * ZC.length) | 0], day = Math.floor(G.t / CYC);
  const m = person({ pants: c[0], shirt: c[1], arms: '#7d9455', skin: Math.random() < .5 ? '#86a05a' : '#9aa86a', hair: Math.random() < .5 ? '#2a2a1e' : null, eyes: 1 });
  m.arms.forEach(a => a.rotation.x = -1.45); m.head.rotation.z = (Math.random() - .5) * .5;
  const hp = 40 + day * 6, icon = document.createElement('div'); icon.className = 'zi'; $('fx').appendChild(icon);
  zs.push({ x, z, rot: Math.random() * 6.28, hp, max: hp, state: 'wander', tx: x, tz: z, last: -99, atk: 0, wa: Math.random() * 6.28, ph: Math.random() * 6, look: 0, m, icon, hit: 0, sp: .9 + Math.random() * .25 });
}
function killZombie(z, drop) {
  scene.remove(z.m.g); z.icon.remove(); zs.splice(zs.indexOf(z), 1);
  if (drop) { G.kills++; floater(z.x, 2, z.z, '✕', '#ff6a5a'); if (Math.random() < .3) { const k = Math.random() < .5 ? 'stoffa' : 'cibo'; G.inv[k]++; floater(z.x, 2.6, z.z, '+1 ' + ITEMS[k].toLowerCase(), '#efe6d2'); } }
}
const rings = [];
function noise(x, z, r, show) {
  for (const zb of zs) if (zb.state !== 'chase' && Math.hypot(zb.x - x, zb.z - z) < r) { zb.state = 'inv'; zb.tx = x + (Math.random() - .5) * 2; zb.tz = z + (Math.random() - .5) * 2; zb.look = 0; }
  if (show) { const m = new T.Mesh(new T.RingGeometry(.9, 1, 40), new T.MeshBasicMaterial({ color: '#ffe7a8', transparent: true, opacity: .6, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .08, z); scene.add(m); rings.push({ m, r, t: 0 }); }
}

/* ---------- interfaccia ---------- */
function toast(t, c) { const e = $('toast'); e.textContent = t; e.style.color = c || '#efe6d2'; e.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.opacity = 0, 2200); }
const fls = [], PV = new T.Vector3();
function floater(x, y, z, txt, c) { const e = document.createElement('div'); e.className = 'fl'; e.textContent = txt; e.style.color = c; $('fx').appendChild(e); fls.push({ e, x, y, z, t: 1.4 }); }
function toScreen(x, y, z) { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight, PV.z < 1]; }
function bars() {
  const p = G.p;
  $('bHp').firstChild.style.width = clamp(p.hp, 0, 100) + '%'; $('bHu').firstChild.style.width = clamp(p.hun, 0, 100) + '%'; $('bTh').firstChild.style.width = clamp(p.thi, 0, 100) + '%';
  const ph = G.t % CYC, h = (7 + ph / CYC * 24) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
  $('day').textContent = 'Giorno ' + (Math.floor(G.t / CYC) + 1); $('hour').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + (nightW > .5 ? ' · notte' : '');
}
let stealthState = '';
function setStealth(t, cls) { const k = t + cls; if (k === stealthState) return; stealthState = k; const e = $('stealth'); e.textContent = t; e.className = 'chip ' + cls; }
const has = c => Object.entries(c).every(([k, v]) => (G.inv[k] || 0) >= v);
const costHtml = c => Object.entries(c).map(([k, v]) => `<span class="${(G.inv[k] || 0) < v ? 'no' : ''}">${v} ${ITEMS[k].toLowerCase()}</span>`).join(' · ');
let tab = 'inv';
function renderPanel() {
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  let h = '';
  if (tab === 'inv') {
    const its = Object.keys(ITEMS).filter(k => G.inv[k] > 0);
    h += its.length ? its.map(k => `<div class="row"><div><b>${ITEMS[k]}</b>${USE[k] ? `<small>${USE[k].hp ? '+' + USE[k].hp + ' vita' : ''}${USE[k].hun ? '+' + USE[k].hun + ' fame ' : ''}${USE[k].thi ? '+' + USE[k].thi + ' sete' : ''}</small>` : ''}</div>${USE[k] ? `<button data-use="${k}">Usa (${G.inv[k]})</button>` : `<span class="n">${G.inv[k]}</span>`}</div>`).join('') : '<div class="empty">Zaino vuoto. Fruga auto e case.</div>';
    const tl = Object.keys(G.tools).map(k => TOOLS[k].n);
    h += `<div class="row"><div><b>Attrezzi</b><small>${tl.length ? tl.join(', ') : 'Solo i pugni'}</small></div><span></span></div>`;
    h += `<div class="row"><div><b>Statistiche</b><small>Zombie abbattuti: ${G.kills} · Posti frugati: ${G.loots}</small></div><span></span></div>`;
  } else if (tab === 'craft') {
    h += RECIPES.map(r => { const t = TOOLS[r.id], own = !r.item && G.tools[r.id]; return `<div class="row"><div><b>${r.item ? r.n : t.n}</b><small>${r.item ? r.d : t.d}${!r.item ? ' · danno ' + t.dmg : ''}</small><div class="cost">${costHtml(r.c)}</div></div><button data-craft="${r.id}" ${own || !has(r.c) ? 'disabled' : ''}>${own ? 'Fatto' : 'Crea'}</button></div>`; }).join('');
  } else {
    h += Object.entries(PIECES).map(([k, p]) => `<div class="row"><div><b>${p.n}</b><small>${p.d}</small><div class="cost">${costHtml(p.c)}</div></div><button data-build="${k}" ${has(p.c) ? '' : 'disabled'}>Piazza</button></div>`).join('');
  }
  $('pbody').innerHTML = h;
}
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.use) { const k = b.dataset.use, u = USE[k], p = G.p; if (G.inv[k] <= 0) return; G.inv[k]--; p.hp = Math.min(100, p.hp + (u.hp || 0)); p.hun = Math.min(100, p.hun + (u.hun || 0)); p.thi = Math.min(100, p.thi + (u.thi || 0)); toast(u.t); bars(); }
  if (b.dataset.craft) { const r = RECIPES.find(x => x.id === b.dataset.craft); if (!has(r.c)) return; for (const k in r.c) G.inv[k] -= r.c[k]; if (r.item) G.inv[r.id] = (G.inv[r.id] || 0) + 1; else { G.tools[r.id] = 1; refreshWeapon(); } toast((r.item ? r.n : TOOLS[r.id].n) + ' pronta'); }
  if (b.dataset.build) { closePanel(); startBuild(b.dataset.build); return; }
  renderPanel(); save();
});
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; renderPanel(); }));
function openPanel(t) { if (S.dead) return; cancelSearch(); tab = t; S.paused = true; renderPanel(); $('bag').hidden = false; }
function closePanel() { $('bag').hidden = true; S.paused = false; }
$('bClose').onclick = closePanel; $('bag').addEventListener('click', e => { if (e.target.id === 'bag') closePanel(); });
$('bBag').onclick = () => openPanel('inv'); $('bBuild').onclick = () => openPanel('build');
$('bSneak').onclick = () => { S.sneak = !S.sneak; $('bSneak').setAttribute('aria-pressed', S.sneak); };

/* ---------- modalità costruzione ---------- */
let ghost = null;
function startBuild(k) { S.build = { k, rot: 0, ok: false, x: 0, z: 0 }; ghost = new T.Mesh(GEO[k], GHOST_OK); scene.add(ghost); $('acts').hidden = true; $('buildbar').hidden = false; $('bName').textContent = PIECES[k].n; }
function stopBuild() { if (ghost) scene.remove(ghost); ghost = null; S.build = null; $('acts').hidden = false; $('buildbar').hidden = true; }
function updateGhost() {
  const b = S.build, p = G.p, x = Math.round(p.x + Math.sin(p.rot) * 2.3), z = Math.round(p.z + Math.cos(p.rot) * 2.3);
  b.x = x; b.z = z; ghost.position.set(x, .02, z); ghost.rotation.y = b.rot * PI / 2;
  let ok = has(PIECES[b.k].c);
  const c = pieceCol(b.k, x, z, b.rot);
  if (ok && c) { const e = { x: p.x, z: p.z }; if (pushOut(e, .4, c)) ok = false; }
  if (ok) { const ch = chunkAt(x, z); if (ch && ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1) ok = false; }
  if (ok && b.k !== 'pavimento') { if (blockedAt(x, z, .3)) ok = false; for (const o of builds) if (o.k !== 'pavimento' && Math.hypot(o.x - x, o.z - z) < .5 && o.rot % 2 === b.rot % 2) ok = false; }
  if (ok && b.k === 'pavimento') for (const o of builds) if (o.k === 'pavimento' && o.x === x && o.z === z) ok = false;
  b.ok = ok; ghost.material = ok ? GHOST_OK : GHOST_NO;
}
$('bRot').onclick = () => { if (S.build) S.build.rot = (S.build.rot + 1) % 4; };
$('bStop').onclick = stopBuild;
$('bPlace').onclick = () => {
  const b = S.build; if (!b) return; if (!b.ok) { toast(has(PIECES[b.k].c) ? 'Non c\'è spazio qui' : 'Materiali insufficienti', '#ff6a5a'); return; }
  for (const k in PIECES[b.k].c) G.inv[k] -= PIECES[b.k].c[k];
  addBuild({ k: b.k, x: b.x, z: b.z, rot: b.rot, hp: PIECES[b.k].hp }); G.builds = builds.map(o => ({ k: o.k, x: o.x, z: o.z, rot: o.rot, hp: o.hp }));
  noise(b.x, b.z, 7, true); save();
  if (!has(PIECES[b.k].c)) { toast('Materiali finiti'); stopBuild(); }
};

/* ---------- azioni ---------- */
const LABEL = { hit: 'Colpisci', chop: 'Taglia', mine: 'Scava', pick: 'Raccogli', search: 'Fruga', drink: 'Bevi', air: 'Colpisci' };
function context() {
  const p = G.p, t = bestTool(), wr = t ? t.rng : 1.6;
  let best = null, bd = 1e9;
  for (const z of zs) { const d = Math.hypot(z.x - p.x, z.z - p.z); if (d < wr + .5 && d < bd) { bd = d; best = { k: 'hit', tg: z }; } }
  if (best) return best;
  bd = 2.6;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue;
    for (const R of ch.res) { if (Math.abs(R.x - p.x) > 4 || Math.abs(R.z - p.z) > 4) continue; const d = Math.hypot(R.x - p.x, R.z - p.z) - (R.k === 'tree' ? .45 * R.s : R.k === 'rock' ? .85 * R.s : .3);
      if (R.k === 'bush' ? R.berries : R.alive) if (d < bd) { bd = d; best = { k: R.k === 'tree' ? 'chop' : R.k === 'rock' ? 'mine' : 'pick', tg: R }; } }
    for (const L of ch.loot) { if (L.done) continue; const d = Math.hypot(L.ix - p.x, L.iz - p.z) - (L.k === 'car' ? 1.6 : .4); if (d < bd) { bd = d; best = { k: 'search', tg: L }; } }
    if (ch.water) { const d = Math.hypot(ch.water.x - p.x, ch.water.z - p.z) - ch.water.r; if (d < 1.8 && d < bd) { bd = d; best = { k: 'drink', tg: ch.water }; } }
  }
  return best || { k: 'air' };
}
function face(x, z) { const p = G.p; p.rot = Math.atan2(x - p.x, z - p.z); }
function gain(k, n, x, z, y = 1.8) { G.inv[k] = (G.inv[k] || 0) + n; floater(x, y, z, '+' + n + ' ' + ITEMS[k].toLowerCase(), '#efe6d2'); }
function act() {
  if (S.cd > 0 || S.search || S.dead) return;
  const c = S.ctx || context(), p = G.p, t = bestTool();
  if (c.k === 'search') { startSearch(c.tg); return; }
  S.sw = .3;
  if (c.k === 'hit' || c.k === 'air') {
    S.cd = .5;
    if (c.k === 'air') { noise(p.x, p.z, 3, false); return; }
    const z = c.tg; face(z.x, z.z);
    const sneaky = z.state !== 'chase', dmg = (t ? t.dmg : 8) * (sneaky ? 3 : 1);
    z.hp -= dmg; z.hit = .18; const d = Math.hypot(z.x - p.x, z.z - p.z) || 1; z.x += (z.x - p.x) / d * .7; z.z += (z.z - p.z) / d * .7;
    if (sneaky) floater(z.x, 2.5, z.z, 'Colpo furtivo!', '#9fd67a');
    noise(p.x, p.z, sneaky ? 4 : 7, !sneaky);
    if (z.hp <= 0) killZombie(z, true); else { z.state = 'chase'; z.last = G.t; z.tx = p.x; z.tz = p.z; }
    return;
  }
  S.cd = .45;
  const R = c.tg; face(R.x, R.z);
  if (c.k === 'chop') { const n = G.tools.ascia ? 2 : 1; R.hp -= n; gain('legno', n, R.x, R.z, 2.5); noise(p.x, p.z, 6, true); if (R.hp <= 0) { R.alive = false; G.taken[R.id] = G.t; setInst(R, false); floater(R.x, 3, R.z, 'Albero abbattuto', '#efe6d2'); } }
  else if (c.k === 'mine') { const n = G.tools.piccone ? 2 : 1; R.hp -= n; gain('pietra', n, R.x, R.z, 1.5); noise(p.x, p.z, 7, true); if (R.hp <= 0) { R.alive = false; G.taken[R.id] = G.t; setInst(R, false); } }
  else if (c.k === 'pick') { R.berries = false; G.taken[R.id] = G.t; setInst(R, false, true); gain('bacche', 2 + ((Math.random() * 2) | 0), R.x, R.z, 1.4); noise(p.x, p.z, 1.5, false); }
  else if (c.k === 'drink') { p.thi = Math.min(100, p.thi + 22); floater(p.x, 2.2, p.z, '+sete', '#5fb0d9'); S.cd = .7; noise(p.x, p.z, 2, false); }
}
const DUR = { car: 2.4, house: 3.6, crate: 1.4 };
function startSearch(L) {
  face(L.x, L.z); S.search = { L, t: 0, dur: DUR[L.k], nt: 0 };
  noise(G.p.x, G.p.z, L.k === 'house' ? 5 : 4, true);
  if (L.k === 'car' && Math.random() < .16) { noise(L.x, L.z, 30, true); toast('ALLARME! Scappa o preparati', '#ff6a5a'); L.alarm = 6; }
}
function cancelSearch(msg) { if (!S.search) return; S.search = null; $('bAct').style.setProperty('--p', 0); if (msg) toast(msg); }
const pick = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
function finishSearch(L) {
  S.search = null; $('bAct').style.setProperty('--p', 0);
  L.done = true; G.taken[L.id] = G.t; G.loots++;
  L.mesh.geometry = L.k === 'car' ? GEO.car[L.v][1] : L.k === 'house' ? GEO.house[L.v][1] : GEO.crate[1];
  const got = {}, R = Math.random, add = (k, n) => { if (n > 0) got[k] = (got[k] || 0) + n; };
  if (L.k === 'car') { add('metallo', pick(1, 3)); if (R() < .5) add('stoffa', pick(1, 2)); if (R() < .4) add('acqua', 1); if (R() < .25) add('cibo', 1); }
  else if (L.k === 'house') { add('cibo', pick(1, 3)); if (R() < .65) add('acqua', pick(1, 2)); add('stoffa', pick(1, 2)); if (R() < .3) add('bende', 1); if (R() < .35) add('metallo', 1); }
  else { add('legno', 2); add('stoffa', 1); if (R() < .4) add('cibo', 1); if (R() < .45) add('metallo', pick(1, 2)); }
  let y = 2.2; for (const k in got) { gain(k, got[k], L.x, L.z, y); y += .5; }
  if (!G.tools.mazza && R() < (L.k === 'house' ? .14 : .05)) { G.tools.mazza = 1; refreshWeapon(); toast('Hai trovato una mazza da baseball!', '#9fd67a'); }
  else if (!Object.keys(got).length) toast('Niente di utile');
  save();
}

/* ---------- input ---------- */
const joy = $('joy'), knob = joy.firstChild; let jid = null, jc = { x: 0, y: 0 };
const jHome = () => { joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; knob.style.transform = ''; };
cv.addEventListener('pointerdown', e => { if (jid !== null || e.clientX > innerWidth * .55) return; jid = e.pointerId; jc = { x: e.clientX, y: e.clientY }; joy.style.left = (e.clientX - 58) + 'px'; joy.style.top = (e.clientY - 58) + 'px'; joy.style.bottom = 'auto'; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (e.pointerId !== jid) return; let x = e.clientX - jc.x, y = e.clientY - jc.y; const d = Math.hypot(x, y), mx = 48; if (d > mx) { x = x / d * mx; y = y / d * mx; } knob.style.transform = `translate(${x}px,${y}px)`; S.joy = { x: x / mx, y: y / mx }; });
const jEnd = e => { if (e.pointerId !== jid) return; jid = null; S.joy = { x: 0, y: 0 }; jHome(); };
cv.addEventListener('pointerup', jEnd); cv.addEventListener('pointercancel', jEnd);
const bA = $('bAct');
bA.addEventListener('pointerdown', e => { e.preventDefault(); S.hold = true; act(); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bA.addEventListener(ev, () => S.hold = false);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); S.keys[k] = true;
  if (k === ' ') { e.preventDefault(); if (!e.repeat) act(); }
  if (k === 'c' && !e.repeat) $('bSneak').click();
  if (k === 'i' && !e.repeat) $('bag').hidden ? openPanel('inv') : closePanel();
  if (k === 'b' && !e.repeat) $('bag').hidden ? openPanel('build') : closePanel();
  if (S.build) { if (k === 'r') $('bRot').click(); if (k === 'enter') $('bPlace').click(); if (k === 'escape') stopBuild(); }
});
addEventListener('keyup', e => S.keys[e.key.toLowerCase()] = false);
addEventListener('blur', () => { S.keys = {}; S.hold = false; });

/* ---------- salvataggio ---------- */
function save() { if (!G || S.dead) return; try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (_) {} }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch (_) { return null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

/* ---------- ciclo principale ---------- */
const YAW = .75;
function step(dt) {
  const p = G.p;
  G.t += dt;
  const ph = G.t % CYC;
  const duskW = sstep(230, 285, ph) * (1 - sstep(295, 340, ph)) + sstep(440, 458, ph) * (1 - sstep(462, 480, ph));
  const wasNight = nightW > .5; nightW = sstep(285, 335, ph) * (1 - sstep(445, 472, ph));
  if (!wasNight && nightW > .5) toast('Cala la notte. Ora escono in tanti.', '#ffb48a');
  if (wasNight && nightW <= .5) { toast('Giorno ' + (Math.floor(G.t / CYC) + 1) + ': sei ancora vivo'); save(); }
  // movimento
  let jx = S.joy.x + ((S.keys.d || S.keys.arrowright) ? 1 : 0) - ((S.keys.a || S.keys.arrowleft) ? 1 : 0);
  let jy = S.joy.y + ((S.keys.s || S.keys.arrowdown) ? 1 : 0) - ((S.keys.w || S.keys.arrowup) ? 1 : 0);
  const jm = Math.hypot(jx, jy); if (jm > 1) { jx /= jm; jy /= jm; }
  const moving = jm > .15 && !S.search;
  if (S.search && jm > .4) cancelSearch('Interrotto');
  if (moving) {
    const fx = -Math.sin(YAW), fz = -Math.cos(YAW), rx = Math.cos(YAW), rz = -Math.sin(YAW);
    const mx = rx * jx - fx * jy, mz = rz * jx - fz * jy, sp = (S.sneak ? 2.1 : 4.6) * Math.min(1, jm);
    p.x += mx * sp * dt; p.z += mz * sp * dt; p.rot = Math.atan2(mx, mz); S.walk += dt * sp * 2.2;
    S.noiseT -= dt; if (S.noiseT <= 0 && !S.sneak) { S.noiseT = .5; noise(p.x, p.z, jm > .7 ? 6 : 4, false); }
  }
  collide(p, .38, false);
  const ch = chunkAt(p.x, p.z);
  S.cd -= dt; S.sw -= dt; S.hurt -= dt;
  if (S.hold && !S.build) act();
  // ricerca
  if (S.search) {
    const s = S.search, L = s.L; s.t += dt; s.nt -= dt;
    if (Math.hypot(L.ix - p.x, L.iz - p.z) > (L.k === 'car' ? 3.4 : 2.6)) cancelSearch('Troppo lontano');
    else { if (s.nt <= 0) { s.nt = 1; noise(p.x, p.z, 3, false); } bA.style.setProperty('--p', Math.min(100, s.t / s.dur * 100)); if (s.t >= s.dur) finishSearch(L); }
  }
  // sopravvivenza
  p.hun -= dt * .16; p.thi -= dt * .23;
  if (p.hun <= 0) { p.hun = 0; p.hp -= dt * 1.5; } if (p.thi <= 0) { p.thi = 0; p.hp -= dt * 1.8; }
  if (p.hun > 50 && p.thi > 50 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * .5);
  let nearFire = false; for (const f of flames) if (Math.hypot(f.x - p.x, f.z - p.z) < 4.5) nearFire = true;
  if (nearFire) p.hp = Math.min(100, p.hp + dt * 2);
  // nascosto?
  let hidden = false;
  if (S.sneak && ch) for (const c2 of chunks.values()) { if (Math.abs(c2.ox - p.x) > CS || Math.abs(c2.oz - p.z) > CS) continue; for (const R of c2.res) if (R.k === 'bush' && Math.abs(R.x - p.x) < 1.4 && Math.abs(R.z - p.z) < 1.4 && Math.hypot(R.x - p.x, R.z - p.z) < 1.2) { hidden = true; break; } if (hidden) break; }
  // zombie: comparsa
  const night = nightW > .5, want = Math.min(16, (night ? 10 : 4) + (ch && ch.biome === 'town' ? 4 : 0) + Math.floor(G.t / CYC));
  S.spawnT = (S.spawnT || 0) - dt;
  if (zs.length < want && S.spawnT <= 0) {
    S.spawnT = night ? 1.5 : 4;
    const a = Math.random() * 6.28, d = 24 + Math.random() * 10, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
    let safe = true; for (const f of flames) if (Math.hypot(f.x - x, f.z - z) < 10) safe = false;
    if (safe && !blockedAt(x, z, .5)) spawnZombie(x, z);
  }
  // zombie: comportamento
  let chasing = 0, sus = 0;
  const litNear = nearFire && night;
  for (let i = zs.length - 1; i >= 0; i--) {
    const z = zs[i], dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz);
    if (d > 55) { killZombie(z, false); continue; }
    let range = (night ? 7.5 : 12.5) * (S.sneak ? .55 : 1) * (z.state === 'chase' ? 1.6 : 1) * (litNear ? 1.6 : 1);
    if (hidden && !(z.state === 'chase' && d < 2.5)) range = 0;
    const seen = d < range && (Math.abs(angDiff(Math.atan2(dx, dz), z.rot)) < 1.05 || d < 2 || z.state === 'chase');
    if (seen) { if (z.state !== 'chase') { floater(z.x, 2.6, z.z, '!', '#ff6a5a'); noise(z.x, z.z, 6, false); } z.state = 'chase'; z.tx = p.x; z.tz = p.z; z.last = G.t; }
    else if (z.state === 'chase' && G.t - z.last > 3.5) z.state = 'inv';
    let ax = 0, az = 0, sp = 0;
    if (z.state === 'chase' || z.state === 'inv') {
      const tx = z.tx - z.x, tz = z.tz - z.z, td = Math.hypot(tx, tz);
      if (z.state === 'inv' && td < 1.2) { z.state = 'look'; z.look = 3; }
      else if (td > .05) { ax = tx / td; az = tz / td; sp = z.state === 'chase' ? (night ? 4.3 : 3.6) : 2.5; }
    } else if (z.state === 'look') { z.look -= dt; z.rot += Math.sin(G.t * 2 + i) * dt * 1.5; if (z.look <= 0) z.state = 'wander'; }
    else { if (Math.random() < dt * .4) z.wa += (Math.random() - .5) * 2; ax = Math.sin(z.wa); az = Math.cos(z.wa); sp = 1.1; }
    for (const f of flames) { const fx = z.x - f.x, fz = z.z - f.z, fd = Math.hypot(fx, fz); if (fd < 7.5 && fd > .01) { ax += fx / fd * 2.5; az += fz / fd * 2.5; sp = Math.max(sp, 2.5); } }
    for (const o of zs) if (o !== z) { const ox = z.x - o.x, oz2 = z.z - o.z, od = Math.hypot(ox, oz2); if (od < .9 && od > .01) { z.x += ox / od * (.9 - od) * .5; z.z += oz2 / od * (.9 - od) * .5; } }
    const am = Math.hypot(ax, az);
    if (am > .01 && sp > 0) {
      ax /= am; az /= am; z.x += ax * sp * z.sp * dt; z.z += az * sp * z.sp * dt;
      z.rot += angDiff(Math.atan2(ax, az), z.rot) * Math.min(1, dt * 8); z.ph += dt * sp * 2.4;
    }
    const hb = collide(z, .4, true);
    if (hb && z.state === 'chase' && hb.hp < 900) { hb.hp -= dt * 15; z.atkB = (z.atkB || 0) + dt; if (hb.hp <= 0) { removeBuild(hb); toast(PIECES[hb.k].n + ' distrutto!', '#ff6a5a'); } }
    if (z.state === 'chase' && d < 1.35) { z.atk += dt; if (z.atk > .75) { z.atk = 0; if (Math.hypot(p.x - z.x, p.z - z.z) < 1.7) { const dmg = night ? 12 : 9; p.hp -= dmg; S.hurt = .3; floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); cancelSearch(); } } } else z.atk = 0;
    if (z.state === 'chase') chasing++; else if (z.state === 'inv' || z.state === 'look') sus++;
    z.hit -= dt;
  }
  if (chasing) setStealth('Ti hanno visto!', 'bad'); else if (hidden) setStealth('Nascosto', 'ok'); else if (sus) setStealth('Sospetto…', 'warn'); else setStealth(S.sneak ? 'Furtivo' : 'Visibile', S.sneak ? 'ok' : '');
  if (p.hp <= 0) die();
  // anelli di rumore
  for (let i = rings.length - 1; i >= 0; i--) { const R = rings[i]; R.t += dt * 1.6; const s = Math.max(.01, R.r * R.t); R.m.scale.set(s, s, 1); R.m.material.opacity = .55 * (1 - R.t); if (R.t >= 1) { scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); rings.splice(i, 1); } }
  if (S.build) updateGhost();
  S.ctx = S.build ? null : context();
  S.saveT -= dt; if (S.saveT <= 0) { S.saveT = 8; save(); }
  updateChunks();
}
function die() {
  S.dead = true; S.paused = true; cancelSearch(); stopBuild();
  try { localStorage.removeItem(SAVE); } catch (_) {}
  $('dsum').textContent = `Sei sopravvissuto fino al giorno ${Math.floor(G.t / CYC) + 1}, hai frugato ${G.loots} posti e abbattuto ${G.kills} zombie.`;
  $('dead').hidden = false;
}

/* ---------- disegno ---------- */
function light(dt, t) {
  const ph = G.t % CYC;
  const duskW = sstep(230, 285, ph) * (1 - sstep(295, 340, ph)) + sstep(440, 458, ph) * (1 - sstep(462, 480, ph));
  const A = PAL.day, B = PAL.dusk, C = PAL.night;
  cBg.copy(A.bg).lerp(B.bg, duskW).lerp(C.bg, nightW); cSky.copy(A.sky).lerp(B.sky, duskW).lerp(C.sky, nightW); cGr.copy(A.gr).lerp(B.gr, duskW).lerp(C.gr, nightW); cSun.copy(A.sun).lerp(B.sun, duskW).lerp(C.sun, nightW);
  scene.background = cBg; scene.fog.color.copy(cBg); scene.fog.near = lerp(26, 12, nightW); scene.fog.far = lerp(62, 40, nightW);
  hemi.color.copy(cSky); hemi.groundColor.copy(cGr); hemi.intensity = lerp(lerp(A.hi, B.hi, duskW), C.hi, nightW);
  sun.color.copy(cSun); sun.intensity = lerp(lerp(A.si, B.si, duskW), C.si, nightW); ren.toneMappingExposure = lerp(lerp(A.exp, B.exp, duskW), C.exp, nightW);
  const p = G.p, sa = ph / CYC * 6.28, sh = lerp(26, 12, duskW);
  sun.position.set(p.x - 16 + Math.sin(sa) * 6, nightW > .5 ? 22 : sh, p.z - 8 + Math.cos(sa) * 4); sun.target.position.set(p.x, 0, p.z);
  torch.intensity = nightW * 2.6; torch.position.set(p.x, 1.7, p.z); torch.target.position.set(p.x + Math.sin(p.rot) * 7, 0, p.z + Math.cos(p.rot) * 7);
  const near = flames.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  fireLights.forEach((l, i) => { const f = near[i]; if (f && Math.hypot(f.x - p.x, f.z - p.z) < 40) { l.position.set(f.x, 1.3, f.z); l.intensity = (1.4 + nightW * 2.4) * (.85 + Math.sin(t * 13 + i) * .08 + Math.sin(t * 7.3 + i * 2) * .07); } else l.intensity = 0; });
  for (const f of flames) f.fl.forEach((m, i) => { const k = 1 + Math.sin(t * (9 + i * 3) + i + f.x) * .12; m.scale.set(k, 1 + Math.sin(t * (11 + i * 2) + f.z) * .18, k); });
}
function animate(dt, t) {
  const p = G.p;
  hero.g.position.set(p.x, 0, p.z); hero.g.rotation.y = lerpAngle(hero.g.rotation.y, p.rot, Math.min(1, dt * 14));
  const sw = Math.sin(S.walk) * .6, mv = Math.hypot(S.joy.x, S.joy.y) > .15 || S.keys.w || S.keys.a || S.keys.s || S.keys.d;
  hero.legs[0].rotation.x = mv ? sw : 0; hero.legs[1].rotation.x = mv ? -sw : 0;
  hero.body.position.y = S.sneak ? -.25 : 0; hero.body.rotation.x = S.sneak ? .35 : 0;
  const swing = S.sw > 0 ? Math.sin((1 - S.sw / .3) * PI) : 0, srch = S.search ? Math.sin(t * 10) * .4 : 0;
  hero.arms[0].rotation.x = -.5 - swing * 1.6 + (mv ? -sw * .4 : 0) + srch; hero.arms[1].rotation.x = (mv ? sw * .5 : .1) - srch;
  hero.g.visible = !(S.hurt > 0 && Math.sin(t * 40) > .6);
  for (const z of zs) {
    z.m.g.position.set(z.x, 0, z.z); z.m.g.rotation.y = z.rot;
    const s = Math.sin(z.ph) * .5; z.m.legs[0].rotation.x = s; z.m.legs[1].rotation.x = -s;
    z.m.arms[0].rotation.x = -1.45 + Math.sin(z.ph + 1) * .15; z.m.arms[1].rotation.x = -1.45 + Math.sin(z.ph + 2.5) * .15;
    z.m.body.rotation.z = Math.sin(z.ph * .5) * .06; z.m.body.position.y = z.hit > 0 ? .15 : 0;
    const ic = z.state === 'chase' ? '!' : (z.state === 'inv' || z.state === 'look') ? '?' : '';
    if (ic !== z.ic) { z.ic = ic; z.icon.textContent = ic; z.icon.style.color = ic === '!' ? '#ff6a5a' : '#f0c14a'; }
    if (ic) { const [x, y, vis] = toScreen(z.x, 2.5, z.z); z.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; z.icon.style.display = vis ? '' : 'none'; }
  }
  for (let i = fls.length - 1; i >= 0; i--) { const f = fls[i]; f.t -= dt; f.y += dt * .9; const [x, y] = toScreen(f.x, f.y, f.z); f.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; f.e.style.opacity = Math.min(1, f.t * 1.5); if (f.t <= 0) { f.e.remove(); fls.splice(i, 1); } }
  // camera
  const el = .92, r = innerWidth < innerHeight ? 21 : 19;
  cam.position.set(p.x + Math.sin(YAW) * Math.cos(el) * r, Math.sin(el) * r, p.z + Math.cos(YAW) * Math.cos(el) * r); cam.lookAt(p.x, .8, p.z);
}
const lerpAngle = (a, b, t) => a + angDiff(b, a) * t;
const mctx = $('map').getContext('2d');
function drawMap() {
  const W = 224, sc = 3, p = G.p, c = mctx; c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.clip();
  c.fillStyle = '#1d2316'; c.fillRect(0, 0, W, W);
  c.translate(W / 2, W / 2); c.rotate(YAW); c.scale(sc, sc); c.translate(-p.x, -p.z);
  const BC = { forest: '#2f4020', field: '#55602c', town: '#5a5c46', lake: '#4a5a2c' };
  for (const ch of chunks.values()) {
    c.fillStyle = BC[ch.biome]; c.fillRect(ch.ox - CS / 2, ch.oz - CS / 2, CS + .5, CS + .5);
    c.fillStyle = '#2e2d2a'; if (roadX(ch.cx, ch.cz)) c.fillRect(ch.ox - CS / 2, ch.oz - 3, CS + .5, 6); if (roadZ(ch.cx, ch.cz)) c.fillRect(ch.ox - 3, ch.oz - CS / 2, 6, CS + .5);
    if (ch.water) { c.fillStyle = '#3f7d8c'; c.beginPath(); c.arc(ch.water.x, ch.water.z, ch.water.r, 0, 7); c.fill(); }
    for (const L of ch.loot) { c.fillStyle = L.done ? '#6a6a62' : L.k === 'house' ? '#e2662b' : L.k === 'car' ? '#e9b34a' : '#c9a46a'; const s = L.k === 'house' ? 5 : L.k === 'car' ? 3 : 1.6; c.fillRect(L.x - s / 2, L.z - s / 2, s, s); }
  }
  c.fillStyle = '#8a6232'; for (const b of builds) c.fillRect(b.x - 1, b.z - 1, 2, 2);
  for (const z of zs) if (Math.hypot(z.x - p.x, z.z - p.z) < 22) { c.fillStyle = z.state === 'chase' ? '#ff4a3a' : '#a33'; c.beginPath(); c.arc(z.x, z.z, 1, 0, 7); c.fill(); }
  c.restore();
  c.save(); c.translate(W / 2, W / 2); c.rotate(-(p.rot - YAW + PI)); c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(0, 3); c.lineTo(-6, 6); c.closePath(); c.fill(); c.restore();
}
const resize = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 50 : 36; cam.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; const t = now / 1000;
  if (G && !S.paused) step(dt);
  if (G) {
    light(dt, t); animate(dt, t);
    S.uiT -= dt; if (S.uiT <= 0) { S.uiT = .2; bars(); if (S.ctx) { const l = LABEL[S.ctx.k]; if (bA.textContent !== l) bA.textContent = l; } }
    S.mapT -= dt; if (S.mapT <= 0) { S.mapT = .3; drawMap(); }
    ren.render(scene, cam);
  }
  requestAnimationFrame(loop);
}

/* ---------- avvio ---------- */
function clearWorld() {
  for (const ch of chunks.values()) { scene.remove(ch.group); ch.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const g of ch.disp) g.dispose(); }
  chunks.clear(); while (zs.length) killZombie(zs[0], false); while (builds.length) removeBuild(builds[0]);
  fls.forEach(f => f.e.remove()); fls.length = 0;
}
function begin(g) {
  clearWorld(); G = g; S.dead = false; S.search = null; S.sneak = false; $('bSneak').setAttribute('aria-pressed', 'false');
  makeHero(); for (const b of G.builds.slice()) addBuild(b); G.builds = builds.map(o => ({ k: o.k, x: o.x, z: o.z, rot: o.rot, hp: o.hp }));
  updateChunks(); bars(); drawMap();
  $('start').hidden = true; $('dead').hidden = true; S.paused = false;
  toast('Giorno ' + (Math.floor(G.t / CYC) + 1) + '. Trova cibo e acqua.');
  save();
}
$('bNew').onclick = () => begin(newG());
$('bCont').onclick = () => { const s = loadSave(); if (s) begin(s); else begin(newG()); };
$('bAgain').onclick = () => begin(newG());
const sv = loadSave();
if (sv) { $('bCont').hidden = false; $('bNew').classList.add('alt'); $('startNote').textContent = `Partita salvata: giorno ${Math.floor(sv.t / CYC) + 1}`; }
$('load').remove();
window.ZM = { get G() { return G; }, S, zs, builds, chunks, act, context, step };
requestAnimationFrame(loop);
}
