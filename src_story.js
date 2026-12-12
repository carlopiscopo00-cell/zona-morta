
/* ================= MODALITÀ, SALVATAGGI SEPARATI ================= */
const MODES = { storia: 'Storia', libera: 'Mondo libero', estrema: 'Una sola vita' };
const saveKey = m => SAVE + '_' + (m || 'libera');
function loadMode(m) { try { const s = JSON.parse(localStorage.getItem(saveKey(m))); if (s && s.v === 2 && s.cyc !== CYC) { const k = CYC / (s.cyc || 480); s.t = (s.t || 0) * k; for (const o of [s.taken || {}, s.contT || {}]) for (const q in o) if (typeof o[q] === 'number') o[q] *= k; s.cyc = CYC; } return s && s.v === 2 ? s : null; } catch (_) { return null; } }
// vecchio salvataggio unico → diventa "Mondo libero" (o "Una sola vita")
(() => { try { const old = localStorage.getItem(SAVE); if (old) { const s = JSON.parse(old); const m = s.mode === 'estrema' ? 'estrema' : 'libera'; s.mode = m; if (!localStorage.getItem(saveKey(m))) localStorage.setItem(saveKey(m), JSON.stringify(s)); localStorage.removeItem(SAVE); } } catch (_) {} })();
function refreshStart() {
  for (const m of Object.keys(MODES)) { const sv = loadMode(m), b = $('c_' + m), n = $('n_' + m); if (b) { b.hidden = !sv; if (sv) b.textContent = 'Continua · giorno ' + (Math.floor(sv.t / CYC) + 1); } if (n) { n.textContent = sv ? 'Ricomincia' : 'Nuova partita'; n.dataset.arm = ''; } }
}
function newMode(m) {
  const n = $('n_' + m);
  if (loadMode(m) && n.dataset.arm !== '1') { n.dataset.arm = '1'; n.textContent = 'Tocca di nuovo: perdi la partita salvata'; setTimeout(() => { if (n.dataset.arm === '1') refreshStart(); }, 3500); return; }
  begin(newG(m));
}

/* ================= LIBRI DI SOPRAVVIVENZA ================= */
const BOOKS = {
  patente: { n: 'La patente', d: 'Sai mettere in moto un\'auto con i cavi, se ha ruote, batteria e benzina.', hint: 'Officine, distributori, cruscotti delle auto' },
  scasso: { n: 'Scassinare per principianti', d: 'Apri casseforti e armadietti chiusi a chiave: dentro c\'è il doppio.', hint: 'Polizia, banditi' },
  soccorso: { n: 'Primo soccorso', d: 'Bende e kit medici curano il doppio.', hint: 'Farmacie, chiesette' },
  trappole: { n: 'Trappole fai da te', d: 'Sblocca la trappola a punte e l\'allarme di lattine (scheda Base).', hint: 'Ferramenta, campeggi' },
  caccia: { n: 'Il manuale del cacciatore', d: 'Gli animali ti notano molto meno e li vedi sulla mappa.', hint: 'Campeggi, librerie' },
  cucina: { n: 'La cucina della nonna', d: 'Sblocca lo stufato: si cucina vicino al fuoco.', hint: 'Fattorie, credenze, librerie' },
  orto: { n: 'Orto sul balcone', d: 'Sblocca l\'orto: ogni giorno ti dà bacche.', hint: 'Fattorie, frutteti' },
  pesca: { n: 'Pesca per tutti', d: 'Sblocca la canna da pesca: peschi nei laghi.', hint: 'Barche sul lago, librerie' },
  fabbro: { n: 'Il fabbro', d: 'Al banco forgi katana, elmetti e giubbotti di metallo.', hint: 'Bunker, depositi militari' },
  furtivo: { n: 'L\'arte di non farsi notare', d: 'Accucciato vai più veloce e gli attacchi alle spalle fanno più male.', hint: 'Raro: ovunque' }
};
const BOOKLOOT = { cv: [['cucina', .03], ['orto', .02], ['pesca', .02]], cg: [['patente', .03], ['trappole', .03], ['caccia', .03], ['furtivo', .02]], cr: [['soccorso', .06], ['scasso', .04], ['fabbro', .015]], garage: [['patente', .06]], benzina: [['patente', .05]], auto: [['patente', .015]], polizia: [['scasso', .14]], bandit: [['scasso', .06]], farmacia: [['soccorso', .12]], chiesa: [['soccorso', .1]], ferramenta: [['trappole', .12]], campeggio: [['trappole', .08], ['caccia', .08]], fattoria: [['orto', .12], ['cucina', .1]], frutteto: [['orto', .08]], credenza: [['cucina', .02]], libreria: [['cucina', .03], ['furtivo', .02], ['caccia', .02], ['orto', .02], ['pesca', .02], ['scasso', .01]], barca: [['pesca', .3]], motel: [['furtivo', .04]], militare: [['furtivo', .05], ['fabbro', .03]], bunker: [['fabbro', .1]], comodino: [['furtivo', .01]] };
const hasBook = k => !!(G && G.books && G.books[k]);
function learnBook(k) {
  G.books = G.books || {}; if (G.books[k]) { toast('Questo libro l\'hai già letto: lo usi per accendere il fuoco', '#c9c0aa'); return; }
  G.books[k] = G.t; SFX.levelup(); gainXP(15, G.p.x, G.p.z); hotSig = '';
  sysDlg('📕 ' + BOOKS[k].n, 'Libro di sopravvivenza · ' + Object.keys(G.books).length + '/10', 'Hai imparato qualcosa di nuovo:\n' + BOOKS[k].d, [['Ottimo', dlgClose]]);
  save();
}
function bookDrops(k, out) { if (!G) return; for (const [b, p] of BOOKLOOT[k] || []) if (!hasBook(b) && !out.some(s => s.id === 'libro_' + b) && RND() < p) out.push({ id: 'libro_' + b, n: 1 }); }
// casseforti e armadietti chiusi a chiave
const LOCKK = { cr: .15, armadio: .1, comodino: .08, credenza: .06, polizia: .35, militare: .25, garage: .08, motel: .1 };
const isLocked = c => LOCKK[c.k] && !c.car && ((strHash(String(c.id)) % 1000) / 1000) < LOCKK[c.k];

