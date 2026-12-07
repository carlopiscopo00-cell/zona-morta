'use strict';
/* Zona Morta — mondo infinito, case esplorabili, furtività, inventario a slot, equipaggiamento, crafting, base. */
{
const T = THREE, $ = id => document.getElementById(id), PI = Math.PI;
const CS = 32, CYC = 480, SAVE = 'zm3d_save2', RESPAWN = 600;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
const angDiff = (a, b) => { let d = a - b; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
const lerpAngle = (a, b, t) => a + angDiff(b, a) * t;
function hi(x, z, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; }
const h01 = (x, z, s) => hi(x, z, s) / 4294967296;
function rng(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function vn(x, z, s) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); return lerp(lerp(h01(xi, zi, s), h01(xi + 1, zi, s), u), lerp(h01(xi, zi + 1, s), h01(xi + 1, zi + 1, s), u), v); }
const RND = Math.random, pick = (a, b) => a + ((RND() * (b - a + 1)) | 0);

/* ================= OGGETTI ================= */
const IT = {
  legno: { n: 'Legno', st: 20, d: 'Materiale da costruzione' }, pietra: { n: 'Pietra', st: 20, d: 'Materiale da costruzione' },
  metallo: { n: 'Rottami', st: 20, d: 'Metallo recuperato' }, stoffa: { n: 'Stoffa', st: 20, d: 'Per bende, zaini e armi' }, chiodi: { n: 'Chiodi', st: 40, d: 'Si fanno al banco con i rottami' },
  smartwatch: { n: 'Smartwatch', slot: 'polso', leg: 1, d: 'LEGGENDARIO. Indossalo al polso: minimappa, avvisi sugli eventi e 3 punti da segnare. Funziona a pile' },
  pile: { n: 'Pile', st: 10, use: {}, d: 'Ricaricano lo smartwatch: usale per caricarlo' },
  bacche: { n: 'Bacche', st: 10, use: { hun: 8, thi: 3 }, d: '+8 fame, +3 sete' }, cibo: { n: 'Scatoletta', st: 5, use: { hun: 35 }, d: '+35 fame' },
  acqua: { n: 'Bottiglia d\'acqua', st: 5, use: { thi: 40 }, d: '+40 sete' }, bende: { n: 'Bende', st: 5, use: { hp: 30 }, d: '+30 vita' }, medkit: { n: 'Kit medico', st: 3, use: { hp: 75 }, d: '+75 vita' },
  ascia: { n: 'Ascia di pietra', slot: 'mano', tool: 'axe', dmg: 14, rng: 1.9, dur: 60, d: 'Taglia alberi più in fretta' },
  piccone: { n: 'Piccone di pietra', slot: 'mano', tool: 'pick', dmg: 10, rng: 1.8, dur: 60, d: 'Scava pietra più in fretta' },
  lancia: { n: 'Lancia', slot: 'mano', dmg: 20, rng: 2.7, dur: 45, d: 'Colpisce da lontano' },
  mazza: { n: 'Mazza da baseball', slot: 'mano', dmg: 22, rng: 2, dur: 90, d: 'Si trova frugando' },
  asciaf: { n: 'Ascia di ferro', slot: 'mano', tool: 'axe', dmg: 24, rng: 2, dur: 150, d: 'Arma e attrezzo robusto' },
  chiodata: { n: 'Mazza chiodata', slot: 'mano', dmg: 32, rng: 2.1, dur: 110, d: 'Fa malissimo' },
  machete: { n: 'Machete', slot: 'mano', dmg: 28, rng: 2, dur: 130, d: 'Lama lunga e affilata. Si trova frugando' },
  spranga: { n: 'Piede di porco', slot: 'mano', dmg: 20, rng: 1.9, dur: 220, d: 'Robustissimo, quasi non si rompe' },
  cappello: { n: 'Cappello', slot: 'testa', arm: 4, d: 'Armatura +4' }, elmetto: { n: 'Elmetto', slot: 'testa', arm: 12, d: 'Armatura +12' },
  giacca: { n: 'Giacca', slot: 'corpo', arm: 8, d: 'Armatura +8' }, giubbotto: { n: 'Giubbotto antiproiettile', slot: 'corpo', arm: 22, d: 'Armatura +22' },
  jeans: { n: 'Jeans', slot: 'gambe', arm: 5, d: 'Armatura +5' }, scarponi: { n: 'Scarponi', slot: 'piedi', arm: 4, d: 'Armatura +4, passi più silenziosi' },
  picconef: { n: 'Piccone di ferro', slot: 'mano', tool: 'pick', dmg: 18, rng: 1.9, dur: 150, d: 'Scava il triplo della pietra' },
  pistola: { n: 'Pistola', slot: 'mano', gun: 1, dmg: 60, rng: 11, dur: 220, cd: .55, d: 'Spara a distanza. Rumorosissima: attira tutti gli zombie' },
  fucile: { n: 'Fucile', slot: 'mano', gun: 1, dmg: 110, rng: 17, dur: 160, cd: 1.1, d: 'Potentissimo e lontano. Il rumore si sente da lontanissimo' },
  munizioni: { n: 'Munizioni', st: 30, d: 'Rare. Servono per pistola e fucile' },
  zaino: { n: 'Zaino', slot: 'zaino', bag: 8, d: '+8 posti' }, zainog: { n: 'Zaino grande', slot: 'zaino', bag: 16, d: '+16 posti' }
};
for (const k in IT) if (!IT[k].st) IT[k].st = 1;
const EQS = [['testa', 'Testa'], ['corpo', 'Corpo'], ['gambe', 'Gambe'], ['piedi', 'Piedi'], ['mano', 'Mano'], ['zaino', 'Zaino'], ['polso', 'Polso']];
const RECIPES = [
  { id: 'ascia', c: { legno: 3, pietra: 3 } }, { id: 'piccone', c: { legno: 3, pietra: 4 } }, { id: 'lancia', c: { legno: 4, pietra: 1, stoffa: 1 } },
  { id: 'bende', c: { stoffa: 2 } }, { id: 'zaino', c: { stoffa: 6, legno: 2 } },
  { id: 'chiodi', c: { metallo: 1 }, n: 5, bench: 1 }, { id: 'asciaf', c: { legno: 2, metallo: 4 }, bench: 1 }, { id: 'picconef', c: { legno: 2, metallo: 5 }, bench: 1 }, { id: 'chiodata', c: { legno: 4, chiodi: 6, stoffa: 1 }, bench: 1 },
  { id: 'medkit', c: { bende: 2, acqua: 1 }, bench: 1 }, { id: 'zainog', c: { stoffa: 12, metallo: 2, chiodi: 4 }, bench: 1 }
];
const PIECES = {
  falo: { n: 'Falò', c: { legno: 5, pietra: 3 }, hp: 999, d: 'Luce, cure; gli zombie lo evitano' },
  banco: { n: 'Banco da lavoro', c: { legno: 10, pietra: 6 }, hp: 999, d: 'Sblocca muri, porte e armi migliori' },
  muro: { n: 'Muro di pali', c: { legno: 4, chiodi: 2 }, hp: 140, d: 'Blocca gli zombie', bench: 1 },
  porta: { n: 'Porta', c: { legno: 5, chiodi: 4, metallo: 1 }, hp: 170, d: 'Tu passi, loro no', bench: 1 },
  pavimento: { n: 'Pavimento', c: { legno: 3, chiodi: 1 }, hp: 999, d: 'Per una base ordinata', bench: 1 },
  cassa: { n: 'Cassa', c: { legno: 8, chiodi: 4 }, hp: 999, d: '16 posti per conservare', bench: 1 },
  letto: { n: 'Letto', c: { legno: 6, stoffa: 4 }, hp: 999, d: 'Dormi e salta la notte', bench: 1 },
  tavolo: { n: 'Tavolo del sopravvissuto', c: { legno: 8, pietra: 4, stoffa: 3, metallo: 2 }, hp: 999, d: 'Spendi i livelli per migliorare le abilità', bench: 1 }
};
const LOOT = {
  auto: { n: 'Bagagliaio', empty: .25, t: [['metallo', 1, 3, .9], ['stoffa', 1, 2, .5], ['acqua', 1, 1, .35], ['cibo', 1, 1, .25], ['chiodi', 2, 6, .25], ['bende', 1, 1, .12], ['mazza', 1, 1, .05], ['scarponi', 1, 1, .04], ['munizioni', 2, 5, .06], ['pistola', 1, 1, .012], ['spranga', 1, 1, .05], ['pile', 1, 2, .14]] },
  crate: { n: 'Cassa abbandonata', empty: .1, t: [['legno', 2, 4, .7], ['stoffa', 1, 2, .6], ['metallo', 1, 2, .45], ['chiodi', 2, 5, .35], ['cibo', 1, 1, .35]] },
  frigo: { n: 'Frigorifero', empty: .4, t: [['cibo', 1, 2, .6], ['acqua', 1, 2, .55], ['bacche', 2, 4, .2]] },
  credenza: { n: 'Credenza', empty: .35, t: [['cibo', 1, 3, .55], ['stoffa', 1, 2, .3], ['chiodi', 2, 5, .25], ['acqua', 1, 1, .2]] },
  armadio: { n: 'Armadio', empty: .3, t: [['stoffa', 1, 3, .7], ['giacca', 1, 1, .14], ['cappello', 1, 1, .12], ['jeans', 1, 1, .12], ['scarponi', 1, 1, .08], ['zaino', 1, 1, .07]] },
  comodino: { n: 'Comodino', empty: .45, t: [['bende', 1, 1, .35], ['chiodi', 1, 4, .3], ['acqua', 1, 1, .25], ['medkit', 1, 1, .04], ['munizioni', 2, 4, .06], ['pistola', 1, 1, .015]] },
  libreria: { n: 'Libreria', empty: .5, t: [['stoffa', 1, 1, .4], ['chiodi', 2, 4, .3], ['metallo', 1, 1, .25], ['legno', 1, 2, .3]] },
  lavabo: { n: 'Mobiletto del bagno', empty: .35, t: [['bende', 1, 2, .55], ['medkit', 1, 1, .1], ['acqua', 1, 1, .2]] },
  bandit: { n: 'Bandito', empty: 0, t: [['cibo', 1, 3, .7], ['acqua', 1, 2, .6], ['bende', 1, 2, .45], ['chiodi', 3, 8, .4], ['metallo', 1, 3, .4], ['medkit', 1, 1, .15], ['giacca', 1, 1, .12], ['elmetto', 1, 1, .06], ['munizioni', 3, 8, .3], ['pistola', 1, 1, .07]] },
  npc: { n: 'Sopravvissuto', empty: .2, t: [['cibo', 1, 1, .4], ['acqua', 1, 1, .4], ['stoffa', 1, 2, .4]] },
  airdrop: { n: 'Rifornimenti', empty: 0, t: [['pile', 2, 4, .6], ['munizioni', 6, 16, .8], ['pistola', 1, 1, .25], ['fucile', 1, 1, .15], ['medkit', 1, 2, .6], ['cibo', 2, 4, .7], ['acqua', 2, 4, .7], ['giubbotto', 1, 1, .2], ['elmetto', 1, 1, .25], ['zainog', 1, 1, .12], ['machete', 1, 1, .15], ['metallo', 3, 6, .4]] },
  zombie: { n: 'Zombie', empty: .45, t: [['stoffa', 1, 2, .5], ['cibo', 1, 1, .2], ['bende', 1, 1, .12], ['acqua', 1, 1, .12], ['chiodi', 1, 3, .15], ['cappello', 1, 1, .03], ['mazza', 1, 1, .02], ['pile', 1, 1, .06]] },
  super: { n: 'Scaffale del supermercato', empty: .12, t: [['cibo', 1, 4, .8], ['acqua', 1, 3, .7], ['bacche', 2, 5, .3], ['bende', 1, 2, .2], ['stoffa', 1, 2, .2]] },
  farmacia: { n: 'Scaffale della farmacia', empty: .15, t: [['bende', 1, 3, .8], ['medkit', 1, 1, .35], ['acqua', 1, 2, .3]] },
  polizia: { n: 'Armadietto della polizia', empty: .15, t: [['munizioni', 3, 10, .55], ['pistola', 1, 1, .12], ['elmetto', 1, 1, .18], ['giubbotto', 1, 1, .1], ['bende', 1, 2, .3], ['scarponi', 1, 1, .12]] },
  ferramenta: { n: 'Scaffale della ferramenta', empty: .1, t: [['pile', 1, 3, .35], ['chiodi', 5, 15, .8], ['metallo', 2, 5, .7], ['legno', 2, 5, .4], ['asciaf', 1, 1, .08], ['picconef', 1, 1, .08], ['machete', 1, 1, .1], ['spranga', 1, 1, .12]] },
  fattoria: { n: 'Dispensa della fattoria', empty: .2, t: [['cibo', 1, 3, .6], ['bacche', 3, 6, .5], ['acqua', 1, 2, .45], ['stoffa', 1, 3, .4], ['legno', 2, 4, .4], ['scarponi', 1, 1, .08]] },
  benzina: { n: 'Scaffale del distributore', empty: .2, t: [['cibo', 1, 3, .6], ['acqua', 1, 3, .6], ['pile', 1, 2, .3], ['stoffa', 1, 2, .2], ['bende', 1, 1, .2]] },
  motel: { n: 'Armadio del motel', empty: .3, t: [['stoffa', 1, 3, .5], ['bende', 1, 2, .3], ['acqua', 1, 2, .3], ['zaino', 1, 1, .06], ['munizioni', 2, 5, .1], ['pistola', 1, 1, .03], ['giacca', 1, 1, .1]] },
  militare: { n: 'Cassa militare', empty: .05, t: [['munizioni', 5, 15, .75], ['fucile', 1, 1, .12], ['machete', 1, 1, .15], ['pistola', 1, 1, .2], ['giubbotto', 1, 1, .2], ['elmetto', 1, 1, .25], ['medkit', 1, 2, .35], ['zainog', 1, 1, .08]] },
  bunker: { n: 'Scorte del bunker', empty: .05, t: [['cibo', 2, 5, .8], ['acqua', 2, 5, .8], ['medkit', 1, 2, .4], ['munizioni', 4, 10, .5], ['zainog', 1, 1, .15], ['fucile', 1, 1, .06]] },
  garage: { n: 'Scaffale', empty: .25, t: [['metallo', 1, 3, .6], ['chiodi', 3, 8, .5], ['legno', 1, 3, .4], ['elmetto', 1, 1, .05], ['giubbotto', 1, 1, .03], ['munizioni', 2, 6, .1], ['fucile', 1, 1, .015], ['spranga', 1, 1, .08], ['machete', 1, 1, .05]] }
};

/* ================= STATO ================= */
let G = null;
const S = { sneak: false, search: null, build: null, hold: false, cd: 0, sw: 0, hurt: 0, walk: 0, noiseT: 0, paused: true, dead: false, joy: { x: 0, y: 0 }, keys: {}, uiT: 0, mapT: 0, saveT: 0, ctx: null, yaw: .75, inside: null, spawnT: 0 };
function newG(mode) {
  const g = { mode: mode || 'normale', marks: [], v: 2, seed: (Math.random() * 1e9) | 0, t: 20, bid: 1, p: { x: 6, z: 6, rot: PI, hp: 100, hun: 85, thi: 80 }, inv: [], eq: { testa: null, corpo: null, gambe: null, piedi: null, mano: null, zaino: null, polso: null }, cont: {}, taken: {}, builds: [], kills: 0, loots: 0, npcGone: {}, followers: [], xp: 0, lvl: 0, sk: {} };
  g.inv = Array(4).fill(null); g.inv[0] = { id: 'bacche', n: 3 }; g.inv[1] = { id: 'acqua', n: 1 };
  if (g.mode === 'normale') { g.ev = [{ id: 'start', kind: 'start', x: 8.4, z: 4.2, t0: 0, reward: 1 }]; g.cont.start = [{ id: 'smartwatch', n: 1, b: 100 }, { id: 'pile', n: 2 }, { id: 'cibo', n: 2 }, { id: 'acqua', n: 1 }, { id: 'bende', n: 1 }, { id: 'stoffa', n: 2 }]; }
  return g;
}

/* ================= INVENTARIO ================= */
const capacity = () => 4 + (G.eq.zaino ? IT[G.eq.zaino.id].bag : 0);
function fitInv() { const c = capacity(); while (G.inv.length < c) G.inv.push(null); }
const mkItem = (id, n) => { const o = { id, n }; if (IT[id].dur) o.d = IT[id].dur; return o; };
function addTo(arr, id, n, cap) {
  const st = IT[id].st;
  if (st > 1) for (const s of arr) if (s && s.id === id && s.n < st) { const k = Math.min(n, st - s.n); s.n += k; n -= k; if (!n) return 0; }
  for (let i = 0; i < cap && n > 0; i++) if (!arr[i]) { const k = Math.min(n, st); arr[i] = mkItem(id, k); n -= k; }
  return n;
}
const addItem = (id, n) => { const left = addTo(G.inv, id, n, capacity()); if (left < n) discover(id); return left; };
// scoperte: una ricetta compare quando hai visto tutti i suoi ingredienti
function recipeKnown(c) { G.seen = G.seen || {}; return Object.keys(c).every(k => G.seen[k]); }
function discover(id) {
  if (!G) return; G.seen = G.seen || {}; if (G.seen[id]) return; G.seen[id] = 1;
  const news = []; for (const r of RECIPES) if (Object.keys(r.c).includes(id) && recipeKnown(r.c)) news.push(IT[r.id].n); for (const k in PIECES) if (Object.keys(PIECES[k].c).includes(id) && recipeKnown(PIECES[k].c)) news.push(PIECES[k].n);
  if (news.length) { G.newR = (G.newR || 0) + news.length; setTimeout(() => { toast('Nuova ricetta: ' + news.slice(0, 2).join(', ') + (news.length > 2 ? ' e altre ' + (news.length - 2) : ''), '#9fe36a'); SFX.pickup(); }, 400); }
}
const count = id => G.inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
function take(id, n) { for (let i = G.inv.length - 1; i >= 0 && n > 0; i--) { const s = G.inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) G.inv[i] = null; } } }
const hasAll = c => Object.entries(c).every(([k, v]) => count(k) >= v);
const armor = () => EQS.reduce((a, [k]) => a + (G.eq[k] && IT[G.eq[k].id].arm || 0), 0);
const weapon = () => G.eq.mano ? IT[G.eq.mano.id] : null;
/* ================= ESPERIENZA E ABILITÀ ================= */
const SKILLS = [
  ['corsa', 'Corsa', 'Ti muovi più veloce', '+7% velocità'],
  ['resistenza', 'Resistenza', 'Fame e sete calano più piano', '-10% fame e sete'],
  ['furtivita', 'Furtività', 'Fai meno rumore', '-12% rumore'],
  ['forza', 'Forza', 'Colpisci più forte', '+12% danno'],
  ['robustezza', 'Robustezza', 'Subisci meno danni', '-7% danni subiti'],
  ['saccheggio', 'Saccheggio', 'Frughi più in fretta e trovi di più', '-12% tempo, meno casse vuote'],
  ['artigiano', 'Artigiano', 'Gli attrezzi durano di più', '+15% durata']
];
const SKMAX = 5;
const sk = k => (G && G.sk && G.sk[k]) || 0;
const xpNeed = L => 14 + L * 7;
function gainXP(n, x, z) {
  if (!G || S.dead) return; G.xp = (G.xp || 0) + n;
  if (n >= 3 && x !== undefined) floater(x, 2.9, z, '+' + n + ' XP', '#9fe36a');
  let up = false; while (G.xp >= xpNeed(G.lvl || 0)) { G.xp -= xpNeed(G.lvl || 0); G.lvl = (G.lvl || 0) + 1; up = true; }
  if (up) { SFX.levelup(); toast('Livello ' + G.lvl + '! Spendilo al Tavolo del sopravvissuto', '#9fe36a'); }
  xpBar();
}
function xpBar() { if (!G) return; const e = $('xp'); e.firstChild.style.width = Math.min(100, (G.xp || 0) / xpNeed(G.lvl || 0) * 100) + '%'; e.lastChild.textContent = G.lvl || 0; e.lastChild.hidden = !G.lvl; }
const takenMul = () => (1 - Math.min(.6, armor() / 100)) * (1 - .07 * sk('robustezza'));
function wear() { const w = G.eq.mano; if (!w) return; if (RND() < .15 * sk('artigiano')) return; w.d--; if (w.d <= 0) { toast(IT[w.id].n + ' si è rotta!', '#ff6a5a'); G.eq.mano = null; refreshHero(); } }

/* ================= RENDERER ================= */
const cv = $('c'), ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(1.6, devicePixelRatio || 1)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .5, 160);
const L = c => new T.Color(c).convertSRGBToLinear();
scene.fog = new T.Fog(L('#b9c7a8'), 26, 64);
/* ===== stile cartoon: materiali "toon" a gradini ===== */
const TOON = true;
const GRAD = (() => { const d = new Uint8Array([70, 70, 70, 150, 150, 150, 230, 230, 230, 255, 255, 255]); const t = new T.DataTexture(d, 4, 1, T.RGBFormat); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
function SM(o) { if (!TOON) return new T.MeshStandardMaterial(o); const p = Object.assign({}, o); for (const k of ['roughness', 'metalness', 'flatShading', 'normalMap', 'normalScale', 'envMap']) delete p[k]; p.gradientMap = GRAD; return new T.MeshToonMaterial(p); }
function toonify(root) { if (!TOON) return; root.traverse(o => { if (!o.isMesh) return; const conv = m => { const n = new T.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: GRAD, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors }); n.skinning = !!o.isSkinnedMesh; n.name = m.name; return n; }; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); }); }
const VM = SM({ vertexColors: true, flatShading: true, roughness: .9 });
const WATER = SM({ color: L('#2c4e4a'), transparent: true, opacity: .9, roughness: .08, metalness: .3 });
const GHOST_OK = new T.MeshBasicMaterial({ color: '#7dff6a', transparent: true, opacity: .45 }), GHOST_NO = new T.MeshBasicMaterial({ color: '#ff4a3a', transparent: true, opacity: .45 });

