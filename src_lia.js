
/* ================= LIA: la prima compagna della storia ================= */
// Tommaso l'ha mandata a cercarti. Ti insegna a sopravvivere e ti segue senza chiedere cibo. Muore solo per una scelta, alla fine dell'atto 2.
const liaN = () => npcs.find(n => n.lia);
const LIA_TIPS = [
  ['bottiglia', () => !SF().drink && count('acqua') > 0 && G.t - (SF().liaT0 || 0) > 15, 'Hai una bottiglia d\'acqua nello zaino: bevila adesso, prima di tutto il resto.'],
  ['acqua', () => !SF().drink && !count('acqua') && G.t - (SF().liaT0 || 0) > 25, 'Hai la gola secca, si vede. Laghi, pozzi o le casse verdi nelle case: prima l\'acqua, poi il resto.'],
  ['legno', () => SF().drink && count('legno') < 3 && cntB('falo') === 0, 'Ci serve legno. Avvicinati a un albero e colpiscilo: anche a mani nude qualche ramo viene giù.'],
  ['falo', () => count('legno') >= 3 && cntB('falo') === 0, 'Con un po\' di legno e pietre facciamo un falò: apri lo zaino, scheda Base. Il fuoco tiene lontani i cani e cuoce la carne.'],
  ['banco', () => cntB('falo') > 0 && cntB('banco') === 0, 'Adesso un banco da lavoro, sempre dalla scheda Base. Senza, non costruisci niente di serio.'],
  ['letto', () => cntB('banco') > 0 && cntB('letto') === 0, 'Ultima cosa prima del buio: un letto. Dormire ti fa saltare la notte, e se ti succede qualcosa ti svegli lì.'],
  ['zombie', () => zs.some(z => z.hp > 0 && Math.hypot(z.x - G.p.x, z.z - G.p.z) < 14), 'Zombie. Premi Furtivo e arrivagli alle spalle: se non ti vede, il primo colpo fa molto più male.'],
  ['sera', () => (G.t % CYC) > 240 * DK && (G.t % CYC) < 290 * DK, 'Il cielo si sta arrossando. Fra poco è notte, e di notte escono in tanti. Prepara una torcia o stai vicino al fuoco.'],
  ['luce', () => nightW > .5, 'Il fuoco ci scalda, ma la luce li attira da lontano. Per dormire tranquilli serve una casa: dalla porta d\'ingresso la puoi barricare tutta.'],
  ['sbarrata', () => !S.inside && (() => { for (const ch of chunks.values()) for (const h of ch.houses) if (h.sealed && Math.hypot(h.x - G.p.x, h.z - G.p.z) < 12) return true; return false; })(), 'Assi sulla porta: ci vuole un piede di porco. Fa rumore, ma lì dentro nessuno ha ancora rubato niente.'],
  ['libro', () => Object.keys(G.books || {}).length > 0, 'Un libro! Ti sembrerà strano, ma è quello che ti salverà la vita: ogni libro ti insegna qualcosa di nuovo.']
];
const LIA_TALK = [
  'Io? Ero alla Rocca anch\'io. Ho detto al Capo davanti a tutti che le sue tasse erano un furto. Il giorno dopo ero fuori, come te.',
  'Tommaso mi porta da mangiare di nascosto, ogni tanto. Ieri mi ha detto: "Stanno per cacciare uno che non sa nemmeno accendere un fuoco. Guardalo tu." Eccomi.',
  'Sai una cosa? Da quando sono qui fuori parlo solo da sola. È bello sentire un\'altra voce, per una volta.',
  'Prima di tutto questo facevo l\'infermiera, all\'ospedale di Varena. Adesso curo te. Non è così diverso, sai?', 'Ho una sorella, Sara. È scappata al Porto Vecchio coi pescatori. E io ho una vecchia auto ferma in un garage, qui a Ripalta. Un giorno la raggiungo.',
  'Non guardarmi così… mi fai arrossire. Va bene, va bene: anche a me piace stare con te.'
];
// cosa manca per costruire qualcosa, detto a parole
function missTxt(c) { const NM = { legno: 'legno', pietra: 'pietre', stoffa: 'stoffa', chiodi: 'chiodi', metallo: 'metallo' }, m = Object.entries(c).filter(([k, q]) => count(k) < q).map(([k, q]) => (q - count(k)) + ' ' + (NM[k] || IT[k].n.toLowerCase())); return m.length ? m.join(' e ') : ''; }
const WHERE = { legno: 'dagli alberi', pietra: 'dai sassi grandi', stoffa: 'nelle casse verdi grandi delle case', chiodi: 'nelle casse verdi grandi e nelle ferramenta', metallo: 'nelle auto e nei garage' };
function liaAdvice(o) {
  if (!o) return 'Per ora niente: tira il fiato. Esplora, fruga le case e tieni pieni cibo e acqua.';
  const t = o.t, piece = t.includes('falò') ? 'falo' : t.includes('banco') ? 'banco' : t.includes('letto') ? 'letto' : t.includes('cassa') ? 'cassa' : null;
  if (t.startsWith('Bevi')) return count('acqua') ? 'Hai una bottiglia nello zaino: aprilo e bevila. Subito, prima di tutto il resto.' : 'Ci serve acqua: casse verdi nelle case, pozzi o un lago. Ti ho segnato il posto più vicino con la stella.';
  if (piece) { const ms = missTxt(PIECES[piece].c), first = Object.entries(PIECES[piece].c).find(([k, q]) => count(k) < q);
    if (!ms) return 'Hai tutto quello che serve: apri lo zaino, scheda Base, e costruiscilo qui vicino.';
    return `Ci mancano ancora ${ms}. ${first ? first[0][0].toUpperCase() + first[0].slice(1) + ' lo trovi ' + (WHERE[first[0]] || 'in giro') + '.' : ''} Segui la stella.`; }
  if (t.startsWith('Sopravvivi')) return 'Stanotte niente eroismi. Una casa con porte e finestre sbarrate è il posto più sicuro; il fuoco scalda, ma la luce li attira. Tieni pronta una torcia.';
  return 'Adesso: ' + t.toLowerCase() + '. Un passo alla volta, la stella ti indica dove andare.';
}
/* il diario degli appunti: il personaggio si segna le cose importanti che impara */
function note(k, t, who) { if (!G) return; G.notes = G.notes || []; if (G.notes.some(n => n.k === k)) return; G.notes.unshift({ k, t, w: who || '', d: Math.floor(G.t / CYC) + 1 }); if (G.notes.length > 60) G.notes.length = 60; if (!G.noteTip) { G.noteTip = 1; setTimeout(() => toast('📝 L\'hai annotato nel diario: lo ritrovi in Zaino → Diario', '#e8dcc0'), 2600); } }
function tipNote(t, c) { toast(t, c); note(t.slice(0, 28), t.replace(/^\S*\s/, m => /[a-zA-Z]/.test(m) ? m : ''), ''); }
function liaSay(t, k) { toast('💬 Lia: ' + t, '#ffc4d6'); SFX.click && SFX.click(); note(k || t.slice(0, 24), t, 'Lia'); }
function spawnLia(near) {
  const a = (G.p.rot || 0) + PI * .6, x = G.p.x + Math.sin(a) * (near ? 2 : 9), z = G.p.z + Math.cos(a) * (near ? 2 : 9);
  const n = spawnNpc({ id: 'lia', chunk: 'follow', type: 'civ', name: 'Lia', kind: 'q_Characters_Lis', x, z, lia: 1, inv: [{ id: 'bende', n: 2 }], hp: 100, max: 100 });
  if (!n) return null; joinParty(n); n.lia = 1; n.max = 100; n.hp = 100; liaScarf(n); saveFollowers(); return n;
}
function liaMeet() {
  const n = spawnLia(false); if (!n) return; SF().liaMet = 1; SF().liaT0 = G.t;
  setTimeout(() => { if (!G || !liaN()) return; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z);
    dlgShow(n, 'Ehi, tu! Ti hanno appena buttato fuori, eh? Benvenuto nel club.\nMi chiamo Lia. Prima notte qua fuori? Ci sono passata anch\'io… e da sola è stata un inferno.\nSeguimi, ti insegno quello che serve. Il cibo per ora non chiedertelo: mi arrangio.', [
      { t: 'Perché mi aiuti?', f: () => dlgShow(n, 'Diciamo che un amico in comune mi ha chiesto di tenerti d\'occhio. E poi… hai una faccia simpatica. Andiamo.', [{ t: 'Andiamo', f: dlgClose }]) },
      { t: 'Va bene, ti seguo', f: () => { dlgClose(); liaSay('Prima di tutto: trova qualcosa da bere.'); } }]);
  }, 1400);
}
function liaMenu(n) {
  const o = storyObj(), st = SF();
  dlgShow(n, st.liaFire ? 'Sono qui. Non vado da nessuna parte.' : ['Dimmi.', 'Sì?', 'Tutto bene?'][(G.t | 0) % 3], [
    { t: 'Cosa devo fare adesso?', f: () => { const a = liaAdvice(o); note('consiglio_' + (o ? o.t : 'x'), a, 'Lia'); dlgShow(n, a, [{ t: 'Ok', f: dlgClose }]); } },
    { t: (st.liaTalk || 0) < LIA_TALK.length ? 'Raccontami di te' : 'Raccontami ancora di te', f: () => { const i = Math.min(LIA_TALK.length - 1, st.liaTalk || 0); st.liaTalk = i + 1; if (i >= 2) floater(n.x, 2.5, n.z, '❤', '#ff7aa8'); dlgShow(n, LIA_TALK[i], [{ t: i === LIA_TALK.length - 2 ? 'Anche a me piace stare con te' : 'Grazie, Lia', f: () => { if (i === LIA_TALK.length - 2) { st.liaTalk = LIA_TALK.length; floater(n.x, 2.6, n.z, '❤', '#ff7aa8'); dlgShow(n, LIA_TALK[LIA_TALK.length - 1], [{ t: '…', f: dlgClose }]); } else dlgClose(); } }]); } },
    { t: 'Zaino di Lia', f: () => followerMenu(n) },
    { t: 'Chiudi', f: dlgClose }]);
}
/* --- scene con i sottotitoli (il gioco si ferma) --- */
function cineLines(lines, onEnd, fn) { S.cineL = { lines, i: -1, t: 0, onEnd, fn, a: camYaw + .9 }; document.body.classList.add('cine'); $('cine').hidden = false; $('cSkip').hidden = true; S.paused = true; }
function cineTick(dt) {
  const C = S.cineL; if (!C) return; C.t -= dt;
  if (C.t <= 0) { C.i++; const L2 = C.lines[C.i]; if (!L2) { S.cineL = null; $('cSub').hidden = true; $('cine').hidden = true; $('cSkip').hidden = false; document.body.classList.remove('cine'); S.paused = false; C.onEnd && C.onEnd(); return; }
    $('cSp').textContent = L2[0]; $('cTx').textContent = L2[1]; $('cSub').hidden = false; babble(C.fn && C.fn.name === L2[0] ? C.fn : L2[0], L2[1]); C.t = L2[2] || Math.max(2.6, L2[1].length * .055); if (L2[3]) L2[3](); }
}
/* --- la notte al fuoco --- */
function liaFire(n, onEnd) {
  { const oe = onEnd; n.pose = 'sittalk'; S.heroAct = { n: 'sit', t: 999 }; onEnd = () => { n.pose = null; S.heroAct = null; oe && oe(); }; }
  SF().liaFire = 1; const f = builds.find(b => b.k === 'falo' && Math.hypot(b.x - G.p.x, b.z - G.p.z) < 30); if (f) { n.x = f.x + 1.2; n.z = f.z + .6; G.p.x = f.x - 1.2; G.p.z = f.z + .6; n.rot = Math.atan2(G.p.x - n.x, G.p.z - n.z); G.p.rot = Math.atan2(n.x - G.p.x, n.z - G.p.z); }
  cineLines([
    ['Lia', 'Senti come scoppietta il fuoco. È l\'unico rumore buono rimasto al mondo.'],
    ['Tu', 'Prima mi hai detto che Tommaso ti ha mandato da me. Perché proprio io?'],
    ['Lia', 'Non lo so. Forse perché qualcuno doveva farlo. O forse ci ha visto lungo.'],
    ['Tu', 'Sono contento che l\'abbia fatto.'],
    ['Lia', 'Anch\'io. Davvero.', 3, () => floater(n.x, 2.6, n.z, '❤', '#ff7aa8')],
    ['', 'Lia appoggia la testa sulla tua spalla. Per qualche minuto, il mondo non è finito.', 4.2],
    ['Lia', 'Dormi un po\'. Faccio io il primo turno di guardia.']
  ], onEnd, n);
}
/* --- la fine del capitolo 1 --- */
function liaDeath() {
  const n = liaN(); if (!n) { SF().liaDead = 1; return; }
  S.liaEv = { t: 0, n, zz: [] }; liaSay('Arrivano! Tanti! Stammi vicino!');
  for (let i = 0; i < 4; i++) { const a = RND() * 6.28, z2 = spawnZombie(G.p.x + Math.sin(a) * 13, G.p.z + Math.cos(a) * 13, 'chase'); if (z2) S.liaEv.zz.push(z2); }
}
function liaBite() {
  const E = S.liaEv, n = E.n; E.bit = true;
  const z0 = E.zz.find(z => z.hp > 0) || zs[0]; if (z0) { z0.x = n.x + .8; z0.z = n.z + .4; }
  SFX.scream && SFX.scream(4, 0); SFX.hurt(); floater(n.x, 2.4, n.z, 'NO!', '#ff6a5a');
  for (const z of zs.slice()) if (Math.hypot(z.x - n.x, z.z - n.z) < 25) killZombie(z, false);
  n.follow = false; n.down = 999; playA(n.c, 'die', .2, true);
  G.p.rot = Math.atan2(n.x - G.p.x, n.z - G.p.z);
  cineLines([
    ['', 'Uno di loro ti salta alle spalle. Lia si mette in mezzo.', 3.4],
    ['Lia', 'Ahh… mi ha preso. Al braccio.'],
    ['Tu', 'No. No, no, no. Ti fascio, troveremo qualcosa…'],
    ['Lia', 'Lo sai anche tu cosa vuol dire un morso. Ho visto come finisce.'],
    ['Lia', 'Ascoltami bene. Tommaso ti cercherà, di notte, al cancello. Lui sa la verità sul Capo.'],
    ['Lia', 'E non restare solo, va bene? Promettimelo.'],
    ['Tu', 'Te lo prometto.'],
    ['Lia', 'Sono felice di averti incontrato. Anche solo per un giorno.', 4],
    ['', 'Lia chiude gli occhi. Le togli il braccialetto di cuoio e la seppellisci sotto un albero.', 4.5]
  ], () => {
    const gx = n.x, gz = n.z, it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } if (dropBag(gx + 1, gz + .5, it)) toast('Le cose che portava Lia sono nel suo zaino, accanto alla tomba', '#ffc4d6'); removeNpc(n); saveFollowers(); SF().liaDead = 1; SF().liaGrave = { x: gx, z: gz }; S.liaEv = null; liaGrave();
    addItem('braccialetto', 1); toast('Hai il braccialetto di Lia', '#ffc4d6'); save();
  }, n);
}
function liaScarf(n) { // una sciarpa rossa: così Lia si riconosce sempre
  if (!n || !n.c || !n.c.m || n.scarf) return; let neck = null; n.c.m.traverse(o => { if (o.isBone && o.name === 'Neck') neck = o; }); if (!neck) return;
  n.c.m.updateMatrixWorld(true); const s = new T.Vector3(), q = new T.Quaternion(), pp = new T.Vector3(); neck.matrixWorld.decompose(pp, q, s);
  const M = new T.MeshToonMaterial({ color: L('#d8283a'), gradientMap: GRAD }), g = new T.Group();
  const ring = new T.Mesh(new T.TorusGeometry(.105, .045, 8, 18), M); ring.rotation.x = PI / 2; g.add(ring);
  const tail = new T.Mesh(new T.BoxGeometry(.07, .2, .03), M); tail.position.set(.05, -.1, .1); tail.rotation.z = .3; g.add(tail);
  g.scale.setScalar(1 / (s.x || 1)); g.quaternion.copy(q).invert(); g.position.set(0, .02 / (s.x || 1), 0); neck.add(g); n.scarf = g;
}
let liaGraveM = null;
function liaGrave() { const g = SF().liaGrave; if (!g || liaGraveM) return; const m = new T.Mesh(merge([part(Bx(.12, 1, .1), '#7a5a3a', 0, .5, 0), part(Bx(.6, .1, .1), '#7a5a3a', 0, .72, 0), part(Bx(.9, .14, 1.6), '#5a4632', 0, .07, -.9)]), VM); m.position.set(g.x, 0, g.z); m.castShadow = true; scene.add(m); liaGraveM = m; }
function liaTick(dt) {
  if (!G || G.mode !== 'storia' || !G.story || !G.intro || !G.intro.done) return;
  const st = SF(), n = liaN();
  if (st.liaDead) { if (st.liaGrave && !liaGraveM) liaGrave(); return; }
  if (!st.liaMet && G.story.ch === 0) { liaMeet(); return; }
  if (!n) { if (st.liaMet && !st.liaDead && !st.liaTaken) spawnLia(true); return; }
  if (!n.scarf) liaScarf(n);
  if (n.hp < 25) { n.hp = 60; floater(n.x, 2.4, n.z, 'Sto bene!', '#ffc4d6'); }
  n.down = n.down === 999 ? 999 : null;
  if (S.liaEv) { const E = S.liaEv; E.t += dt; if (!E.bit && (E.t > 9 || E.zz.some(z => z.hp > 0 && Math.hypot(z.x - G.p.x, z.z - G.p.z) < 2))) liaBite(); return; }
  S.liaT = (S.liaT || 0) - dt; if (S.liaT > 0 || S.paused || DLG) return; S.liaT = 2.5;
  st.tips = st.tips || {};
  for (const [k, chk, txt] of LIA_TIPS) if (!st.tips[k] && chk()) { st.tips[k] = 1; liaSay(txt, 'lia_' + k); S.liaT = 9; break; }
  const f = builds.find(b => b.k === 'falo');
  if (!st.liaFire && nightW > .5 && f && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 6) liaFire(n);
}