/* ================= STORIA: "FUORI DALLE MURA" =================
   Il copione è qui sotto: capitoli, obiettivi, battute e premi. Si può cambiare liberamente. */
const DEPOT = { cx: 4, cz: -22, x: 4 * 32 + 3, z: -22 * 32 + 2 };
const SF = () => (G.sf = G.sf || {});
const cntB = k => builds.filter(b => b.k === k).length;
const STORY = [
  { id: 'fuori', title: 'Capitolo 1 · Fuori dalle mura', intro: 'Ti hanno buttato fuori senza niente. Prima di tutto: restare vivi fino a domani.',
    obj: [
      { t: 'Bevi qualcosa', chk: () => SF().drink },
      { t: 'Accendi un falò (scheda Base)', chk: () => cntB('falo') > 0 },
      { t: 'Costruisci un banco da lavoro', chk: () => cntB('banco') > 0 },
      { t: 'Costruisci un letto', chk: () => cntB('letto') > 0 },
      { t: 'Sopravvivi alla prima notte', chk: () => Math.floor(G.t / CYC) >= 1 }],
    reward: { xp: 40, items: [['cibo', 2]] },
    outro: 'Tra le cose di Lia trovi un biglietto con la scrittura di Tommaso: "Di notte torna al cancello della Rocca. Devo parlarti. — T."' },
  { id: 'registro', title: 'Capitolo 2 · Il registro del Capo', intro: 'Tommaso vuole parlarti, ma solo col buio.',
    obj: [
      { t: 'Di notte, parla con Tommaso al cancello della Rocca', chk: () => SF().t2, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova le 3 pagine del registro', chk: () => (G.story.pages || []).length === 3 && G.story.pages.every(p => p.got), tgt: () => { const p = (G.story.pages || []).find(q => !q.got); return p ? [p.x, p.z] : null; }, cnt: () => (G.story.pages || []).filter(p => p.got).length + '/3' },
      { t: 'Riporta le pagine a Tommaso', chk: () => SF().t2b, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] }],
    reward: { xp: 70, items: [['libro_soccorso', 1], ['bende', 2]] },
    outro: 'Tommaso stringe le pagine: "Lo sapevo. Le tasse non servivano a nessuno, solo a lui. Ma da solo non posso fare niente. Mettiti in piedi, fatti una tua gente. Poi torniamo a parlarne."' },
  { id: 'gente', title: 'Capitolo 3 · La tua gente', intro: 'Per sfidare la Rocca ti serve una comunità tua.',
    obj: [
      { t: 'Recluta 2 compagni', chk: () => followers().length >= 2 || SF().recr2, cnt: () => Math.min(2, followers().length) + '/2' },
      { t: 'Costruisci 6 muri o porte', chk: () => cntB('muro') + cntB('porta') + cntB('murop') + cntB('finestra') + cntB('portaf') >= 6, cnt: () => Math.min(6, cntB('muro') + cntB('porta') + cntB('murop') + cntB('finestra') + cntB('portaf')) + '/6' },
      { t: 'Costruisci una cassa', chk: () => cntB('cassa') > 0 },
      { t: 'Costruisci 2 letti', chk: () => cntB('letto') >= 2, cnt: () => Math.min(2, cntB('letto')) + '/2' }],
    reward: { xp: 90, items: [['metallo', 4], ['chiodi', 10]] },
    outro: 'Un altro biglietto sotto un sasso, vicino al tuo falò: "Ho scoperto dove il Capo nasconde le scorte. Vieni al cancello. — T."' },
  { id: 'ruote', title: 'Capitolo 4 · Ruote', intro: 'Le scorte sono lontane. A piedi non ci arrivi.',
    obj: [
      { t: 'Parla con Tommaso al cancello', chk: () => SF().t4, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova il pickup sulla strada', chk: () => SF().carSeen, tgt: () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; } },
      { t: 'Riparalo: 4 ruote, batteria e benzina', chk: () => { const c = G.cars && G.cars.storia; return c && c.w >= 4 && c.bat && c.fuel > 0; }, cnt: () => { const c = G.cars && G.cars.storia; return c ? `${c.w}/4 · ${c.bat ? '🔋' : '—'} · ${Math.round(c.fuel)} L` : ''; } },
      { t: 'Mettilo in moto', chk: () => SF().drove }],
    reward: { xp: 90, items: [['tanica', 1]] },
    outro: 'Il motore tossisce e poi ruggisce. Sullo smartwatch compare il punto che ti ha segnato Tommaso: il deposito militare.' },
  { id: 'deposito', title: 'Capitolo 5 · Il deposito', intro: 'Il deposito è lontano verso nord. Tommaso dice che qualcosa lo sorveglia.',
    obj: [
      { t: 'Raggiungi il deposito militare', chk: () => SF().depot, tgt: () => [DEPOT.x, DEPOT.z] },
      { t: 'Sconfiggi il Colosso', chk: () => SF().boss, tgt: () => [DEPOT.x, DEPOT.z] },
      { t: 'Prendi le prove nel deposito', chk: () => SF().proof, tgt: () => [DEPOT.x, DEPOT.z + 4] }],
    reward: { xp: 150, items: [['medkit', 2]] },
    outro: 'Tra le casse trovi il registro completo: ogni scatoletta, ogni litro d\'acqua che il Capo ha tolto alla gente. E anche i nomi di chi ha cacciato. Il tuo è l\'ultimo.' },
  { id: 'ritorno', title: 'Capitolo 6 · Ritorno alla Rocca', intro: 'È ora di tornare a casa. Come, lo decidi tu.',
    obj: [{ t: 'Parla con il Capo al cancello della Rocca', chk: () => !!G.story.end, tgt: () => [ROCCA.gx, ROCCA.gz + 1] }],
    reward: { xp: 250, items: [] },
    outro: '' }
];
function storyOn() { return G && G.mode === 'storia' && G.story && !G.story.fin; }
function storyCh() { return storyOn() ? STORY[G.story.ch] : null; }
function storyStart() { G.story = G.story || { ch: 0, done: {} }; }
function storyTick() {
  if (!G || G.mode !== 'storia') return; storyStart(); const st = G.story; if (st.fin) return;
  const C = STORY[st.ch]; if (!C) return;
  if (!st.seen) { st.seen = C.id; if (G.intro && G.intro.done) toast('📖 ' + C.title + ': ' + C.intro, '#ffd36a'); }
  if (C.obj.every(o => o.chk())) {
    for (const [id, n] of C.reward.items) addItem(id, n); gainXP(C.reward.xp, G.p.x, G.p.z); SFX.levelup();
    const nx = STORY[st.ch + 1];
    const rc = recap(false); sysDlg('✔ ' + C.title, C.act1 ? 'Fine dell\'atto 1' : nx && nx.act !== C.act ? 'Fine dell\'atto ' + C.act : 'Capitolo completato', (C.outro ? C.outro + '\n\n' : '') + (rc ? rc + '\n\n' : '') + (nx ? 'Prossimo: ' + nx.title : ''), [['Continua', dlgClose]]);
    st.ch++; st.seen = null; if (!STORY[st.ch]) st.fin = true; save();
  }
}
function storyObj() { const C = storyCh(); if (!C) return null; return C.obj.find(o => !o.chk()); }
function storySig(sig) { const o = favorObj() || storyObj() || tutObj(); if (!o) return; const f = o.tgt || STORY_TGT[o.t]; if (!f) return; const t = o.tgt ? f() : (S.sgC && S.sgC.o === o && G.t - S.sgC.t < 1 ? S.sgC.v : (S.sgC = { o, t: G.t, v: f() }).v); if (t) sig.unshift({ x: t[0], z: t[1], k: 'quest', known: true, s: 'quest' }); }
/* primi minuti guidati (modalità libera ed estrema) */
const nearRes = (k, max = 70) => { const p = G.p; let b = null, bd = max; for (const ch of chunks.values()) for (const R of ch.res) { if (R.k !== k || !R.alive) continue; const d = Math.hypot(R.x - p.x, R.z - p.z); if (d < bd) { bd = d; b = [R.x, R.z]; } } return b; };
const nearCont = (max = 90) => { const p = G.p; let b = null, bd = max; for (const ch of chunks.values()) for (const c of ch.conts) { if (G.cont[c.id] || c.car || c.looted) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; b = [c.ix, c.iz]; } } return b; };
// segnalini per gli obiettivi della storia (missioni di Lia comprese)
const nearWater = () => { const p = G.p; let b = null, bd = 120; for (const ch of chunks.values()) { if (ch.water) { const d = Math.hypot(ch.water.x - p.x, ch.water.z - p.z); if (d < bd) { bd = d; b = [ch.water.x, ch.water.z]; } } for (const it of ch.ints) if (it.k === 'drink') { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < bd) { bd = d; b = [it.x, it.z]; } } } return b; };
const needRes = (c) => { for (const k in c) if (count(k) < c[k]) return k === 'legno' ? nearRes('tree') : k === 'pietra' ? nearRes('rock') : nearCont(); return null; };
const nearFriend = () => { const p = G.p; let b = null, bd = 90; for (const n of npcs) { if (n.follow || n.hostile || n.type === 'bandit' || n.lia || n.down || (n.id && /^rocca/.test(n.id))) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < bd) { bd = d; b = [n.x, n.z]; } } return b; };
const myFire = () => { const f = builds.find(b => b.k === 'falo'); return f ? [f.x, f.z] : null; };
const STORY_TGT = {
  'Bevi qualcosa': () => count('acqua') ? null : nearWater() || nearCont(),
  'Accendi un falò (scheda Base)': () => needRes(PIECES.falo.c),
  'Costruisci un banco da lavoro': () => needRes(PIECES.banco.c),
  'Costruisci un letto': () => needRes(PIECES.letto.c),
  'Sopravvivi alla prima notte': () => myFire(),
  'Recluta 2 compagni': () => nearFriend(),
  'Costruisci 6 muri o porte': () => needRes({ legno: 4, chiodi: 2 }),
  'Costruisci una cassa': () => needRes(PIECES.cassa.c),
  'Costruisci 2 letti': () => needRes(PIECES.letto.c),
  'Riparalo: 4 ruote, batteria e benzina': () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; },
  'Mettilo in moto': () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; }
};
const TUT = [
  { t: 'Apri lo zaino e mangia o bevi qualcosa', chk: () => G.tut.eat },
  { t: 'Entra in una casa e apri una cassa verde o rossa', chk: () => G.tut.f, tgt: () => nearCont() },
  { t: 'Raccogli 3 legno e 3 pietra', chk: () => (count('legno') >= 3 && count('pietra') >= 3) || G.tut.ax, cnt: () => Math.min(3, count('legno')) + Math.min(3, count('pietra')) + '/6', tgt: () => count('legno') < 3 ? nearRes('tree') : nearRes('rock') },
  { t: "Crea un'ascia: Zaino → Crea", chk: () => G.tut.ax || count('ascia') || (G.eq.mano && G.eq.mano.id === 'ascia') },
  { t: 'Accendi un falò per la notte: Zaino → Base', chk: () => builds.some(b => b.k === 'falo'), cnt: () => Math.min(5, count('legno')) + '/5 legno', tgt: () => count('legno') < 5 ? nearRes('tree') : null }
];
function tutAsk() { if (!G.tut || !G.tut.ask || G.tut.done || G.mode === 'storia' || DLG || S.cineL || (G.intro && !G.intro.done) || S.dead) return; G.tut.ask = 0;
  sysDlg('📖 Primi passi', 'Guida facoltativa', "Vuoi una guida veloce per i primi minuti? Ti indica cosa fare con 5 piccoli obiettivi. Se conosci già il gioco puoi saltarla.", [['✔ Sì, guidami', () => { dlgClose(); questLine(); }], ['Lo so già fare', () => { G.tut.done = 1; dlgClose(); save(); }]]); }