/* ================= GEOMETRIE ================= */
const V3 = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), M4 = new T.Matrix4(), SC = new T.Vector3();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz)); g.applyMatrix4(M4);
  const c = L(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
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
const GR = rng(99);
function rockGeo(v) {
  const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + .4 * h01(Math.round(x * 50) + Math.round(z * 50) * 131, Math.round(y * 50), v + 3); p.setXYZ(i, x * k, y * k * .62, z * k); }
  return merge([part(g, ['#7b7b72', '#68695f', '#86847a'][v], 0, .3, 0)]);
}
function carGeo(col) {
  const ps = [part(Bx(4, .8, 1.9), col, 0, .75), part(Bx(2.1, .7, 1.7), col, -.3, 1.5), part(Bx(2.16, .46, 1.62), '#10161a', -.3, 1.52),
    part(Bx(.9, .06, .6), '#8a4a2a', 1.2, 1.16, .4), part(Bx(.7, .06, .5), '#8a4a2a', -1.5, .8, -.6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, .6), part(Bx(.1, .25, .35), '#ffe7a8', 2.02, .85, -.6), part(Bx(.08, .2, 1.5), '#2a2a28', -2.02, .7, 0)];
  for (const [x, z] of [[1.3, 1], [-1.3, 1], [1.3, -1], [-1.3, -1]]) ps.push(part(Cy(.42, .42, .3, 10), '#1c1c1a', x, .4, z, PI / 2));
  return merge(ps);
}
/* --- texture fotografiche (Poly Haven, CC0) --- */
const TL = new T.TextureLoader();
function ldTex(name, srgb) { const t = TL.load('assets/tex/' + name + '.jpg'); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
const TEXN = { grass: 'aerial_grass_rock', forest: 'forrest_ground_01', mud: 'brown_mud_leaves_01', asphalt: 'asphalt_02', concrete: 'concrete_floor_worn_001', plaster: 'painted_plaster_wall', brick: 'red_brick_03', roof: 'clay_roof_tiles_02', laminate: 'laminate_floor_02', tiles: 'floor_tiles_06', planks: 'weathered_planks', woodgrey: 'wood_planks_grey', rust: 'rusty_metal_02' };
const TM = {};
const TOONCOL = { grass: '#9ccf5e', forest: '#78a84a', mud: '#a8a060', asphalt: '#6e6e76', concrete: '#bdb7aa', plaster: '#f4e8cf', brick: '#c96a4c', roof: '#cf5a3c', laminate: '#cc9e66', tiles: '#dedbd0', planks: '#b0804c', woodgrey: '#a09484', rust: '#c06a3a' };
if (TOON) for (const k in TEXN) TM[k] = new T.MeshToonMaterial({ color: L(TOONCOL[k]), vertexColors: true, gradientMap: GRAD });
else for (const k in TEXN) TM[k] = SM({ map: ldTex(TEXN[k], true), normalMap: ldTex(TEXN[k] + '_n', false), normalScale: new T.Vector2(.9, .9), vertexColors: true, roughness: k === 'rust' ? .7 : .92, metalness: k === 'rust' ? .2 : 0 });
// coordinate UV "a scatola": ogni faccia prende le coordinate del mondo, così la texture ha sempre la stessa scala
function boxUV(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    let u, v; if (ny >= nx && ny >= nz) { u = p.getX(i); v = p.getZ(i); } else if (nx >= nz) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
const tpart = (tile, ...a) => boxUV(part(...a), tile);
function mergeT(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of parts) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
function buckets() { const b = {}; b.add = (k, g) => { (b[k] = b[k] || []).push(g); }; return b; }
function bucketGroup(b, ch) {
  const grp = new T.Group();
  for (const k in b) { if (k === 'add' || !b[k].length) continue; const geo = k === 'vm' ? merge(b[k]) : mergeT(b[k]); const m = new T.Mesh(geo, k === 'vm' ? VM : TM[k]); m.castShadow = m.receiveShadow = true; grp.add(m); ch.disp.push(geo); }
  return grp;
}
/* --- modelli d'arredo (Poly Haven, CC0) --- */
const PROPS = {};
const PROP_LIST = ['Barrel_01', 'barrel_03', 'ammo_box', 'can_rusted', 'wooden_crate_01', 'wooden_crate_02', 'wooden_bookshelf_worn', 'painted_wooden_nightstand', 'round_wooden_table_01', 'Sofa_01', 'steel_frame_shelves_01'];
const PROP_RY = {};
const PROP_EXTRA = ['painted_wooden_cabinet', 'vintage_wooden_drawer_01', 'painted_wooden_table', 'sofa_02', 'Television_01', 'steel_frame_shelves_02', 'wooden_display_shelves_01', 'metal_office_desk', 'CashRegister_01',
  'old_tyre', 'trashbag', 'cement_bag', 'plastic_crate_02', 'metal_jerrycan_green', 'propane_tank', 'Barrel_02', 'utility_box_01', 'old_military_crate', 'medical_box', 'stone_fire_pit', 'wooden_picnic_table', 'painted_wooden_bench',
  'ar_car', 'ar_electric_pole_1', 'ar_road_barrier', 'ar_wooden_spike_barricade', 'ar_tire', 'ar_barrel', 'ar_pallet_cluster_1', 'ar_metal_board_1', 'ar_metal_board_2', 'ar_metal_board_3', 'ar_jerry_can_with_nozzle', 'ar_sleeping_bag', 'hatchet', 'wooden_axe', 'baseball_bat', 'machete', 'crowbar_01'];
const PROP_FOR = { libreria: ['wooden_bookshelf_worn'], comodino: ['painted_wooden_nightstand', 'vintage_wooden_drawer_01'], tavolo: ['round_wooden_table_01', 'painted_wooden_table'], divano: ['Sofa_01', 'sofa_02'], scaffale: ['steel_frame_shelves_01', 'steel_frame_shelves_02'], credenza: ['painted_wooden_cabinet'], tv: ['Television_01'] };
const Q_PROPS = ['q_Barrel', 'q_Chest', 'q_Chest_Special', 'q_CinderBlock', 'q_Container_Green', 'q_Container_Red', 'q_Couch', 'q_FireHydrant', 'q_Pallet', 'q_Pallet_Broken', 'q_Pipes', 'q_PlasticBarrier', 'q_StreetLights', 'q_TownSign', 'q_TrafficBarrier_1', 'q_TrafficBarrier_2', 'q_TrafficCone_1', 'q_TrafficCone_2', 'q_TrafficLight_1', 'q_TrashBag_1', 'q_TrashBag_2', 'q_WaterTower', 'q_Wheels_Stack', 'q_Vehicle_Pickup', 'q_Vehicle_Pickup_Armored', 'q_Vehicle_Sports', 'q_Vehicle_Sports_Armored', 'q_Vehicle_Truck', 'q_Vehicle_Truck_Armored'];
if (TOON) { for (const k in PROP_FOR) PROP_FOR[k] = []; PROP_LIST.length = 0; PROP_EXTRA.length = 0; PROP_EXTRA.push(...Q_PROPS, 'ar_car', 'ar_electric_pole_1', 'ar_road_barrier', 'ar_wooden_spike_barricade', 'ar_tire', 'ar_barrel', 'ar_pallet_cluster_1', 'ar_metal_board_1', 'ar_metal_board_3', 'ar_jerry_can_with_nozzle', 'ar_sleeping_bag'); }
const propURL = n => n.startsWith('q_') ? 'assets/q/' + n.slice(2) + '.json' : 'assets/props/' + n + '.json';
const SPEC_FOR = { super: { scaffale: ['wooden_display_shelves_01', 'steel_frame_shelves_02'] }, polizia: { credenza: ['metal_office_desk'] }, militare: { credenza: ['old_military_crate'], scaffale: ['steel_frame_shelves_02'] }, farmacia: { comodino: ['medical_box'] } };
if (TOON) for (const sp in SPEC_FOR) SPEC_FOR[sp] = {};
function propFor(k, spec, r) { const L2 = ((spec && SPEC_FOR[spec] && SPEC_FOR[spec][k]) || PROP_FOR[k] || []).filter(n => PROPS[n]); return L2.length ? L2[(r() * L2.length) | 0] : null; }
function propInst(name, w, d) {
  const src = PROPS[name]; if (!src) return null;
  const o = src.clone(true), s = src.userData;
  const k = Math.min(w / s.sx, d ? d / s.sz : 1e9); o.scale.setScalar(k);
  o.position.set(-s.cx * k, -s.my * k, -s.cz * k);
  const g = new T.Group(); g.add(o); return g;
}
const GEO = {
  pine: [0, 1].map(v => merge([part(Cy(.15, .22, 1.2, 6), '#5a3d22', 0, .6), part(Co(1.5, 1.9), v ? '#2b4a26' : '#244020', 0, 1.5), part(Co(1.15, 1.6), '#355a2c', 0, 2.5, 0, 0, .4), part(Co(.75, 1.3), v ? '#2b4a26' : '#1f3a1e', 0, 3.4, 0, 0, .8)])),
  oak: [0, 1].map(v => { const pal = v ? ['#8a7a2e', '#a3612a', '#5d7a2e'] : ['#4f6a2a', '#5d7a2e', '#6b7a2e']; const ps = [part(Cy(.18, .28, 1.8, 6), '#4f3520', 0, .9)]; for (let i = 0; i < 4; i++) ps.push(part(Ic(.9 + GR() * .4), pal[i % 3], (GR() - .5) * 1.3, 2.2 + GR() * .7, (GR() - .5) * 1.3, GR() * 3, GR() * 3, 0)); return merge(ps); }),
  rock: [0, 1, 2].map(rockGeo),
  bush: merge([part(Ic(.5), '#335226', -.3, .35, 0), part(Ic(.55), '#2c4820', .3, .38, .1), part(Ic(.45), '#3a5c2a', 0, .55, -.25)]),
  berry: merge([[-.4, .5, .3], [.2, .75, .3], [.45, .4, -.2], [-.1, .6, -.45], [.05, .35, .5]].map(([x, y, z]) => part(new T.SphereGeometry(.09, 6, 4), '#d23a3a', x, y, z))),
  grass: merge([part(Co(.07, .5, 3), '#6f8a34', 0, .25), part(Co(.06, .4, 3), '#5f7a2c', .12, .2, .05, .2), part(Co(.06, .42, 3), '#809a40', -.1, .21, -.06, -.2)]),
  crate: [0, 1].map(o => merge([part(Bx(1, .8, .8), '#8a6232', 0, .4), part(Bx(1.04, .1, .84), '#5a3d1c', 0, .4), ...(o ? [part(Bx(1, .08, .8), '#8a6232', -.2, 1, -.35, -1.1)] : [part(Bx(1.04, .06, .84), '#6b4a26', 0, .82)])])),
  car: ['#4f7a78', '#8a4a2a', '#6a6a70', '#9a8a5a', '#3a4a6a'].map(carGeo),
  muro: merge([...[-.8, -.4, 0, .4, .8].map((x, i) => part(Cy(.19, .21, 2.1 + (i % 2) * .2, 6), i % 2 ? '#7d5a30' : '#6b4a26', x, 1.05)), ...[-.8, -.4, 0, .4, .8].map(x => part(Co(.19, .4, 6), '#8a6a3c', x, 2.35)), part(Bx(2, .14, .1), '#4a321a', 0, .7, .2), part(Bx(2, .14, .1), '#4a321a', 0, 1.6, .2)]),
  porta: merge([part(Bx(.22, 2.4, .22), '#5a3d22', -.9, 1.2), part(Bx(.22, 2.4, .22), '#5a3d22', .9, 1.2), part(Bx(2, .2, .22), '#5a3d22', 0, 2.3), part(Bx(1.55, 1.9, .12), '#8a6232', 0, 1.0), part(Bx(1.6, .12, .16), '#77776e', 0, .5), part(Bx(1.6, .12, .16), '#77776e', 0, 1.5)]),
  pavimento: merge([part(Bx(2, .1, .62), '#8a6232', 0, .05, -.66), part(Bx(2, .1, .62), '#7d5a30', 0, .05, 0), part(Bx(2, .1, .62), '#8a6a3c', 0, .05, .66)]),
  falo: merge([...Array.from({ length: 9 }, (_, i) => part(new T.DodecahedronGeometry(.2, 0), '#5c5c55', Math.cos(i / 9 * 6.28) * .7, .1, Math.sin(i / 9 * 6.28) * .7)), ...[0, 1, 2, 3].map(i => part(Cy(.09, .11, 1.1, 6), '#4a321a', Math.cos(i * PI / 2) * .2, .2, -Math.sin(i * PI / 2) * .2, 0, i * PI / 2, PI / 2.6))]),
  banco: merge([part(Bx(1.8, .12, .9), '#8a6232', 0, .9), ...[[-.8, -.38], [.8, -.38], [-.8, .38], [.8, .38]].map(([x, z]) => part(Bx(.12, .9, .12), '#5a3d22', x, .45, z)), part(Bx(1.6, .08, .7), '#6b4a26', 0, .3), part(Bx(.4, .2, .25), '#77776e', .5, 1.06, -.1), part(Bx(.5, .04, .12), '#c8ccd2', -.3, .99, .1, 0, .4), part(Bx(.1, .4, .1), '#5a3d22', -.75, 1.15, -.35)]),
  cassa: merge([part(Bx(1.2, .7, .8), '#8a6232', 0, .35), part(Bx(1.24, .16, .84), '#a07440', 0, .75), part(Bx(1.24, .08, .84), '#5a3d1c', 0, .5), part(Bx(.2, .25, .05), '#c9b48a', 0, .62, .43)]),
  tavolo: merge([part(Bx(1.6, .1, 1), '#6b4a26', 0, .85), ...[[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]].map(([x, z]) => part(Bx(.1, .85, .1), '#4a321a', x, .42, z)), part(Bx(.6, .05, .42), '#e8dfc8', -.2, .92, 0, 0, .15), part(Bx(.04, .07, .42), '#7a2a1a', -.2, .93, 0, 0, .15), part(Bx(.12, .22, .12), '#efe6d2', .5, 1.01, -.2), part(Bx(.05, .08, .05), '#ffcc55', .5, 1.16, -.2), part(Bx(.3, .2, .24), '#4a5a3a', .45, .98, .25)]),
  letto: merge([part(Bx(1.1, .35, 2.1), '#6b4a26', 0, .18), part(Bx(1, .14, 1.95), '#d6d0c0', 0, .42, .05), part(Bx(.9, .12, .4), '#efe9dc', 0, .53, -.72), part(Bx(1.04, .16, 1.2), '#7a5a3a', 0, .48, .42), part(Bx(1.1, .8, .08), '#5a3d22', 0, .4, -1.06)])
};
/* ================= NATURA E AUTO REALISTICHE ================= */
// texture dipinte col codice: foglie, aghi di pino, ciuffi d'erba, corteccia
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
const TR = rng(4242);
function leafPaint(g, w, h, pal, n, lw, lh) {
  for (let i = 0; i < n; i++) {
    const x = TR() * w, y = TR() * h, a = TR() * 6.28, c = pal[(TR() * pal.length) | 0], k = .75 + TR() * .5;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.globalAlpha = 1;
    g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-lw * k, 0); g.lineTo(lw * k, 0); g.stroke(); g.restore();
    for (const dx of [-w, w]) if (x + dx > -20 && x + dx < w + 20) { g.save(); g.translate(x + dx, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill(); g.restore(); }
  }
}
function clumpPaint(g, w, h, pal, n, lw, lh) {
  for (let i = 0; i < n; i++) { const a0 = TR() * 6.28, d = Math.sqrt(TR()) * w * .44, x = w / 2 + Math.cos(a0) * d, y = h / 2 + Math.sin(a0) * d * .9, a = TR() * 6.28, k = .7 + TR() * .6;
    const sh = 1 - d / (w * .5) * .35; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pal[(TR() * pal.length) | 0]; g.globalAlpha = 1; g.filter = 'brightness(' + (0.75 + sh * .45).toFixed(2) + ')';
    g.beginPath(); g.ellipse(0, 0, lw * k, lh * k, 0, 0, 6.28); g.fill(); g.restore(); }
}
const LEAF_TEX = canvasTex(256, 256, (g, w, h) => clumpPaint(g, w, h, ['#3f5e22', '#4c6e28', '#58792c', '#36521e', '#6b8a34', '#2e4a1a', '#7a8a30'], 900, 10, 5));
const AUT_TEX = canvasTex(256, 256, (g, w, h) => clumpPaint(g, w, h, ['#8a6a24', '#a0582a', '#6e7a2a', '#b88a30', '#7a4a20', '#5d6a26'], 900, 10, 5));
const CORE_TEX = canvasTex(128, 128, (g, w, h) => leafPaint(g, w, h, ['#2e4a1a', '#36521e', '#3f5e22', '#2a4418'], 900, 7, 3.5));
const PINE_TEX = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 2600; i++) { const x = TR() * w, y = TR() * h, l = 6 + TR() * 9, a = Math.PI / 2 + (TR() - .5) * .9; g.strokeStyle = ['#34582a', '#3e6630', '#2c4a24', '#4a7036', '#56783a'][(TR() * 5) | 0]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const GRASS_TEX = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 70; i++) { const x = 6 + TR() * (w - 12), hh = h * (.45 + TR() * .55), b = (TR() - .5) * 26; g.fillStyle = ['#6f8a34', '#5f7a2c', '#809a40', '#4f6a26', '#8fa04a', '#9a9a52'][(TR() * 6) | 0]; g.beginPath(); g.moveTo(x - 2.2, h); g.quadraticCurveTo(x + b * .3, h - hh * .6, x + b, h - hh); g.quadraticCurveTo(x + b * .3 + 1, h - hh * .5, x + 2.2, h); g.fill(); } });
const BARK_TEX = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4a3624'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = TR() * w; g.strokeStyle = TR() < .5 ? 'rgba(20,12,6,.55)' : 'rgba(120,96,70,.35)'; g.lineWidth = 1 + TR() * 2.5; g.beginPath(); g.moveTo(x, TR() * h); g.lineTo(x + (TR() - .5) * 4, TR() * h); g.stroke(); } });
const FOLM = SM({ map: LEAF_TEX, alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .85 });
const AUTM = SM({ map: AUT_TEX, alphaTest: .5, side: T.DoubleSide, vertexColors: true, roughness: .85 });
const PINEM = SM({ map: PINE_TEX, alphaTest: .4, side: T.DoubleSide, vertexColors: true, roughness: .9 });
const GRASSM = SM({ map: GRASS_TEX, alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: 1 });
for (const m of [FOLM, AUTM, PINEM, GRASSM]) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;', '')); };
const COREM = SM({ map: CORE_TEX, vertexColors: true, roughness: .9 });
const COREA = SM({ map: canvasTex(128, 128, (g, w, h) => leafPaint(g, w, h, ['#6a5020', '#7a4a20', '#5a5a22', '#6e4418'], 900, 7, 3.5)), vertexColors: true, roughness: .9 });
const BARKM = SM({ map: BARK_TEX, vertexColors: true, roughness: .95 });
const ROCKM = SM({ map: TM.concrete.map, normalMap: TM.concrete.normalMap, vertexColors: true, roughness: .95 });
const CARM = SM({ vertexColors: true, roughness: .5, metalness: .35 });
// un pezzo con uv, colore e normali proprie
function vpart(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  g = g.index ? g.toNonIndexed() : g.clone(); M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.set(sx, sy, sz)); g.applyMatrix4(M4);
  if (!g.attributes.normal) g.computeVertexNormals();
  const c = L(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
// unisce pezzi tenendo normali e uv; con più liste crea gruppi (un materiale per lista)
function mergeG(lists) {
  let n = 0; for (const L2 of lists) for (const g of L2) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), out = new T.BufferGeometry(); let o = 0;
  lists.forEach((L2, gi) => { const s = o; for (const g of L2) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); } out.addGroup(s, o - s, gi); });
  out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('color', new T.BufferAttribute(C, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2));
  if (lists.length === 1) out.clearGroups(); return out;
}
// ciuffo di foglie: sfera irregolare, normali verso l'esterno, più scuro in basso (finta ombra interna)
function leafBall(cx, cy, cz, r, seed, uvs = 2.2) {
  const g = new T.IcosahedronGeometry(r, 1).toNonIndexed(), p = g.attributes.position, n = p.count;
  const nr = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), R2 = rng(seed);
  const jit = {}; for (let i = 0; i < n; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!(k in jit)) jit[k] = .82 + R2() * .36; }
  for (let i = 0; i < n; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = jit[x.toFixed(3) + y.toFixed(3) + z.toFixed(3)]; x *= k; y *= k * .85; z *= k;
    const l = Math.hypot(x, y + r * .3, z) || 1; nr[i * 3] = x / l; nr[i * 3 + 1] = (y + r * .3) / l; nr[i * 3 + 2] = z / l;
    uv[i * 2] = (Math.atan2(z, x) / 6.28 + .5) * uvs; uv[i * 2 + 1] = (y / r * .5 + .5) * uvs * .6;
    const sh = .55 + .45 * (y / r * .5 + .5); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = sh;
    p.setXYZ(i, x + cx, y + cy, z + cz);
  }
  g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); return g;
}
function leafCards(cx, cy, cz, r, seed, n, ccx, ccy, ccz) {
  const R2 = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const a = R2() * 6.28, b = Math.acos(2 * R2() - 1), d = Math.cbrt(R2()) * r * .6;
    const px = cx + Math.sin(b) * Math.cos(a) * d, py = cy + Math.cos(b) * d * .8, pz = cz + Math.sin(b) * Math.sin(a) * d, sz = r * (1 + R2() * .5);
    const g = new T.PlaneGeometry(sz, sz).toNonIndexed(); M4.compose(V3.set(px, py, pz), Q.setFromEuler(E.set(R2() * 6.28, R2() * 6.28, R2() * 6.28)), SC.set(1, 1, 1)); g.applyMatrix4(M4);
    const p = g.attributes.position, nr = g.attributes.normal, col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) - ccx, y = p.getY(k) - ccy, z = p.getZ(k) - ccz, l = Math.hypot(x, y * 1.3, z) || 1; nr.setXYZ(k, x / l, (y * 1.3) / l + .25, z / l); const sh = .6 + .4 * Math.min(1, Math.max(0, (p.getY(k) - ccy) / (r * 1.6) + .5)); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = sh; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); out.push(g);
  }
  return out;
}
function trunk(h, r0, r1, extra) {
  const ps = [vpart(new T.CylinderGeometry(r1, r0, h, 8, 3), '#ffffff', 0, h / 2)];
  for (const [a, y, l, t] of extra || []) ps.push(vpart(new T.CylinderGeometry(r1 * .45, r1 * .75, l, 6), '#e8e0d8', Math.sin(a) * l * .35, y, Math.cos(a) * l * .35, Math.cos(a) * t, 0, -Math.sin(a) * t));
  for (const g of ps) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) / 6.28 * 2, p.getY(i) / 2); }
  return ps;
}
function oakGeo(v) {
  const R2 = rng(77 + v), cards = [], core = [];
  const n = 6 + (v % 2) * 2; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R2(), d = i ? .7 + R2() * .5 : 0, x = Math.cos(a) * d, y = 2.7 + R2() * .8 + (i ? 0 : .6), z = Math.sin(a) * d, r = .85 + R2() * .4; cards.push(...leafCards(x, y, z, r, v * 50 + i, 9, 0, 3, 0)); if (i < 4) core.push(leafBall(x * .7, y - .1, z * .7, r * .72, v * 60 + i, 1.4)); }
  return mergeG([trunk(2.6, .3, .2, [[R2() * 6, 1.9, 1.1, .7], [R2() * 6, 2.1, 1, .8]]), core, cards]);
}
function pineGeo(v) {
  const R2 = rng(91 + v), ps = []; const L3 = 4 + v;
  for (let i = 0; i < L3; i++) {
    const t = i / (L3 - 1), r = 1.55 - t * 1.1 + R2() * .15, h = 1.3 - t * .4, y = 1.05 + t * 2.7;
    const g = new T.ConeGeometry(r, h, 10, 2, true).toNonIndexed(), p = g.attributes.position, nr = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), rr = Math.hypot(x, z) || 1, j = 1 + (R2() - .5) * .12;
      p.setXYZ(k, x * j, yy - (rr / r) * .18, z * j); const l = Math.hypot(x, r * .8, z) || 1; nr[k * 3] = x / l; nr[k * 3 + 1] = r * .8 / l; nr[k * 3 + 2] = z / l;
      uv[k * 2] = (Math.atan2(z, x) / 6.28 + .5) * 3; uv[k * 2 + 1] = (yy / h + .5) * 1.2; const sh = .5 + .5 * (yy / h + .5) * (.7 + t * .3); col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = sh; }
    g.translate(0, y, 0); g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); ps.push(g);
  }
  return mergeG([trunk(3.2, .24, .14), ps]);
}
function bushGeo() { return mergeG([[leafBall(0, .4, 0, .5, 5, 1.2)], [...leafCards(-.3, .45, 0, .55, 5, 6, 0, .35, 0), ...leafCards(.32, .5, .1, .6, 6, 6, 0, .35, 0), ...leafCards(0, .65, -.25, .5, 7, 5, 0, .35, 0)]]); }
function rockGeo2(v) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, R2 = rng(300 + v), seen = {};
  for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); const f = seen[k] = seen[k] || .75 + R2() * .4; p.setXYZ(i, p.getX(i) * f * 1.1, Math.max(-.25, p.getY(i)) * f * .7, p.getZ(i) * f); }
  g.computeVertexNormals(); const q = vpart(g, ['#9a978c', '#8a887e', '#a6a398'][v], 0, .25, 0); boxUV(q, 1.6);
  const pp = q.attributes.position, c = q.attributes.color; for (let i = 0; i < pp.count; i++) { const s = .62 + .38 * Math.min(1, (pp.getY(i)) / .8); c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s); }
  q.computeVertexNormals(); return mergeG([[q]]);
}
function grassGeo() {
  const ps = []; for (let i = 0; i < 3; i++) { const g = vpart(new T.PlaneGeometry(.7, .5), '#ffffff', 0, .25, 0, 0, i * PI / 3); const p = g.attributes.position, c = g.attributes.color, nr = g.attributes.normal; for (let k = 0; k < p.count; k++) { const s = p.getY(k) < .1 ? .55 : 1; c.setXYZ(k, s, s, s); nr.setXYZ(k, 0, 1, 0); } ps.push(g); }
  return mergeG([ps]);
}
// auto: sagoma laterale estrusa con passaruota, vetri, paraurti, fari e ruote con cerchione
function carGeo2(col) {
  const s = new T.Shape(); s.moveTo(-2.1, .42); s.lineTo(-2.12, .9); s.lineTo(-1.85, 1.02); s.lineTo(-1.05, 1.06); s.lineTo(-.7, 1.55); s.lineTo(.55, 1.57); s.lineTo(1.05, 1.08); s.lineTo(1.95, 1); s.lineTo(2.12, .82); s.lineTo(2.1, .42);
  s.lineTo(1.82, .42); s.absarc(1.35, .4, .47, 0, PI, false); s.lineTo(-.88, .42); s.absarc(-1.35, .4, .47, 0, PI, false); s.lineTo(-2.1, .42);
  const body = new T.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2, curveSegments: 8 }); body.translate(0, 0, -.88);
  const b = vpart(body, col); const bp = b.attributes.position, bc = b.attributes.color; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i), k = y < .7 ? .55 + (y - .3) * .9 : 1; bc.setXYZ(i, bc.getX(i) * k, bc.getY(i) * k, bc.getZ(i) * k); }
  const w = new T.Shape(); w.moveTo(-.98, 1.1); w.lineTo(-.68, 1.5); w.lineTo(.52, 1.52); w.lineTo(.98, 1.1);
  const glass = vpart(new T.ExtrudeGeometry(w, { depth: 1.9, bevelEnabled: false }), '#141c22', 0, 0, -.95);
  const ps = [b, glass, vpart(new T.BoxGeometry(.05, .5, 1.6), '#141c22', .82, 1.3, 0, 0, 0, .83), vpart(new T.BoxGeometry(.05, .44, 1.6), '#141c22', -.86, 1.3, 0, 0, 0, -.9),
    vpart(new T.BoxGeometry(.16, .16, 1.96), '#2a2a28', 2.16, .5, 0), vpart(new T.BoxGeometry(.16, .16, 1.96), '#2a2a28', -2.16, .5, 0),
    vpart(new T.BoxGeometry(.06, .16, .34), '#fff2c0', 2.15, .8, .62), vpart(new T.BoxGeometry(.06, .16, .34), '#fff2c0', 2.15, .8, -.62), vpart(new T.BoxGeometry(.06, .14, .3), '#a82a1a', -2.15, .82, .66), vpart(new T.BoxGeometry(.06, .14, .3), '#a82a1a', -2.15, .82, -.66),
    vpart(new T.BoxGeometry(.04, .05, .3), '#1a1a18', .2, 1.05, .92), vpart(new T.BoxGeometry(.04, .05, .3), '#1a1a18', .2, 1.05, -.92)];
  for (const [x, z] of [[1.35, .82], [-1.35, .82], [1.35, -.82], [-1.35, -.82]]) { ps.push(vpart(new T.CylinderGeometry(.4, .4, .28, 14), '#161614', x, .4, z, PI / 2)); ps.push(vpart(new T.CylinderGeometry(.22, .22, .3, 10), '#8a8a86', x, .4, z, PI / 2)); }
  const g = mergeG([ps]); return g;
}
GEO.oak = [0, 1].map(oakGeo); GEO.pine = [0, 1].map(pineGeo); GEO.bush = bushGeo(); GEO.rock = [0, 1, 2].map(rockGeo2); GEO.grass = grassGeo();
// versione cartoon: chiome a palle morbide e pini a coni pieni
const LEAFT = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: GRAD }), TRUNKT = new T.MeshToonMaterial({ color: L('#7a4e2c'), vertexColors: true, gradientMap: GRAD });
function tintG(g, col) { const c = L(col), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); return g; }
function oakToon(v) { const R2 = rng(177 + v), ps = [], cols = v ? ['#e0a040', '#d8783a', '#c8b048'] : ['#5fae48', '#6cbc50', '#4f9a3e']; ps.push(tintG(leafBall(0, 3.1, 0, 1.35, v * 9 + 1, 1), cols[0])); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + R2(); ps.push(tintG(leafBall(Math.cos(a) * .9, 2.6 + R2() * .5, Math.sin(a) * .9, .85 + R2() * .3, v * 9 + i + 2, 1), cols[(i + 1) % 3])); } return mergeG([trunk(2.4, .3, .2, [[R2() * 6, 1.8, 1, .7]]), ps]); }
function pineToon(v) { const ps = []; for (let i = 0; i < 4; i++) { const t = i / 3, r = 1.5 - t * 1.05, h = 1.4 - t * .35, g = new T.ConeGeometry(r, h, 9, 1).toNonIndexed(); g.computeVertexNormals(); g.translate(0, 1.2 + t * 2.4, 0); const n = g.attributes.position.count, col = new Float32Array(n * 3), c = L(v ? '#3f8a4a' : '#4a9a50'); for (let k = 0; k < n; k++) { const s2 = g.attributes.position.getY(k) < 1.2 + t * 2.4 - h * .4 ? .72 : 1; col[k * 3] = c.r * s2; col[k * 3 + 1] = c.g * s2; col[k * 3 + 2] = c.b * s2; } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); ps.push(g); } return mergeG([trunk(3, .22, .14), ps]); }
if (TOON) { GEO.oak = [0, 1].map(oakToon); GEO.pine = [0, 1].map(pineToon); GEO.bush = mergeG([[tintG(leafBall(-.3, .42, 0, .5, 5, 1), '#58a845'), tintG(leafBall(.32, .45, .1, .55, 6, 1), '#4f9a3e'), tintG(leafBall(0, .62, -.25, .45, 7, 1), '#66b650')]]); }
GEO.car = ['#4f7a78', '#8a4a2a', '#6a6a70', '#9a8a5a', '#3a4a6a'].map(carGeo2);
// macchie a terra: olio, pozzanghere, terra, sangue secco, foglie
function blobTex(cols, n, soft) { return canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < n; i++) { const a = TR() * 6.28, d = Math.pow(TR(), .7) * w * .36, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = (soft ? 10 : 5) + TR() * (soft ? 18 : 10); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = cols[(TR() * cols.length) | 0]; gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill(); } }); }
const DECAL = {
  oil: SM({ map: blobTex(['rgba(12,10,8,.55)', 'rgba(20,16,12,.45)'], 40, 1), transparent: true, depthWrite: false, roughness: .25, metalness: .2, polygonOffset: true, polygonOffsetFactor: -2 }),
  water: SM({ map: blobTex(['rgba(40,52,56,.75)', 'rgba(60,70,72,.6)'], 30, 1), transparent: true, depthWrite: false, roughness: .05, metalness: .5, polygonOffset: true, polygonOffsetFactor: -2 }),
  dirt: SM({ map: blobTex(['rgba(96,74,46,.55)', 'rgba(120,96,60,.45)', 'rgba(70,56,36,.5)'], 70, 1), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }),
  blood: SM({ map: blobTex(['rgba(70,10,8,.75)', 'rgba(50,8,6,.7)'], 25, 0), transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3 }),
  leaves: SM({ map: canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 160; i++) { const a = TR() * 6.28, d = Math.pow(TR(), .6) * w * .42; g.save(); g.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); g.rotate(TR() * 6.28); g.fillStyle = ['#8a6a24', '#a0582a', '#6e5a2a', '#5d4a20', '#7a7a30'][(TR() * 5) | 0]; g.beginPath(); g.ellipse(0, 0, 4, 2, 0, 0, 6.28); g.fill(); g.restore(); } }), alphaTest: .4, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })
};
function decals(ch, list) {
  const by = {};
  for (const [k, x, z, s, a] of list) { const g = new T.PlaneGeometry(s, s * (.6 + ((x * 7.3 + z) % 1 + 1) % 1 * .5)).toNonIndexed(); M4.compose(V3.set(x, .02 + (k === 'blood' ? .01 : 0), z), Q.setFromEuler(E.set(-PI / 2, 0, a)), SC.set(1, 1, 1)); g.applyMatrix4(M4); const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); (by[k] = by[k] || []).push(g); }
  for (const k in by) { const geo = mergeG([by[k]]); const m = new T.Mesh(geo, DECAL[k]); m.receiveShadow = true; m.renderOrder = 1; ch.group.add(m); ch.disp.push(geo); }
}
// costruzioni del giocatore: tronchi con corteccia e assi di legno vere
const PLANKM = TM.planks;
function logs(ps, x, y, z, r, h, rz = 0, ry = 0) { const g = vpart(new T.CylinderGeometry(r * .92, r, h, 8), '#ffffff', x, y, z, 0, ry, rz); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i) - z, p.getX(i) - x) / 6.28 * 1.5, p.getY(i) / 1.5); ps.push(g); }
function board(ps, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { ps.push(boxUV(vpart(new T.BoxGeometry(w, h, d), '#ffffff', x, y, z, rx, ry, rz), 1.2)); }
const BUILD_GEO = {
  muro: (() => { const L4 = [], P = [], R4 = rng(31); [-.8, -.4, 0, .4, .8].forEach((x, i) => { const h = 2.1 + (i % 2) * .25 + R4() * .1; logs(L4, x, h / 2, 0, .19, h); L4.push(vpart(new T.ConeGeometry(.17, .45, 8), '#d8c8a8', x, h + .22, 0)); }); board(P, 2.1, .16, .08, 0, .7, .22); board(P, 2.1, .16, .08, 0, 1.6, .22); board(P, .14, 1.3, .08, 0, 1.15, .24, 0, 0, .55); return mergeG([L4, P]); })(),
  porta: (() => { const L4 = [], P = [], M = []; logs(L4, -.95, 1.25, 0, .16, 2.5); logs(L4, .95, 1.25, 0, .16, 2.5); logs(L4, 0, 2.42, 0, .13, 2.2, PI / 2); for (let i = 0; i < 5; i++) board(P, .3, 1.95, .1, -.62 + i * .31, 1.02, 0); board(P, .16, 1.6, .1, 0, 1, .08, 0, 0, .75); M.push(vpart(new T.BoxGeometry(1.6, .1, .14), '#5a5a54', 0, .45, .04), vpart(new T.BoxGeometry(1.6, .1, .14), '#5a5a54', 0, 1.6, .04)); return mergeG([L4, P, M]); })(),
  pavimento: (() => { const P = []; for (let i = 0; i < 6; i++) board(P, 2, .1, .32, 0, .05, -.83 + i * .333); return mergeG([P]); })(),
  banco: (() => { const L4 = [], P = [], M = []; for (const [x, z] of [[-.8, -.36], [.8, -.36], [-.8, .36], [.8, .36]]) logs(L4, x, .45, z, .07, .9); for (let i = 0; i < 3; i++) board(P, 1.9, .08, .3, 0, .92, -.3 + i * .3); board(P, 1.7, .06, .7, 0, .3, 0);
    M.push(vpart(new T.BoxGeometry(.25, .18, .2), '#4a5a6a', .7, 1.05, .25), vpart(new T.BoxGeometry(.06, .06, .3), '#8a8a86', .7, 1.05, .45), vpart(new T.BoxGeometry(.5, .04, .08), '#7a5a3a', -.3, .98, .1, 0, .4), vpart(new T.BoxGeometry(.12, .1, .06), '#6a6a66', -.08, .98, .02, 0, .4), vpart(new T.CylinderGeometry(.12, .12, .25, 10), '#7a7a74', -.6, 1.08, -.2)); return mergeG([L4, P, M]); })(),
  faloLogs: (() => { const L4 = []; for (let i = 0; i < 4; i++) logs(L4, Math.cos(i * PI / 2) * .2, .25, -Math.sin(i * PI / 2) * .2, .09, 1.1, PI / 2.6, i * PI / 2); return mergeG([L4]); })(),
};
const BUILD_MAT = { muro: [BARKM, PLANKM], porta: [BARKM, PLANKM, CARM], pavimento: PLANKM, banco: [BARKM, PLANKM, CARM] };
const BUILD_PROP = TOON ? { cassa: ['q_Chest_Special', 1.2], letto: ['ar_sleeping_bag', 1.1] } : { falo: ['stone_fire_pit', 1.7], cassa: ['wooden_crate_02', 1.1], letto: ['ar_sleeping_bag', 1.1] };
const GROUNDT = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: GRAD });
const INST_MAT = k => TOON ? (k === 'berry' ? VM : k === 'bush' ? LEAFT : k.startsWith('oak') || k.startsWith('pine') ? [TRUNKT, LEAFT] : k.startsWith('rock') ? ROCKM : VM) : k === 'berry' ? VM : k === 'bush' ? [COREM, FOLM] : k.startsWith('oak1') ? [BARKM, COREA, AUTM] : k.startsWith('oak') ? [BARKM, COREM, FOLM] : k.startsWith('pine') ? [BARKM, PINEM] : k.startsWith('rock') ? ROCKM : VM;


/* ================= MOBILI ================= */
const FURN = {
  frigo: { w: .8, d: .7, c: 'frigo', p: [[Bx(.8, 1.9, .7), '#d8d8d0', 0, .95, 0], [Bx(.82, .03, .72), '#a0a09a', 0, 1.25, 0], [Bx(.05, .5, .06), '#77776e', .3, 1.6, .37], [Bx(.05, .4, .06), '#77776e', .3, .9, .37]] },
  credenza: { w: 1.6, d: .6, c: 'credenza', p: [[Bx(1.6, .86, .6), '#7a5a3a', 0, .43, 0], [Bx(1.64, .06, .64), '#b8ae98', 0, .89, 0], [Bx(.02, .7, .02), '#3a2a1a', 0, .45, .31], [Bx(.2, .03, .03), '#c9b48a', -.4, .7, .31], [Bx(.2, .03, .03), '#c9b48a', .4, .7, .31]] },
  tavolo: { w: 1.4, d: .9, center: 1, p: [[Bx(1.4, .06, .9), '#8a6a42', 0, .75, 0], ...[[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]].map(([x, z]) => [Bx(.07, .72, .07), '#5a3d22', x, .36, z]), [Bx(.45, .05, .45), '#6b4a26', -.4, .45, .72], [Bx(.45, .5, .05), '#6b4a26', -.4, .7, .93], [Bx(.45, .05, .45), '#6b4a26', .4, .45, -.72], [Bx(.45, .5, .05), '#6b4a26', .4, .7, -.93]] },
  letto: { w: 1.5, d: 2.1, p: [[Bx(1.5, .38, 2.1), '#6b4a26', 0, .19, 0], [Bx(1.4, .15, 1.95), '#d6d0c0', 0, .45, .04], [Bx(1.2, .12, .38), '#efe9dc', 0, .57, -.75], [Bx(1.44, .17, 1.2), '#5a6e8a', 0, .52, .42], [Bx(1.5, .9, .08), '#5a3d22', 0, .45, -1.06]] },
  armadio: { w: 1.4, d: .6, c: 'armadio', p: [[Bx(1.4, 2, .6), '#6b4a2a', 0, 1, 0], [Bx(.02, 1.8, .02), '#3a2a1a', 0, 1, .31], [Bx(.04, .25, .04), '#c9b48a', -.1, 1.1, .32], [Bx(.04, .25, .04), '#c9b48a', .1, 1.1, .32], [Bx(1.44, .06, .64), '#5a3d22', 0, 2.02, 0]] },
  comodino: { w: .5, d: .45, c: 'comodino', p: [[Bx(.5, .55, .45), '#7a5a3a', 0, .28, 0], [Bx(.12, .03, .03), '#c9b48a', 0, .4, .23], [Bx(.14, .3, .14), '#d9c9a0', .1, .7, 0]] },
  divano: { w: 2, d: .9, p: [[Bx(2, .4, .9), '#5a5a7a', 0, .2, 0], [Bx(2, .5, .22), '#4e4e6c', 0, .6, -.34], [Bx(.2, .3, .9), '#4e4e6c', -.9, .55, 0], [Bx(.2, .3, .9), '#4e4e6c', .9, .55, 0], [Bx(.8, .1, .6), '#6a6a8a', -.4, .45, .08], [Bx(.8, .1, .6), '#6a6a8a', .4, .45, .08]] },
  libreria: { w: 1.2, d: .35, c: 'libreria', p: [[Bx(1.2, 1.8, .35), '#5a3d22', 0, .9, 0], ...[.45, .95, 1.45].map(y => [Bx(1.1, .3, .26), ['#8a3a2a', '#3a5a7a', '#6a7a3a'][Math.round(y * 2) % 3], 0, y, .03])] },
  tv: { w: 1.1, d: .45, p: [[Bx(1.1, .5, .45), '#3a3a3a', 0, .25, 0], [Bx(.9, .55, .06), '#111418', 0, .8, -.05], [Bx(.2, .06, .15), '#2a2a2a', 0, .52, -.05]] },
  vasca: { w: 1.6, d: .75, p: [[Bx(1.6, .55, .75), '#e8e8e2', 0, .28, 0], [Bx(1.45, .05, .6), '#9ab8c8', 0, .5, 0]] },
  wc: { w: .45, d: .65, p: [[Bx(.4, .4, .5), '#efefea', 0, .2, .05], [Bx(.42, .4, .16), '#efefea', 0, .5, -.24]] },
  lavabo: { w: .7, d: .5, c: 'lavabo', p: [[Bx(.7, .8, .5), '#9aa8a8', 0, .4, 0], [Bx(.72, .08, .52), '#e8e8e2', 0, .84, 0], [Bx(.6, .6, .04), '#a8c0c8', 0, 1.4, -.23]] },
  scaffale: { w: 1.6, d: .5, c: 'garage', p: [[Bx(1.6, .05, .5), '#77776e', 0, .4, 0], [Bx(1.6, .05, .5), '#77776e', 0, 1.1, 0], [Bx(1.6, .05, .5), '#77776e', 0, 1.8, 0], ...[[-.78, -.23], [.78, -.23], [-.78, .23], [.78, .23]].map(([x, z]) => [Bx(.05, 1.9, .05), '#5a5a54', x, .95, z]), [Bx(.4, .3, .3), '#8a6232', -.4, .58, 0], [Bx(.3, .2, .3), '#6a3a2a', .4, 1.23, 0]] }
};
const ROOMS = { soggiorno: ['divano', 'tv', 'libreria'], cucina: ['frigo', 'credenza', 'tavolo', 'credenza'], camera: ['letto', 'armadio', 'comodino', 'libreria'], bagno: ['vasca', 'lavabo', 'wc'], garage: ['scaffale', 'scaffale', 'credenza'] };
/* luoghi speciali: edifici trasformati, con bottino e pericoli propri */
const SPEC = {
  super: { n: 'Supermercato', sign: 'SUPERMERCATO', bg: '#b3261e', fg: '#fff6e0', wall: '#e4ecee', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'frigo', 'scaffale', 'scaffale', 'frigo'], loot: 'super', z: [3, 5], col: '#ff5a4a', ic: 'S' },
  farmacia: { n: 'Farmacia', sign: '+ FARMACIA', bg: '#1f8a4c', fg: '#ffffff', wall: '#f2f2ee', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'lavabo', 'comodino', 'scaffale'], loot: 'farmacia', z: [2, 3], col: '#5fe08a', ic: '+' },
  polizia: { n: 'Stazione di polizia', sign: 'POLIZIA', bg: '#1c3f8a', fg: '#ffffff', wall: '#c9ccd2', mat: 'brick', floor: 'tiles', rooms: ['armadio', 'scaffale', 'comodino', 'credenza'], loot: 'polizia', z: [3, 5], col: '#5a9aff', ic: 'P' },
  ferramenta: { n: 'Ferramenta', sign: 'FERRAMENTA', bg: '#e08a1e', fg: '#1d1207', wall: '#d8cbb0', mat: 'plaster', floor: 'concrete', rooms: ['scaffale', 'scaffale', 'credenza', 'scaffale'], loot: 'ferramenta', z: [2, 3], col: '#ffb040', ic: 'F' },
  fattoria: { n: 'Fattoria', sign: 'FATTORIA', bg: '#7a2a1a', fg: '#f6e7c4', wall: '#9a3a2a', mat: 'plaster', floor: 'laminate', rooms: ['credenza', 'frigo', 'scaffale', 'credenza'], loot: 'fattoria', z: [1, 3], col: '#e0c070', ic: 'C' },
  militare: { n: 'Base militare', sign: 'ZONA MILITARE', bg: '#3a4a2a', fg: '#e8e0b0', wall: '#a9b384', mat: 'concrete', floor: 'concrete', rooms: ['armadio', 'scaffale', 'scaffale', 'credenza'], loot: 'militare', z: [5, 8], col: '#c8d860', ic: 'M' },
  benzina: { n: 'Distributore', sign: 'BENZINA', bg: '#d8a020', fg: '#1d1207', wall: '#f0e8d8', mat: 'plaster', floor: 'tiles', rooms: ['scaffale', 'frigo', 'scaffale'], loot: 'benzina', z: [2, 4], col: '#ffc040', ic: 'G' },
  officina: { n: 'Officina', sign: 'OFFICINA', bg: '#3a4a5a', fg: '#f0f0f0', wall: '#c8c4b8', mat: 'concrete', floor: 'concrete', rooms: ['scaffale', 'scaffale'], loot: 'ferramenta', z: [1, 3], col: '#9ab8d8', ic: 'O' },
  motel: { n: 'Motel', sign: 'MOTEL', bg: '#c03a7a', fg: '#fff2f8', wall: '#e8d8c0', mat: 'brick', floor: 'laminate', rooms: ['letto', 'armadio', 'comodino'], loot: 'motel', z: [3, 5], col: '#ff7ab8', ic: 'H' },
  baita: { n: 'Baita nel bosco', wall: '#9a7048', mat: 'planks', floor: 'planks', rooms: ['letto', 'credenza', 'armadio'], z: [0, 1], col: '#c8a070', ic: 'b' },
  bunker: { n: 'Bunker', sign: 'BUNKER', bg: '#2a2a28', fg: '#e8c040', wall: '#c4c4bc', mat: 'concrete', floor: 'concrete', rooms: ['scaffale', 'credenza', 'armadio'], loot: 'bunker', z: [3, 5], col: '#ffd840', ic: 'B' }
};
const signTex = {};
function signMat(k) {
  if (signTex[k]) return signTex[k];
  const sp = SPEC[k], c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = sp.bg; g.fillRect(0, 0, 512, 96); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88);
  g.fillStyle = sp.fg; g.font = '800 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sp.sign, 256, 52, 480);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  return signTex[k] = SM({ map: t, roughness: .8 });
}
const FLOOR = { soggiorno: '#8a6a4a', cucina: '#b8b0a0', camera: '#7a5a42', bagno: '#9ab0b8', garage: '#6a6a64' };