function tutObj() { if (!G.tut || G.tut.done || G.tut.ask || G.mode === 'storia') return null; while (G.tut.s < TUT.length && TUT[G.tut.s].chk()) { G.tut.s++; if (G.tut.s < TUT.length) { SFX.pickup && SFX.pickup(); toast('✔ Fatto! Prossimo obiettivo: ' + TUT[G.tut.s].t, '#9fe36a'); } } if (G.tut.s >= TUT.length) { G.tut.done = 1; SFX.levelup(); gainXP(30); sysDlg('✔ Sei pronto', 'Primi passi completati', 'Ora sai cavartela da solo. Esplora, trova un riparo sicuro e non farti sorprendere dalla notte.', [['Andiamo', () => dlgClose()]]); save(); return null; } const o = TUT[G.tut.s]; return { t: (G.tut.s + 1) + '/' + TUT.length + ' · ' + o.t, cnt: o.cnt, tgt: o.tgt && (() => (S.tgC && S.tgC.s === G.tut.s && G.t - S.tgC.t < 1 ? S.tgC.v : (S.tgC = { s: G.tut.s, t: G.t, v: o.tgt() }).v)) }; }
function questLine() { const e = $('quest'); if (!e) return; if (!e.qb) { e.qb = 1; e.style.pointerEvents = 'auto'; e.style.cursor = 'pointer'; e.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (!G || S.paused || DLG) return; SFX.click && SFX.click(); missionPanel(false); }); } stuckTick(); tutAsk(); const o = favorObj() || storyObj() || tutObj(); const txt = o ? '📖 ' + o.t + (o.cnt && o.cnt() ? ' (' + o.cnt() + ')' : '') + ' ›' : ''; if (e.textContent !== txt) e.textContent = txt; e.hidden = !txt; }
// pagine del registro: in tre luoghi diversi
function pickPages() {
  const want = ['elicottero', 'campeggio', 'antenna', 'chiesa', 'torre', 'pozzo'], got = [], used = {};
  const pcx = Math.round(ROCCA.x / CS), pcz = Math.round(ROCCA.z / CS);
  for (const k of want) { if (got.length >= 3) break; let best = null, bd = 1e9; for (let r = 3; r <= 22; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const P = poiAt(pcx + i, pcz + j); if (!P || P.k !== k || used[P.id]) continue; const d = Math.hypot(P.x - ROCCA.x, P.z - ROCCA.z); if (d < bd) { bd = d; best = P; } } if (best) break; } if (best) { used[best.id] = 1; got.push({ id: best.id, k, x: best.x, z: best.z, got: 0 }); } }
  G.story.pages = got; for (const p of got) { G.poi = G.poi || {}; if (G.poi[p.id] !== 'f') G.poi[p.id] = 'k'; }
}
const PAGES = ['"Razioni della settimana: 40 scatolette in magazzino. Distribuite: 12. Le altre: riserva personale."', '"Famiglia Rinaldi: non ha pagato. Cacciati. Scorte confiscate: 6 bottiglie, 9 scatolette, un fucile."', '"Accordo con i Corvi: ogni luna nuova, quattro bocche inutili in cambio di benzina e protezione. Nessuno deve saperlo."'];
function pageTick() {
  if (!storyOn() || !G.story.pages) return; const p = G.p;
  G.story.pages.forEach((pg, i) => { if (!pg.got && Math.hypot(pg.x - p.x, pg.z - p.z) < 7) { pg.got = 1; SFX.pickup(); gainXP(15, p.x, p.z); sysDlg('📜 Pagina del registro ' + G.story.pages.filter(q => q.got).length + '/3', 'Scritta a mano dal Capo', PAGES[i] || PAGES[0], [['Tienila', dlgClose]]); save(); } });
}
// Tommaso e il Capo parlano in base al capitolo
function guardTalk(n) {
  if (n.fac) return factionTalk(n);
  const C = storyCh(), sf = SF();
  if (n.id === 'roccaGuardia') {
    if (G.story && G.story.end) return dlgShow(n, G.story.end === 'rivolta' ? 'Capo, cosa ci serve oggi? Ho messo da parte qualcosa per te.' : 'Bentornato, cittadino. Ora le tasse le paghi anche tu, eh!', [{ t: '🔁 Scambiamo?', f: () => { n.inv = n.inv && n.inv.length ? n.inv : [{ id: 'munizioni', n: 6 }, { id: 'medkit', n: 1 }, { id: 'tanica', n: 1 }, { id: 'cibo', n: 3 }]; tradeMenu(n); } }, { t: 'Ciao', f: dlgClose }]);
    if (C && C.id === 'registro' && !sf.t2) {
      if (nightW < .4) return dlgShow(n, '(Sussurra) Non ora, ci guardano. Torna quando è buio.', [{ t: 'Ok', f: dlgClose }]);
      return dlgShow(n, 'Sei venuto, bene. Ascolta: il Capo tiene un registro di chi "vale" e chi no. Quelli che non valgono spariscono, e il giorno dopo i Corvi hanno benzina nuova. Ha strappato le pagine quando ha capito che lo sospettavo e le ha nascoste là fuori. Trovale.', [{ t: 'Le troverò', f: () => { sf.t2 = 1; pickPages(); dlgClose(); toast('📜 Ti ha segnato i 3 posti sulla mappa', '#ffd36a'); save(); } }]);
    }
    if (C && C.id === 'registro' && sf.t2 && !sf.t2b) { const n2 = (G.story.pages || []).filter(p => p.got).length; return dlgShow(n, n2 >= 3 ? 'Le hai trovate tutte! Fammi vedere…' : `Ne hai trovate ${n2} su 3. Continua a cercare, i posti sono segnati sulla tua mappa.`, n2 >= 3 ? [{ t: 'Dagli le pagine', f: () => { sf.t2b = 1; dlgClose(); } }] : [{ t: 'Ok', f: dlgClose }]); }
    if (C && C.id === 'ritorno') return dlgShow(n, 'È il momento. Parla con il Capo, io sono con te. Qualunque cosa decidi.', [{ t: 'Ok', f: dlgClose }]);
    return dlgShow(n, G.mode === 'estrema' ? 'Mi dispiace, amico. Non posso aiutarti. Il Capo ci guarda.' : 'Shh! Non farti vedere con me. Le pile le trovi nei distributori, nelle ferramenta e sugli zombie.', [{ t: 'Ciao', f: dlgClose }]);
  }
  // il Capo
  if (C && C.id === 'ritorno') return dlgShow(n, 'Non hai idea di cosa sta per succedere, ragazzo. Nessuna.', [{ t: '…', f: dlgClose }]);
  if (false) {
    const can = count('cibo') >= 8 && count('acqua') >= 6;
    return dlgShow(n, 'Guarda chi si rivede. Hai portato quello che mi devi, o sei venuto a piangere?', [
      { t: '💰 Pago il mio debito (8 cibo e 6 acqua)', dis: !can, f: () => { take('cibo', 8); take('acqua', 6); endStory('debito', n); } },
      { t: '📜 Mostro a tutti il registro', f: () => endStory('rivolta', n) },
      { t: 'Non ancora', f: dlgClose }]);
  }
  if (G.story && G.story.end === 'debito') return dlgShow(n, 'Le regole sono regole. E tu ora le rispetti. Benvenuto alla Rocca.', [{ t: 'Ciao', f: dlgClose }]);
  return dlgShow(n, 'Sei ancora qui? Sparisci, prima che cambi idea.', [{ t: 'Ciao', f: dlgClose }]);
}
function endStory(kind, capo) {
  G.story.end = kind; G.roccaOpen = 1; for (const ch of chunks.values()) setGate(ch, false);
  dlgClose();
  if (kind === 'rivolta') { G.npcGone.roccaCapo = 1; if (capo) setTimeout(() => removeNpc(capo), 300); }
  const txt = kind === 'debito' ? 'Il Capo conta le scorte, sorride e fa aprire il cancello. Sei di nuovo un cittadino della Rocca: un letto sicuro, mura alte. Ma ogni volta che passi davanti al magazzino ti chiedi quanta gente resterà fuori dopo di te.' : 'Leggi il registro ad alta voce, davanti a tutti. Uno alla volta, gli abitanti escono dalle tende. Il Capo prova a ridere, poi a urlare, poi scappa nel buio. Tommaso apre il cancello e ti guarda: "La Rocca adesso è tua. Trattala meglio di lui."';
  setTimeout(() => sysDlg(kind === 'debito' ? 'Finale · Il cittadino' : 'Finale · La rivolta', 'Fine della storia — il mondo continua', txt, [['Continua a giocare', dlgClose]]), 400);
  gainXP(250, G.p.x, G.p.z); SFX.levelup(); save();
}

/* --- il deposito militare (capitolo 5) --- */
function genDepot(ch, occ) {
  occ.push({ x: DEPOT.x, z: DEPOT.z, hx: 14, hz: 14 });
  const b = buckets(), X0 = DEPOT.x - 13, X1 = DEPOT.x + 13, Z0 = DEPOT.z - 13, Z1 = DEPOT.z + 13;
  for (let v = X0; v <= X1; v += 2.6) for (const z of [Z0, Z1]) { if (z === Z1 && Math.abs(v - DEPOT.x) < 3) continue; b.add('vm', part(Cy(.06, .06, 2.4, 6), '#8a8e92', v, 1.2, z)); b.add('vm', part(Bx(2.6, 1.9, .03), '#9aa0a4', v + 1.3, 1.25, z)); }
  for (let v = Z0; v <= Z1; v += 2.6) for (const x of [X0, X1]) { b.add('vm', part(Cy(.06, .06, 2.4, 6), '#8a8e92', x, 1.2, v)); b.add('vm', part(Bx(.03, 1.9, 2.6), '#9aa0a4', x, 1.25, v + 1.3)); }
  ch.col.push({ t: 'b', x: DEPOT.x, z: Z0, hw: 13, hd: .3 }, { t: 'b', x: X0, z: DEPOT.z, hw: .3, hd: 13 }, { t: 'b', x: X1, z: DEPOT.z, hw: .3, hd: 13 }, { t: 'b', x: (X0 + DEPOT.x - 3) / 2, z: Z1, hw: (DEPOT.x - 3 - X0) / 2, hd: .3 }, { t: 'b', x: (X1 + DEPOT.x + 3) / 2, z: Z1, hw: (X1 - DEPOT.x - 3) / 2, hd: .3 });
  // capannone con tetto a botte
  b.add('vm', part(Bx(12, 4, 8), '#5a6a4a', DEPOT.x, 2, DEPOT.z - 4)); b.add('vm', part(new T.CylinderGeometry(4.2, 4.2, 12.2, 16, 1, false, 0, PI), '#4a5a3c', DEPOT.x, 4, DEPOT.z - 4, 0, 0, PI / 2));
  b.add('vm', part(Bx(4, 3.2, .1), '#2a2e24', DEPOT.x, 1.6, DEPOT.z + .02)); ch.col.push({ t: 'b', x: DEPOT.x, z: DEPOT.z - 4, hw: 6, hd: 4 });
  for (const [x, z] of [[-7, 6], [-5, 7], [6, 5], [8, 7], [-9, -10]]) { b.add('vm', part(Bx(1.4, 1, 1), '#4a5a3a', DEPOT.x + x, .5, DEPOT.z + z)); ch.col.push({ t: 'c', x: DEPOT.x + x, z: DEPOT.z + z, r: .8 }); }
  b.add('vm', part(Bx(2.4, .1, 2.4), '#e8e0c0', DEPOT.x + 8, .02, DEPOT.z - 9));
  ch.group.add(bucketGroup(b, ch));
  ch.conts.push({ id: 'deposito', k: 'militare', x: DEPOT.x, z: DEPOT.z + 3, ix: DEPOT.x, iz: DEPOT.z + 4, depot: 1, crate: placeCrate(ch.group, DEPOT.x, DEPOT.z + 2.6, 0, 'r', 'deposito') });
}
function depotTick() {
  if (!storyOn()) return; const C = storyCh(), sf = SF(); if (!C || C.id !== 'deposito') return;
  const d = Math.hypot(DEPOT.x - G.p.x, DEPOT.z - G.p.z);
  if (d < 22 && !sf.depot) { sf.depot = 1; toast('Il deposito. Silenzio… troppo silenzio.', '#ff9a6a'); }
  if (d < 40 && !sf.boss && !zs.some(z => z.colosso)) { const bz = spawnZombie(DEPOT.x + 6, DEPOT.z + 6, 'wander', 'boss'); if (bz) { bz.colosso = 1; bz.horde = 1; } for (let i = 0; i < 4; i++) { const z2 = spawnZombie(DEPOT.x + (RND() - .5) * 18, DEPOT.z + (RND() - .5) * 14, 'wander'); if (z2) z2.horde = 1; } }
}
function storyKill(z) { if (z.colosso && G.story) { SF().boss = 1; toast('Il Colosso è a terra!', '#ffd36a'); S.shake = 1; save(); } }