/* ================= LUCI ================= */
const hemi = new T.HemisphereLight('#ffffff', '#3a4a2a', .6); scene.add(hemi);
const sun = new T.DirectionalLight('#ffffff', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); scene.add(sun, sun.target);
const torch = new T.SpotLight('#ffe9b8', 0, 16, .5, .6, 1.4); scene.add(torch, torch.target);
const fireLights = [0, 1, 2].map(() => { const l = new T.PointLight('#ff7a2a', 0, 14, 2); scene.add(l); return l; });
const PAL = {
  day: { bg: new T.Color('#b9c7a8'), sky: L('#fff3dc'), gr: L('#5a6a3a'), sun: L('#fff1d6'), hi: .75, si: 2.1, exp: 1.05 },
  dusk: { bg: new T.Color('#d99a68'), sky: L('#ffd2a1'), gr: L('#3a4a2a'), sun: L('#ffb070'), hi: .6, si: 1.6, exp: 1.05 },
  night: { bg: new T.Color('#0a0f1e'), sky: L('#4a5e8a'), gr: L('#0e140c'), sun: L('#8fabe6'), hi: .38, si: .45, exp: 1.25 }
};
const cBg = new T.Color(), cSky = new T.Color(), cGr = new T.Color(), cSun = new T.Color();
let nightW = 0;

/* ================= PERSONAGGI ================= */
const MAT = {}; const mat = c => MAT[c] || (MAT[c] = SM({ color: L(c), flatShading: true, roughness: .85 }));
function mk(geo, m, x, y, z, parent) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; }
function person(o) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const legs = [1, -1].map(s => { const l = new T.Group(); l.position.set(s * .14, .76, 0); mk(Bx(.22, .76, .24), mat(o.pants), 0, -.38, 0, l); if (o.boots) mk(Bx(.24, .2, .32), mat(o.boots), 0, -.68, .04, l); body.add(l); return l; });
  mk(Bx(.6, .72, .36), mat(o.shirt), 0, 1.12, 0, body);
  if (o.vest) mk(Bx(.64, .5, .4), mat(o.vest), 0, 1.18, 0, body);
  if (o.pack) mk(Bx(o.pack > 8 ? .56 : .46, o.pack > 8 ? .7 : .52, .26), mat(o.pack > 8 ? '#4f5a34' : '#5a4426'), 0, 1.15, -.31, body);
  const head = new T.Group(); head.position.set(0, 1.7, 0); body.add(head);
  mk(Bx(.42, .42, .42), mat(o.skin), 0, 0, 0, head);
  if (o.hair) mk(Bx(.46, .14, .46), mat(o.hair), 0, .23, 0, head);
  if (o.hat === 'elmetto') mk(new T.SphereGeometry(.3, 8, 5, 0, 6.29, 0, 1.6), mat('#4f5a34'), 0, .15, 0, head);
  else if (o.hat) { mk(Bx(.46, .16, .46), mat('#4a5a6a'), 0, .27, 0, head); mk(Bx(.46, .04, .2), mat('#3a4856'), 0, .2, .3, head); }
  for (const s of [-1, 1]) { const e = new T.Mesh(Bx(.07, .05, .02), o.eyes ? new T.MeshBasicMaterial({ color: '#ff2a1a' }) : mat('#1a1410')); e.position.set(s * .1, .04, .215); head.add(e); }
  const arms = [1, -1].map(s => { const a = new T.Group(); a.position.set(s * .4, 1.42, 0); mk(Bx(.18, .66, .2), mat(o.arms || o.shirt), 0, -.3, 0, a); body.add(a); return a; });
  scene.add(g); return { g, body, legs, arms, head };
}
const WPROP = { ascia: ['hatchet', .62, PI], asciaf: ['wooden_axe', .85, PI], mazza: ['baseball_bat', .95, -PI / 2], chiodata: ['baseball_bat', .95, -PI / 2], machete: ['machete', .8, PI], spranga: ['crowbar_01', .78, PI] };
function weaponMesh(id) {
  const w = new T.Group(); if (!id) return w;
  const wp = WPROP[id];
  if (wp && PROPS[wp[0]]) {
    const inner = PROPS[wp[0]].clone(true), wrap = new T.Group(); inner.rotation.x = wp[2]; wrap.add(inner);
    let bb = new T.Box3().setFromObject(wrap); const sz = bb.getSize(new T.Vector3()); wrap.scale.setScalar(wp[1] / Math.max(sz.y, .01));
    bb = new T.Box3().setFromObject(wrap); const c = bb.getCenter(new T.Vector3()); wrap.position.set(-c.x, -bb.max.y + .08, -c.z);
    inner.traverse(o => { if (o.isMesh) o.castShadow = true; }); w.add(wrap);
    if (id === 'chiodata') for (let i = 0; i < 6; i++) mk(Bx(.22, .025, .025), mat('#9a9a90'), 0, -.55 - i * .065, 0, w).rotation.y = i * 1.1;
    w.position.set(0, -.58, 0); w.rotation.x = 1.25; return w;
  }
  const Lg = id === 'lancia' ? 1.8 : 1;
  mk(Cy(.04, .04, Lg, 6), mat('#5a3d22'), 0, -Lg / 2, 0, w);
  if (id === 'ascia' || id === 'asciaf') mk(Bx(.06, .26, .3), mat(id === 'asciaf' ? '#c8ccd2' : '#8a8a82'), 0, -.85, .14, w);
  else if (id === 'piccone' || id === 'picconef') mk(Bx(.06, .1, .7), mat(id === 'picconef' ? '#c8ccd2' : '#8a8a82'), 0, -.92, 0, w);
  else if (id === 'pistola' || id === 'fucile') { w.clear(); const g = id === 'fucile'; mk(Bx(.07, .14, g ? 1.1 : .32), mat('#2a2a28'), 0, 0, g ? .35 : .12, w); mk(Bx(.06, .2, .09), mat(g ? '#5a3d22' : '#3a3a36'), 0, -.13, 0, w); if (g) mk(Bx(.08, .16, .4), mat('#5a3d22'), 0, -.03, -.3, w); w.position.set(0, -.1, .05); return w; }
  else if (id === 'lancia') mk(Co(.07, .3, 5), mat('#cfcfc4'), 0, -Lg - .1, 0, w).rotation.x = PI;
  else { mk(Cy(.09, .05, .7, 7), mat(id === 'chiodata' ? '#6b4a26' : '#c9a46a'), 0, -.7, 0, w); if (id === 'chiodata') for (let i = 0; i < 5; i++) mk(Bx(.24, .03, .03), mat('#9a9a90'), 0, -.5 - i * .09, 0, w).rotation.y = i; }
  w.position.set(0, -.58, 0); w.rotation.x = 1.25; return w;
}
/* --- modelli Mixamo --- */
const ASSETS = { ok: false, chars: {}, clips: {} };
const HERO = () => ASSETS.chars.q_Characters_Matt ? 'q_Characters_Matt' : ASSETS.chars.alex ? 'alex' : 'survivor';
const QSCALE = .58;
const QP = { idle: 'Idle', walk: 'Walk', run: 'Run', sneak: 'Walk', attack: 'Slash', punch: 'Punch', pick: 'Duck', die: 'Death', talk: 'Yes', hit: 'HitReact', idle_gun: 'Idle_Gun', walk_gun: 'Walk_Gun', run_gun: 'Run_Gun', shoot: 'Idle_Gun' };
const QZ = { idle: 'Idle', walk: 'Walk', run: 'Run_Arms', attack: 'Punch', death: 'Death', crawl: 'Crawl', biting: 'Idle_Attack', scream: 'Idle_Attack', hit: 'HitReact' };
const QWEAP = { ascia: 'Axe', asciaf: 'Axe', lancia: 'Spear', mazza: 'WoodenBat_Saw', chiodata: 'WoodenBat_Barbed', machete: 'Knife', spranga: 'WoodenBat_Saw', pistola: 'Pistol', fucile: 'Rifle', piccone: 'Axe', picconef: 'Axe' };
const QWNAMES = ['Axe', 'Guitar', 'Knife', 'Pistol', 'Rifle', 'Shotgun', 'SMG', 'Spear', 'WoodenBat_Barbed', 'WoodenBat_Saw'];
async function loadAssets(onp) {
  try {
    const GL = new T.GLTFLoader(), files = TOON ? ['q_Characters_Matt', 'q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun', 'q_Zombie_Basic', 'q_Zombie_Chubby', 'q_Zombie_Ribcage', 'q_Zombie_Arm'] : ['survivor', 'zgirl', 'zcop', 'alex', 'jody']; let done = 0;
    const get = u => new Promise((res, rej) => GL.load(u, g => { onp(++done / (files.length + 1)); res(g); }, undefined, rej));
    const opt = f => f.startsWith('q_') ? get(propURL(f)).catch(() => null) : ['alex', 'jody'].includes(f) ? get('assets/' + f + '.json').catch(() => null) : get('assets/' + f + '.json');
    const [aj, ...gs] = await Promise.all([(TOON ? Promise.resolve({}) : fetch('assets/anims.json').then(r => { if (!r.ok) throw new Error('anims'); return r.json(); })).then(j => { onp(++done / (files.length + 1)); return j; }), ...files.map(opt)]);
    gs.forEach((g, i) => { if (!g) return; if (files[i].startsWith('q_')) { g.scene.userData.anims = g.animations; g.scene.userData.q = 1; toonify(g.scene); }
      const sc = g.scene; sc.updateMatrixWorld(true);
      let lo = 1e9, hi2 = -1e9; const wp = new T.Vector3();
      sc.traverse(o => { if (o.isBone) { o.getWorldPosition(wp); lo = Math.min(lo, wp.y); hi2 = Math.max(hi2, wp.y); } });
      const h = (hi2 - lo) * 1.04;
      sc.userData.k = h > .01 ? 1.78 / h : 1;
      sc.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
      ASSETS.chars[files[i]] = sc;
    });
    if (ASSETS.chars.q_Characters_Matt) { const kq = ASSETS.chars.q_Characters_Matt.userData.k; for (const n in ASSETS.chars) if (n.startsWith('q_')) ASSETS.chars[n].userData.k = kq * QSCALE * (n.includes('Zombie') ? .85 : 1); }
    for (const k in aj) ASSETS.clips[k] = T.AnimationClip.parse(aj[k]);
    await Promise.all(PROP_LIST.map(n => new Promise(res => GL.load(propURL(n), g => {
      const sc = g.scene; sc.updateMatrixWorld(true); const b = new T.Box3().setFromObject(sc), sz = b.getSize(new T.Vector3());
      sc.userData = { sx: sz.x || 1, sz: sz.z || 1, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, my: b.min.y, ry: PROP_RY[n] || 0 };
      PROPS[n] = sc; res();
    }, undefined, () => res()))));
    ASSETS.ok = TOON ? !!(T.SkeletonUtils && ASSETS.chars.q_Characters_Matt) : !!(T.SkeletonUtils && ASSETS.clips.p_idle && ASSETS.clips.z_run);
    loadExtraProps(GL);
  } catch (e) { console.warn('Modelli non caricati, uso quelli semplici', e); }
}
// gli oggetti in più arrivano dopo, a gioco già partito: poi il mondo vicino si ricostruisce con i modelli nuovi
function fixMats(sc) { sc.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.metalness = Math.min(m.metalness, .1); m.roughness = Math.max(m.roughness, .6); }); }); }
function loadExtraProps(GL) {
  let left = PROP_EXTRA.length;
  for (const n of PROP_EXTRA) GL.load(propURL(n), g => {
    const sc = g.scene; sc.updateMatrixWorld(true); fixMats(sc); toonify(sc); const b = new T.Box3().setFromObject(sc), sz = b.getSize(new T.Vector3());
    sc.userData = { sx: sz.x || 1, sz: sz.z || 1, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, my: b.min.y, ry: PROP_RY[n] || 0 };
    PROPS[n] = sc; done();
  }, undefined, done);
  function done() { if (--left > 0) return; ASSETS.extra = true; buildIcons(); for (const k in evObjs) { scene.remove(evObjs[k].g); delete evObjs[k]; } if (G && hero) { refreshHero(); for (const n of npcs) if (n.weapon) attachWeapon(n.c, n.weapon); } if (G && chunks.size) { for (const [k, ch] of [...chunks]) dropChunk(k, ch); S.inside = null; updateChunks(); } }
}
/* ===== ICONE 3D: disegnate dal gioco stesso, nello stesso stile cartoon ===== */
async function buildIcons() {
  if (!TOON || !window.ICON) return;
  const R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(112, 112); R.setPixelRatio(1); R.outputEncoding = T.sRGBEncoding;
  const sc = new T.Scene(); sc.add(new T.HemisphereLight('#ffffff', '#6a5a4a', 1.15)); const dl = new T.DirectionalLight('#fff4e0', 1.4); dl.position.set(2, 4, 3); sc.add(dl);
  const cam = new T.PerspectiveCamera(28, 1, .01, 100);
  const M = c => new T.MeshToonMaterial({ color: L(c), gradientMap: GRAD });
  const ms = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
  const grp = (...k) => { const g = new T.Group(); k.forEach(o => g.add(o)); return g; };
  const Cyl = (a, b, h, s = 12) => new T.CylinderGeometry(a, b, h, s), Box = (w, h, d) => new T.BoxGeometry(w, h, d), Sph = (r, w = 12, hh = 8) => new T.SphereGeometry(r, w, hh);
  const q = {}; await Promise.all(['Axe', 'Spear', 'WoodenBat_Saw', 'WoodenBat_Barbed', 'Knife', 'Pistol', 'Rifle'].map(n => new Promise(res => new T.GLTFLoader().load('assets/q/' + n + '.json', g => { toonify(g.scene); q[n] = g.scene; res(); }, undefined, () => res()))));
  const qm = (n, rz = 0, rx = 0) => q[n] ? grp(Object.assign(q[n].clone(true), { rotation: new T.Euler(rx, 0, rz) })) : null;
  const log = (x, y, z) => grp(ms(Cyl(.17, .17, 1.1, 12), '#8a5a32', x, y, z, 0, 0, PI / 2), ms(Cyl(.14, .14, 1.12, 12), '#e0b27a', x, y, z, 0, 0, PI / 2));
  const boot = x => grp(ms(Box(.28, .42, .3), '#6a4428', x, .21, 0), ms(Box(.3, .2, .5), '#5a3a22', x, .1, .12), ms(Box(.32, .05, .52), '#2a2a2a', x, .01, .12));
  const D = {
    legno: () => grp(log(0, 0, -.2), log(0, 0, .2), log(0, .32, 0)),
    pietra: () => grp(ms(new T.DodecahedronGeometry(.38, 0), '#9a978c', -.12, .2, 0), ms(new T.DodecahedronGeometry(.26, 0), '#7e7c72', .3, .12, .15, .5, .5, 0)),
    metallo: () => grp(ms(Box(.9, .05, .55), '#8a8e94', 0, .1, 0, 0, .3, .15), ms(Box(.6, .05, .4), '#c06a3a', .1, .2, .1, .2, -.4, -.1), ms(Cyl(.06, .06, .8, 10), '#6a6e74', -.1, .3, -.1, 0, .6, PI / 2)),
    stoffa: () => grp(ms(Box(.8, .14, .55), '#d8c8a0', 0, .07, 0), ms(Box(.75, .14, .5), '#6a8ab0', .03, .21, 0, 0, .15, 0), ms(Box(.7, .12, .48), '#b05a4a', -.02, .34, .02, 0, -.1, 0)),
    chiodi: () => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const a = i * 1.1; g.add(grp(ms(Cyl(.025, .025, .55, 6), '#a8a8a0', 0, 0, 0), ms(Cyl(.07, .07, .03, 10), '#8a8a84', 0, .28, 0))); g.children[i].position.set(Math.cos(a) * .2, .05, Math.sin(a) * .2); g.children[i].rotation.set(PI / 2, a, .3); } return g; },
    bacche: () => { const g = new T.Group(); [[0, .15, 0], [.18, .12, .1], [-.16, .12, .1], [.05, .12, -.18], [-.1, .3, -.02], [.12, .3, .02]].forEach(([x, y, z]) => g.add(ms(Sph(.13), '#d23a3a', x, y, z))); g.add(ms(Sph(.25, 8, 4), '#4f9a3e', -.15, .35, -.15, 0, 0, .8)); g.children[g.children.length - 1].scale.set(1, .25, .6); return g; },
    cibo: () => grp(ms(Cyl(.3, .3, .5, 16), '#c8c8c0', 0, .25, 0), ms(Cyl(.305, .305, .28, 16), '#d84a2a', 0, .25, 0), ms(Cyl(.26, .26, .02, 16), '#e8e8e0', 0, .51, 0)),
    acqua: () => grp(ms(Cyl(.2, .2, .6, 14), '#7ac8f0', 0, .3, 0), ms(Cyl(.08, .2, .2, 14), '#7ac8f0', 0, .7, 0), ms(Cyl(.085, .085, .14, 12), '#2a5ab0', 0, .86, 0), ms(Cyl(.205, .205, .2, 14), '#f0f0f0', 0, .32, 0)),
    bende: () => grp(ms(Cyl(.28, .28, .34, 18), '#f2efe6', 0, .28, 0, PI / 2, 0, 0), ms(Cyl(.08, .08, .35, 10), '#d8d4c8', 0, .28, 0, PI / 2, 0, 0), ms(Box(.34, .02, .5), '#f2efe6', .1, .02, .35, 0, .3, 0)),
    medkit: () => grp(ms(Box(.8, .5, .45), '#f0f0ea', 0, .25, 0), ms(Box(.36, .1, .02), '#d83a2a', 0, .27, .23), ms(Box(.1, .36, .02), '#d83a2a', 0, .27, .23), ms(Box(.3, .08, .08), '#3a3a3a', 0, .55, 0)),
    pile: () => grp(ms(Cyl(.12, .12, .55, 14), '#2a2a2a', -.14, .28, 0), ms(Cyl(.125, .125, .2, 14), '#d8a020', -.14, .4, 0), ms(Cyl(.04, .04, .05, 8), '#c8c8c0', -.14, .58, 0), ms(Cyl(.12, .12, .55, 14), '#2a2a2a', .16, .28, 0, 0, 0, .25), ms(Cyl(.125, .125, .2, 14), '#d8a020', .2, .38, 0, 0, 0, .25)),
    smartwatch: () => grp(ms(Box(.36, .1, .42), '#2a2a32', 0, .1, 0), ms(Box(.3, .02, .34), new T.MeshBasicMaterial({ color: '#6ad0ff' }), 0, .16, 0), ms(Box(.24, .05, .5), '#3a3a42', 0, .04, -.42, -.25, 0, 0), ms(Box(.24, .05, .5), '#3a3a42', 0, .04, .42, .25, 0, 0), ms(Box(.06, .06, .08), '#c8c8d0', .2, .1, 0)),
    piccone: () => grp(ms(Cyl(.04, .04, 1.1, 8), '#8a5a32', 0, 0, 0), ms(Box(.9, .1, .08), '#8a8a82', 0, .5, 0, 0, 0, .12)),
    picconef: () => grp(ms(Cyl(.04, .04, 1.1, 8), '#8a5a32', 0, 0, 0), ms(Box(.9, .1, .08), '#c8ccd2', 0, .5, 0, 0, 0, .12)),
    spranga: () => grp(ms(Cyl(.035, .035, 1.1, 8), '#3a3a44', 0, 0, 0, 0, 0, .1), ms(Cyl(.035, .035, .25, 8), '#3a3a44', .1, .6, 0, 0, 0, -1)),
    munizioni: () => { const g = new T.Group(); [-.18, 0, .18].forEach((x, i) => g.add(grp(ms(Cyl(.07, .07, .35, 12), '#c9a24a', x, .18, i * .05), ms(new T.ConeGeometry(.07, .15, 12), '#b87333', x, .42, i * .05)))); return g; },
    cappello: () => grp(ms(new T.SphereGeometry(.32, 14, 8, 0, 6.3, 0, 1.6), '#3a6a3a', 0, 0, 0), ms(Box(.4, .03, .3), '#2f5a2f', 0, 0, .28)),
    elmetto: () => grp(ms(new T.SphereGeometry(.38, 14, 8, 0, 6.3, 0, 1.6), '#4a5a3a', 0, 0, 0), ms(Cyl(.42, .42, .05, 16), '#3f4e30', 0, 0, 0)),
    giacca: () => grp(ms(Box(.6, .7, .3), '#c07a2a', 0, .35, 0), ms(Cyl(.1, .09, .65, 8), '#b06a22', -.38, .38, 0, 0, 0, .25), ms(Cyl(.1, .09, .65, 8), '#b06a22', .38, .38, 0, 0, 0, -.25), ms(Box(.3, .1, .32), '#8a5a22', 0, .72, 0)),
    giubbotto: () => grp(ms(Box(.6, .7, .32), '#3a4a3a', 0, .35, 0), ms(Box(.18, .16, .04), '#2f3c2f', -.14, .3, .17), ms(Box(.18, .16, .04), '#2f3c2f', .14, .3, .17), ms(Box(.16, .2, .3), '#3a4a3a', -.22, .75, 0), ms(Box(.16, .2, .3), '#3a4a3a', .22, .75, 0)),
    jeans: () => grp(ms(Box(.6, .14, .3), '#3a5a8a', 0, .75, 0), ms(Box(.26, .7, .26), '#3a5a8a', -.15, .35, 0, 0, 0, .05), ms(Box(.26, .7, .26), '#3a5a8a', .15, .35, 0, 0, 0, -.05)),
    scarponi: () => grp(boot(-.18), boot(.18)),
    zaino: () => grp(ms(Box(.6, .75, .35), '#6a7a3a', 0, .38, 0), ms(Box(.62, .22, .38), '#5a6a30', 0, .7, .02), ms(Box(.4, .3, .1), '#5a6a30', 0, .25, .2)),
    zainog: () => grp(ms(Box(.7, .9, .4), '#5a4a2a', 0, .45, 0), ms(Box(.72, .24, .42), '#4a3a20', 0, .86, .02), ms(Cyl(.16, .16, .8, 12), '#3a6a8a', 0, 1.05, 0, 0, 0, PI / 2), ms(Box(.45, .3, .1), '#4a3a20', 0, .3, .24)),
    ascia: () => qm('Axe'), asciaf: () => qm('Axe'), lancia: () => qm('Spear'), mazza: () => qm('WoodenBat_Saw'), chiodata: () => qm('WoodenBat_Barbed'), machete: () => qm('Knife'), pistola: () => qm('Pistol'), fucile: () => qm('Rifle'),
    falo: () => { const g = new T.Group(); for (let i = 0; i < 8; i++) g.add(ms(new T.DodecahedronGeometry(.15, 0), '#8a887e', Math.cos(i / 8 * 6.28) * .5, .08, Math.sin(i / 8 * 6.28) * .5)); g.add(log(0, .12, 0), ms(new T.ConeGeometry(.25, .6, 8), new T.MeshBasicMaterial({ color: '#ff9a2a' }), 0, .45, 0), ms(new T.ConeGeometry(.13, .4, 8), new T.MeshBasicMaterial({ color: '#ffe07a' }), 0, .4, .02)); return g; },
    banco: () => new T.Mesh(BUILD_GEO.banco, BUILD_MAT.banco), muro: () => new T.Mesh(BUILD_GEO.muro, BUILD_MAT.muro), porta: () => new T.Mesh(BUILD_GEO.porta, BUILD_MAT.porta), pavimento: () => new T.Mesh(BUILD_GEO.pavimento, BUILD_MAT.pavimento),
    cassa: () => PROPS.q_Chest_Special ? PROPS.q_Chest_Special.clone(true) : new T.Mesh(GEO.cassa, VM), letto: () => PROPS.ar_sleeping_bag ? PROPS.ar_sleeping_bag.clone(true) : new T.Mesh(GEO.letto, VM), tavolo: () => new T.Mesh(GEO.tavolo, VM)
  };
  for (const id in D) {
    let o; try { o = D[id](); } catch (e) { o = null; } if (!o) continue;
    const root = new T.Group(); root.add(o); root.rotation.y = -.6; sc.add(root); root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), r = bb.getSize(new T.Vector3()).length() / 2 || 1;
    const dist = r / Math.sin(cam.fov * PI / 360) * .86; cam.position.set(c.x + dist * .35, c.y + dist * .55, c.z + dist * .76); cam.lookAt(c);
    R.render(sc, cam); ICON[id] = `<img src="${R.domElement.toDataURL('image/png')}" alt="">`; sc.remove(root);
  }
  R.dispose(); hotSig = ''; if (G) hotbar();
}
function makeMx(kind, into) {
  const src = ASSETS.chars[kind], m = T.SkeletonUtils.clone(src), g = new T.Group();
  m.scale.setScalar(src.userData.k); g.add(m);
  const mixer = new T.AnimationMixer(m), acts = {}, pre = ZK.has(kind) ? 'z_' : 'p_';
  if (src.userData.q) {
    const map = ZK.has(kind) ? QZ : QP;
    for (const k in map) { const c = src.userData.anims.find(a => a.name === map[k]) || (k === 'run' && src.userData.anims.find(a => a.name === 'Run')) || (k === 'attack' && src.userData.anims.find(a => a.name === 'Run_Attack')); if (c) acts[k] = mixer.clipAction(c); }
    if (acts.sneak) acts.sneak.timeScale = .55;
    const qw = {}; m.traverse(o => { if (QWNAMES.includes(o.name)) { qw[o.name] = o; o.visible = false; } });
    let hand = null; m.traverse(o => { if (o.isBone && /^(Fist|Hand|Wrist|LowerArm)\.R$/.test(o.name) && !hand) hand = o; });
    (into || scene).add(g);
    return { g, m, mixer, acts, cur: null, kind: 'mx', hand, sid: -1, w: null, qw };
  }
  if (!src.userData.clips) {
    const names = new Set(); src.traverse(o => { if (o.isBone) names.add(o.name); });
    src.userData.clips = {};
    for (const k in ASSETS.clips) { const c = ASSETS.clips[k].clone(); c.tracks = c.tracks.filter(t => names.has(t.name.split('.')[0])); src.userData.clips[k] = c; }
  }
  const CL = src.userData.clips;
  for (const k in CL) if (k.startsWith(pre)) acts[k.slice(2)] = mixer.clipAction(CL[k]);
  if (!acts.walk && CL.z_run) { const c = CL.z_run.clone(); c.name = 'z_walk2'; acts.walk = mixer.clipAction(c); acts.walk.timeScale = .45; }
  let hand = null; m.traverse(o => { if (o.isBone && o.name === 'RightHand') hand = o; });
  (into || scene).add(g);
  return { g, m, mixer, acts, cur: null, kind: 'mx', hand, sid: -1, w: null };
}
function playA(c, name, fade = .2, once = false, restart = false) {
  if (c.cur === name && !restart) return;
  const a = c.acts[name]; if (!a) return;
  const prev = c.cur && c.acts[c.cur];
  a.reset(); a.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = once; a.play();
  if (prev && prev !== a) a.crossFadeFrom(prev, fade, false);
  c.cur = name;
}
let hero, PREV = null;
function attachWeapon(c, id) {
  if (c.w && c.w.parent) c.w.parent.remove(c.w);
  if (c.qw) { for (const k in c.qw) c.qw[k].visible = false; c.w = null; const nm = QWEAP[id]; if (nm && c.qw[nm]) { c.qw[nm].visible = true; return; } if (!id) return; }
  c.w = null; if (!id || !c.hand) return;
  const wm = weaponMesh(id); wm.position.set(0, .35, 0); wm.rotation.set(0, 0, 0);
  const holder = new T.Group(); holder.add(wm); c.hand.add(holder);
  c.m.updateMatrixWorld(true); const ws = new T.Vector3(); c.hand.getWorldScale(ws);
  holder.scale.setScalar(1 / ws.x); holder.position.set(0, 8, 2); holder.rotation.set(PI / 2, 0, 0);
  c.w = holder;
}
/* anteprima 3D del personaggio nello zaino */
function makePreview() {
  if (PREV || !ASSETS.ok) return PREV;
  const canvas = document.createElement('canvas'); canvas.className = 'pv'; canvas.setAttribute('aria-label', 'Il tuo personaggio: trascina per ruotarlo');
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(150, 230, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
  const sc = new T.Scene(); sc.add(new T.HemisphereLight(L('#fff3dc'), L('#3a4a2a'), .9));
  const dl = new T.DirectionalLight(L('#fff1d6'), 1.6); dl.position.set(2, 4, 3); sc.add(dl);
  const cm = new T.PerspectiveCamera(30, 150 / 230, .1, 20); cm.position.set(0, TOON ? 1.2 : 1.05, TOON ? 5.8 : 4.2); cm.lookAt(0, TOON ? 1.05 : .9, 0);
  const c = makeMx(HERO(), sc); playA(c, 'idle');
  PREV = { canvas, r, sc, cm, c, yaw: .4 };
  let px = null;
  canvas.addEventListener('pointerdown', e => { px = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener('pointermove', e => { if (px != null) { PREV.yaw += (e.clientX - px) * .02; px = e.clientX; } });
  const up = () => px = null; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  attachWeapon(c, G.eq.mano && G.eq.mano.id);
  return PREV;
}
function renderPreview(dt) {
  if (!PREV || $('bag').hidden || panelMode !== 'bag' || tab !== 'inv' || !PREV.canvas.isConnected) return;
  PREV.c.mixer.update(dt); PREV.c.g.rotation.y = PREV.yaw; PREV.r.render(PREV.sc, PREV.cm);
}
function refreshHero() {
  if (ASSETS.ok) {
    if (!hero || hero.kind !== 'mx') { if (hero) scene.remove(hero.g); hero = makeMx(HERO()); playA(hero, 'idle'); }
    attachWeapon(hero, G.eq.mano && G.eq.mano.id);
    if (PREV) attachWeapon(PREV.c, G.eq.mano && G.eq.mano.id);
    return;
  }
  if (hero) scene.remove(hero.g);
  const e = G.eq, id = k => e[k] && e[k].id;
  hero = person({ pants: id('gambe') ? '#3a5a8a' : '#2f3b4a', shirt: '#6b5a3a', skin: '#d9b48a', hair: id('testa') ? null : '#3a2a1a', vest: id('corpo') === 'giubbotto' ? '#2f3438' : id('corpo') === 'giacca' ? '#7a6440' : '#e2662b', pack: e.zaino ? IT[e.zaino.id].bag : 0, hat: id('testa'), boots: id('piedi') ? '#5a3e26' : null });
  hero.arms[0].add(weaponMesh(id('mano')));
}

/* ================= MONDO ================= */
const chunks = new Map();
/* paesi e città: uno ogni 6 chunk (circa 190 m), agli incroci delle strade principali */
const SG = 6;
function settle(ix, iz) { if (ix === 0 && iz === 0) return 'town'; const h = h01(ix, iz, G.seed + 21); return h < .24 ? 'city' : h < .8 ? 'town' : null; }
function settlementAt(cx, cz) {
  const ix = Math.round(cx / SG), iz = Math.round(cz / SG), dx = Math.abs(cx - ix * SG), dz = Math.abs(cz - iz * SG), t = settle(ix, iz); if (!t) return null;
  if (t === 'city') return (dx <= 1 && dz <= 1) || (dx === 2 && dz === 0) || (dz === 2 && dx === 0) ? 'city' : null;
  return (dx === 0 && dz === 0) || (dx === 1 && dz === 0) || (dz === 1 && dx === 0) ? 'town' : null;
}
function biomeOf(cx, cz) {
  if (settlementAt(cx, cz)) return 'town';
  if (Math.abs(cx) + Math.abs(cz) <= 1) return 'field';
  if (h01(cx, cz, G.seed + 13) > .87) return 'lake';
  return vn(cx * .3, cz * .3, G.seed) > .47 ? 'forest' : 'field';
}
const roadX = (cx, cz) => mod(cz, SG) === 0 || (settlementAt(cx, cz) === 'city' && mod(cz, 2) === 0);
const roadZ = (cx, cz) => mod(cx, SG) === 0 || (settlementAt(cx, cz) === 'city' && mod(cx, 2) === 0);
const GROUND = TOON ? { forest: ['#4f8a34', '#447a2e', '#5e9a3c'], field: ['#7aa83e', '#8ab448', '#9a9a48'], town: ['#7a9a50', '#8aa458', '#8a8a5a'], lake: ['#6a9a3e', '#7aaa46', '#a8a060'] } : { forest: ['#3d4f26', '#33441f', '#4a5a2c'], field: ['#62722f', '#72803a', '#55642a'], town: ['#5f6648', '#6b7050', '#585e42'], lake: ['#55662f', '#627236', '#7a7a50'] };

/* --- case --- */
function genHouse(ch, r, hx, hz, rot, id, garage, spec, zroad) {
  const SP = spec && SPEC[spec], big = spec === 'super' || spec === 'militare' || spec === 'motel';
  const W = garage ? 6 : big ? 12 : (r() < .5 ? 9 : 10), D = garage ? 6 : big ? 9.5 : (r() < .5 ? 7.5 : 8.5), H = SP && !garage ? 3 : 2.6, TH = .2;
  let wc = [['#efe6d2', '#6b3a2a'], ['#dfe6da', '#4a4a4e'], ['#f0d8c4', '#4a3a2e'], ['#ffffff', '#7a5a3a']][(r() * 4) | 0];
  let wallM = !garage && r() < .35 ? 'brick' : 'plaster';
  if (SP) { wc = [SP.wall, '#4a4a4e']; wallM = SP.mat; }
  const flip = rot ? -1 : 1, wx = (lx) => hx + lx * flip, wz = (lz) => hz + lz * flip;
  const vr = rng(hi((hx * 10) | 0, (hz * 10) | 0, 91)), ruin = !SP && !garage && vr() < .12, looted = !SP && vr() < .3;
  const dr = rng(hi((hx * 10) | 0, (hz * 10) | 0, 77)), trim = SP ? '#3a3a3a' : ['#e8e0d0', '#4a3a2e', '#2f4a4a', '#6b2a22', '#3a3a3a'][(dr() * 5) | 0], aband = dr();
  // sporco: la parte bassa dei muri è più scura
  const grime = (g, h, k = .62) => { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, p.getY(i) / h)), m = k + (1 - k) * Math.pow(t, .6); c.setXYZ(i, c.getX(i) * m, c.getY(i) * m, c.getZ(i) * m); } return g; };
  function addWindow(axis, lx, lz, ww) {
    const T2 = TH + .08, ax = axis === 'x', B = (a, h, b, col, x, y, z) => full.add('vm', part(Bx(ax ? a : b, h, ax ? b : a), col, x, y, z)), wh = .95, y0 = 1.55;
    const st = dr(), boarded = st < .22 + aband * .2, broken = !boarded && st < .45 + aband * .25;
    B(ww, wh, T2 - .04, broken ? '#0c0f12' : '#26343e', lx, y0, lz);
    B(ww + .16, .09, T2, trim, lx, y0 + wh / 2 + .04, lz); B(ww + .16, .07, T2 + .1, trim, lx, y0 - wh / 2 - .03, lz);
    for (const sx of [-1, 1]) { const ox = ax ? lx + sx * (ww / 2 + .04) : lx, oz = ax ? lz : lz + sx * (ww / 2 + .04); B(.09, wh + .1, T2, trim, ox, y0, oz); }
    if (!broken) { B(.05, wh, T2 - .02, trim, lx, y0, lz); B(ww, .05, T2 - .02, trim, lx, y0 + .05, lz); }
    else for (let i = 0; i < 3; i++) { const a = dr() * ww - ww / 2; full.add('vm', part(Bx(ax ? .12 : T2 - .03, .18 + dr() * .2, ax ? T2 - .03 : .12), '#9ab0b8', ax ? lx + a : lx, y0 + wh / 2 - .15, ax ? lz : lz + a, 0, 0, (dr() - .5) * 1.2)); }
    if (boarded) for (let i = 0; i < 3; i++) { const y = y0 - .3 + i * .3 + (dr() - .5) * .08; full.add('planks', tpart(1.2, Bx(ax ? ww + .3 : T2 + .06, .16, ax ? T2 + .06 : ww + .3), '#c8b49a', lx, y, lz, ax ? 0 : (dr() - .5) * .3, 0, ax ? (dr() - .5) * .3 : 0)); }
    else if (!SP && dr() < .4) for (const sx of [-1, 1]) { const o = ww / 2 + .3; B(.42, wh + .05, T2 + .05, trim, ax ? lx + sx * o : lx, y0, ax ? lz : lz + sx * o); }
  }
  const rooms = [], gaps = [], full = buckets(), cut = buckets(), floor = buckets(), cols = [], doors = [], propsIn = [];
  const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
  if (garage) {
    rooms.push({ t: 'garage', x0: X0, x1: X1, z0: Z0, z1: Z1 });
    gaps.push({ x: 0, z: Z1, w: 2.6, ext: 1 });
  } else {
    const sx = X0 + W * (.46 + r() * .08), lz = Z0 + D * (.42 + r() * .08), sz = Z0 + D * (.45 + r() * .1);
    rooms.push({ t: 'soggiorno', x0: X0, x1: sx, z0: lz, z1: Z1 }, { t: 'cucina', x0: X0, x1: sx, z0: Z0, z1: lz }, { t: 'camera', x0: sx, x1: X1, z0: sz, z1: Z1 }, { t: r() < .55 ? 'bagno' : 'camera', x0: sx, x1: X1, z0: Z0, z1: sz });
    const lc = (X0 + sx) / 2;
    gaps.push({ x: lc, z: Z1, w: 1.3, ext: 1 }, { x: lc, z: lz, w: 1.2 }, { x: sx, z: (sz + Z1) / 2, w: 1.2, v: 1 }, { x: (sx + X1) / 2, z: sz, w: 1.2 });
    if (r() < .5) gaps.push({ x: lc, z: Z0, w: 1.2, ext: 1 });
    // muri interni
    wallLine('x', lz, X0, sx); wallLine('z', sx, Z0, Z1); wallLine('x', sz, sx, X1);
  }
  wallLine('x', Z1, X0, X1, 1); wallLine('x', Z0, X0, X1, 1); wallLine('z', X0, Z0, Z1, 1); wallLine('z', X1, Z0, Z1, 1);
  function wallLine(axis, fixed, a, b, ext) {
    const gs = gaps.filter(g => axis === 'x' ? (!g.v && Math.abs(g.z - fixed) < .01 && g.x > a && g.x < b) : (g.v && Math.abs(g.x - fixed) < .01 && g.z > a && g.z < b)).map(g => [(axis === 'x' ? g.x : g.z) - g.w / 2, (axis === 'x' ? g.x : g.z) + g.w / 2]).sort((p, q) => p[0] - q[0]);
    let s = a - (ext ? TH / 2 : 0); const end = b + (ext ? TH / 2 : 0), segs = [];
    for (const [g0, g1] of gs) { if (g0 > s) segs.push([s, g0]); s = g1; }
    if (end > s) segs.push([s, end]);
    for (const [p0, p1] of segs) {
      if (ruin && ext && dr() < .35) { const c0 = (p0 + p1) / 2; for (let i = 0; i < 4; i++) full.add('vm', part(Bx(.4 + dr() * .5, .25 + dr() * .3, .35 + dr() * .4), dr() < .5 ? '#9a948a' : '#b88a6a', (axis === 'x' ? c0 : fixed) + (dr() - .5) * 1.5, .15, (axis === 'x' ? fixed : c0) + (dr() - .5) * 1.5, 0, dr() * 3, 0)); continue; }
      const len = p1 - p0, c = (p0 + p1) / 2, lx = axis === 'x' ? c : fixed, lz = axis === 'x' ? fixed : c, w = axis === 'x' ? len : TH, d = axis === 'x' ? TH : len;
      const wm = ext ? wallM : SP ? SP.mat : 'plaster', tint = wm === 'brick' && !SP ? '#ffffff' : wc[0];
      full.add(wm, grime(tpart(wm === 'brick' ? 1.6 : wm === 'concrete' ? 1.5 : 2.2, Bx(w, H, d), tint, lx, H / 2, lz), H, ext ? .55 : .85)); full.add('concrete', tpart(1.5, Bx(w + .03, .3, d + .03), '#8a847a', lx, .15, lz));
      cut.add(wm, tpart(wm === 'brick' ? 1.6 : 2.2, Bx(w, .9, d), tint, lx, .45, lz)); cut.add('vm', part(Bx(w + .02, .05, d + .02), '#e8e0d0', lx, .92, lz));
      if (ext && len > 1.8 && !(garage && SP)) { if (len > 4.2 && !garage) { const ww = 1; addWindow(axis, axis === 'x' ? lx - len / 4 : lx, axis === 'x' ? lz : lz - len / 4, ww); addWindow(axis, axis === 'x' ? lx + len / 4 : lx, axis === 'x' ? lz : lz + len / 4, ww); } else addWindow(axis, lx, lz, Math.min(1.1, len - .8)); }
      cols.push({ t: 'b', x: wx(lx), z: wz(lz), hw: w / 2, hd: d / 2 });
    }
  }
  // pavimenti
  const FM = { soggiorno: 'laminate', camera: 'laminate', cucina: 'tiles', bagno: 'tiles', garage: 'concrete' };
  for (const rm of rooms) { const fm = SP ? SP.floor : FM[rm.t]; floor.add(fm, tpart(fm === 'tiles' ? 1.4 : 2.5, Bx(rm.x1 - rm.x0, .06, rm.z1 - rm.z0), '#ffffff', (rm.x0 + rm.x1) / 2, .03, (rm.z0 + rm.z1) / 2)); }
  for (const g of gaps) if (g.ext) {
    floor.add('concrete', tpart(1.5, Bx(g.w + .5, .14, .9), '#ffffff', g.x, .07, g.z + Math.sign(g.z) * .5));
    const sg = Math.sign(g.z) || 1, dh = garage ? 2.3 : 2.15;
    for (const sx of [-1, 1]) full.add('vm', part(Bx(.12, dh, TH + .1), trim, g.x + sx * (g.w / 2 + .03), dh / 2, g.z));
    full.add('vm', part(Bx(g.w + .3, .14, TH + .12), trim, g.x, dh + .05, g.z)); full.add('vm', part(Bx(g.w, H - dh, TH), wc[0], g.x, (H + dh) / 2, g.z));
    if (garage) full.add('rust', tpart(1.2, Bx(g.w, .7 + dr() * .5, .08), '#c8c0b0', g.x, dh - .45, g.z + sg * .02));
    else { const lw = g.w - .1, hs = dr() < .5 ? 1 : -1, ph = 1.2 + dr() * .5, hxp = g.x - lw / 2 * hs, hz2 = g.z - sg * .08, dx = hs * Math.cos(ph), dz = -sg * Math.sin(ph); full.add('planks', tpart(1.3, Bx(lw, dh - .05, .06), trim === '#e8e0d0' ? '#c0a080' : trim, hxp + dx * lw / 2, (dh - .05) / 2, hz2 + dz * lw / 2, 0, Math.atan2(-dz, dx), 0)); }
    if (!SP && !garage) { full.add('vm', part(Bx(.16, .22, .12), '#2a2a28', g.x + g.w / 2 + .35, 2.1, g.z + sg * .16)); full.add('vm', part(Bx(.1, .12, .06), '#f0e0a0', g.x + g.w / 2 + .35, 2.06, g.z + sg * .24)); }
  }
  // mobili
  const placed = [], conts = [];
  const gapPts = gaps.map(g => ({ x: g.x, z: g.z }));
  const rectPt = (rc, p) => Math.hypot(Math.max(0, Math.abs(p.x - rc.x) - rc.hx), Math.max(0, Math.abs(p.z - rc.z) - rc.hz));
  for (const rm of rooms) {
    for (const k of SP ? SP.rooms : ROOMS[rm.t]) {
      const F = FURN[k];
      for (let tries = 0; tries < 14; tries++) {
        let x, z, ry, hx, hzz;
        if (F.center) { x = (rm.x0 + rm.x1) / 2 + (r() - .5) * .4; z = (rm.z0 + rm.z1) / 2 + (r() - .5) * .4; ry = 0; hx = F.w / 2 + .45; hzz = F.d / 2 + .75; }
        else {
          const side = (r() * 4) | 0, m = .12 + TH / 2;
          if (side < 2) { const lo = rm.x0 + F.w / 2 + m, hiX = rm.x1 - F.w / 2 - m; if (hiX < lo) continue; x = lo + r() * (hiX - lo); z = side === 0 ? rm.z0 + F.d / 2 + m : rm.z1 - F.d / 2 - m; ry = side === 0 ? 0 : PI; hx = F.w / 2; hzz = F.d / 2; }
          else { const lo = rm.z0 + F.w / 2 + m, hiZ = rm.z1 - F.w / 2 - m; if (hiZ < lo) continue; z = lo + r() * (hiZ - lo); x = side === 2 ? rm.x0 + F.d / 2 + m : rm.x1 - F.d / 2 - m; ry = side === 2 ? PI / 2 : -PI / 2; hx = F.d / 2; hzz = F.w / 2; }
        }
        const rc = { x, z, hx, hz: hzz };
        if (x - hx < rm.x0 || x + hx > rm.x1 || z - hzz < rm.z0 || z + hzz > rm.z1) continue;
        if (gapPts.some(p => rectPt(rc, p) < 1.05)) continue;
        if (placed.some(o => Math.abs(o.x - x) < o.hx + hx + .08 && Math.abs(o.z - z) < o.hz + hzz + .08)) continue;
        placed.push(rc);
        M4.compose(V3.set(x, 0, z), Q.setFromEuler(E.set(0, ry, 0)), SC.set(1, 1, 1));
        const mtx = M4.clone();
        const pn = propFor(k, spec, rng(hi((x * 10) | 0, (z * 10) | 0, 5))), pi = pn && propInst(pn, F.w, F.d);
        if (pi) { pi.position.set(x, 0, z); pi.rotation.y = ry + (PROPS[pn].userData.ry || 0); propsIn.push(pi); }
        else for (const pp of F.p) { const g = part(pp[0], pp[1], pp[2], pp[3], pp[4]); g.applyMatrix4(mtx); floor.add('vm', g); }
        const chx = F.center ? F.w / 2 : hx, chz = F.center ? F.d / 2 : hzz;
        cols.push({ t: 'b', x: wx(x), z: wz(z), hw: chx, hd: chz });
        if (F.c) { const fx = Math.sin(ry), fz = Math.cos(ry), ix = x + fx * (F.d / 2 + .55), iz = z + fz * (F.d / 2 + .55); conts.push({ id: id + '/' + conts.length, k: (SP && SP.loot) || F.c, looted: looted, x: wx(x), z: wz(z), ix: wx(ix), iz: wz(iz) }); }
        break;
      }
    }
  }
  // tetto
  const rr = 1.7, roofB = buckets();
  roofB.add('roof', tpart(1.6, Cy(rr, rr, W + .7, 3), '#ffffff', 0, H + rr * .5, 0, -PI / 2, 0, PI / 2, (D + .8) / (2 * .866 * rr), 1, 1));
  roofB.add('vm', part(Bx(W + .2, .2, D + .2), '#5a5248', 0, H + .05, 0));
  for (const sx of [-1, 1]) roofB.add(wallM, tpart(wallM === 'brick' ? 1.6 : 2.2, Cy(rr, rr, TH, 3), wallM === 'brick' && !SP ? '#ffffff' : wc[0], sx * (W / 2), H + rr * .5 - .02, 0, -PI / 2, 0, PI / 2, (D + .1) / (2 * .866 * rr), 1, .96));
  for (const sz of [-1, 1]) { roofB.add('vm', part(Bx(W + .75, .1, .12), '#3a3a36', 0, H + .02, sz * (D / 2 + .42))); full.add('vm', part(Bx(.08, H, .08), '#3a3a36', (W / 2 + .3) * (dr() < .5 ? 1 : -1), H / 2, sz * (D / 2 + .38))); }
  if (!SP && !garage && dr() < .65) { const cx2 = (dr() - .5) * W * .6, cz2 = (dr() < .5 ? -1 : 1) * D * .18; roofB.add('brick', tpart(1.6, Bx(.6, 1.6, .6), '#ffffff', cx2, H + rr * .5 + .25, cz2)); roofB.add('vm', part(Bx(.72, .1, .72), '#4a4642', cx2, H + rr * .5 + 1.07, cz2)); }
  const grp = new T.Group(); grp.position.set(hx, 0, hz); grp.rotation.y = rot ? PI : 0;
  const mF = bucketGroup(full, ch), mC = bucketGroup(cut, ch), mFl = bucketGroup(floor, ch), mR = bucketGroup(roofB, ch);
  if (SP && SP.sign) { const sw = Math.min(W * .8, 7), sg = new T.PlaneGeometry(sw, sw * 96 / 512 * 1.3); const sm = new T.Mesh(sg, signMat(spec)); sm.position.set(0, H + .55, D / 2 + .32); sm.castShadow = true; mR.add(sm); ch.disp.push(sg); const bk = new T.Mesh(new T.BoxGeometry(sw + .2, sw * 96 / 512 * 1.3 + .2, .1), VM); bk.position.set(0, H + .55, D / 2 + .25); ch.disp.push(bk.geometry); mR.add(bk); }
  for (const pi of propsIn) { pi.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); mFl.add(pi); }
  grp.add(mF, mC, mFl); if (!ruin) grp.add(mR); mC.visible = false; ch.group.add(grp);
  for (const g of gaps) if (g.ext) { const s = Math.sign(g.z); doors.push({ ox: wx(g.x), oz: wz(g.z + s * 1.1), ix: wx(g.x), iz: wz(g.z - s * 1.1) }); }
  const house = { id, spec, ruin, x: hx, z: hz, hw: W / 2, hd: D / 2, full: mF, cut: mC, roof: mR, doors, rooms: rooms.map(rm => ({ x: wx((rm.x0 + rm.x1) / 2), z: wz((rm.z0 + rm.z1) / 2) })) };
  ch.houses.push(house); ch.col.push(...cols); ch.conts.push(...conts);
  return house;
}

function genChunk(cx, cz) {
  const ox = cx * CS, oz = cz * CS, biome = biomeOf(cx, cz), r = rng(hi(cx, cz, G.seed)), rX = roadX(cx, cz), rZ = roadZ(cx, cz);
  const ch = { cx, cz, ox, oz, biome, res: [], conts: [], cars: [], houses: [], col: [], water: null, group: new T.Group(), disp: [], zsp: false };
  scene.add(ch.group);
  const gg = new T.PlaneGeometry(CS, CS, 8, 8); gg.rotateX(-PI / 2);
  const cols = [], pc = gg.attributes.position, tc = new T.Color();
  for (let i = 0; i < pc.count; i++) {
    const wx = pc.getX(i) + ox, wz = pc.getZ(i) + oz, n = vn(wx * .12, wz * .12, G.seed + 1);
    const bp = GROUND[biomeOf(Math.round(wx / CS), Math.round(wz / CS))];
    tc.copy(L(bp[0])).lerp(L(bp[1]), n).lerp(L(bp[2]), h01(Math.round(wx), Math.round(wz), G.seed) * .5);
    if (!TOON) tc.lerp(new T.Color(1, 1, 1), .62); const k = .78 + .22 * n; tc.multiplyScalar(TOON ? 1.05 * k : k);
    cols.push(tc.r, tc.g, tc.b);
  }
  gg.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); gg.translate(ox, 0, oz);
  { const p = gg.attributes.position, uv = gg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); uv.needsUpdate = true; }
  const ground = new T.Mesh(gg, TOON ? GROUNDT : TM[biome === 'forest' ? 'forest' : biome === 'lake' ? 'mud' : 'grass']); ground.receiveShadow = true; ch.group.add(ground); ch.disp.push(gg);
  const rb = buckets();
  if (rX) { rb.add('asphalt', tpart(5, Bx(CS, .04, 6), '#d8d8d8', ox, .02, oz)); rb.add('concrete', tpart(2, Bx(CS, .1, 1.1), '#ffffff', ox, .05, oz - 3.5)); rb.add('concrete', tpart(2, Bx(CS, .1, 1.1), '#ffffff', ox, .05, oz + 3.5)); for (let i = 0; i < 4; i++) rb.add('vm', part(Bx(3, .05, .16), '#c9b45a', ox - 12 + i * 8, .035, oz)); }
  if (rZ) { rb.add('asphalt', tpart(5, Bx(6, .045, CS), '#d8d8d8', ox, .025, oz)); for (let i = 0; i < 4; i++) rb.add('vm', part(Bx(.16, .055, 3), '#c9b45a', ox, .04, oz - 12 + i * 8)); }
  { const rg = bucketGroup(rb, ch); rg.traverse(o => { if (o.isMesh) o.castShadow = false; }); ch.group.add(rg); }
  const occ = [], spawn0 = cx === 0 && cz === 0;
  const ok = (x, z, rad, onRoad) => {
    if (Math.abs(x - ox) > CS / 2 - rad || Math.abs(z - oz) > CS / 2 - rad) return false;
    if (!onRoad && ((rX && Math.abs(z - oz) < 3 + rad) || (rZ && Math.abs(x - ox) < 3 + rad))) return false;
    if (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + rad + 1) return false;
    if (spawn0 && Math.hypot(x - 6, z - 6) < 3 + rad) return false;
    for (const o of occ) if (Math.abs(x - o.x) < o.hx + rad && Math.abs(z - o.z) < (o.hz || o.hx) + rad) return false;
    return true;
  };
  if (biome === 'lake') {
    const off = rX || rZ ? 9 : 0, wr = off ? 5 : 8.5, wx = ox + (r() < .5 ? -off : off), wz = oz + (r() < .5 ? -off : off);
    ch.water = { x: wx, z: wz, r: wr };
    const wm = new T.Mesh(new T.CircleGeometry(wr, 28), WATER); wm.rotation.x = -PI / 2; wm.position.set(wx, .06, wz); wm.receiveShadow = true; ch.group.add(wm); ch.disp.push(wm.geometry);
    const sg = merge([part(new T.CircleGeometry(wr + 1.2, 28), '#8a7c52', wx, .04, wz, -PI / 2)]); ch.group.add(new T.Mesh(sg, VM)); ch.disp.push(sg);
    ch.col.push({ t: 'c', x: wx, z: wz, r: wr - .4, water: 1 });
  }
  // case
  const hid = () => cx + ',' + cz + ',h' + ch.houses.length;
  const sr = rng(hi(cx, cz, G.seed + 911)), far = Math.hypot(cx, cz) > 2.5;
  if (spawn0) { genHouse(ch, r, 9.5, -9, 0, hid()); occ.push({ x: 9.5, z: -9, hx: 6, hz: 5.5 }); }
  else if (biome === 'town' && !rX && rZ) {
    const st = settlementAt(cx, cz), skip = st === 'city' ? .15 : .4;
    for (const side of [-1, 1]) for (const dz of [-9.5, 9.5]) { if (r() < skip) continue; const x = ox + side * 8.6, z = oz + dz; if (!ok(x, z, 0)) continue; genHouse(ch, r, x, z, side > 0 ? 1 : 0, hid(), r() < .12, null, true); occ.push({ x, z, hx: 5.5, hz: 6 }); }
  }
  else if (biome === 'town' && rX) {
    const st = settlementAt(cx, cz);
    let shop = sr() < (st === 'city' ? .65 : .35) ? ['super', 'farmacia', 'farmacia', 'ferramenta', 'ferramenta', 'polizia'][(sr() * 6) | 0] : null;
    for (const side of [-1, 1]) for (const dx of [-9.5, 9.5]) {
      if (r() < (st === 'city' ? .12 : .38)) continue;
      const garage = r() < .15, x = ox + dx, z = oz + side * (garage ? 7 : shop === 'super' ? 9.3 : 8.4);
      if (rZ && Math.abs(dx) < 9) continue;
      if (!ok(x, z, 0)) continue;
      const sp = !garage && shop; if (sp) shop = null;
      genHouse(ch, r, x, z, side > 0 ? 1 : 0, hid(), garage, sp); occ.push({ x, z, hx: sp === 'super' ? 7 : 6, hz: 5.5 });
    }
  } else if (biome === 'field' && far && sr() < .06) {
    for (let t = 0; t < 8; t++) { const x = ox + (r() - .5) * 14, z = oz + (r() - .5) * 14; if (!ok(x, z, 7.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, 'militare'); occ.push({ x, z, hx: 7.5, hz: 6.5 }); break; }
  } else if ((rX || rZ) && biome !== 'town' && sr() < .1) {
    const kind = ['benzina', 'benzina', 'officina', 'motel', 'blocco'][(sr() * 5) | 0];
    if (kind === 'blocco') ch.checkpoint = 1;
    else { const x = rX ? ox + (r() - .5) * 10 : ox + 9.6, z = rX ? oz + 9.6 : oz + (r() - .5) * 10; if (ok(x, z, 0)) { genHouse(ch, r, x, z, rX ? 1 : 0, hid(), kind === 'officina', kind, !rX); occ.push({ x, z, hx: 7, hz: 7 }); if (kind === 'benzina') ch.pumps = { x: rX ? x : x - 6.5, z: rX ? z - 6.2 : z, ax: !!rX }; } }
  } else if (biome === 'forest' && sr() < .05) {
    for (let t = 0; t < 6; t++) { const x = ox + (r() - .5) * 16, z = oz + (r() - .5) * 16; if (!ok(x, z, 5.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, 'baita'); occ.push({ x, z, hx: 5.5, hz: 5 }); break; }
  } else if (biome === 'field' && sr() < .07) {
    const sp = 'fattoria';
    for (let t = 0; t < 6; t++) { const x = ox + (r() - .5) * 18, z = oz + (r() - .5) * 18; if (!ok(x, z, 6)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), false, sp); occ.push({ x, z, hx: 6, hz: 5.5 }); break; }
  } else if (biome === 'forest' && far && sr() < .05) {
    for (let t = 0; t < 8; t++) { const x = ox + (r() - .5) * 16, z = oz + (r() - .5) * 16; if (!ok(x, z, 4.5)) continue; genHouse(ch, r, x, z, r() < .5 ? 1 : 0, hid(), true, 'bunker'); occ.push({ x, z, hx: 4.5, hz: 4.5 }); break; }
  }
  // auto
  const carsOn = (along, n) => {
    for (let i = 0; i < n; i++) for (let tries = 0; tries < 6; tries++) {
      const a = (r() - .5) * (CS - 6), b = (r() - .5) * 3, x = along ? ox + a : ox + b, z = along ? oz + b : oz + a;
      if (!ok(x, z, 2.2, 1)) continue;
      const rot = (along ? 0 : PI / 2) + (r() < .5 ? 0 : PI) + (r() - .5) * .9, v = (r() * 5) | 0;
      occ.push({ x, z, hx: 2.3 });
      const VQ = ['q_Vehicle_Pickup', 'q_Vehicle_Sports', 'q_Vehicle_Truck', 'ar_car', 'q_Vehicle_Pickup', 'q_Vehicle_Sports'], vq = TOON ? (r() < .08 ? ['q_Vehicle_Pickup_Armored', 'q_Vehicle_Sports_Armored', 'q_Vehicle_Truck_Armored'][(r() * 3) | 0] : VQ[(r() * VQ.length) | 0]) : 'ar_car';
      const wr = PROPS[vq] && (TOON || r() < .35) && propInst(vq, 2, vq.includes('Truck') ? 5.2 : 4.5);
      if (wr) { const w2 = new T.Group(); wr.rotation.y = PI / 2; w2.add(wr); w2.position.set(x, 0, z); w2.rotation.y = rot; w2.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(w2); }
      else { const m = new T.Mesh(GEO.car[v], CARM); m.position.set(x, 0, z); m.rotation.y = rot; m.castShadow = m.receiveShadow = true; ch.group.add(m); }
      const fx = Math.cos(rot), fz = -Math.sin(rot);
      ch.col.push({ t: 'c', x: x + fx * 1.05, z: z + fz * 1.05, r: 1.05 }, { t: 'c', x: x - fx * 1.05, z: z - fz * 1.05, r: 1.05 });
      ch.conts.push({ id: cx + ',' + cz + ',a' + ch.cars.length, k: 'auto', x, z, ix: x - fx * 2.6, iz: z - fz * 2.6, car: 1 });
      ch.cars.push({ x, z }); break;
    }
  };
  const town = biome === 'town';
  if (rX) carsOn(1, (town ? 2 : 0) + (r() < .7 ? 1 : 0) + (spawn0 ? 1 : 0));
  if (rZ) carsOn(0, (town ? 1 : 0) + (r() < .5 ? 1 : 0));
  // casse all'aperto
  const nCr = town ? 1 : biome === 'field' ? (r() < .6 ? 1 : 0) : (r() < .35 ? 1 : 0);
  for (let i = 0; i < nCr; i++) for (let t = 0; t < 8; t++) {
    const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, 1)) continue; occ.push({ x, z, hx: 1 });
    const id = cx + ',' + cz + ',c' + i, pc2 = TOON ? propInst(r() < .15 ? 'q_Chest_Special' : 'q_Chest', 1.1) : propInst(r() < .5 ? 'wooden_crate_01' : 'wooden_crate_02', 1);
    let m = null; if (pc2) { pc2.position.set(x, 0, z); pc2.rotation.y = r() * 6; pc2.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(pc2); } else { m = new T.Mesh(GEO.crate[G.cont[id] ? 1 : 0], VM); m.position.set(x, 0, z); m.rotation.y = r() * 6; m.castShadow = true; ch.group.add(m); }
    ch.conts.push({ id, k: 'crate', x, z, ix: x, iz: z, mesh: m }); ch.col.push({ t: 'c', x, z, r: .6 }); break;
  }
  // barili e scatole abbandonate
  const nB = town ? 4 : rX || rZ ? 2 : (r() < .3 ? 1 : 0);
  for (let i = 0; i < nB; i++) for (let t = 0; t < 6; t++) {
    const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; if (!ok(x, z, .6)) continue; occ.push({ x, z, hx: .6 });
    const kind = TOON ? (r() < .7 ? (r() < .5 ? 'q_Barrel' : 'ar_barrel') : 'q_Chest') : r() < .7 ? (r() < .5 ? 'Barrel_01' : 'barrel_03') : 'ammo_box', b = propInst(kind, kind === 'ammo_box' || kind === 'q_Chest' ? .6 : .62);
    if (!b) break; b.position.set(x, 0, z); b.rotation.y = r() * 6; b.traverse(o => { if (o.isMesh) o.castShadow = true; }); ch.group.add(b);
    if (kind === 'ammo_box' || kind === 'q_Chest') ch.conts.push({ id: cx + ',' + cz + ',m' + i, k: 'garage', x, z, ix: x, iz: z }); else ch.col.push({ t: 'c', x, z, r: .35 });
    break;
  }
  // pali della luce, rifiuti, copertoni e barricate lungo le strade
  const place = (n, w, x, z, ry, col) => { const pm = propInst(n, w); if (!pm) return null; pm.position.set(x, 0, z); pm.rotation.y = ry; pm.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ch.group.add(pm); if (col) ch.col.push({ t: 'c', x, z, r: col }); return pm; };
  if (rX) for (const dx of [-8, 8]) if (r() < .8) { const x = ox + dx + (r() - .5) * 3, z = oz + (r() < .5 ? -3.9 : 3.9); if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .4 }); place(TOON && town ? 'q_StreetLights' : 'ar_electric_pole_1', TOON && town ? .5 : 1.6, x, z, z > oz ? PI : 0, .2); } }
  const JUNK = TOON ? [['ar_tire', .75], ['q_TrashBag_1', .55], ['q_TrashBag_2', .8], ['q_TrafficCone_1', .45], ['q_TrafficCone_2', .5], ['q_Pallet', 1.1], ['q_Pallet_Broken', 1.1], ['q_Wheels_Stack', .7], ['q_CinderBlock', .5], ['q_Pipes', 1.6], ['q_PlasticBarrier', 1], ['q_Barrel', .7], ['ar_pallet_cluster_1', 1.4], ['ar_metal_board_1', 1], ['ar_jerry_can_with_nozzle', .3]] : [['ar_tire', .75], ['old_tyre', .7], ['trashbag', .6], ['trashbag', .6], ['cement_bag', .6], ['plastic_crate_02', .55], ['ar_pallet_cluster_1', 1.4], ['metal_jerrycan_green', .35], ['propane_tank', .35], ['Barrel_02', .6], ['ar_barrel', .65], ['ar_metal_board_1', 1], ['ar_metal_board_3', 1.4], ['ar_jerry_can_with_nozzle', .3], ['utility_box_01', .7]];
  const nJ = town ? 9 : rX || rZ ? 4 : 1;
  for (let i = 0; i < nJ; i++) for (let t = 0; t < 5; t++) {
    const [n, w] = JUNK[(r() * JUNK.length) | 0], nearRd = (rX || rZ) && r() < .75;
    let x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS;
    if (nearRd) { if (rX && (!rZ || r() < .5)) z = oz + (r() < .5 ? -1 : 1) * (2.6 + r() * 2); else x = ox + (r() < .5 ? -1 : 1) * (2.6 + r() * 2); }
    if (!ok(x, z, w * .5, 1)) continue; occ.push({ x, z, hx: w * .5 }); place(n, w, x, z, r() * 6.28, w > .5 ? w * .4 : 0); break;
  }
  if (ch.pumps) { const P2 = ch.pumps, ps = []; for (const [a2, b2] of [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.6], [2.6, 1.6]]) { const x = P2.x + (P2.ax ? a2 : b2), z = P2.z + (P2.ax ? b2 : a2); ps.push(part(Bx(.25, 3.2, .25), '#d8d8d0', x, 1.6, z)); ch.col.push({ t: 'c', x, z, r: .2 }); } ps.push(part(Bx(P2.ax ? 7 : 4.4, .35, P2.ax ? 4.4 : 7), '#c03a2a', P2.x, 3.35, P2.z), part(Bx(P2.ax ? 7.1 : 4.5, .1, P2.ax ? 4.5 : 7.1), '#f0e8d8', P2.x, 3.12, P2.z)); for (const k2 of [-1, 1]) { const x = P2.x + (P2.ax ? k2 * 1.3 : 0), z = P2.z + (P2.ax ? 0 : k2 * 1.3); ps.push(part(Bx(.6, 1.4, .45), '#e0e0d8', x, .7, z), part(Bx(.62, .3, .47), '#c03a2a', x, 1.25, z), part(Bx(.4, .25, .05), '#2a3a4a', x, 1, z + .24)); ch.col.push({ t: 'c', x, z, r: .4 }); } const pg = merge(ps); const pm = new T.Mesh(pg, VM); pm.castShadow = pm.receiveShadow = true; ch.group.add(pm); ch.disp.push(pg); }
  if (ch.checkpoint) { const ax = rX; for (const k2 of [-1.6, 1.6]) { const x = ax ? ox : ox + k2, z = ax ? oz + k2 : oz; place('ar_wooden_spike_barricade', 1.8, x, z, ax ? PI / 2 : 0, .8); } place('q_Container_Green', 5.7, ax ? ox + 4 : ox + 6.2, ax ? oz + 6.2 : oz + 4, ax ? 0 : PI / 2); ch.col.push(ax ? { t: 'b', x: ox + 4, z: oz + 6.2, hw: 2.85, hd: 1.3 } : { t: 'b', x: ox + 6.2, z: oz + 4, hw: 1.3, hd: 2.85 }); for (let i = 0; i < 6; i++) place('q_CinderBlock', .5, (ax ? ox - 3 : ox - 4.2) + (ax ? 0 : (i % 3) * .5), (ax ? oz - 4.2 : oz - 3) + (ax ? (i % 3) * .5 : 0), 0); const id = cx + ',' + cz + ',mil'; const cb = place('q_Chest', .9, ax ? ox - 2 : ox - 5, ax ? oz - 5 : oz - 2, 0); if (cb) ch.conts.push({ id, k: 'militare', x: ax ? ox - 2 : ox - 5, z: ax ? oz - 5 : oz - 2, ix: ax ? ox - 2 : ox - 5, iz: ax ? oz - 4.2 : oz - 1.2 }); }
  if (TOON) {
    if (town && r() < .5) for (let t = 0; t < 5; t++) { const x = ox + (r() - .5) * (CS - 8), z = oz + (r() - .5) * (CS - 8); if (!ok(x, z, 3)) continue; occ.push({ x, z, hx: 3 }); const ry = r() < .5 ? 0 : PI / 2; place(r() < .5 ? 'q_Container_Green' : 'q_Container_Red', 5.7, x, z, ry); ch.col.push(ry ? { t: 'b', x, z, hw: 1.3, hd: 2.85 } : { t: 'b', x, z, hw: 2.85, hd: 1.3 }); break; }
    if (rX && town) for (let i = 0; i < 2; i++) { const x = ox + (r() - .5) * (CS - 4), z = oz + (r() < .5 ? -4.3 : 4.3); if (ok(x, z, .3, 1) && r() < .5) { occ.push({ x, z, hx: .4 }); place('q_FireHydrant', .45, x, z, r() * 6, .2); } }
    if (rX && rZ) { const x = ox + 3.9, z = oz + 3.9; if (ok(x, z, .3, 1)) { occ.push({ x, z, hx: .5 }); place('q_TrafficLight_1', 1.4, x, z, PI, .2); } }
    if (biome === 'field' && sr() < .08) for (let t = 0; t < 5; t++) { const x = ox + (r() - .5) * 20, z = oz + (r() - .5) * 20; if (!ok(x, z, 2)) continue; occ.push({ x, z, hx: 2 }); place('q_WaterTower', 2.7, x, z, r() * 6, 1.1); break; }
    if (biome === 'town' && !rX && rZ && r() < .3) { const x = ox + 5, z = oz + (r() - .5) * 10; if (ok(x, z, 1, 1)) { occ.push({ x, z, hx: 1 }); place('q_TownSign', 5, x, z, PI / 2, .3); } }
  }
  if (town && rX && r() < .4) { const side = r() < .5 ? -1 : 1, x = ox + side * (CS / 2 - 2), z = oz + (r() - .5) * 3; if (ok(x, z, 1, 1)) { occ.push({ x, z, hx: 1 }); place('ar_wooden_spike_barricade', 1.8, x, z, PI / 2 + (r() - .5) * .5, .8); place(TOON ? 'q_TrafficBarrier_1' : 'ar_road_barrier', TOON ? 1.6 : 1, x, z + 2.2, PI / 2, .4); } }
  { const dl = []; const R3 = rng(hi(cx, cz, G.seed + 55));
    if (rX) for (let i = 0; i < 4; i++) dl.push([R3() < .6 ? 'oil' : 'water', ox + (R3() - .5) * CS, oz + (R3() - .5) * 5, 1 + R3() * 2.2, R3() * 6]);
    if (rZ) for (let i = 0; i < 3; i++) dl.push([R3() < .6 ? 'oil' : 'water', ox + (R3() - .5) * 5, oz + (R3() - .5) * CS, 1 + R3() * 2.2, R3() * 6]);
    for (let i = 0; i < (biome === 'field' ? 6 : biome === 'forest' ? 3 : 2); i++) { const x = ox + (R3() - .5) * CS, z = oz + (R3() - .5) * CS; if ((rX && Math.abs(z - oz) < 3.5) || (rZ && Math.abs(x - ox) < 3.5)) continue; dl.push(['dirt', x, z, 2.5 + R3() * 4, R3() * 6]); }
    if (biome === 'forest' || biome === 'lake') for (let i = 0; i < 8; i++) dl.push(['leaves', ox + (R3() - .5) * CS, oz + (R3() - .5) * CS, 1.5 + R3() * 2, R3() * 6]);
    if (R3() < (town ? .7 : .25)) dl.push(['blood', ox + (R3() - .5) * CS * .8, oz + (R3() - .5) * CS * .8, .8 + R3() * 1.2, R3() * 6]);
    decals(ch, dl); }
  // lattine da raccogliere
  ch.picks = [];
  const nP = town ? 3 : 1;
  for (let i = 0; i < nP; i++) { const id = cx + ',' + cz + ',p' + i; if (G.taken[id] != null || r() < .4) continue; const x = ox + (r() - .5) * (CS - 4), z = oz + (r() - .5) * (CS - 4); if (!ok(x, z, .3, 1)) continue; const pm = propInst('can_rusted', .12) || (TOON ? (() => { const gm = new T.Group(); const cm = new T.Mesh(CAN_GEO, CANM); cm.position.y = .09; gm.add(cm); return gm; })() : null); if (!pm) break; pm.position.set(x, 0, z); pm.rotation.set(PI / 2 * (r() < .5 ? 1 : 0), r() * 6, 0); if (pm.rotation.x) pm.position.y = .05; ch.group.add(pm); ch.picks.push({ id, x, z, item: 'cibo', mesh: pm }); }
  // risorse
  const N = { forest: [40, 6, 9], field: [8, 8, 10], town: [5, 2, 3], lake: [12, 6, 7] }[biome];
  const inst = {};
  const addRes = (k, key, x, z, s) => {
    const id = cx + ',' + cz + ',' + k + ch.res.length, tk = G.taken[id], alive = !(tk != null && G.t - tk < RESPAWN);
    const R = { id, k, x, z, s, rot: r() * 6.28, alive, hp: k === 'tree' ? 5 : k === 'rock' ? 6 : 1 };
    ch.res.push(R); (inst[key] = inst[key] || []).push(R);
    if (k === 'tree') ch.col.push({ t: 'c', x, z, r: .45 * s, res: R }); else if (k === 'rock') ch.col.push({ t: 'c', x, z, r: .85 * s, res: R });
    return R;
  };
  for (let i = 0; i < N[0]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .8 + r() * .6; if (!ok(x, z, 1.2 * s)) continue; occ.push({ x, z, hx: 1.1 * s }); const pine = biome === 'forest' ? r() < .65 : r() < .45; addRes('tree', (pine ? 'pine' : 'oak') + ((r() * 2) | 0), x, z, s); }
  for (let i = 0; i < N[1]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .45 + r() * .7; if (!ok(x, z, s)) continue; occ.push({ x, z, hx: s }); addRes('rock', 'rock' + ((r() * 3) | 0), x, z, s); }
  for (let i = 0; i < N[2]; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS, s = .9 + r() * .4; if (!ok(x, z, .8)) continue; occ.push({ x, z, hx: .8 }); const R = addRes('bush', 'bush', x, z, s); R.berries = R.alive; R.alive = true; if (R.berries) (inst.berry = inst.berry || []).push(R); }
  const dm = new T.Object3D();
  for (const key in inst) {
    const list = inst[key], geo = key === 'berry' ? GEO.berry : key === 'bush' ? GEO.bush : GEO[key.slice(0, -1)][+key.slice(-1)];
    const im = new T.InstancedMesh(geo, INST_MAT(key), list.length); im.castShadow = key !== 'berry'; im.receiveShadow = true; im.frustumCulled = false;
    list.forEach((R, i) => { dm.position.set(R.x, 0, R.z); dm.rotation.set(0, R.rot, 0); dm.scale.setScalar((key === 'berry' ? R.berries : R.alive) ? R.s : 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); if (key === 'berry') { R.bim = im; R.bii = i; } else { R.im = im; R.ii = i; } });
    ch.group.add(im);
  }
  const ng = town ? 60 : 200, gm = new T.InstancedMesh(GEO.grass, GRASSM, ng); gm.frustumCulled = false; gm.receiveShadow = false;
  for (let i = 0; i < ng; i++) { const x = ox + (r() - .5) * CS, z = oz + (r() - .5) * CS; const bad = (rX && Math.abs(z - oz) < 3.4) || (rZ && Math.abs(x - ox) < 3.4) || (ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1.3) || ch.houses.some(h => Math.abs(x - h.x) < h.hw + .3 && Math.abs(z - h.z) < h.hd + .3); dm.position.set(x, 0, z); dm.rotation.set(0, r() * 6, 0); dm.scale.setScalar(bad ? 0 : .7 + r() * .8); dm.updateMatrix(); gm.setMatrixAt(i, dm.matrix); }
  ch.group.add(gm);
  ch.npcs = 1; genEncounter(ch, cx, cz, ok, occ);
  chunks.set(cx + ',' + cz, ch);
  return ch;
}
function setInst(R, show, berry) { const im = berry ? R.bim : R.im, ii = berry ? R.bii : R.ii; if (!im) return; const d = new T.Object3D(); d.position.set(R.x, 0, R.z); d.rotation.set(0, R.rot, 0); d.scale.setScalar(show ? R.s : 0); d.updateMatrix(); im.setMatrixAt(ii, d.matrix); im.instanceMatrix.needsUpdate = true; }
function dropChunk(k, ch) { for (const n of npcs.slice()) if (n.chunk === k && !n.follow) removeNpc(n); scene.remove(ch.group); ch.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const g of ch.disp) g.dispose(); chunks.delete(k); }
function updateChunks() {
  const pcx = Math.round(G.p.x / CS), pcz = Math.round(G.p.z / CS);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (!chunks.has((pcx + dx) + ',' + (pcz + dz))) {
    const ch = genChunk(pcx + dx, pcz + dz);
    for (const h of ch.houses) if (RND() < .4 && Math.hypot(h.x - G.p.x, h.z - G.p.z) > 14) { const rm = h.rooms[(RND() * h.rooms.length) | 0]; spawnZombie(rm.x, rm.z, 'idle'); }
  }
  for (const ch of chunks.values()) ch.group.visible = Math.abs(ch.cx - pcx) <= 1 && Math.abs(ch.cz - pcz) <= 1;
  for (const [k, ch] of chunks) if (Math.abs(ch.cx - pcx) > 2 || Math.abs(ch.cz - pcz) > 2) dropChunk(k, ch);
}
const chunkAt = (x, z) => chunks.get(Math.round(x / CS) + ',' + Math.round(z / CS));
function onRoad(x, z) { const ch = chunkAt(x, z); return !!ch && ((roadX(ch.cx, ch.cz) && Math.abs(z - ch.oz) < 3.2) || (roadZ(ch.cx, ch.cz) && Math.abs(x - ch.ox) < 3.2)); }
function panOf(o) { const dx = o.x - G.p.x, dz = o.z - G.p.z; return Math.max(-1, Math.min(1, (dx * Math.cos(S.yaw) - dz * Math.sin(S.yaw)) / 10)); }
function houseAt(x, z) {
  for (const ch of chunks.values()) { if (Math.abs(ch.ox - x) > CS || Math.abs(ch.oz - z) > CS) continue; for (const h of ch.houses) if (Math.abs(x - h.x) < h.hw && Math.abs(z - h.z) < h.hd) return h; }
  return null;
}