/* --- trappole, orto, pesca --- */
function trapTick(dt) {
  for (const b of builds) {
    if (b.k === 'punte') { for (const z of zs) if (Math.abs(z.x - b.x) < 1.1 && Math.abs(z.z - b.z) < 1.1) { z.hp -= 22 * dt; z.stun = Math.max(z.stun || 0, .2); b.wear = (b.wear || 0) + dt; if (z.hp <= 0) killZombie(z, false); if (RND() < dt * 2) floater(z.x, 2, z.z, '•', '#a8201a'); } if ((b.wear || 0) > 40) { toast('Una trappola a punte si è rotta', '#c9c0aa'); removeBuild(b); break; } }
    else if (b.k === 'lattine') { b.cd = (b.cd || 0) - dt; if (b.cd <= 0 && zs.some(z => Math.hypot(z.x - b.x, z.z - b.z) < 4)) { b.cd = 15; const d = Math.hypot(b.x - G.p.x, b.z - G.p.z); if (d < 90) { SFX.hit(false); setTimeout(() => SFX.pickup(), 120); toast('🔔 Le lattine suonano: qualcosa si avvicina alla base!', '#ffb48a'); } } }
  }
}
const ortoReady = b => b.k === 'orto' && G.t - (b.gt || 0) > CYC * .5;
function fishSpot() { const p = G.p; for (const ch of chunks.values()) { if (ch.water && Math.hypot(ch.water.x - p.x, ch.water.z - p.z) - ch.water.r < 2.2) return true; for (const w of ch.walk || []) if (p.x > w.x0 && p.x < w.x1 && p.z > w.z0 && p.z < w.z1) return true; } return false; }
function goFish() { S.cd = 2.6; SFX.swing(); if (RND() < .55) { setTimeout(() => { gain('pesce', 1, G.p.x, G.p.z, 1.6); SFX.drink(); }, 1200); } else setTimeout(() => floater(G.p.x, 2.2, G.p.z, 'niente…', '#a89f8a'), 1200); noise(G.p.x, G.p.z, 2, false); }