/* ================= COLLISIONI ================= */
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
    for (const c of ch.col) { if (c.res && !c.res.alive) continue; const ext = c.t === 'c' ? c.r : Math.max(c.hw, c.hd); if (Math.abs(c.x - e.x) > ext + 1 || Math.abs(c.z - e.z) > ext + 1) continue; pushOut(e, rad, c); }
  }
  for (const b of builds) { if (!b.col || (b.k === 'porta' && !zomb)) continue; if (Math.abs(b.x - e.x) > 3 || Math.abs(b.z - e.z) > 3) continue; if (pushOut(e, rad, b.col)) hitB = b; }
  return hitB;
}
const blockedAt = (x, z, rad) => { const e = { x, z }; collide(e, rad, true); return Math.hypot(e.x - x, e.z - z) > .01; };

/* ================= COSTRUZIONI ================= */
const builds = [], flames = [];
const FIRE_TEX = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.35, 'rgba(255,150,40,.85)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const SMOKE_TEX = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function pieceCol(k, x, z, rot) {
  if (k === 'muro' || k === 'porta') return rot % 2 ? { t: 'b', x, z, hw: .22, hd: 1 } : { t: 'b', x, z, hw: 1, hd: .22 };
  if (k === 'falo') return { t: 'c', x, z, r: .7 };
  if (k === 'banco' || k === 'tavolo') return rot % 2 ? { t: 'b', x, z, hw: .5, hd: .8 } : { t: 'b', x, z, hw: .8, hd: .5 };
  if (k === 'cassa') return rot % 2 ? { t: 'b', x, z, hw: .4, hd: .6 } : { t: 'b', x, z, hw: .6, hd: .4 };
  if (k === 'letto') return rot % 2 ? { t: 'b', x, z, hw: 1.05, hd: .55 } : { t: 'b', x, z, hw: .55, hd: 1.05 };
  return null;
}
const syncBuilds = () => { G.builds = builds.map(b => ({ id: b.id, k: b.k, x: b.x, z: b.z, rot: b.rot, hp: b.hp })); };
function addBuild(b) {
  let m; const bp = BUILD_PROP[b.k], pi = bp && PROPS[bp[0]] && propInst(bp[0], bp[1]);
  if (pi) { m = new T.Group(); m.add(pi); if (b.k === 'falo') m.add(new T.Mesh(BUILD_GEO.faloLogs, BARKM)); pi.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
  else m = new T.Mesh(BUILD_GEO[b.k] || GEO[b.k], BUILD_MAT[b.k] || VM);
  m.position.set(b.x, 0, b.z); m.rotation.y = b.rot * PI / 2; m.castShadow = m.receiveShadow = true; scene.add(m);
  const o = Object.assign({}, b, { mesh: m, col: pieceCol(b.k, b.x, b.z, b.rot) });
  if (b.k === 'falo') { o.fl = []; for (let i = 0; i < 18; i++) { const smoke = i >= 13, sp = new T.Sprite(new T.SpriteMaterial({ map: smoke ? SMOKE_TEX : FIRE_TEX, color: smoke ? '#6a645c' : '#ffffff', transparent: true, depthWrite: false, blending: smoke ? T.NormalBlending : T.AdditiveBlending, opacity: 0 })); sp.userData = { ph: i / 13 + Math.random() * .3, smoke, ox: (Math.random() - .5) * .35, oz: (Math.random() - .5) * .35 }; sp.position.set(b.x, .4, b.z); scene.add(sp); o.fl.push(sp); } flames.push(o); }
  builds.push(o); return o;
}
function removeBuild(o) {
  scene.remove(o.mesh); if (o.fl) o.fl.forEach(f => scene.remove(f));
  builds.splice(builds.indexOf(o), 1); const i = flames.indexOf(o); if (i >= 0) flames.splice(i, 1);
  if (G) syncBuilds();
}
const nearBench = () => builds.some(b => b.k === 'banco' && Math.hypot(b.x - G.p.x, b.z - G.p.z) < 12);

/* ================= ZOMBIE ================= */
const zs = [];
const ZC = [['#3a3a44', '#6a6a62'], ['#4a3a2a', '#5b6e7a'], ['#2f3b4a', '#7a5a4a'], ['#45452f', '#4d5a3a'], ['#3a2a2a', '#8a7a6a']];
/* tipi di zombie: ognuno con un comportamento suo */
const ZT = {
  normal: { k: 'q_Zombie_Basic', hp: 1, sp: 1, dmg: 1, bd: 1, xp: 8 },
  runner: { k: 'q_Zombie_Ribcage', hp: .6, sp: 1.5, dmg: .8, bd: .5, xp: 10, n: 'Corridore' },
  brute: { k: 'q_Zombie_Chubby', hp: 3.5, sp: .72, dmg: 1.8, bd: 5, sc: 1.25, xp: 25, n: 'Bruto' },
  screamer: { k: 'q_Zombie_Arm', hp: .9, sp: 1, dmg: .8, bd: 1, scream: 1, xp: 14, n: 'Urlatore' },
  crawler: { k: 'q_Zombie_Basic', hp: .7, sp: .55, dmg: 1, bd: .5, crawl: 1, sight: .45, xp: 10, n: 'Strisciante' },
  boss: { k: 'q_Zombie_Chubby', hp: 14, sp: .85, dmg: 3, bd: 12, sc: 1.9, boss: 1, xp: 120, n: 'Colosso' }
};
function pickZType() { const day = Math.floor(G.t / CYC), r = RND() * (nightW > .5 ? .7 : 1); if (day >= 1 && r < .14) return 'runner'; if (day >= 2 && r < .22) return 'brute'; if (r < .32) return 'screamer'; if (r < .44) return 'crawler'; return 'normal'; }
function spawnZombie(x, z, state, type) {
  const c = ZC[(RND() * ZC.length) | 0], day = Math.floor(G.t / CYC);
  type = type || (TOON ? pickZType() : 'normal'); const TT = ZT[type];
let m;
  if (ASSETS.ok) { const zk = TOON ? [TT.k] : ['zgirl', 'zcop']; m = makeMx(zk[(RND() * zk.length) | 0]); if (TT.sc) m.g.scale.setScalar(TT.sc); if (TT.crawl && m.acts.crawl) { m.acts.walk = m.acts.run = m.acts.idle = m.acts.crawl; } if (TT.boss) tintModel(m, '#ff9a8a'); playA(m, state === 'idle' ? 'idle' : 'walk'); if (m.acts.walk) m.acts.walk.time = RND() * 2; }
  else { m = person({ pants: c[0], shirt: c[1], arms: '#7d9455', skin: RND() < .5 ? '#86a05a' : '#9aa86a', hair: RND() < .5 ? '#2a2a1e' : null, eyes: 1 }); m.head.rotation.z = (RND() - .5) * .5; }
  const hp = Math.round((40 + day * 6) * TT.hp), icon = document.createElement('div'); icon.className = 'zi'; $('fx').appendChild(icon);
  const zo = { x, z, rot: RND() * 6.28, hp, max: hp, state: state || 'wander', tx: x, tz: z, last: -99, atk: 0, wa: RND() * 6.28, ph: RND() * 6, look: 0, m, icon, hit: 0, sp: (.9 + RND() * .25) * TT.sp, T: TT, type, tag: TT.boss ? '☠ ' + TT.n : '' };
  zs.push(zo); return zo;
}
const corpses = [];
const stains = [];
const CAN_GEO = new T.CylinderGeometry(.06, .06, .17, 10), CANM = new T.MeshToonMaterial({ color: '#d8402a', gradientMap: GRAD });
function stain(x, z) { const g = new T.PlaneGeometry(1.1 + Math.random() * .8, .9 + Math.random() * .6); const m = new T.Mesh(g, DECAL.blood); m.rotation.set(-PI / 2, 0, Math.random() * 6); m.position.set(x, .035, z); m.renderOrder = 1; scene.add(m); stains.push(m); if (stains.length > 25) { const o = stains.shift(); scene.remove(o); o.geometry.dispose(); } }
/* ===== ORDE NOTTURNE ===== */
const dayN = () => Math.floor(G.t / CYC), hordeNight = d => d >= 2 && d % 3 === 2;
function baseCenter() { const p = G.p; let n = 0, x = 0, z = 0; for (const b of builds) if (Math.hypot(b.x - p.x, b.z - p.z) < 45) { x += b.x; z += b.z; n++; } return n >= 3 ? { x: x / n, z: z / n, base: 1 } : { x: p.x, z: p.z }; }
function hordeTick(dt, night) {
  const d = dayN(), ph = (G.t % CYC) / CYC; G.hd = G.hd || {};
  if (hordeNight(d) && !G.hd['w' + d] && ph > .5 && nightW < .5) { G.hd['w' + d] = 1; toast('Stanotte arriva un\'orda! Prepara la base', '#ff6a5a'); SFX.scream(20, 0); }
  if (hordeNight(d) && night && !G.hd['s' + d]) { G.hd['s' + d] = 1; const total = Math.min(34, 8 + d * 2); S.horde = { d, left: total, waves: 3, wt: 0, total, alive: [] }; toast('L\'ORDA È QUI!', '#ff6a5a'); }
  const H = S.horde; if (!H) return;
  H.wt -= dt;
  if (H.waves > 0 && H.wt <= 0) {
    H.waves--; H.wt = 25; const bc = baseCenter(), a = RND() * 6.28, n = Math.ceil(H.total / 3);
    for (let i = 0; i < n; i++) { const aa = a + (RND() - .5) * .9, r = 26 + RND() * 8, x = bc.x + Math.sin(aa) * r, z = bc.z + Math.cos(aa) * r; if (blockedAt(x, z, .5)) continue;
      const ty = H.waves === 0 && i === 0 && d >= 5 ? 'boss' : RND() < .2 ? 'runner' : RND() < .18 ? 'brute' : 'normal'; const zo = spawnZombie(x, z, 'chase', ty); zo.horde = 1; zo.tx = bc.x; zo.tz = bc.z; zo.last = G.t + 60; H.alive.push(zo); }
  }
  H.alive = H.alive.filter(z => zs.includes(z));
  for (const z of H.alive) if (z.state !== 'chase') { const bc = baseCenter(); z.state = 'chase'; z.tx = bc.x; z.tz = bc.z; z.last = G.t; }
  $('horde').hidden = false; $('horde').textContent = '🧟 Orda: ' + H.alive.length + (H.waves ? ' (+' + H.waves + ' ondate)' : '');
  if (!night || (H.waves === 0 && !H.alive.length)) {
    $('horde').hidden = true; S.horde = null; for (const z of H.alive) z.horde = 0;
    if (!H.alive.length || !night) { toast('Hai respinto l\'orda!', '#9fe36a'); gainXP(80, G.p.x, G.p.z); spawnEvent('reward'); }
  }
}
/* ===== EVENTI NEL MONDO: lanci aerei ed elicotteri caduti ===== */
const evObjs = {};
function spawnEvent(kind) {
  const p = G.p, a = RND() * 6.28, r = kind === 'reward' ? 4 : kind === 'survivor' || kind === 'pack' ? 30 + RND() * 15 : 70 + RND() * 50, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
  const dir = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][Math.round(((Math.atan2(x - p.x, -(z - p.z)) + 6.283) % 6.283) / .785) % 8], w = watchOn();
  if (kind === 'survivor') { if (blockedAt(x, z, .6)) return null; const n = spawnNpc({ type: 'civ', x, z, name: NAMES[(RND() * NAMES.length) | 0], id: 'res' + G.t.toFixed(0), rescued: 1, chunk: 'ev' }); if (n) n.free = 1; for (let i = 0; i < 4; i++) { const zo = spawnZombie(x + (RND() - .5) * 6, z + (RND() - .5) * 6, 'wander'); zo.guard = 1; } if (w) { navigator.vibrate && navigator.vibrate(200); toast('⌚ Qualcuno grida aiuto a ' + dir + '!', '#6ad0ff'); } else toast('Senti qualcuno gridare aiuto in lontananza…', '#ffd36a'); return null; }
  if (kind === 'pack') { const n = 4 + Math.min(4, dayN()); for (let i = 0; i < n; i++) { const zo = spawnZombie(x + (RND() - .5) * 4, z + (RND() - .5) * 4, 'inv'); zo.tx = p.x * 2 - x; zo.tz = p.z * 2 - z; zo.guard = 1; } if (w) { navigator.vibrate && navigator.vibrate([100, 60, 100]); toast('⌚ Branco di zombie in movimento a ' + dir, '#ff6a5a'); } return null; }
  const ev = { id: 'ev' + (G.evn = (G.evn || 0) + 1), kind: kind === 'reward' ? 'drop' : kind || (RND() < .6 ? 'drop' : 'crash'), x, z, t0: G.t, reward: kind === 'reward' };
  (G.ev = G.ev || []).push(ev); buildEvent(ev);
  if (!ev.reward) { if (w) { navigator.vibrate && navigator.vibrate(200); toast('⌚ ' + (ev.kind === 'drop' ? 'Lancio di rifornimenti' : 'Elicottero precipitato') + ' a ' + dir + '!', '#6ad0ff'); } else if (ev.kind === 'crash') toast('Un boato lontano… cerca il fumo all\'orizzonte', '#ffd36a'); SFX.alarm(); }
  return ev;
}
function buildEvent(ev) {
  const g = new T.Group(); g.position.set(ev.x, 0, ev.z);
  const box = propInst(ev.kind === 'drop' || ev.kind === 'start' ? 'q_Chest_Special' : 'q_Vehicle_Truck_Armored', ev.kind === 'drop' ? 1.3 : ev.kind === 'start' ? .95 : 2.4, ev.kind === 'crash' ? 5.5 : 0);
  if (box) { if (ev.kind === 'crash') { box.rotation.z = .35; box.position.y = .4; } box.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(box); }
  if (ev.kind === 'start') { for (let i = 0; i < 14; i++); }
  if (ev.kind === 'drop') { const ch2 = new T.Mesh(new T.SphereGeometry(1.6, 12, 6, 0, 6.28, 0, 1.3), new T.MeshToonMaterial({ color: L('#e8e0cc'), gradientMap: GRAD, side: T.DoubleSide })); ch2.position.set(1.8, .35, .6); ch2.rotation.set(1.4, 0, .3); ch2.scale.y = .35; g.add(ch2); }
  const smoke = []; for (let i = 0; i < (ev.kind === 'start' ? 0 : 14); i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: SMOKE_TEX, color: ev.kind === 'drop' ? '#ff5a4a' : '#3a3a3a', transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.userData.ph = i / 14; g.add(sp); smoke.push(sp); }
  scene.add(g); evObjs[ev.id] = { g, smoke, cont: { id: ev.id, k: ev.kind === 'start' ? 'crate' : 'airdrop', x: ev.x, z: ev.z, ix: ev.x + 1.1, iz: ev.z + 1.1 } };
}
function removeEvent(ev) { const o = evObjs[ev.id]; if (o) { scene.remove(o.g); delete evObjs[ev.id]; } G.ev.splice(G.ev.indexOf(ev), 1); }
function eventTick(dt) {
  const p = G.p, d = dayN(), ph = (G.t % CYC) / CYC; G.ev = G.ev || [];
  if (G.evT == null) G.evT = 120 + RND() * 200;
  G.evT -= dt; if (G.evT <= 0) { G.evT = 150 + RND() * 260; if (G.t > CYC * .4 && RND() < .55) spawnEvent(['drop', 'crash', 'survivor', 'pack', 'drop'][(RND() * 5) | 0]); }
  const tt = performance.now() / 1000;
  for (const ev of G.ev.slice()) {
    const o = evObjs[ev.id]; if (!o) { buildEvent(ev); continue; }
    if (ev.kind !== 'start' && G.t - ev.t0 > CYC * 1.5 && Math.hypot(ev.x - p.x, ev.z - p.z) > 30) { removeEvent(ev); continue; }
    const looted = G.cont[ev.id] && !G.cont[ev.id].some(x => x);
    o.smoke.forEach(sp => { const l = ((tt * .18 + sp.userData.ph) % 1); sp.position.set(Math.sin(tt + l * 5) * .6 * l, 1 + l * 16, Math.cos(tt * .7) * .4 * l); sp.scale.setScalar(1.5 + l * 6); sp.material.opacity = looted ? 0 : (1 - l) * .6; });
    const dist = Math.hypot(ev.x - p.x, ev.z - p.z);
    if (!ev.guard && !ev.reward && dist < 40) { ev.guard = 1; const n = 4 + Math.min(6, d); for (let i = 0; i < n; i++) { const a = RND() * 6.28, r = 3 + RND() * 5; const zo = spawnZombie(ev.x + Math.sin(a) * r, ev.z + Math.cos(a) * r, 'idle', i === 0 && ev.kind === 'crash' && d >= 3 ? 'boss' : i < 2 ? 'brute' : undefined); zo.guard = 1; } }
  }
}
/* ===== SMARTWATCH, BUSSOLA E PUNTI SEGNATI ===== */
function watch() { if (!G) return null; const w = G.eq.polso; return w && w.id === 'smartwatch' ? w : null; }
const watchOn = () => { const w = watch(); return !!(w && (w.b == null || w.b > 0)); };
function watchTick(dt) {
  const w = watch(); if (w) { if (w.b == null) w.b = 100; if (w.b > 0) { w.b = Math.max(0, w.b - dt * 100 / (CYC * 2.5)); if (w.b <= 0) toast('⌚ Smartwatch scarico: servono pile', '#ff6a5a'); else if (w.b < 15 && !S.lowBat) { S.lowBat = 1; toast('⌚ Batteria bassa', '#ffd36a'); } } if (w.b > 20) S.lowBat = 0; }
  const on = watchOn(); if (on !== S.wOn) { S.wOn = on; $('map').hidden = !on; $('mapw').hidden = !on; $('compass').hidden = on; }
  if (!on) $('compass').firstChild.style.transform = `rotate(${(-camYaw + PI) * 180 / PI}deg)`;
}
function markMenu() {
  if (!watchOn()) return; G.marks = G.marks || [];
  const opts = [];
  if (G.marks.length < 3) opts.push(['📍 Segna questo punto (' + (G.marks.length + 1) + '/3)', () => { G.marks.push({ x: G.p.x, z: G.p.z, n: G.marks.length + 1 }); renum(); dlgClose(); toast('📍 Punto ' + G.marks.length + ' segnato', '#6ad0ff'); save(); }]);
  G.marks.forEach((m, i) => opts.push(['🗑️ Cancella punto ' + (i + 1) + ' (' + Math.round(Math.hypot(m.x - G.p.x, m.z - G.p.z)) + ' m)', () => { G.marks.splice(i, 1); renum(); dlgClose(); save(); }, 'red']));
  opts.push(['Chiudi', dlgClose]);
  sysDlg('Smartwatch', 'Batteria ' + Math.round(watch().b) + '%', 'Puoi segnare fino a 3 punti: li vedi sulla minimappa con la distanza.', opts);
  function renum() { G.marks.forEach((m, i) => m.n = i + 1); }
}
function killZombie(z, drop, byNpc) {
  SFX.zdie(Math.hypot(z.x - G.p.x, z.z - G.p.z), panOf(z));
  z.icon.remove(); zs.splice(zs.indexOf(z), 1);
  if (drop || byNpc) {
    if (!byNpc) { G.kills++; gainXP(z.T ? z.T.xp : 8, z.x, z.z); if (z.T && z.T.boss) { toast('Hai abbattuto il Colosso!', '#ffd36a'); SFX.levelup(); } } stain(z.x, z.z); floater(z.x, 2, z.z, '✕', '#ff6a5a');
    const id = 'corpo' + (G.cid = (G.cid || 0) + 1);
    G.cont[id] = roll(z.T && (z.T.boss || z.type === 'brute') ? 'airdrop' : 'zombie');
    if (z.m.kind === 'mx') playA(z.m, 'death', .15, true); else { z.m.body.rotation.x = -PI / 2; z.m.body.position.y = .25; }
    corpses.push({ z, t: 120, c: { id, k: 'zombie', x: z.x, z: z.z, ix: z.x, iz: z.z, corpse: 1 } });
  } else scene.remove(z.m.g);
}
const rings = [];
function noise(x, z, r, show) {
  for (const zb of zs) if (zb.state !== 'chase' && Math.hypot(zb.x - x, zb.z - z) < r) { zb.state = 'inv'; zb.tx = x + (RND() - .5) * 2; zb.tz = z + (RND() - .5) * 2; zb.look = 0; }
  if (show) { const m = new T.Mesh(new T.RingGeometry(.9, 1, 40), new T.MeshBasicMaterial({ color: '#ffe7a8', transparent: true, opacity: .6, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .1, z); scene.add(m); rings.push({ m, r, t: 0 }); }
}
function navPoint(z, tx, tz) {
  const hz = houseAt(z.x, z.z), ht = houseAt(tx, tz);
  if (hz === ht) return [tx, tz];
  if (ht && !hz) { const d = nearestDoor(ht, z.x, z.z); return Math.hypot(z.x - d.ox, z.z - d.oz) > .9 ? [d.ox, d.oz] : [d.ix, d.iz]; }
  if (hz) { const d = nearestDoor(hz, z.x, z.z); return Math.hypot(z.x - d.ix, z.z - d.iz) > .9 && Math.hypot(z.x - d.ox, z.z - d.oz) > 1.5 ? [d.ix, d.iz] : [d.ox, d.oz]; }
  return [tx, tz];
}
const nearestDoor = (h, x, z) => h.doors.reduce((b, d) => !b || Math.hypot(d.ix - x, d.iz - z) < Math.hypot(b.ix - x, b.iz - z) ? d : b, null);

/* ================= UI ================= */
function toast(t, c) { const e = $('toast'); e.textContent = t; e.style.color = c || '#efe6d2'; e.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.opacity = 0, 2200); }
const fls = [], PV = new T.Vector3();
function floater(x, y, z, txt, c) { const e = document.createElement('div'); e.className = 'fl'; e.textContent = txt; e.style.color = c; $('fx').appendChild(e); fls.push({ e, x, y, z, t: 1.4 }); }
function toScreen(x, y, z) { PV.set(x, y, z).project(cam); return [(PV.x + 1) / 2 * innerWidth, (1 - PV.y) / 2 * innerHeight, PV.z < 1]; }
function bars() {
  const p = G.p;
  $('bHp').firstChild.style.width = clamp(p.hp, 0, 100) + '%'; $('bHp').lastChild.textContent = 'Vita ' + Math.max(0, Math.round(p.hp)); $('bHu').lastChild.textContent = 'Fame ' + Math.round(p.hun); $('bTh').lastChild.textContent = 'Sete ' + Math.round(p.thi); $('bHu').firstChild.style.width = clamp(p.hun, 0, 100) + '%'; $('bTh').firstChild.style.width = clamp(p.thi, 0, 100) + '%';
  const ph = G.t % CYC, h = (7 + ph / CYC * 24) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10;
  $('day').textContent = 'Giorno ' + (Math.floor(G.t / CYC) + 1); $('hour').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + (nightW > .5 ? ' · notte' : '');
}
let stealthState = '';
function setStealth(t, cls) { const k = t + cls; if (k === stealthState) return; stealthState = k; const e = $('stealth'); e.textContent = t; e.className = 'chip ' + cls; }
const ico = id => (window.ICON && ICON[id]) || '';
function cellHtml(s, attrs, extra) {
  if (!s) return `<button class="cell ${extra || ''}" ${attrs}></button>`;
  const it = IT[s.id], dur = it.dur ? `<i><b style="width:${Math.max(4, s.d / it.dur * 100)}%"></b></i>` : '';
  const bat = s.id === 'smartwatch' ? `<i><b style="width:${Math.max(3, s.b == null ? 100 : s.b)}%;background:#6ad0ff"></b></i>` : '';
  return `<button class="cell ${extra || ''}${it.leg ? ' leg' : ''}" ${attrs} aria-label="${it.n}">${ico(s.id)}${s.n > 1 ? `<em>${s.n}</em>` : ''}${dur}${bat}</button>`;
}
const needHtml = c => `<div class="need">${Object.entries(c).map(([k, v]) => `<span class="${count(k) < v ? 'no' : ''}">${ico(k)}${count(k)}/${v}</span>`).join('')}</div>`;
const FIG = `<svg viewBox="0 0 100 200"><g fill="#3a4230" stroke="#5a6448" stroke-width="2"><circle cx="50" cy="26" r="17"/><path d="M28 50 h44 l8 60 h-10 l-4 -40 v52 h-32 v-52 l-4 40 h-10 z"/><path d="M34 124 h14 l-2 66 h-12 z M52 124 h14 l0 66 h-12 z"/></g></svg>`;
let tab = 'inv', sel = null, panelMode = 'bag', openCont = null;
function renderPanel() {
  const tabsOn = panelMode === 'bag';
  $('tabs').hidden = !tabsOn; $('ptitle').hidden = tabsOn;
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  let h = '';
  const invGrid = () => { const c = capacity(); let g = '<div class="grid">'; for (let i = 0; i < 20; i++) g += i < c ? cellHtml(G.inv[i], `data-inv="${i}"`, sel && sel.src === 'inv' && sel.i === i ? 'sel' : '') : '<span class="cell lock"></span>'; return g + '</div>'; };
  if (panelMode === 'skills') {
    $('ptitle').textContent = 'Tavolo del sopravvissuto';
    h += `<div class="lvlbox"><b>${G.lvl}</b><span>${G.lvl === 1 ? 'livello da spendere' : 'livelli da spendere'}</span><i><u style="width:${Math.min(100, G.xp / xpNeed(G.lvl) * 100)}%"></u></i><small>${G.xp}/${xpNeed(G.lvl)} XP al prossimo livello</small></div>`;
    h += '<div class="skl">' + SKILLS.map(([k, n, d, e]) => { const L = sk(k), cost = L + 1, max = L >= SKMAX; return `<div class="skr"><div class="skt"><b>${n}</b><small>${d} · ${e} per livello</small><div class="pips">${Array.from({ length: SKMAX }, (_, i) => `<span class="${i < L ? 'on' : ''}"></span>`).join('')}</div></div><button class="mini" data-sk="${k}" ${max || G.lvl < cost ? 'disabled' : ''}>${max ? 'Max' : 'Costa ' + cost}</button></div>`; }).join('') + '</div>';
    h += '<div class="empty" style="padding:8px 0">Guadagni XP uccidendo, frugando, costruendo, reclutando e sopravvivendo alle notti.</div>';
  } else if (panelMode === 'cont') {
    $('ptitle').textContent = LOOT[openCont.k] ? LOOT[openCont.k].n : 'Cassa';
    const arr = G.cont[openCont.id], cap = openCont.cap || 6;
    h += `<div class="sec"><span>Contenuto</span>${arr.some(x => x) ? '<button class="mini" data-all="1">Prendi tutto</button>' : ''}</div><div class="grid">`;
    for (let i = 0; i < cap; i++) h += cellHtml(arr[i], `data-cont="${i}"`);
    h += '</div>' + (arr.some(x => x) ? '' : '<div class="empty">Vuoto.</div>');
    h += `<div class="sec"><span>Il tuo inventario</span><span>${G.inv.filter(x => x).length}/${capacity()}</span></div>` + invGrid();
    h += '<div class="empty" style="padding:8px 0">Tocca un oggetto per spostarlo.</div>';
  } else if (tab === 'inv') {
    const slot = k => cellHtml(G.eq[k], `data-eq="${k}"`, 'eq ' + (G.eq[k] ? 'has ' : '') + (sel && sel.src === 'eq' && sel.i === k ? 'sel' : '')).replace('</button>', `<small>${EQS.find(e => e[0] === k)[1]}</small></button>`);
    h += `<div class="eqw"><div class="eqcol">${slot('testa')}${slot('corpo')}${slot('gambe')}<div class="cell eq ghost"></div></div><div class="fig">${FIG}</div><div class="eqcol">${slot('mano')}${slot('zaino')}${slot('piedi')}${slot('polso')}</div></div>`;
    const w = weapon();
    h += `<div class="stats"><span>Danno <b>${w ? w.dmg : 8}</b></span><span>Armatura <b>${armor()}</b></span><span>Posti <b>${G.inv.filter(x => x).length}/${capacity()}</b></span><span>Zombie <b>${G.kills}</b></span></div>`;
    h += `<div class="sec"><span>Tasche${G.eq.zaino ? ' e zaino' : ''}</span><span>${G.eq.zaino ? '' : 'Trova o crea uno zaino'}</span></div>` + invGrid();
  } else if (tab === 'craft') {
    const nb = nearBench();
    G.newR = 0; const kn = RECIPES.filter(r => recipeKnown(r.c)), unk = RECIPES.length - kn.length;
    h += '<div class="sec"><span>A mano</span></div><div class="cards">' + kn.filter(r => !r.bench).map(cardR).join('') + '</div>';
    h += `<div class="sec"><span>Banco da lavoro</span><span>${nb ? '' : 'Avvicinati a un banco'}</span></div><div class="cards">` + kn.filter(r => r.bench).map(cardR).join('') + '</div>';
    if (unk) h += `<div class="empty">🔒 Altre ${unk} ricette da scoprire: trova materiali nuovi frugando ed esplorando.</div>`;
  } else {
    const nb = nearBench();
    const pk = Object.keys(PIECES).filter(k => recipeKnown(PIECES[k].c)), pu = Object.keys(PIECES).length - pk.length;
    h += '<div class="sec"><span>Ovunque</span></div><div class="cards">' + pk.filter(k => !PIECES[k].bench).map(cardP).join('') + '</div>';
    h += `<div class="sec"><span>Vicino al banco</span><span>${nb ? '' : 'Serve un banco entro 12 m'}</span></div><div class="cards">` + pk.filter(k => PIECES[k].bench).map(cardP).join('') + '</div>';
    if (pu) h += `<div class="empty">🔒 Altre ${pu} costruzioni da scoprire.</div>`;
  }
  $('pbody').innerHTML = h;
  const fig = $('pbody').querySelector('.fig'); if (fig && makePreview()) { fig.innerHTML = ''; fig.appendChild(PREV.canvas); }
  renderDetail();
  function cardR(r) { const it = IT[r.id], lock = r.bench && !nearBench(); return `<button class="card2" data-craft="${r.id}" ${lock || !hasAll(r.c) ? 'disabled' : ''}><div class="ic">${ico(r.id)}</div><b>${it.n}${r.n ? ' ×' + r.n : ''}</b>${needHtml(r.c)}${lock ? '<div class="lockb">Serve il banco</div>' : ''}</button>`; }
  function cardP(k) { const p = PIECES[k], lock = p.bench && !nearBench(); return `<button class="card2" data-build="${k}" ${lock || !hasAll(p.c) ? 'disabled' : ''}><div class="ic">${ico(k)}</div><b>${p.n}</b>${needHtml(p.c)}${lock ? '<div class="lockb">Serve il banco</div>' : ''}</button>`; }
}
function selItem() { if (!sel) return null; return sel.src === 'inv' ? G.inv[sel.i] : sel.src === 'eq' ? G.eq[sel.i] : null; }
function renderDetail() {
  const d = $('detail'), s = selItem();
  if (!s || panelMode !== 'bag' || tab !== 'inv') { d.hidden = true; return; }
  const it = IT[s.id]; let btn = '';
  if (sel.src === 'inv') { if (it.use) btn += '<button class="go" data-act="use">Usa</button>'; if (it.slot) btn += '<button class="go" data-act="equip">Equipaggia</button>'; btn += '<button data-act="drop">Butta</button>'; }
  else btn += '<button class="go" data-act="unequip">Togli</button>';
  d.innerHTML = `<div class="dic">${ico(s.id)}</div><b>${it.n}${s.n > 1 ? ' ×' + s.n : ''}</b><small>${it.d || ''}${it.dmg ? ' · danno ' + it.dmg : ''}${it.dur ? ' · usura ' + s.d + '/' + it.dur : ''}</small><div class="btns">${btn}</div>`;
  d.hidden = false;
}
function useItem(s, i) {
  if (s.id === 'pile') { const w = watch() || G.inv.find(x => x && x.id === 'smartwatch'); if (!w) { toast('Non hai uno smartwatch da ricaricare'); return; } if ((w.b || 0) >= 99) { toast('Lo smartwatch è già carico'); return; } w.b = Math.min(100, (w.b || 0) + 50); s.n--; if (!s.n) { G.inv[i] = null; sel = null; } toast('⌚ Smartwatch al ' + Math.round(w.b) + '%', '#6ad0ff'); SFX.pickup(); return; }
  const u = IT[s.id].use, p = G.p;
  p.hp = Math.min(100, p.hp + (u.hp || 0)); p.hun = Math.min(100, p.hun + (u.hun || 0)); p.thi = Math.min(100, p.thi + (u.thi || 0));
  (s.id === 'acqua' ? SFX.drink : SFX.eat)(); s.n--; if (!s.n) { G.inv[i] = null; sel = null; } toast(s.id === 'acqua' ? 'Bevi' : u.hp ? 'Ti curi le ferite' : 'Mangi'); bars();
}
function equip(i) {
  const s = G.inv[i], it = IT[s.id], old = G.eq[it.slot];
  if (it.slot === 'zaino' && old) { const extra = G.inv.slice(4).filter(x => x).length, newCap = 4 + it.bag; if (G.inv.filter(x => x).length > newCap) { toast('Svuota prima un po\' lo zaino', '#ff6a5a'); return; } }
  G.inv[i] = old; G.eq[it.slot] = s;
  if (it.slot === 'zaino') { fitInv(); compact(); }
  sel = null; refreshHero();
}
function unequip(k) {
  const s = G.eq[k];
  if (k === 'zaino') { const items = G.inv.filter(x => x).length; if (items >= 4) { toast('Le tasche sono piene: svuota lo zaino', '#ff6a5a'); return; } G.eq.zaino = null; compact(); G.inv.length = 4; const i = G.inv.indexOf(null); G.inv[i] = s; }
  else { const i = G.inv.indexOf(null); if (i < 0 || i >= capacity()) { toast('Non c\'è spazio', '#ff6a5a'); return; } G.inv[i] = s; G.eq[k] = null; }
  sel = null; refreshHero();
}
function compact() { const items = G.inv.filter(x => x); const c = capacity(); G.inv = Array(c).fill(null); items.forEach((x, i) => G.inv[i] = x); }
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.inv != null) {
    const i = +b.dataset.inv;
    if (panelMode === 'cont') { const s = G.inv[i]; if (!s) return; const left = addTo(G.cont[openCont.id], s.id, s.n, openCont.cap || 6); if (left === s.n) { toast('Contenitore pieno'); return; } if (left) s.n = left; else G.inv[i] = null; renderPanel(); save(); return; }
    if (sel && sel.src === 'inv' && sel.i !== i) { const t = G.inv[i]; G.inv[i] = G.inv[sel.i]; G.inv[sel.i] = t; sel = null; }
    else sel = G.inv[i] ? { src: 'inv', i } : null;
    renderPanel(); return;
  }
  if (b.dataset.eq) { sel = G.eq[b.dataset.eq] ? { src: 'eq', i: b.dataset.eq } : null; renderPanel(); return; }
  if (b.dataset.cont != null) { const arr = G.cont[openCont.id], i = +b.dataset.cont, s = arr[i]; if (!s) return; const left = addItem(s.id, s.n); if (left === s.n) { toast('Inventario pieno', '#ff6a5a'); return; } if (left) s.n = left; else arr[i] = null; renderPanel(); save(); return; }
  if (b.dataset.all) { const arr = G.cont[openCont.id]; let full = false; arr.forEach((s, i) => { if (!s) return; const left = addItem(s.id, s.n); if (left) { s.n = left; full = true; } else arr[i] = null; }); if (full) toast('Inventario pieno', '#ff6a5a'); renderPanel(); save(); return; }
  if (b.dataset.sk) { const k = b.dataset.sk, cost = sk(k) + 1; if (G.lvl < cost || sk(k) >= SKMAX) return; G.lvl -= cost; G.sk[k] = sk(k) + 1; SFX.levelup(); toast(SKILLS.find(x => x[0] === k)[1] + ' livello ' + G.sk[k], '#9fe36a'); xpBar(); renderPanel(); save(); return; }
  if (b.dataset.craft) {
    const r = RECIPES.find(x => x.id === b.dataset.craft); if (!hasAll(r.c) || (r.bench && !nearBench())) return;
    if (IT[r.id].st === 1 && G.inv.indexOf(null) < 0 && !Object.keys(r.c).some(k => count(k) === r.c[k])) { toast('Non hai spazio', '#ff6a5a'); return; }
    for (const k in r.c) take(k, r.c[k]); SFX.craft(); gainXP(2);
    const left = addItem(r.id, r.n || 1); if (left) toast('Inventario pieno: ' + IT[r.id].n + ' persa', '#ff6a5a'); else toast(IT[r.id].n + ' pronta');
    noise(G.p.x, G.p.z, 3, false); renderPanel(); save(); return;
  }
  if (b.dataset.build) { closePanel(); startBuild(b.dataset.build); }
});
$('detail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = selItem(); if (!s) return; const a = b.dataset.act;
  if (a === 'use') useItem(s, sel.i); else if (a === 'equip') equip(sel.i); else if (a === 'unequip') unequip(sel.i);
  else if (a === 'drop') { G.inv[sel.i] = null; sel = null; toast('Buttato'); }
  renderPanel(); save();
});
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; sel = null; renderPanel(); }));
function openPanel(t) { if (S.dead) return; cancelSearch(); panelMode = 'bag'; tab = t; sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function openContainer(c, cap) { panelMode = 'cont'; openCont = Object.assign({}, c, { cap }); sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function openSkills() { cancelSearch(); panelMode = 'skills'; sel = null; S.paused = true; renderPanel(); $('bag').hidden = false; }
function closePanel() { $('bag').hidden = true; S.paused = false; sel = null; hotSig = ''; }
$('bClose').onclick = closePanel; $('bag').addEventListener('click', e => { if (e.target.id === 'bag') closePanel(); });
/* --- barra rapida stile Minecraft --- */
let hotSig = '';
function hotbar() {
  const items = [G.eq.mano, G.inv[0], G.inv[1], G.inv[2], G.inv[3]];
  const sig = items.map(s => s ? s.id + s.n + (s.d || '') : '-').join('|');
  if (sig === hotSig) return; hotSig = sig;
  const cell = (s, i) => { const it = s && IT[s.id]; return `<button class="hs ${i === 0 ? 'hand' : ''}" data-h="${i}" aria-label="${it ? it.n : 'vuoto'}">${s ? ico(s.id) : ''}${s && s.n > 1 ? `<em>${s.n}</em>` : ''}${s && it.dur ? `<i><b style="width:${Math.max(4, s.d / it.dur * 100)}%"></b></i>` : ''}</button>`; };
  $('hotbar').innerHTML = items.map(cell).join('') + '<span class="sep"></span><button class="hs bag" data-h="bag" aria-label="Zaino">' + ico(G.eq.zaino ? G.eq.zaino.id : 'zaino') + '</button>';
}
$('hotbar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || S.dead || S.paused) return;
  const h = b.dataset.h;
  if (h === 'bag') { openPanel('inv'); return; }
  if (h === '0') { if (G.eq.mano) { const i = G.inv.indexOf(null); if (i >= 0 && i < capacity()) { G.inv[i] = G.eq.mano; G.eq.mano = null; refreshHero(); toast('Mani libere'); } } }
  else { const i = +h - 1, s = G.inv[i]; if (!s) return; const it = IT[s.id];
    if (it.use) useItem(s, i);
    else if (it.slot === 'mano') { G.inv[i] = G.eq.mano; G.eq.mano = s; refreshHero(); toast('Impugni: ' + it.n); }
    else if (it.slot) equip(i);
    else toast(it.n); }
  hotSig = ''; hotbar(); save();
});
/* --- pausa e impostazioni --- */
const SET = Object.assign({ q: 'media', sens: 1, dist: 1, vol: .8, mus: .6 }, (() => { try { return JSON.parse(localStorage.getItem('zm_settings')) || {}; } catch (_) { return {}; } })());
function applySettings() {
  const dpr = devicePixelRatio || 1;
  ren.setPixelRatio(SET.q === 'bassa' ? 1 : SET.q === 'media' ? Math.min(1.4, dpr) : Math.min(2, dpr));
  sun.castShadow = SET.q !== 'bassa'; const ms = SET.q === 'alta' ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  document.querySelectorAll('#segQ button').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === SET.q));
  $('rSens').value = SET.sens; $('rDist').value = SET.dist; $('rVol').value = SET.vol; $('rMus').value = SET.mus; SFX.setVolume(SET.vol, SET.mus); S.zoomSet = SET.dist; resize();
  try { localStorage.setItem('zm_settings', JSON.stringify(SET)); } catch (_) {}
}
$('segQ').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SET.q = b.dataset.q; applySettings(); } });
$('rSens').addEventListener('input', e => { SET.sens = +e.target.value; applySettings(); });
$('rDist').addEventListener('input', e => { SET.dist = +e.target.value; applySettings(); });
$('rVol').addEventListener('input', e => { SET.vol = +e.target.value; applySettings(); });
$('rMus').addEventListener('input', e => { SET.mus = +e.target.value; applySettings(); });
addEventListener('pointerdown', () => SFX.init(), true); addEventListener('keydown', () => SFX.init(), true);
document.addEventListener('click', e => { if (e.target.closest('button,.hs,.slot')) SFX.click(); }, true);
$('bPause').onclick = () => { if (!G || S.dead) return; cancelSearch(); S.paused = true; $('pauseMenu').hidden = false; };
$('bResume').onclick = () => { $('pauseMenu').hidden = true; S.paused = false; };
$('bQuit').onclick = () => { save(); $('pauseMenu').hidden = true; S.paused = true; const sv2 = loadSave(); if (sv2) { $('bCont').hidden = false; $('bNew').classList.add('alt'); $('startNote').textContent = `Partita salvata: giorno ${Math.floor(sv2.t / CYC) + 1}`; } $('start').hidden = false; };
$('bSneak').onclick = () => { S.sneak = !S.sneak; $('bSneak').setAttribute('aria-pressed', S.sneak); };

/* ================= COSTRUZIONE ================= */
let ghost = null;
function startBuild(k) { S.build = { k, rot: 0, ok: false, x: 0, z: 0 }; ghost = new T.Mesh(GEO[k], GHOST_OK); scene.add(ghost); $('acts').hidden = true; $('buildbar').hidden = false; $('bName').textContent = PIECES[k].n; }
function stopBuild() { if (ghost) scene.remove(ghost); ghost = null; S.build = null; $('acts').hidden = false; $('buildbar').hidden = true; }
function updateGhost() {
  const b = S.build, p = G.p, x = Math.round(p.x + Math.sin(p.rot) * 2.3), z = Math.round(p.z + Math.cos(p.rot) * 2.3);
  b.x = x; b.z = z; ghost.position.set(x, .02, z); ghost.rotation.y = b.rot * PI / 2;
  const P = PIECES[b.k]; let ok = hasAll(P.c) && (!P.bench || nearBench());
  const c = pieceCol(b.k, x, z, b.rot);
  if (ok && c) { const e = { x: p.x, z: p.z }; if (pushOut(e, .4, c)) ok = false; }
  if (ok) { const ch = chunkAt(x, z); if (ch && ch.water && Math.hypot(x - ch.water.x, z - ch.water.z) < ch.water.r + 1) ok = false; }
  if (ok && houseAt(x, z)) ok = false;
  if (ok && b.k !== 'pavimento') { if (blockedAt(x, z, .3)) ok = false; for (const o of builds) if (o.k !== 'pavimento' && Math.hypot(o.x - x, o.z - z) < .5 && o.rot % 2 === b.rot % 2) ok = false; }
  if (ok && b.k === 'pavimento') for (const o of builds) if (o.k === 'pavimento' && o.x === x && o.z === z) ok = false;
  b.ok = ok; ghost.material = ok ? GHOST_OK : GHOST_NO;
}
$('bRot').onclick = () => { if (S.build) S.build.rot = (S.build.rot + 1) % 4; };
$('bStop').onclick = stopBuild;
$('bPlace').onclick = () => {
  const b = S.build; if (!b) return; const P = PIECES[b.k];
  if (!b.ok) { toast(!hasAll(P.c) ? 'Materiali insufficienti' : P.bench && !nearBench() ? 'Serve un banco da lavoro vicino' : 'Non c\'è spazio qui', '#ff6a5a'); return; }
  for (const k in P.c) take(k, P.c[k]);
  addBuild({ id: G.bid++, k: b.k, x: b.x, z: b.z, rot: b.rot, hp: P.hp }); syncBuilds(); SFX.build(); gainXP(3);
  noise(b.x, b.z, 7, true); save();
  if (!hasAll(P.c)) { toast('Materiali finiti'); stopBuild(); }
};

/* ================= AZIONI ================= */
const LABEL = { talk: 'Parla', grab: 'Raccogli', chop: 'Taglia', mine: 'Scava', pick: 'Raccogli', search: 'Fruga', open: 'Apri', drink: 'Bevi', sleep: 'Dormi', bench: 'Banco', table: 'Abilità', none: '' };
const CTXI = { talk: '💬', grab: '✋', chop: '🪓', mine: '⛏️', pick: '🫐', search: '🔍', open: '📦', drink: '💧', sleep: '🛏️', bench: '🔨', table: '📖', none: '✋' };
function context() {
  const p = G.p, w = weapon(), wr = w ? (w.gun && !count('munizioni') ? 1.6 : w.rng) : 1.6;
  let best = null, bd = 1e9;
  for (const n of npcs) { if (n.hostile || n.stealing || (n.type === 'bandit' && !n.paid)) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < 2.2 && d < bd) { bd = d; best = { k: 'talk', tg: n }; } }
  if (best) return best;
  bd = 2.4;
  for (const ch of chunks.values()) {
    if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue;
    for (const c of ch.conts) { const d = Math.hypot(c.ix - p.x, c.iz - p.z) - (c.car ? .4 : 0); if (d < 1.25 && d < bd) { bd = d; best = { k: G.cont[c.id] ? 'open' : 'search', tg: c }; } }
    if (best) continue;
    for (const R of ch.res) {
      if (Math.abs(R.x - p.x) > 4 || Math.abs(R.z - p.z) > 4) continue;
      const d = Math.hypot(R.x - p.x, R.z - p.z) - (R.k === 'tree' ? .45 * R.s : R.k === 'rock' ? .85 * R.s : .3);
      if ((R.k === 'bush' ? R.berries : R.alive) && d < bd) { bd = d; best = { k: R.k === 'tree' ? 'chop' : R.k === 'rock' ? 'mine' : 'pick', tg: R }; }
    }
    if (ch.water) { const d = Math.hypot(ch.water.x - p.x, ch.water.z - p.z) - ch.water.r; if (d < 1.8 && d < bd) { bd = d; best = { k: 'drink', tg: ch.water }; } }
    for (const pk of ch.picks || []) { if (pk.done) continue; const d = Math.hypot(pk.x - p.x, pk.z - p.z); if (d < 1.4 && d < bd + .3) { bd = d; best = { k: 'grab', tg: pk }; } }
  }
  for (const k in evObjs) { const c = evObjs[k].cont, d = Math.hypot(c.ix - p.x, c.iz - p.z); if (d < 2 && d < bd + .5) { bd = d; best = { k: G.cont[c.id] ? 'open' : 'search', tg: c }; } }
  for (const cp of corpses) { const d = Math.hypot(cp.c.x - p.x, cp.c.z - p.z); if (d < 1.8 && d < bd + .5 && G.cont[cp.c.id]) { bd = d; best = { k: 'open', tg: cp.c }; } }
  for (const b of builds) {
    const d = Math.hypot(b.x - p.x, b.z - p.z);
    if (d < 2 && d < bd + .6) {
      if (b.k === 'cassa') { bd = d; best = { k: 'open', tg: { id: 'b' + b.id, k: 'cassa', x: b.x, z: b.z }, cap: 16 }; }
      else if (b.k === 'letto') { bd = d; best = { k: 'sleep', tg: b }; }
      else if (b.k === 'banco') { bd = d; best = { k: 'bench', tg: b }; }
      else if (b.k === 'tavolo') { bd = d; best = { k: 'table', tg: b }; }
    }
  }
  return best || { k: 'none' };
}