/* --- il diario --- */
function diaryHtml() {
  let h = '';
  if (G.mode === 'storia' && G.story) {
    const C = STORY[G.story.ch];
    if (C) { h += `<div class="sec"><span>${C.title}</span></div><div class="qbox"><p>${C.intro}</p>` + C.obj.map(o => { const ok = o.chk(); return `<div class="qo ${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${o.t}${o.cnt && !ok ? ` <b>${o.cnt()}</b>` : ''}</div>`; }).join('') + '</div>'; }
    else h += `<div class="sec"><span>Storia completata</span></div><div class="qbox"><p>${ENDINGS[G.story.end] ? ENDINGS[G.story.end][0] : G.story.end === 'rivolta' ? 'Finale: La rivolta. La Rocca è tua.' : 'Finale: Il cittadino. Sei tornato alla Rocca.'}</p></div>`;
    const done = STORY.slice(0, G.story.ch).map(c => `<div class="qo ok">✔ ${c.title}</div>`).join(''); if (done) h += `<div class="qbox dim">${done}</div>`;
    if ((G.choices || []).length) h += `<div class="sec"><span>⚖️ Le tue scelte</span><span>${G.choices.length}</span></div><div class="notes">` + G.choices.slice().reverse().map(c => `<div class="nt"><small>Giorno ${c.d} · ${STORY[c.ch] ? STORY[c.ch].title.split(' · ')[0] : ''}</small><p>${c.t}</p></div>`).join('') + '</div>';
    const fk = Object.keys(G.fac || {}).filter(k => k !== 'rocca'); if (fk.length) h += `<div class="sec"><span>🤝 Fiducia delle fazioni</span></div><div class="qbox">` + fk.map(k => { const v = G.fac[k]; return `<div class="qo">${FAC_N[k]}: <b style="color:${v >= 30 ? '#9fd67a' : v <= -30 ? '#ff7a6a' : '#e8dcc0'}">${v >= 30 ? 'alleata' : v <= -30 ? 'ostile' : 'neutrale'} (${v > 0 ? '+' : ''}${v})</b></div>`; }).join('') + '</div>';
  } else if (G.mode !== 'storia') h += '<div class="empty" style="padding:6px 0">In questa modalità non c\'è una storia: solo tu e il mondo.</div>';
  const nb = Object.keys(G.books || {}).length;
  if ((G.notes || []).length) h += `<div class="sec"><span>📝 Appunti</span><span>${G.notes.length}</span></div><div class="notes">` + G.notes.map(n => `<div class="nt"><small>Giorno ${n.d}${n.w ? ' · ' + n.w : ''}</small><p>${n.t.replace(/</g, '&lt;')}</p></div>`).join('') + '</div>';
  h += `<div class="sec"><span>📕 Libri di sopravvivenza</span><span>${nb}/10</span></div><div class="books">` + Object.entries(BOOKS).map(([k, B]) => hasBook(k) ? `<div class="bk ok"><div class="bi">${ico('libro_' + k)}</div><b>${B.n}</b><small>${B.d}</small><em class="bst ok">✔ Letto</em></div>` : `<div class="bk no"><div class="bi">${ico('libro_' + k)}<i>🔒</i></div><b>${B.n}</b><small>${B.d}</small><em class="bst">Non ancora trovato · si trova in: ${B.hint.toLowerCase()}</em></div>`).join('') + '</div>';
  return h;
}
// forme delle nuove costruzioni
GEO.punte = merge([part(Bx(1.8, .16, .35), '#6a4a2e', 0, .08, 0), part(Bx(.35, .16, 1.8), '#6a4a2e', 0, .1, 0), ...[-.7, -.35, 0, .35, .7].flatMap(a => [part(Co(.07, .7, 5), '#d8c098', a, .38, (a * 7 % 2 - 1) * .1, .35, 0, 0), part(Co(.07, .7, 5), '#d8c098', (a * 5 % 2 - 1) * .1, .38, a, 0, 0, -.35)])]);
GEO.lattine = merge([part(Cy(.05, .05, 1.1, 6), '#6a4a2e', -.9, .55, 0), part(Cy(.05, .05, 1.1, 6), '#6a4a2e', .9, .55, 0), part(Bx(1.8, .015, .015), '#e8e0cc', 0, .8, 0), ...[-.5, -.15, .2, .55].map((a, i) => part(Cy(.07, .07, .16, 8), i % 2 ? '#c8302a' : '#b8bcc0', a, .66, 0))]);
GEO.orto = merge([part(Bx(1.8, .35, 1.1), '#7a5434', 0, .17, 0), part(Bx(1.65, .06, .95), '#4a3020', 0, .36, 0), ...[-.55, 0, .55].flatMap(a => [part(Ic(.2), '#5aa83a', a, .5, -.2), part(Ic(.18), '#6ab84a', a + .1, .48, .25), part(Ic(.05), '#d23a3a', a + .12, .62, -.1)])]);