/* ================= MIRA AUTOMATICA ================= */
const isFoe = n => n.hostile || n.stealing || (n.type === 'bandit' && !n.paid);
function wRange() { const w = weapon(); return w ? (w.gun && !count('munizioni') ? 1.6 : w.rng) : 1.6; }
// sceglie il nemico: il più vicino, preferendo quello verso cui spingi il joystick
function pickTarget(range) {
  const p = G.p, mv = moveDir(); let best = null, bs = 1e9;
  const test = (o) => { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > range + .5) return; let sc = d; if (mv) sc -= ((dx * mv.x + dz * mv.z) / (d || 1)) * Math.min(3, range * .4); if (S.tgt === o) sc -= .6; if (sc < bs) { bs = sc; best = o; } };
  for (const z of zs) if (z.hp > 0) test(z);
  for (const n of npcs) if (isFoe(n)) test(n);
  return best;
}
function moveDir() {
  let jx = S.joy.x, jy = S.joy.y; if (S.keys.a) jx -= 1; if (S.keys.d) jx += 1; if (S.keys.w) jy -= 1; if (S.keys.s) jy += 1;
  const m = Math.hypot(jx, jy); if (m < .2) return null;
  const sy = Math.sin(camYaw), cy = Math.cos(camYaw); return { x: (jx * cy + jy * sy) / m, z: (-jx * sy + jy * cy) / m };
}
function hitFoe(z, dmg, sneaky, push) {
  const p = G.p; dmg = Math.round(dmg);
  floater(z.x, 2.3, z.z, String(dmg), sneaky ? '#9fd67a' : '#ffd36a'); blood(z.x, z.z);
  if (z.isNpc) { npcHit(z, dmg, true); return; }
  z.hp -= dmg; z.hit = .18;
  if (push) { const d = Math.hypot(z.x - p.x, z.z - p.z) || 1; z.x += (z.x - p.x) / d * push; z.z += (z.z - p.z) / d * push; z.stun = .35; }
  if (z.hp <= 0) killZombie(z, true); else { z.state = 'chase'; z.last = G.t; z.tx = p.x; z.tz = p.z; }
}
function blood(x, z) { for (let i = 0; i < 3; i++) floater(x + (RND() - .5) * .6, 1.2 + RND() * .6, z + (RND() - .5) * .6, '•', '#a8201a'); }
function attack() {
  if (S.cd > 0 || S.search || S.dead || S.paused || S.build) return;
  cancelSearch();
  const p = G.p, w = weapon(), fm = 1 + .12 * sk('forza'), gun = w && w.gun && count('munizioni');
  const z = pickTarget(gun ? w.rng : wRange()); S.tgt = z;
  if (gun) {
    if (!z) return;
    face(z.x, z.z); S.sw = .3; S.swing = (S.swing || 0) + 1; S.cd = w.cd;
    take('munizioni', 1); SFX.gun(G.eq.mano.id); muzzle(); noise(p.x, p.z, G.eq.mano.id === 'fucile' ? 55 : 40, true); wear(); hotSig = '';
    const d = Math.hypot(z.x - p.x, z.z - p.z), mv = !!moveDir();
    const acc = clamp(.97 - Math.max(0, d - 3) * .045 - (mv ? .25 : 0) + (S.sneak && !mv ? .1 : 0) + (G.eq.mano.id === 'fucile' ? .08 : 0), .2, .97);
    if (RND() > acc) { floater(z.x, 2.3, z.z, 'Mancato', '#c9c0aa'); if (!z.isNpc) { z.state = 'chase'; z.last = G.t; z.tx = p.x; z.tz = p.z; } return; }
    hitFoe(z, w.dmg * fm, false, .4); return;
  }
  S.sw = .3; S.swing = (S.swing || 0) + 1; S.cd = w && w.gun ? .7 : .5; SFX.swing(); slash();
  if (!z) { noise(p.x, p.z, 3, false); return; }
  face(z.x, z.z);
  if (w && w.gun) { SFX.hit(false); hitFoe(z, 8 * fm, false, .5); noise(p.x, p.z, 7, true); return; }
  if (z.isNpc) { const sn = !z.hostile && !z.stealing; SFX.hit(sn); wear(); noise(p.x, p.z, 7, true); hitFoe(z, (w ? w.dmg : 8) * (sn ? 2 : 1) * fm, sn, 0); return; }
  const sneaky = z.state !== 'chase', dmg = (w ? w.dmg : 8) * (sneaky ? 3 : 1) * fm;
  wear(); SFX.hit(sneaky); if (sneaky) floater(z.x, 2.8, z.z, 'Colpo furtivo!', '#9fd67a');
  noise(p.x, p.z, sneaky ? 4 : 7, !sneaky); hitFoe(z, dmg, sneaky, .7);
}
// effetti: arco del fendente, lampo dello sparo, cerchio della portata, segno sul bersaglio, linea di mira
const FXM = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
const slashM = new T.Mesh(new T.RingGeometry(.7, 1.5, 20, 1, -.9, 1.8), FXM('#fff2d0', 0)); slashM.rotation.x = -PI / 2; scene.add(slashM);
const flashM = new T.Mesh(new T.SphereGeometry(.18, 8, 6), FXM('#ffd36a', 0)); scene.add(flashM);
const rangeM = new T.Mesh(new T.RingGeometry(.97, 1, 48), FXM('#ffffff', 0)); rangeM.rotation.x = -PI / 2; scene.add(rangeM);
const tgtM = new T.Mesh(new T.RingGeometry(.5, .62, 24), FXM('#ff4a3a', 0)); tgtM.rotation.x = -PI / 2; scene.add(tgtM);
const aimM = new T.Mesh(new T.PlaneGeometry(.05, 1), FXM('#ff3a2a', 0)); aimM.rotation.x = -PI / 2; const aimG = new T.Group(); aimG.add(aimM); scene.add(aimG);
let slashT = 0, flashT = 0;
function slash() { slashT = .18; }
function muzzle() { flashT = .07; }
function combatFx(dt) {
  const p = G.p, w = weapon(), gun = w && w.gun && count('munizioni'), r = gun ? w.rng : wRange();
  slashT -= dt; slashM.material.opacity = Math.max(0, slashT / .18) * .55; if (slashT > 0) { slashM.position.set(p.x + Math.sin(p.rot) * .2, .9, p.z + Math.cos(p.rot) * .2); slashM.rotation.z = p.rot - PI / 2; slashM.rotation.order = 'YXZ'; slashM.rotation.y = 0; }
  flashT -= dt; flashM.material.opacity = flashT > 0 ? 1 : 0; flashM.position.set(p.x + Math.sin(p.rot) * .8, 1.25, p.z + Math.cos(p.rot) * .8);
  const show = S.atk && !S.paused;
  rangeM.material.opacity += ((show ? .35 : 0) - rangeM.material.opacity) * Math.min(1, dt * 10); rangeM.scale.setScalar(r); rangeM.position.set(p.x, .06, p.z);
  const z = S.paused ? null : pickTarget(r); S.tgtShow = z;
  tgtM.material.opacity = z ? .85 : 0; if (z) { tgtM.position.set(z.x, .07, z.z); tgtM.scale.setScalar(1 + Math.sin(performance.now() / 120) * .08); }
  aimM.material.opacity = show && gun && z ? .55 : 0;
  if (show && gun && z) { const d = Math.hypot(z.x - p.x, z.z - p.z); aimG.position.set(p.x, 1.1, p.z); aimG.rotation.y = Math.atan2(z.x - p.x, z.z - p.z); aimM.scale.y = d; aimM.position.set(0, 0, d / 2); }
}
function face(x, z) { const p = G.p; p.rot = Math.atan2(x - p.x, z - p.z); }
function gain(id, n, x, z, y = 1.8) { const left = addItem(id, n); if (left === n) { floater(x, y, z, 'Inventario pieno', '#ff6a5a'); return false; } floater(x, y, z, '+' + (n - left) + ' ' + IT[id].n.toLowerCase(), '#efe6d2'); return true; }
function act() {
  if (S.cd > 0 || S.search || S.dead || S.paused) return;
  const c = S.ctx || context(), p = G.p, w = weapon();
  if (c.k === 'search') { startSearch(c.tg); return; }
  if (c.k === 'open') { S.hold = false; if (!G.cont[c.tg.id]) G.cont[c.tg.id] = []; openContainer(c.tg, c.cap || 6); return; }
  if (c.k === 'bench') { S.hold = false; openPanel('craft'); return; }
  if (c.k === 'table') { S.hold = false; openSkills(); return; }
  if (c.k === 'sleep') { S.hold = false; sleep(); return; }
  if (c.k === 'talk') { S.hold = false; openDialog(c.tg); return; }
  if (c.k === 'none') return;
  if (c.k === 'grab') { const pk = c.tg; if (gain(pk.item, 1, pk.x, pk.z, 1)) { SFX.pickup(); pk.done = true; G.taken[pk.id] = G.t; pk.mesh.visible = false; S.swing = (S.swing || 0); S.cd = .3; } return; }
  S.sw = .3; S.swing = (S.swing || 0) + 1;
  S.cd = .45;
  const R = c.tg; face(R.x, R.z);
  if (c.k === 'chop') { SFX.chop(); const ax = w && w.tool === 'axe'; if (!ax) { S.cd = .8; if (!S.tipAxe) { S.tipAxe = 1; toast('A mani nude raccogli solo qualche ramo: serve un\'ascia', '#ffd36a'); } if (RND() < .4) gain('legno', 1, R.x, R.z, 2.5); noise(p.x, p.z, 3, false); return; } gainXP(1); const n = 2; if (gain('legno', n, R.x, R.z, 2.5)) { R.hp -= n; wear(); } noise(p.x, p.z, 6, true); if (R.hp <= 0) { SFX.fell(); R.alive = false; G.taken[R.id] = G.t; setInst(R, false); } }
  else if (c.k === 'mine') { SFX.stone(); const pk = w && w.tool === 'pick'; if (!pk) { S.cd = .8; if (!S.tipPick) { S.tipPick = 1; toast('A mani nude raccogli solo qualche sasso: serve un piccone', '#ffd36a'); } if (RND() < .4) gain('pietra', 1, R.x, R.z, 1.5); noise(p.x, p.z, 3, false); return; } gainXP(1); const n = G.eq.mano.id === 'picconef' ? 3 : 2; if (gain('pietra', n, R.x, R.z, 1.5)) { R.hp -= n; wear(); } noise(p.x, p.z, 7, true); if (R.hp <= 0) { R.alive = false; G.taken[R.id] = G.t; setInst(R, false); } }
  else if (c.k === 'pick') { SFX.rustle(); if (gain('bacche', 2 + ((RND() * 2) | 0), R.x, R.z, 1.4)) { R.berries = false; G.taken[R.id] = G.t; setInst(R, false, true); } noise(p.x, p.z, 1.5, false); }
  else if (c.k === 'drink') { SFX.drink(); p.thi = Math.min(100, p.thi + 22); floater(p.x, 2.2, p.z, '+sete', '#5fb0d9'); S.cd = .7; noise(p.x, p.z, 2, false); }
}
function sleep() {
  if (nightW < .5) { toast('Dormi solo di notte'); return; }
  if (zs.some(z => z.state === 'chase' || Math.hypot(z.x - G.p.x, z.z - G.p.z) < 12)) { toast('Ci sono zombie vicini, non puoi dormire', '#ff6a5a'); return; }
  G.t = (Math.floor(G.t / CYC) + 1) * CYC + 5; G.p.hun = Math.max(0, G.p.hun - 20); G.p.thi = Math.max(0, G.p.thi - 25); G.p.hp = Math.min(100, G.p.hp + 30);
  while (zs.length) killZombie(zs[0], false);
  nightW = 0; toast('Ti svegli al mattino. Giorno ' + (Math.floor(G.t / CYC) + 1)); save();
}
const DUR = { airdrop: 2.5, auto: 2.2, crate: 1.4, frigo: 1.4, credenza: 1.8, armadio: 2, comodino: 1.2, libreria: 1.6, lavabo: 1.2, garage: 1.8 };
function startSearch(c) {
  face(c.x, c.z); S.search = { c, t: 0, dur: (DUR[c.k] || 1.5) * (1 - .12 * sk('saccheggio')), nt: 0 }; SFX.rustle();
  noise(G.p.x, G.p.z, c.car ? 4 : 3, true);
  if (c.car && RND() < .15) { SFX.alarm(); noise(c.x, c.z, 30, true); toast('ALLARME! Scappa o preparati', '#ff6a5a'); }
}
function cancelSearch(msg) { if (!S.search) return; S.search = null; bA.style.setProperty('--p', 0); if (msg) toast(msg); }
function roll(k) {
  const T2 = LOOT[k], out = [];
  if (RND() < T2.empty * (1 - .15 * sk('saccheggio'))) return out;
  for (const [id, a, b, ch] of T2.t) if (RND() < ch) addTo(out, id, pick(a, b), 6);
  return out;
}
function finishSearch(c) {
  S.search = null; bA.style.setProperty('--p', 0); S.hold = false;
  G.cont[c.id] = c.looted && RND() < .75 ? [] : roll(c.k); G.loots++; gainXP(3, c.x, c.z); if (c.looted && !G.cont[c.id].length && !S.tipLoot) { S.tipLoot = 1; toast('Qualcuno è passato prima di te…', '#c9c0aa'); }
  if (c.mesh) c.mesh.geometry = GEO.crate[1];
  if (!G.cont[c.id].length) { toast('Vuoto. Niente di utile.'); floater(c.x, 2, c.z, 'vuoto', '#a89f8a'); save(); return; }
  openContainer(c, 6); save();
}

/* ================= SOPRAVVISSUTI (fase 3) ================= */
const NAMES = ['Marco', 'Giulia', 'Luca', 'Sara', 'Paolo', 'Elena', 'Davide', 'Chiara', 'Andrea', 'Francesca', 'Matteo', 'Valentina', 'Stefano', 'Martina', 'Roberto', 'Alessia', 'Giorgio', 'Federica', 'Nicola', 'Ilaria', 'Tommaso', 'Rita', 'Bruno', 'Anna'];
const BANDIT_NAMES = ['Lo Sfregiato', 'Ratto', 'Il Corvo', 'Dente', 'Mastino', 'Il Muto', 'Vipera', 'Sciacallo'];
const NPC_KIND = TOON ? { civ: ['q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun'], trait: ['q_Characters_Lis', 'q_Characters_Sam', 'q_Characters_Shaun'], bandit: ['q_Characters_Shaun', 'q_Characters_Sam'] } : { civ: ['jody', 'survivor', 'leonard'], trait: ['jody', 'survivor', 'leonard'], bandit: ['gasmask'] };
const VAL = { legno: 1, pietra: 1, metallo: 2, stoffa: 1, chiodi: .4, bacche: 1, cibo: 3, acqua: 3, bende: 3, medkit: 9 };
const LINES = {
  hello: ['Calmo, calmo. Non sono uno di loro.', 'Un altro vivo! Pensavo di essere rimasto solo.', 'Abbassa l\'arma, per favore. Voglio solo parlare.', 'Ehi. Hai l\'aria di chi sa cavarsela.'],
  who_civ: ['Ero un infermiere. Adesso sono solo uno che scappa.', 'Cerco mia sorella, l\'ho persa al ponte quando è cominciato tutto.', 'Vivevo in questa zona. Non è rimasto niente di casa mia.', 'Facevo il meccanico. Le auto qui intorno le conosco tutte.'],
  who_trait: ['Io? Commerciante, più o meno. Tu invece hai una base, vero? Ben fornita?', 'Mi sono perso. Hai un posto sicuro? Con scorte, acqua, tutto quanto?', 'Ero con un gruppo, ma… è andata male. Tu da quanto tempo sopravvivi da solo?'],
  clue_trait: ['Continua a fissare il tuo zaino.', 'Gli spunta una lama dalla manica.', 'Ti fa troppe domande sulla tua base e sulle tue scorte.', 'Sorride, ma non ti guarda mai negli occhi.'],
  clue_civ: ['Gli tremano le mani: sembra solo spaventato.', 'Ha fame, si vede da come guarda il cibo.', 'Stringe una vecchia foto di famiglia.', 'Ha una benda sporca sul braccio, ma niente armi nascoste.'],
  clue_vague: ['Difficile capire cosa pensi.', 'Ti guarda in modo strano… o forse è solo stanco.']
};
const npcs = [];
const ZK = new Set(['zgirl', 'zcop', 'yaku', 'warzombie', 'q_Zombie_Basic', 'q_Zombie_Chubby', 'q_Zombie_Ribcage', 'q_Zombie_Arm']);
function tintModel(c, col) { const t = new T.Color(col); c.m.traverse(o => { if (o.isMesh) { const f = m => { const n = m.clone(); n.color.multiply(t); return n; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); } }); }
function npcModel(type, kind, r) {
  if (!ASSETS.ok) return null;
  if (kind && ASSETS.chars[kind]) { const c = makeMx(kind); if (TOON && type === 'bandit') tintModel(c, '#c89090'); return c; }
  const c = makeMx('survivor');
  tintModel(c, type === 'bandit' ? '#9a7070' : ['#a8b8ff', '#ffd8a8', '#c8ffc8', '#e0c8ff'][(r() * 4) | 0]);
  return c;
}
function spawnNpc(o) {
  const r = rng(hi((o.x * 10) | 0, (o.z * 10) | 0, 7));
  const opts = (NPC_KIND[o.type] || []).filter(k => ASSETS.chars[k]);
  const kind = o.kind || (opts.length ? opts[(r() * opts.length) | 0] : null);
  const c = npcModel(o.type, kind, r); if (!c) return null;
  if (o.weapon) attachWeapon(c, o.weapon);
  const lab = document.createElement('div'); lab.className = 'nl'; $('fx').appendChild(lab);
  const n = Object.assign({ isNpc: true, hp: o.type === 'bandit' ? 70 : 80, max: 80, rot: r() * 6.28, cd: 0, atkT: 0, c, lab, kind, mode: 'follow', inv: [] }, o);
  if (!n.inv.length && n.type !== 'bandit') { const pool = ['bende', 'acqua', 'cibo', 'chiodi', 'medkit', 'stoffa', 'metallo']; for (let i = 0; i < 2 + ((r() * 2) | 0); i++) { const id = pool[(r() * pool.length) | 0]; if (!n.inv.find(s => s.id === id)) n.inv.push({ id, n: id === 'chiodi' ? 6 : id === 'medkit' ? 1 : 2 }); } }
  playA(c, o.sit && c.acts.sit ? 'sit' : 'idle'); c.g.position.set(n.x, 0, n.z);
  npcs.push(n); return n;
}
function removeNpc(n) { scene.remove(n.c.g); n.lab.remove(); const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1); }
function genEncounter(ch, cx, cz, ok, occ) {
  const er = rng(hi(cx, cz, G.seed + 99)), roll = er();
  if (cx === 0 && cz === 0) return;
  const pickType = () => { const t = er(); return t < .45 ? 'civ' : t < .75 ? 'bandit' : 'trait'; };
  const id0 = cx + ',' + cz + ',n';
  if (roll < .18 && ch.biome !== 'lake') {
    for (let t = 0; t < 10; t++) {
      const x = ch.ox + (er() - .5) * (CS - 10), z = ch.oz + (er() - .5) * (CS - 10); if (!ok(x, z, 3.5)) continue;
      occ.push({ x, z, hx: 3.5 });
      const type = pickType(), n = type === 'bandit' ? 2 : 1 + (er() < .35 ? 1 : 0);
      const fm = new T.Mesh(GEO.falo, VM); fm.position.set(x, 0, z); ch.group.add(fm);
      const fl = new T.Mesh(Co(.3, .9, 6), new T.MeshBasicMaterial({ color: '#ff8a2a' })); fl.position.set(x, .6, z); ch.group.add(fl);
      const tent = merge([part(Cy(1.2, 1.2, 2.4, 3), type === 'bandit' ? '#5a5a48' : '#9c8a5c', 0, .6, 0, 0, 0, PI / 2, 1, 1, .9)]); const tm = new T.Mesh(tent, VM); tm.position.set(x + 2.4, 0, z - 1); tm.rotation.y = er() * 6; tm.castShadow = true; ch.group.add(tm); ch.disp.push(tent);
      ch.col.push({ t: 'c', x: x + 2.4, z: z - 1, r: 1 });
      for (let k = 0; k < n; k++) {
        const id = id0 + k; if (G.npcGone[id] || npcs.some(q => q.id === id)) continue;
        const a = k * 2.4 + er(), nx = x + Math.cos(a) * 1.6, nz = z + Math.sin(a) * 1.6;
        spawnNpc({ id, chunk: cx + ',' + cz, type, name: type === 'bandit' ? BANDIT_NAMES[(er() * BANDIT_NAMES.length) | 0] : NAMES[(er() * NAMES.length) | 0], x: nx, z: nz, hx: x, hz: z, sit: true, weapon: type === 'bandit' ? (er() < .5 ? 'chiodata' : 'mazza') : (er() < .5 ? 'ascia' : null) });
      }
      return;
    }
  } else if (roll < .28 && (roadX(cx, cz) || roadZ(cx, cz))) {
    const id = id0 + 'w'; if (G.npcGone[id] || npcs.some(q => q.id === id)) return;
    const type = pickType(), along = roadX(cx, cz), x = along ? ch.ox + (er() - .5) * 20 : ch.ox + 2, z = along ? ch.oz + 2 : ch.oz + (er() - .5) * 20;
    spawnNpc({ id, chunk: cx + ',' + cz, type, name: type === 'bandit' ? BANDIT_NAMES[(er() * BANDIT_NAMES.length) | 0] : NAMES[(er() * NAMES.length) | 0], x, z, hx: x, hz: z, roam: 1, weapon: type === 'bandit' ? 'mazza' : null });
  }
}
function npcSees(n, d, night, hidden) {
  let range = (night ? 8 : 14) * (S.sneak ? .55 : 1); if (hidden) return false;
  if (houseAt(n.x, n.z) !== S.inside && d > 2.5) return false;
  return d < range && (Math.abs(angDiff(Math.atan2(G.p.x - n.x, G.p.z - n.z), n.rot)) < 1.3 || d < 3);
}
function npcHit(n, dmg, byPlayer) {
  n.hp -= dmg; n.hit = .2; floater(n.x, 2.3, n.z, '-' + Math.round(dmg), '#ffb48a');
  if (byPlayer && n.type === 'bandit') npcs.forEach(q => { if (q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 14) { q.hostile = true; q.sit = false; } });
  if (byPlayer && !n.hostile && !n.stealing) { n.hostile = true; n.follow = false; if (n.type !== 'bandit') toast(n.name + ' ora è ostile!', '#ff6a5a'); }
  if (n.hp <= 0) { if (byPlayer) gainXP(n.type === 'bandit' ? 15 : 6, n.x, n.z); npcDie(n); }
}
function npcDie(n) {
  n.dead = true; G.npcGone[n.id] = 1; n.lab.remove(); npcs.splice(npcs.indexOf(n), 1);
  if (n.follow) toast(n.name + ' è morto.', '#ff6a5a');
  const id = 'npc' + n.id;
  const loot = roll(n.type === 'bandit' ? 'bandit' : 'npc'); for (const s of n.inv) addTo(loot, s.id, s.n, 8); if (n.weapon && RND() < .6) addTo(loot, n.weapon, 1, 8);
  G.cont[id] = loot; playA(n.c, 'die', .15, true);
  corpses.push({ z: { m: n.c, x: n.x, z: n.z }, t: 180, c: { id, k: n.type === 'bandit' ? 'bandit' : 'npc', x: n.x, z: n.z, ix: n.x, iz: n.z, corpse: 1 } });
  saveFollowers();
}
function betray(n) {
  n.follow = false; n.stealing = true; n.betrayT = null;
  const slots = G.inv.map((s, i) => s ? i : -1).filter(i => i >= 0).sort(() => RND() - .5).slice(0, 2);
  const names = [];
  for (const i of slots) { const s = G.inv[i]; n.inv.push({ id: s.id, n: s.n, d: s.d }); names.push(IT[s.id].n.toLowerCase()); G.inv[i] = null; }
  toast(names.length ? `${n.name} ti ha derubato (${names.join(', ')}) ed è scappato!` : `${n.name} ha provato a derubarti ed è scappato!`, '#ff6a5a');
  floater(n.x, 2.4, n.z, 'Grazie per le provviste!', '#ff6a5a'); hotSig = ''; saveFollowers(); save();
}
const followers = () => npcs.filter(n => n.follow);
function saveFollowers() { if (G) G.followers = followers().map(n => ({ id: n.id, type: n.type, name: n.name, kind: n.kind, hp: n.hp, weapon: n.weapon, mode: n.mode, betrayT: n.betrayT, inv: n.inv })); }
function updateNpcs(dt, night, hidden) {
  const p = G.p, bench = builds.find(b => b.k === 'banco');
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i], dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz); n.d = d; n.cd -= dt; n.hit = (n.hit || 0) - dt;
    if (d > 60 && !n.follow) { if (n.stealing) G.npcGone[n.id] = 1; removeNpc(n); continue; }
    let tx = null, tz = null, sp = 0, st = n.sit ? 'sit' : 'idle';
    let zt = null, zd = n.follow ? 9 : 6; for (const z of zs) { const q = Math.hypot(z.x - n.x, z.z - n.z); if (q < zd) { zd = q; zt = z; } }
    if (n.stealing) { const k = 1 / (d || 1); tx = n.x - dx * k * 5; tz = n.z - dz * k * 5; sp = 4.8; st = 'run'; }
    else if (n.type === 'bandit' && n.hostile) {
      n.sit = false; tx = p.x; tz = p.z; sp = d > 2 ? 4.2 : 0; st = sp ? 'run' : 'idle';
      if (d < 1.6) { n.rot = Math.atan2(dx, dz); if (n.cd <= 0) { n.cd = 1; n.atkT = .5; playA(n.c, 'attack', .08, true, true); n.c.acts.attack && (n.c.acts.attack.timeScale = 2.2); const dmg = Math.round(12 * takenMul()); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); cancelSearch(); noise(p.x, p.z, 6, false); } }
    } else if (n.type === 'bandit' && !n.paid) {
      if (!n.alert && npcSees(n, d, night, hidden)) { n.alert = true; n.sit = false; floater(n.x, 2.5, n.z, '!', '#ff6a5a'); }
      if (n.alert) { if (d > 3.2) { tx = p.x; tz = p.z; sp = 3.2; st = 'walk'; } else if (!n.demanded) { n.demanded = true; S.hold = false; openDialog(n, 'demand'); } }
    } else if (n.paid) { tx = n.hx + 30; tz = n.hz + 30; sp = 2; st = 'walk'; }
    else if (zt && (n.follow || zd < 4)) {
      n.sit = false; tx = zt.x; tz = zt.z; sp = zd > 1.4 ? 3.8 : 0; st = sp ? 'run' : 'idle';
      if (zd < 1.6 && n.cd <= 0) { n.cd = .9; n.atkT = .5; playA(n.c, 'attack', .08, true, true); n.c.acts.attack && (n.c.acts.attack.timeScale = 2.4); n.rot = Math.atan2(zt.x - n.x, zt.z - n.z); zt.hp -= n.weapon ? 20 : 11; zt.hit = .18; if (zt.state !== 'chase') { zt.state = 'inv'; zt.tx = n.x; zt.tz = n.z; } noise(n.x, n.z, 5, false); if (zt.hp <= 0) killZombie(zt, false, true); }
    } else if (n.follow) {
      n.sit = false;
      const goal = n.mode === 'base' && bench ? { x: bench.x + 1.5, z: bench.z + 1.5 } : n.mode === 'wait' ? { x: n.wx, z: n.wz } : null;
      if (goal) { const gd = Math.hypot(goal.x - n.x, goal.z - n.z); if (gd > 1) { tx = goal.x; tz = goal.z; sp = gd > 6 ? 4.4 : 2.4; st = sp > 3 ? 'run' : 'walk'; } }
      else if (d > 2.8) { tx = p.x - dx / d * 2; tz = p.z - dz / d * 2; sp = d > 7 ? 4.6 : 2.8; st = sp > 3 ? 'run' : 'walk'; if (d > 30) { n.x = p.x - 2; n.z = p.z - 2; } }
      if (n.betrayT != null) { n.betrayT -= dt; if (n.betrayT <= 0 || (p.hp < 40 && zs.some(z => z.state === 'chase'))) betray(n); }
    } else {
      if (d < 7) { n.rot += angDiff(Math.atan2(dx, dz), n.rot) * Math.min(1, dt * 3); if (n.sit && d < 4) n.sit = false; }
      else if (n.roam) { n.wa = n.wa ?? RND() * 6.28; if (RND() < dt * .3) n.wa += (RND() - .5) * 2; tx = n.x + Math.sin(n.wa); tz = n.z + Math.cos(n.wa); if (Math.hypot(n.x - n.hx, n.z - n.hz) > 12) { tx = n.hx; tz = n.hz; } sp = 1.2; st = 'walk'; }
    }
    if (tx != null && sp > 0) { const vx = tx - n.x, vz = tz - n.z, vd = Math.hypot(vx, vz); if (vd > .2) { n.x += vx / vd * sp * dt; n.z += vz / vd * sp * dt; n.rot += angDiff(Math.atan2(vx, vz), n.rot) * Math.min(1, dt * 8); } }
    collide(n, .35, false);
    const pd = Math.hypot(n.x - p.x, n.z - p.z); if (pd < .75 && pd > .01) { n.x += (n.x - p.x) / pd * (.75 - pd); n.z += (n.z - p.z) / pd * (.75 - pd); }
    n.atkT -= dt; if (n.atkT <= 0) playA(n.c, n.c.acts[st] ? st : 'idle', .25);
  }
}
function animNpcs(dt) {
  for (const n of npcs) {
    n.c.g.position.set(n.x, n.hit > 0 ? .1 : 0, n.z); n.c.g.rotation.y = n.rot;
    if (n.d < 45) n.c.mixer.update(dt);
    const show = n.d < 14 && !S.paused;
    if (show) {
      const col = n.hostile || n.stealing ? '#ff6a5a' : n.follow ? '#9fd67a' : n.type === 'bandit' && n.alert ? '#ffb48a' : '#efe6d2';
      const txt = n.name + (n.follow ? ' ★' : '');
      if (n.lab.textContent !== txt) n.lab.textContent = txt; n.lab.style.color = col;
      const [x, y, vis] = toScreen(n.x, 2.25, n.z); n.lab.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; n.lab.style.display = vis ? '' : 'none';
    } else n.lab.style.display = 'none';
  }
}
/* --- dialoghi --- */
let DLG = null;
function dlgShow(n, text, opts) {
  DLG = { n, opts };
  $('dName').textContent = n.name; $('dTag').textContent = n.follow ? 'Nel tuo gruppo' : n.type === 'bandit' ? 'Bandito' : 'Sopravvissuto';
  $('dText').textContent = text;
  $('dOpts').innerHTML = opts.map((o, i) => `<button class="dob ${o.cls || ''}" data-i="${i}" ${o.dis ? 'disabled' : ''}>${o.t}</button>`).join('');
  $('dlg').hidden = false; S.paused = true;
  if (n.c.acts.talk && !n.hostile) playA(n.c, 'talk', .2);
}
function sysDlg(title, tag, text, opts) { DLG = { opts: opts.map(([t, f2, cls]) => ({ t, f: f2, cls })) }; $('dName').textContent = title; $('dTag').textContent = tag; $('dText').textContent = text; $('dOpts').innerHTML = DLG.opts.map((o, i) => `<button class="dob ${o.cls || ''}" data-i="${i}">${o.t}</button>`).join(''); $('dlg').hidden = false; S.paused = true; }
function dlgClose() { $('dlg').hidden = true; S.paused = false; DLG = null; hotSig = ''; save(); }
$('dOpts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !DLG) return; DLG.opts[+b.dataset.i].f(); });
const pickLine = a => a[(RND() * a.length) | 0];
function openDialog(n, mode) {
  n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z);
  if (mode === 'demand') {
    return dlgShow(n, 'Fermo lì. Metà del tuo cibo e della tua acqua, e nessuno si fa male.', [
      { t: 'Paga', f: () => { for (const k of ['cibo', 'acqua', 'bacche']) { const c = count(k); if (c) take(k, Math.ceil(c / 2)); } npcs.filter(q => q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 10).forEach(q => { q.paid = true; q.alert = false; }); dlgShow(n, 'Bravo. Ora sparisci, prima che cambi idea.', [{ t: 'Vai', f: dlgClose }]); } },
      { t: 'Rifiuta e combatti', cls: 'red', f: () => { npcs.filter(q => q.type === 'bandit' && Math.hypot(q.x - n.x, q.z - n.z) < 12).forEach(q => { q.hostile = true; q.sit = false; }); dlgClose(); toast('Preparati a combattere!', '#ff6a5a'); } }
    ]);
  }
  if (n.follow) {
    const hasBench = builds.some(b => b.k === 'banco');
    return dlgShow(n, n.mode === 'wait' ? 'Resto qui finché non mi chiami.' : n.mode === 'base' ? 'Tengo d\'occhio la base.' : 'Sono con te. Cosa facciamo?', [
      { t: 'Seguimi', f: () => { n.mode = 'follow'; saveFollowers(); dlgClose(); } },
      { t: 'Aspetta qui', f: () => { n.mode = 'wait'; n.wx = n.x; n.wz = n.z; saveFollowers(); dlgClose(); } },
      { t: 'Difendi la base', dis: !hasBench, f: () => { n.mode = 'base'; saveFollowers(); dlgClose(); } },
      { t: 'Lascia il gruppo', cls: 'red', f: () => { n.follow = false; n.betrayT = null; n.hx = n.x; n.hz = n.z; n.roam = 1; saveFollowers(); dlgClose(); } },
      { t: 'Chiudi', f: dlgClose }
    ]);
  }
  talkMenu(n, pickLine(LINES.hello));
}
function talkMenu(n, text) {
  const opts = [
    { t: 'Chi sei?', f: () => talkMenu(n, pickLine(n.type === 'trait' ? LINES.who_trait : LINES.who_civ)) },
    { t: 'Osserva bene', dis: n.observed, f: () => { n.observed = true; const r = RND(); const line = n.type === 'trait' ? (r < .75 ? pickLine(LINES.clue_trait) : pickLine(LINES.clue_vague)) : (r < .85 ? pickLine(LINES.clue_civ) : pickLine(LINES.clue_vague)); talkMenu(n, '(' + line + ')'); } },
    { t: 'Scambiamo?', dis: !n.inv.length, f: () => tradeMenu(n) },
    { t: 'Unisciti a me', f: () => recruitMenu(n) },
    { t: 'Ciao', f: dlgClose }
  ];
  dlgShow(n, text, opts);
}
function tradeMenu(n) {
  const mats = ['legno', 'pietra', 'metallo', 'stoffa', 'chiodi', 'cibo', 'acqua', 'bacche'].filter(k => count(k) > 0).sort((a, b) => count(b) * VAL[b] - count(a) * VAL[a]);
  const opts = n.inv.map((s, i) => {
    const val = (VAL[s.id] || 3) * 1, want = mats.find(k => k !== s.id && count(k) >= Math.ceil(val / VAL[k])) || null, q = want ? Math.ceil(val / VAL[want]) : 0;
    return { t: want ? `Prendi 1 ${IT[s.id].n.toLowerCase()} per ${q} ${IT[want].n.toLowerCase()}` : `${IT[s.id].n}: non hai niente da dare`, dis: !want, f: () => {
      if (addItem(s.id, 1)) { toast('Inventario pieno', '#ff6a5a'); return; }
      take(want, q); s.n--; if (!s.n) n.inv.splice(i, 1); toast('Scambio fatto'); tradeMenu(n);
    } };
  });
  opts.push({ t: 'Basta così', f: () => talkMenu(n, 'Torna quando vuoi.') });
  dlgShow(n, n.inv.length ? 'Ecco cosa posso darti.' : 'Non mi è rimasto niente.', opts);
}
function recruitMenu(n) {
  if (n.free && followers().length < 3) { n.follow = true; n.mode = 'follow'; n.sit = false; n.roam = 0; n.free = 0; saveFollowers(); gainXP(15, n.x, n.z); dlgShow(n, 'Mi hai salvato la vita. Vengo con te.', [{ t: 'Andiamo', f: dlgClose }]); return; }
  if (followers().length >= 3) return talkMenu(n, 'Siete già in tanti. Troppe bocche da sfamare.');
  if (n.type === 'trait') return dlgShow(n, 'Certo, volentieri! Non serve niente. Allora… dove tieni le tue scorte?', [
    { t: 'Andiamo', f: () => { n.follow = true; n.mode = 'follow'; n.sit = false; n.roam = 0; n.betrayT = 60 + RND() * 120; saveFollowers(); gainXP(10, n.x, n.z); dlgClose(); toast(n.name + ' si unisce a te'); } },
    { t: 'Ci ho ripensato', f: () => talkMenu(n, 'Peccato. Sarà per un\'altra volta.') }]);
  const can = count('cibo') >= 2 && count('acqua') >= 1;
  dlgShow(n, 'Mi unisco, ma ho bisogno di mangiare. Due scatolette e una bottiglia d\'acqua, e sono con te.', [
    { t: 'Dai 2 scatolette e 1 acqua', dis: !can, f: () => { take('cibo', 2); take('acqua', 1); n.follow = true; n.mode = 'follow'; n.sit = false; n.roam = 0; saveFollowers(); gainXP(10, n.x, n.z); dlgClose(); toast(n.name + ' si unisce a te'); } },
    { t: can ? 'Non ora' : 'Non le ho', f: () => talkMenu(n, 'Torna quando le avrai. Io resto qui.') }]);
}

/* ================= INPUT ================= */
const joy = $('joy'), knob = joy.firstChild, bA = $('bAct'); let jid = null, jc = { x: 0, y: 0 }, camId = null, camX = 0;
const jHome = () => { joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; knob.style.transform = ''; };
cv.addEventListener('pointerdown', e => {
  if (e.clientX < innerWidth * .5) { if (jid !== null) return; jid = e.pointerId; jc = { x: e.clientX, y: e.clientY }; joy.style.left = (e.clientX - 58) + 'px'; joy.style.top = (e.clientY - 58) + 'px'; joy.style.bottom = 'auto'; }
  else { if (camId !== null) return; camId = e.pointerId; camX = e.clientX; }
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId === jid) { let x = e.clientX - jc.x, y = e.clientY - jc.y; const d = Math.hypot(x, y), mx = 48; if (d > mx) { x = x / d * mx; y = y / d * mx; } knob.style.transform = `translate(${x}px,${y}px)`; S.joy = { x: x / mx, y: y / mx }; }
  else if (e.pointerId === camId) { S.yaw -= (e.clientX - camX) * .008 * (SET.sens || 1); camX = e.clientX; }
});
const pEnd = e => { if (e.pointerId === jid) { jid = null; S.joy = { x: 0, y: 0 }; jHome(); } if (e.pointerId === camId) camId = null; };
cv.addEventListener('pointerup', pEnd); cv.addEventListener('pointercancel', pEnd);
bA.addEventListener('pointerdown', e => { e.preventDefault(); S.hold = true; act(); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bA.addEventListener(ev, () => S.hold = false);
const bK = $('bAtk');
bK.addEventListener('pointerdown', e => { e.preventDefault(); S.atk = true; attack(); });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bK.addEventListener(ev, () => S.atk = false);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); S.keys[k] = true;
  if (k === ' ') { e.preventDefault(); if (!e.repeat) { S.atk = true; attack(); } }
  if (k === 'f' && !e.repeat) { S.hold = true; act(); }
  if (k === 'c' && !e.repeat) $('bSneak').click();
  if (k === 'q') S.yaw += .06; if (k === 'e') S.yaw -= .06;
  if (k === 'i' && !e.repeat) $('bag').hidden ? openPanel('inv') : closePanel();
  if (k === 'b' && !e.repeat) $('bag').hidden ? openPanel('build') : closePanel();
  if (S.build) { if (k === 'r') $('bRot').click(); if (k === 'enter') $('bPlace').click(); if (k === 'escape') stopBuild(); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); S.keys[k] = false; if (k === ' ') S.atk = false; if (k === 'f') S.hold = false; });
addEventListener('blur', () => { S.keys = {}; S.hold = false; S.atk = false; });

/* ================= SALVATAGGIO ================= */
function save() { if (!G || S.dead) return; saveFollowers(); try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (_) {} }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 2 ? s : null; } catch (_) { return null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

/* ================= CICLO ================= */
function step(dt) {
  const p = G.p;
  G.t += dt;
  const ph = G.t % CYC, wasNight = nightW > .5;
  nightW = sstep(285, 335, ph) * (1 - sstep(445, 472, ph));
  if (!wasNight && nightW > .5) toast('Cala la notte. Ora escono in tanti.', '#ffb48a');
  if (wasNight && nightW <= .5) { toast('Giorno ' + (Math.floor(G.t / CYC) + 1) + ': sei ancora vivo'); gainXP(20, p.x, p.z); save(); }
  let jx = S.joy.x + ((S.keys.d || S.keys.arrowright) ? 1 : 0) - ((S.keys.a || S.keys.arrowleft) ? 1 : 0);
  let jy = S.joy.y + ((S.keys.s || S.keys.arrowdown) ? 1 : 0) - ((S.keys.w || S.keys.arrowup) ? 1 : 0);
  const jm = Math.hypot(jx, jy); if (jm > 1) { jx /= jm; jy /= jm; } S.jm = jm;
  if (S.search && jm > .4) cancelSearch('Interrotto');
  const moving = jm > .15 && !S.search;
  if (moving) {
    const Y = S.yaw, fx = -Math.sin(Y), fz = -Math.cos(Y), rx = Math.cos(Y), rz = -Math.sin(Y);
    const mx = rx * jx - fx * jy, mz = rz * jx - fz * jy, sp = (S.sneak ? 2.1 : 4.6) * Math.min(1, jm) * (1 + .07 * sk('corsa'));
    p.x += mx * sp * dt; p.z += mz * sp * dt; p.rot = Math.atan2(mx, mz); S.walk += dt * sp * 2.2;
    S.stepT = (S.stepT || 0) - dt * sp; if (S.stepT <= 0) { S.stepT = 1.6; SFX.step(S.inside ? 'wood' : onRoad(p.x, p.z) ? 'asphalt' : 'grass', S.sneak); }
    S.noiseT -= dt; if (S.noiseT <= 0 && !S.sneak) { S.noiseT = .5; noise(p.x, p.z, (jm > .7 ? 6 : 4) * (G.eq.piedi ? .75 : 1) * (1 - .12 * sk('furtivita')), false); }
  }
  collide(p, .36, false);
  S.cd -= dt; S.sw -= dt; S.hurt -= dt;
  if (S.hold && !S.build && S.ctx && S.ctx.k !== 'none') act();
  if (S.atk && !S.build) attack();
  if (S.tgt && S.atk && S.tgt.hp > 0 && !moveDir()) face(S.tgt.x, S.tgt.z);
  if (S.search) {
    const s = S.search, c = s.c; s.t += dt; s.nt -= dt;
    if (Math.hypot(c.ix - p.x, c.iz - p.z) > 2.4) cancelSearch('Troppo lontano');
    else { if (s.nt <= 0) { s.nt = 1; noise(p.x, p.z, 3 * (1 - .12 * sk('furtivita')), false); SFX.rustle(); } bA.style.setProperty('--p', Math.min(100, s.t / s.dur * 100)); if (s.t >= s.dur) finishSearch(c); }
  }
  const rs = 1 - .1 * sk('resistenza'); p.hun -= dt * .16 * rs; p.thi -= dt * .23 * rs;
  if (p.hun <= 0) { p.hun = 0; p.hp -= dt * 1.5; } if (p.thi <= 0) { p.thi = 0; p.hp -= dt * 1.8; }
  if (p.hun > 50 && p.thi > 50 && p.hp < 100) p.hp = Math.min(100, p.hp + dt * .5);
  let nearFire = false; for (const f of flames) if (Math.hypot(f.x - p.x, f.z - p.z) < 4.5) nearFire = true;
  if (nearFire) p.hp = Math.min(100, p.hp + dt * 2);
  // casa
  const inH = houseAt(p.x, p.z);
  if (inH !== S.inside) { if (S.inside) { S.inside.roof.visible = true; S.inside.full.visible = true; S.inside.cut.visible = false; } if (inH) { inH.roof.visible = false; inH.full.visible = false; inH.cut.visible = true; } S.inside = inH; }
  let hidden = false;
  if (S.sneak) for (const c2 of chunks.values()) { if (Math.abs(c2.ox - p.x) > CS || Math.abs(c2.oz - p.z) > CS) continue; for (const R of c2.res) if (R.k === 'bush' && Math.abs(R.x - p.x) < 1.3 && Math.abs(R.z - p.z) < 1.3 && Math.hypot(R.x - p.x, R.z - p.z) < 1.2) { hidden = true; break; } if (hidden) break; }
  const ch = chunkAt(p.x, p.z), night = nightW > .5, want = Math.min(16, (night ? 10 : 4) + (ch && ch.biome === 'town' ? 3 : 0) + Math.floor(G.t / CYC));
  eventTick(dt); watchTick(dt);
  S.spawnT -= dt;
  if (zs.length < want && S.spawnT <= 0) {
    S.spawnT = night ? 1.5 : 4;
    const a = RND() * 6.28, d = 24 + RND() * 10, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
    let safe = !houseAt(x, z); for (const f of flames) if (Math.hypot(f.x - x, f.z - z) < 10) safe = false;
    if (safe && !blockedAt(x, z, .5)) spawnZombie(x, z);
  }
  S.plT = (S.plT || 0) - dt;
  if (S.plT <= 0) { S.plT = 1; G.found = G.found || {}; G.guard = G.guard || {};
    for (const c2 of chunks.values()) for (const h of c2.houses) { if (!h.spec) continue; const d = Math.hypot(h.x - p.x, h.z - p.z);
      if (d < 34 && !G.guard[h.id]) { G.guard[h.id] = 1; const [a, b] = SPEC[h.spec].z, n = pick(a, b) + (nightW > .5 ? 2 : 0); for (let i = 0; i < n; i++) { const dd = h.doors[i % h.doors.length], ang = RND() * 6.28, rr = 1 + RND() * 3; const x = (i % 2 && h.rooms[i % h.rooms.length]) ? h.rooms[i % h.rooms.length].x : dd.ox + Math.sin(ang) * rr, z = (i % 2 && h.rooms[i % h.rooms.length]) ? h.rooms[i % h.rooms.length].z : dd.oz + Math.cos(ang) * rr; if (!blockedAt(x, z, .4)) spawnZombie(x, z, 'idle'); } }
      if (d < 13 && !G.found[h.id]) { G.found[h.id] = 1; gainXP(15, h.x, h.z); toast('Hai scoperto: ' + SPEC[h.spec].n, SPEC[h.spec].col); SFX.levelup(); } } }
  let chasing = 0, sus = 0;
  const litNear = nearFire && night;
  for (let i = zs.length - 1; i >= 0; i--) {
    const z = zs[i], dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz);
    if (d > 55 && !z.horde && !z.guard) { killZombie(z, false); continue; }
    let range = (night ? 7.5 : 12.5) * (S.sneak ? .55 : 1) * (z.state === 'chase' ? 1.6 : 1) * (litNear ? 1.6 : 1) * (z.T && z.state !== 'chase' ? z.T.sight || 1 : 1);
    if (hidden && !(z.state === 'chase' && d < 2.5)) range = 0;
    const zh = houseAt(z.x, z.z); if (zh !== inH && d > 2.5 && z.state !== 'chase') range = 0;
    const seen = d < range && (Math.abs(angDiff(Math.atan2(dx, dz), z.rot)) < 1.05 || d < 2 || z.state === 'chase');
    if (seen) { if (z.state !== 'chase' && z.T && z.T.scream) { z.scream = 1.6; SFX.scream(d, panOf(z)); let nC = 0; for (const o of zs) if (o !== z && Math.hypot(o.x - z.x, o.z - z.z) < 30) { o.state = 'chase'; o.tx = p.x; o.tz = p.z; o.last = G.t; nC++; } toast('Un urlatore ha chiamato ' + nC + ' zombie!', '#ff6a5a'); }
      if (z.state !== 'chase') { floater(z.x, 2.6, z.z, '!', '#ff6a5a'); noise(z.x, z.z, 6, false); if (d > 5 && RND() < .5) { z.scream = 1.4; SFX.scream(d, panOf(z)); } else SFX.groan(d, panOf(z)); } z.state = 'chase'; z.tx = p.x; z.tz = p.z; z.last = G.t; }
    z.d = d; if (z.scream > 0) z.scream -= dt;
    else if (z.state === 'chase' && G.t - z.last > 3.5) z.state = 'inv';
    let ax = 0, az = 0, sp = 0;
    if (z.state === 'chase' || z.state === 'inv') {
      const [tx, tz] = navPoint(z, z.tx, z.tz), vx = tx - z.x, vz = tz - z.z, td = Math.hypot(vx, vz), real = Math.hypot(z.tx - z.x, z.tz - z.z);
      if (z.state === 'inv' && real < 1.2) { z.state = 'look'; z.look = 3; }
      else if (td > .05) { ax = vx / td; az = vz / td; sp = z.state === 'chase' ? (night ? 4.3 : 3.6) : 2.5; }
    } else if (z.state === 'look' || z.state === 'idle') { z.look -= dt; z.rot += Math.sin(G.t * 1.3 + i) * dt * .8; if (z.state === 'look' && z.look <= 0) z.state = 'wander'; }
    else { if (RND() < dt * .4) z.wa += (RND() - .5) * 2; ax = Math.sin(z.wa); az = Math.cos(z.wa); sp = 1.1; }
    for (const f of flames) { const fx = z.x - f.x, fz = z.z - f.z, fd = Math.hypot(fx, fz); if (fd < 7.5 && fd > .01) { ax += fx / fd * 2.5; az += fz / fd * 2.5; sp = Math.max(sp, 2.5); } }
    for (const o of zs) if (o !== z) { const ox = z.x - o.x, oz2 = z.z - o.z, od = Math.hypot(ox, oz2); if (od < .9 && od > .01) { z.x += ox / od * (.9 - od) * .5; z.z += oz2 / od * (.9 - od) * .5; } }
    if (z.state !== 'chase' && npcs.length) { let tn = null, td = 7; for (const q of npcs) { const qd = Math.hypot(q.x - z.x, q.z - z.z); if (qd < td) { td = qd; tn = q; } } if (tn) { ax = (tn.x - z.x) / (td || 1); az = (tn.z - z.z) / (td || 1); sp = 3; if (td < 1.4) { z.atkN = (z.atkN || 0) + dt; if (z.atkN > .8) { z.atkN = 0; npcHit(tn, 8, false); } } } }
    const am = Math.hypot(ax, az);
    if (z.scream > 0) { sp = 0; z.rot += angDiff(Math.atan2(dx, dz), z.rot) * Math.min(1, dt * 6); }
    if (z.state === 'chase' && d < 1.05) { sp = 0; z.rot += angDiff(Math.atan2(dx, dz), z.rot) * Math.min(1, dt * 10); }
    if (am > .01 && sp > 0) { ax /= am; az /= am; z.x += ax * sp * z.sp * dt; z.z += az * sp * z.sp * dt; z.rot += angDiff(Math.atan2(ax, az), z.rot) * Math.min(1, dt * 8); z.ph += dt * sp * 2.4; }
    { const px = z.x - p.x, pz = z.z - p.z, pd = Math.hypot(px, pz); if (pd < .9 && pd > .001) { z.x = p.x + px / pd * .9; z.z = p.z + pz / pd * .9; } }
    for (const q of npcs) { const qx = z.x - q.x, qz = z.z - q.z, qd = Math.hypot(qx, qz); if (qd < .85 && qd > .001) { z.x = q.x + qx / qd * .85; z.z = q.z + qz / qd * .85; } }
    const hb = collide(z, .38, true);
    if (hb && z.state === 'chase' && hb.hp < 900) { hb.hp -= dt * 15 * (z.T ? z.T.bd : 1); if (hb.hp <= 0) { removeBuild(hb); toast(PIECES[hb.k].n + ' distrutto!', '#ff6a5a'); } }
    if (z.state === 'chase' && d < 1.35) { z.atk += dt; if (z.atk > .75) { z.atk = 0; if (Math.hypot(p.x - z.x, p.z - z.z) < 1.7) { const dmg = Math.round((night ? 12 : 9) * takenMul() * (z.T ? z.T.dmg : 1)); p.hp -= dmg; S.hurt = .3; SFX.hurt(); floater(p.x, 2.2, p.z, '-' + dmg, '#ff6a5a'); cancelSearch(); } } } else z.atk = 0;
    if (z.state === 'chase') chasing++; else if (z.state === 'inv' || z.state === 'look') sus++;
    z.hit -= dt;
  }
  updateNpcs(dt, night, hidden);
  if (npcs.some(n => n.hostile && n.d < 20)) chasing++;
  S.grT = (S.grT || 0) - dt; if (S.grT <= 0) { S.grT = 2 + RND() * 3; let nz = null, nd = 99; for (const z of zs) { const d = Math.hypot(z.x - p.x, z.z - p.z); if (d < nd) { nd = d; nz = z; } } if (nz) SFX.groan(nd, panOf(nz)); }
  let fd = 99; for (const f of flames) fd = Math.min(fd, Math.hypot(f.x - p.x, f.z - p.z)); SFX.fire(fd);
  SFX.update(dt, nightW, chasing > 0, p.hp);
  if (chasing) setStealth('Ti hanno visto!', 'bad'); else if (hidden) setStealth('Nascosto', 'ok'); else if (sus) setStealth('Sospetto…', 'warn'); else setStealth(S.sneak ? 'Furtivo' : 'Visibile', S.sneak ? 'ok' : '');
  if (p.hp <= 0) die();
  for (let i = rings.length - 1; i >= 0; i--) { const R = rings[i]; R.t += dt * 1.6; const s = Math.max(.01, R.r * R.t); R.m.scale.set(s, s, 1); R.m.material.opacity = .55 * (1 - R.t); if (R.t >= 1) { scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); rings.splice(i, 1); } }
  if (S.build) updateGhost();
  S.ctx = S.build ? null : context();
  S.saveT -= dt; if (S.saveT <= 0) { S.saveT = 8; save(); }
  updateChunks();
}
function die() {
  S.dead = true; S.paused = true; cancelSearch(); stopBuild();
  if (G.mode !== 'estrema') {
    const items = [...G.inv, ...Object.values(G.eq)].filter(x => x); const id = 'zaino' + (G.cid = (G.cid || 0) + 1); G.cont[id] = items; G.inv = Array(4).fill(null); for (const k in G.eq) G.eq[k] = null;
    (G.ev = G.ev || []).push({ id, kind: 'start', x: G.p.x, z: G.p.z, t0: G.t, reward: 1, bag: 1 }); G.p.dead = 1; save();
    $('dsum').textContent = `Il tuo zaino è rimasto dove sei caduto, segnato sulla mappa. Rinasci ${builds.some(b => b.k === 'letto') ? 'nel tuo letto' : 'al punto di partenza'}.`; $('bAgain').textContent = 'Rinasci';
  } else { try { localStorage.removeItem(SAVE); } catch (_) {} $('bAgain').textContent = 'Nuovo mondo'; }
  $('dsum').textContent = `Sei sopravvissuto fino al giorno ${Math.floor(G.t / CYC) + 1}, hai frugato ${G.loots} posti e abbattuto ${G.kills} zombie.`;
  if (hero.kind === 'mx') { playA(hero, 'die', .2, true); setTimeout(() => { if (S.dead) $('dead').hidden = false; }, 2600); } else $('dead').hidden = false;
}

/* ================= DISEGNO ================= */
function light(t) {
  const ph = G.t % CYC;
  const duskW = sstep(230, 285, ph) * (1 - sstep(295, 340, ph)) + sstep(440, 458, ph) * (1 - sstep(462, 480, ph));
  const A = PAL.day, B = PAL.dusk, C = PAL.night;
  cBg.copy(A.bg).lerp(B.bg, duskW).lerp(C.bg, nightW); cSky.copy(A.sky).lerp(B.sky, duskW).lerp(C.sky, nightW); cGr.copy(A.gr).lerp(B.gr, duskW).lerp(C.gr, nightW); cSun.copy(A.sun).lerp(B.sun, duskW).lerp(C.sun, nightW);
  scene.background = cBg; scene.fog.color.copy(cBg).convertSRGBToLinear(); scene.fog.near = lerp(26, 12, nightW); scene.fog.far = lerp(64, 40, nightW);
  hemi.color.copy(cSky); hemi.groundColor.copy(cGr); hemi.intensity = lerp(lerp(A.hi, B.hi, duskW), C.hi, nightW);
  sun.color.copy(cSun); sun.intensity = lerp(lerp(A.si, B.si, duskW), C.si, nightW); ren.toneMappingExposure = lerp(lerp(A.exp, B.exp, duskW), C.exp, nightW);
  const p = G.p, sa = ph / CYC * 6.28, sh = lerp(26, 12, duskW);
  sun.position.set(p.x - 16 + Math.sin(sa) * 6, nightW > .5 ? 22 : sh, p.z - 8 + Math.cos(sa) * 4); sun.target.position.set(p.x, 0, p.z);
  torch.intensity = nightW * 2.8; torch.position.set(p.x, 1.7, p.z); torch.target.position.set(p.x + Math.sin(p.rot) * 7, 0, p.z + Math.cos(p.rot) * 7);
  const near = flames.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
  fireLights.forEach((l, i) => { const f = near[i]; if (f && Math.hypot(f.x - p.x, f.z - p.z) < 40) { l.position.set(f.x, 1.3, f.z); l.intensity = (1.4 + nightW * 2.4) * (.85 + Math.sin(t * 13 + i) * .08 + Math.sin(t * 7.3 + i * 2) * .07); } else l.intensity = 0; });
  for (const f of flames) f.fl.forEach(m => { const u = m.userData, sp = u.smoke ? .35 : 1.4, l = ((t * sp + u.ph) % 1 + 1) % 1;
    if (u.smoke) { m.position.set(f.x + u.ox + Math.sin(t + u.ph * 9) * .3 * l, 1.2 + l * 2.6, f.z + u.oz); m.scale.setScalar(.5 + l * 1.4); m.material.opacity = (1 - l) * .35 * Math.min(1, l * 4); }
    else { m.position.set(f.x + u.ox * (1 - l), .35 + l * 1.25, f.z + u.oz * (1 - l)); m.scale.setScalar((1 - l * .75) * .75); m.material.opacity = Math.min(1, (1 - l) * 1.6); m.material.color.setRGB(1, 1 - l * .45, 1 - l * .9); } });
}
let camYaw = .75;
function animate(dt, t) {
  const p = G.p;
  hero.g.position.set(p.x, 0, p.z); hero.g.rotation.y = lerpAngle(hero.g.rotation.y, p.rot, Math.min(1, dt * 14));
  const mv = !S.paused && (Math.hypot(S.joy.x, S.joy.y) > .15 || S.keys.w || S.keys.a || S.keys.s || S.keys.d), sw = Math.sin(S.walk) * .6;
  if (hero.kind === 'mx') {
    if (!S.dead) {
      if (S.swing !== hero.sid) { hero.sid = S.swing; const an = !weapon() && hero.acts.punch ? 'punch' : 'attack'; playA(hero, an, .08, true, true); if (hero.acts[an]) hero.acts[an].timeScale = TOON ? 1.8 : 2.4; }
      else if ((hero.cur !== 'attack' && hero.cur !== 'punch') || !hero.acts[hero.cur].isRunning()) { let an = S.search ? 'pick' : mv ? (S.sneak ? 'sneak' : (S.jm || 1) > .7 ? 'run' : 'walk') : 'idle'; const gw = weapon(); if (gw && gw.gun && hero.acts[an + '_gun'] && an !== 'sneak') an += '_gun'; playA(hero, an, .2); }
    }
    hero.mixer.update(dt);
  } else {
    hero.legs[0].rotation.x = mv ? sw : 0; hero.legs[1].rotation.x = mv ? -sw : 0;
    hero.body.position.y = S.sneak ? -.25 : 0; hero.body.rotation.x = S.sneak ? .35 : 0;
    const swing = S.sw > 0 ? Math.sin((1 - S.sw / .3) * PI) : 0, srch = S.search ? Math.sin(t * 10) * .4 : 0;
    hero.arms[0].rotation.x = -.5 - swing * 1.6 + (mv ? -sw * .4 : 0) + srch; hero.arms[1].rotation.x = (mv ? sw * .5 : .1) - srch;
  }
  hero.g.visible = !(S.hurt > 0 && Math.sin(t * 40) > .6);
  animNpcs(dt);
  for (let i = corpses.length - 1; i >= 0; i--) { const c = corpses[i]; c.t -= dt; if (c.z.m.mixer) c.z.m.mixer.update(dt); if (c.t <= 0 || (c.t < 110 && G.cont[c.c.id] && !G.cont[c.c.id].some(x => x) && Math.hypot(c.z.x - G.p.x, c.z.z - G.p.z) > 3)) { delete G.cont[c.c.id]; c.t = Math.min(c.t, .6); } if (c.t < .6) c.z.m.g.position.y = -(.6 - c.t) * 1.5; if (c.t <= 0) { scene.remove(c.z.m.g); corpses.splice(i, 1); } }
  for (const z of zs) {
    if (z.m.kind === 'mx') {
      z.m.g.position.set(z.x, 0, z.z); z.m.g.rotation.y = z.rot;
      const st = z.scream > 0 ? 'scream' : z.state === 'chase' ? (z.d < 1.6 ? 'attack' : 'run') : (z.state === 'inv' || z.state === 'wander') ? 'walk' : 'idle';
      playA(z.m, st, .25);
      if ((z.d || 0) < 40) z.m.mixer.update(dt * (z.sp || 1));
      const ic = z.state === 'chase' ? '!' : (z.state === 'inv' || z.state === 'look') ? '?' : '';
      if (ic !== z.ic || (z.tag && !z.icon.textContent)) { z.ic = ic; z.icon.textContent = (z.tag ? z.tag + ' ' : '') + ic; z.icon.style.color = ic === '!' ? '#ff6a5a' : '#f0c14a'; }
      if (ic) { const [x, y, vis] = toScreen(z.x, 2.3, z.z); z.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; z.icon.style.display = vis ? '' : 'none'; }
      continue;
    }
    z.m.g.position.set(z.x, 0, z.z); z.m.g.rotation.y = z.rot;
    const s = Math.sin(z.ph) * .5; z.m.legs[0].rotation.x = s; z.m.legs[1].rotation.x = -s;
    z.m.arms[0].rotation.x = -1.45 + Math.sin(z.ph + 1) * .15; z.m.arms[1].rotation.x = -1.45 + Math.sin(z.ph + 2.5) * .15;
    z.m.body.rotation.z = Math.sin(z.ph * .5) * .06; z.m.body.position.y = z.hit > 0 ? .15 : 0;
    const ic = z.state === 'chase' ? '!' : (z.state === 'inv' || z.state === 'look') ? '?' : '';
    if (ic !== z.ic) { z.ic = ic; z.icon.textContent = ic; z.icon.style.color = ic === '!' ? '#ff6a5a' : '#f0c14a'; }
    if (ic) { const [x, y, vis] = toScreen(z.x, 2.5, z.z); z.icon.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; z.icon.style.display = vis ? '' : 'none'; }
  }
  if (!S.dead) combatFx(dt);
  for (let i = fls.length - 1; i >= 0; i--) { const f = fls[i]; f.t -= dt; f.y += dt * .9; const [x, y] = toScreen(f.x, f.y, f.z); f.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; f.e.style.opacity = Math.min(1, f.t * 1.5); if (f.t <= 0) { f.e.remove(); fls.splice(i, 1); } }
  camYaw = lerpAngle(camYaw, S.yaw, Math.min(1, dt * 12));
  const el = S.inside ? 1.05 : .95, r = (innerWidth < innerHeight ? 19 : 17) * (S.inside ? .85 : 1) * (S.zoom || 1) * (S.zoomSet || 1);
  cam.position.set(p.x + Math.sin(camYaw) * Math.cos(el) * r, Math.sin(el) * r, p.z + Math.cos(camYaw) * Math.cos(el) * r); cam.lookAt(p.x, .8, p.z);
}
const mctx = $('map').getContext('2d');
function drawMap() {
  const W = 224, sc = 3, p = G.p, c = mctx; c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.clip();
  c.fillStyle = '#1d2316'; c.fillRect(0, 0, W, W);
  c.translate(W / 2, W / 2); c.rotate(camYaw); c.scale(sc, sc); c.translate(-p.x, -p.z);
  const BC = { forest: '#2f4020', field: '#55602c', town: '#5a5c46', lake: '#4a5a2c' };
  for (const ch of chunks.values()) {
    c.fillStyle = BC[ch.biome]; c.fillRect(ch.ox - CS / 2, ch.oz - CS / 2, CS + .5, CS + .5);
    c.fillStyle = '#2e2d2a'; if (roadX(ch.cx, ch.cz)) c.fillRect(ch.ox - CS / 2, ch.oz - 3, CS + .5, 6); if (roadZ(ch.cx, ch.cz)) c.fillRect(ch.ox - 3, ch.oz - CS / 2, 6, CS + .5);
    if (ch.water) { c.fillStyle = '#3f7d8c'; c.beginPath(); c.arc(ch.water.x, ch.water.z, ch.water.r, 0, 7); c.fill(); }
    for (const h of ch.houses) { const left = ch.conts.some(k => k.id.startsWith(h.id + '/') && !G.cont[k.id]); c.fillStyle = h.spec ? (left ? SPEC[h.spec].col : '#7a7a70') : left ? '#e2662b' : '#6a6a62'; c.fillRect(h.x - h.hw, h.z - h.hd, h.hw * 2, h.hd * 2); }
    for (const k of ch.conts) if (k.car || k.k === 'crate') { c.fillStyle = G.cont[k.id] ? '#6a6a62' : '#e9b34a'; c.fillRect(k.x - 1.5, k.z - 1.5, 3, 3); }
  }
  c.fillStyle = '#8a6232'; for (const b of builds) c.fillRect(b.x - 1, b.z - 1, 2, 2);
  for (const n of npcs) { c.fillStyle = n.hostile || n.stealing ? '#ff4a3a' : n.follow ? '#9fd67a' : n.type === 'bandit' && n.alert ? '#ffb48a' : '#7ab8ff'; c.beginPath(); c.arc(n.x, n.z, 1.4, 0, 7); c.fill(); }
  for (const z of zs) if (Math.hypot(z.x - p.x, z.z - p.z) < 22) { c.fillStyle = z.state === 'chase' ? '#ff4a3a' : '#a33'; c.beginPath(); c.arc(z.x, z.z, 1, 0, 7); c.fill(); }
  c.restore();
  c.font = '800 13px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
  for (const ch of chunks.values()) for (const h of ch.houses) if (h.spec) {
    const dx = h.x - p.x, dz = h.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12; if (m > lim) { mx *= lim / m; my *= lim / m; }
    const sp = SPEC[h.spec]; c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.arc(W / 2 + mx, W / 2 + my, 9, 0, 7); c.fill(); c.strokeStyle = sp.col; c.lineWidth = 2; c.stroke(); c.fillStyle = sp.col; c.fillText(sp.ic, W / 2 + mx, W / 2 + my + 1);
  }
  for (const mk of G.marks || []) { const dx = mk.x - p.x, dz = mk.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12, out = m > lim; if (out) { mx *= lim / m; my *= lim / m; } c.fillStyle = '#6ad0ff'; c.beginPath(); c.arc(W / 2 + mx, W / 2 + my, 9, 0, 7); c.fill(); c.fillStyle = '#05202c'; c.fillText(mk.n, W / 2 + mx, W / 2 + my + 1); if (out) { c.fillStyle = '#fff'; c.font = '700 10px system-ui'; c.fillText(Math.round(Math.hypot(dx, dz)) + 'm', W / 2 + mx * .78, W / 2 + my * .78); c.font = '800 13px system-ui,sans-serif'; } }
  for (const ev of G.ev || []) { if (ev.kind === 'start' || (G.cont[ev.id] && !G.cont[ev.id].some(x => x))) continue; const dx = ev.x - p.x, dz = ev.z - p.z; let mx = (dx * cy - dz * sy) * sc, my = (dx * sy + dz * cy) * sc; const m = Math.hypot(mx, my), lim = W / 2 - 12; if (m > lim) { mx *= lim / m; my *= lim / m; } const pulse = 9 + Math.sin(performance.now() / 200) * 2; c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.arc(W / 2 + mx, W / 2 + my, pulse, 0, 7); c.fill(); c.strokeStyle = '#ff5a4a'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#ffd36a'; c.fillText(ev.kind === 'drop' ? '▼' : '✈', W / 2 + mx, W / 2 + my + 1); }
  c.save(); c.translate(W / 2, W / 2); c.rotate(PI - p.rot + camYaw); c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(0, 3); c.lineTo(-6, 6); c.closePath(); c.fill(); c.restore();
}
const resize = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 50 : 38; cam.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; const t = now / 1000;
  if (G && !S.paused) step(dt);
  if (G) {
    light(t); animate(dt, t); renderPreview(dt);
    S.uiT -= dt; if (S.uiT <= 0) { S.uiT = .2; bars(); hotbar(); if (S.ctx) { const k = S.ctx.k; if (bA.dataset.k !== k) { bA.dataset.k = k; bA.innerHTML = `<em>${CTXI[k]}</em><small>${LABEL[k]}</small>`; bA.classList.toggle('off', k === 'none'); } }
      const wid = G.eq.mano ? G.eq.mano.id : 'pugni', am = weapon() && weapon().gun ? count('munizioni') : -1, sig = wid + '|' + am; if (bK.dataset.s !== sig) { bK.dataset.s = sig; bK.innerHTML = (wid === 'pugni' ? '<em>👊</em>' : ico(wid)) + (am >= 0 ? `<b class="ammo${am ? '' : ' no'}">${am}</b>` : ''); } }
    S.mapT -= dt; if (S.mapT <= 0) { S.mapT = .3; drawMap(); }
    ren.render(scene, cam);
  }
  requestAnimationFrame(loop);
}

/* ================= AVVIO ================= */
function clearWorld() {
  for (const [k, ch] of chunks) dropChunk(k, ch);
  while (zs.length) killZombie(zs[0], false); while (builds.length) removeBuild(builds[0]);
  fls.forEach(f => f.e.remove()); fls.length = 0; S.inside = null; for (const k in evObjs) { scene.remove(evObjs[k].g); delete evObjs[k]; } S.horde = null; const he = $('horde'); if (he) he.hidden = true;
  while (corpses.length) scene.remove(corpses.pop().z.m.g);
  while (npcs.length) removeNpc(npcs[0]);
}
function begin(g) {
  clearWorld(); G = g; fitInv(); S.dead = false; S.search = null; S.sneak = false; $('bSneak').setAttribute('aria-pressed', 'false');
  G.eq.polso = G.eq.polso || null; G.npcGone = G.npcGone || {}; G.followers = G.followers || []; G.xp = G.xp || 0; G.lvl = G.lvl || 0; G.sk = G.sk || {}; if (!G.seen) { G.seen = {}; for (const s2 of [...G.inv, ...Object.values(G.eq)]) if (s2) G.seen[s2.id] = 1; }
  refreshHero(); for (const b of G.builds.slice()) addBuild(b); syncBuilds();
  for (const f of G.followers) spawnNpc(Object.assign({}, f, { x: G.p.x - 1.5 - RND(), z: G.p.z - 1.5 - RND(), follow: true, chunk: 'follow' }));
  updateChunks(); bars(); xpBar(); hotSig = ''; hotbar(); drawMap(); applySettings();
  $('start').hidden = true; $('dead').hidden = true; S.paused = false;
  S.wOn = null; G.marks = G.marks || []; G.mode = G.mode || 'normale';
  toast(G.t < 40 ? (G.mode === 'estrema' ? 'Modalità estrema: niente aiuti, se muori perdi il mondo.' : 'C\'è una cassa qui vicino. Aprila.') : 'Giorno ' + (Math.floor(G.t / CYC) + 1) + '.');
  save();
}
$('bNew').onclick = () => begin(newG('normale'));
$('bExt').onclick = () => begin(newG('estrema'));
$('mapw').onclick = () => markMenu();
$('bCont').onclick = () => { const s = loadSave(); begin(s || newG()); };
$('bAgain').onclick = () => {
  if (G && G.mode !== 'estrema' && G.p.dead) { const bed = builds.find(b => b.k === 'letto'); G.p.dead = 0; G.p.x = bed ? bed.x + 1 : 6; G.p.z = bed ? bed.z + 1 : 6; G.p.hp = 70; G.p.hun = Math.max(G.p.hun, 50); G.p.thi = Math.max(G.p.thi, 50); while (zs.length) killZombie(zs[0], false); begin(G); return; }
  begin(newG(G ? G.mode : 'normale'));
};
const sv = loadSave();
if (sv) { $('bCont').hidden = false; $('bNew').classList.add('alt'); $('startNote').textContent = `Partita salvata: giorno ${Math.floor(sv.t / CYC) + 1}`; }
$('bNew').disabled = $('bCont').disabled = $('bExt').disabled = true;
loadAssets(f => { $('loadMsg').textContent = 'Carico i modelli… ' + Math.round(f * 100) + '%'; }).then(() => { $('load').remove(); $('bNew').disabled = $('bCont').disabled = $('bExt').disabled = false; });
window.ZM = { watchOn, markMenu, die, spawnEvent, ZT, biomeOf, attack, pickTarget, updateChunks, SPEC, gainXP, openSkills, addBuild, syncBuilds, npcs, spawnNpc, openDialog, betray, refreshHero: () => refreshHero(), tick: (dt, n) => { for (let i = 0; i < n; i++) { if (!S.paused) step(dt); light(0); animate(dt, i * dt); } }, spawnZombie, get G() { return G; }, get hero() { return hero; }, ASSETS, S, zs, builds, chunks, act, context, step, openPanel, houseAt, addItem };
requestAnimationFrame(loop);
}
