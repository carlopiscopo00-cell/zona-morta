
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
/*<hint>*/
/* ================= MISSIONI: riquadro da toccare e consigli a due livelli ================= */
const HINTS = {
  'Passa la notte al fuoco con Lia': ['Quando fa buio, resta vicino al falò: voglio parlarti.', 'Aspetta la sera accanto al tuo falò, oppure prova a dormire nel letto: ti raggiungo al fuoco.'],
  'Qualcuno bussa: decidi cosa fare': ['Ho un brutto presentimento per stanotte. Tieniti pronto.', 'Succede subito dopo la chiacchierata al fuoco: resta al rifugio col buio e deciderai tu se aprire la porta.'],
  'Guarda l\'auto di Lia': ['La mia macchina è in un garage di Ripalta, qui vicino.', 'È sulla strada principale di Ripalta, un po\' a ovest del centro. Segui la stella finché la vedi.'],
  'Trova «La patente» nella scuola guida': ['C\'era un\'autoscuola appena fuori Ripalta, verso ovest. Il libro dovrebbe essere lì.', 'È a ovest di Ripalta, lungo la strada: un edificio con l\'insegna blu. È piena di zombie, ripulisci la zona prima di entrare.'],
  'Il ragazzo nascosto: decidi cosa fare': ['Dentro l\'autoscuola c\'è qualcuno. Vai a vedere.', 'Entra quando non ci sono più zombie vicini e avvicinati al bancone.'],
  'Trova una ruota': ['Le ruote si trovano nelle auto abbandonate e nelle officine.', 'Fruga i bagagliai delle auto sulle strade e le officine dei paesi. Le casse rosse le hanno più spesso.'],
  'Trova una tanica di benzina': ['Distributori e garage: lì trovi la benzina.', 'Cerca nei distributori lungo le strade e nei bagagliai delle auto. Una tanica basta per partire.'],
  'Il posto di blocco dei Corvi': ['I Corvi controllano le strade fuori dal paese. Prima o poi ci fermeranno.', 'Succede quando hai la ruota o la benzina e ti allontani da Ripalta. Puoi pagare (4 cibo e 3 acqua), combattere o trattare.'],
  'Monta i pezzi e metti in moto l\'auto di Lia': ['Torna alla mia macchina con i pezzi.', 'Tocca l\'auto: monti la ruota, versi la benzina e parti. Serve aver letto «La patente».'],
  'Fonda la comunità con Lia: pianta la bandiera': ['Ora ci serve una casa vera. Una bandiera, e la chiamiamo comunità.', 'Costruisci la Bandiera dalla scheda Base (6 legno, 3 stoffa) nel posto dove vuoi fondare la comunità.'],
  'Porta Lia alla Lega del Porto': ['Mia sorella è al Porto, sulla costa a est.', 'La base della Lega del Porto è a est, prima del mare. Segui la stella in auto: io vengo con te.'],
  'Parla con la capitana Greta': ['Al Porto comanda una donna, Greta.', 'Greta è dentro la base della Lega, vicino al cancello. Toccala per parlarle.'],
  'Prendi i medicinali all\'Ospedale San Lazzaro': ['L\'ospedale San Lazzaro è a Varena, verso nord.', 'È un dungeon da 3 stelle vicino a Varena. Dentro, una cassa rossa contiene i medicinali.'],
  'Decidi: i medicinali alla Lega o alla tua gente': ['Ora tocca a te decidere a chi vanno quelle medicine.', 'Torna da Greta con i medicinali nello zaino e parlale.'],
  'Di notte, parla con Tommaso al cancello della Rocca': ['Tommaso si fa vedere solo col buio.', 'Dopo il tramonto vai al cancello della Rocca e parla con la guardia: è lui.'],
  'Trova le 3 pagine del registro': ['Le pagine sono nascoste in tre posti diversi, intorno alla Rocca.', 'Sono in luoghi come torri, chiese, pozzi o campeggi vicino alla Rocca. La stella ti porta alla prossima.'],
  'Riporta le pagine a Tommaso': ['Tommaso aspetta le pagine.', 'Di notte, al cancello della Rocca, parla di nuovo con lui.'],
  'Chiedi aiuto: Guarnigione o Liberi di Varena': ['Da soli non ce la facciamo contro il Capo: ci servono alleati.', 'La Guarnigione è a nord-est, i Liberi di Varena in città, a Varena. Parla con uno di loro: ognuno vuole qualcosa in cambio.'],
  'Entra nella Cattedrale della Cenere': ['La Cenere vive nella Palude Morta, a ovest.', 'La Cattedrale della Cenere è un dungeon da 4 stelle nella palude. Porta armi, bende e cibo.'],
  'Raggiungi il fondo della cripta': ['Bisogna arrivare fino in fondo, dove c\'è la fossa.', 'Vai nel punto più lontano dall\'ingresso: è lì che tengono i prigionieri.'],
  'Entra nel Laboratorio Kronos': ['Il laboratorio è nel Bosco Nero, a nord-ovest.', 'È un dungeon da 5 stelle vicino alla base di Kronos, il più pericoloso. Preparati bene.'],
  'Trova i dati sulla cura': ['I dati sono da qualche parte nel laboratorio.', 'Apri le casse rosse dentro il laboratorio: una contiene il disco.'],
  'Decidi cosa fare dei dati': ['Chi avrà la cura avrà la valle. Pensaci bene.', 'La scelta arriva appena hai il disco nello zaino.'],
  'Raggiungi la Rocca': ['Torniamo alla Rocca. È ora.', 'Vai davanti al cancello della Rocca, al centro della valle.'],
  'Decidi come entrare': ['È il momento di scegliere come finirà.', 'La scelta arriva appena sei davanti alla Rocca.'],
  'Fermate l\'orda alla Rocca': ['Non fermarti adesso: abbattili tutti.', 'Uccidi gli zombie davanti al cancello, bruto compreso. Quando non ce ne sono più, è finita.']
};
function objHint(o) { if (!o) return [liaAdvice(null), null]; const h = HINTS[o.t]; if (h) return h; return [liaAdvice(o), null]; }
/* chi ti dà il consiglio: Lia se c'è, altrimenti un compagno, altrimenti è un pensiero di Kevin */
function adviser() { const L = typeof liaN === 'function' && liaN(); if (L) return { n: L, name: 'Lia' }; const f = (typeof followers === 'function' ? followers() : []).find(q => !q.hostile); if (f) return { n: f, name: f.name }; return { n: null, name: 'Kevin' }; }
function objTgt(o) { const f = o && (o.tgt || STORY_TGT[o.t]); try { return f ? f() : null; } catch (e) { return null; } }
function dirTxt(dx, dz) { const a = Math.atan2(dx, -dz), k = Math.round(((a + 2 * PI) % (2 * PI)) / (PI / 4)) % 8; return ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'][k]; }
function curObj() { return (typeof favorObj === 'function' && favorObj()) || storyObj() || tutObj(); }
function missionPanel(more) {
  const o = curObj(); if (!o) { sysDlg('📖 Missioni', 'Nessuna missione attiva', 'Per ora sei libero: esplora, fruga le case e prepara la base.', [['Chiudi', dlgClose]]); return; }
  const C = storyOn() && storyObj() === o ? storyCh() : null; let txt = '';
  if (C) txt += C.obj.map(q => (q.chk() ? '✔ ' : q === o ? '➤ ' : '○ ') + q.t + (q === o && q.cnt && q.cnt() ? ' (' + q.cnt() + ')' : '')).join('\n') + '\n\n';
  const [h1, h2] = objHint(o), A = adviser(), who = A.name === 'Kevin' ? '💭 ' : '💬 ' + A.name + ': ';
  txt += who + (more && h2 ? h2 : h1);
  const t = objTgt(o); if (t && !S.cave) { const d = Math.hypot(t[0] - G.p.x, t[1] - G.p.z); txt += `\n\n📍 ${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'} verso ${dirTxt(t[0] - G.p.x, t[1] - G.p.z)}`; }
  const ops = []; if (!more && h2) ops.push(['💡 Dimmi di più', () => { dlgClose(); missionPanel(true); }]); if (t && !S.cave) ops.push(['🗺️ Mostra sulla mappa', () => { dlgClose(); BMAP.open(t[0], t[1]); }]); ops.push(['Chiudi', dlgClose]);
  sysDlg('📖 ' + (C ? C.title.split(' · ').pop() : 'Missione'), C ? C.title.split(' · ')[0] + (C.act ? ' · Atto ' + C.act : '') : '', txt, ops);
  if (DLG && DLG.tw) { DLG.tw.i = DLG.tw.s.length; $('dText').textContent = DLG.tw.s; $('dlg').classList.add('done'); }
}
/* se resti bloccato a lungo sullo stesso obiettivo, un consiglio arriva da solo (una volta) */
function stuckTick() {
  if (!G || S.cineL || DLG) return; const o = curObj(); if (!o) return; G.stk = G.stk || {};
  if (G.stk.t !== o.t) { G.stk = { t: o.t, since: G.t, done: G.stk.doneL && G.stk.doneL[o.t] ? 1 : 0, doneL: G.stk.doneL || {} }; return; }
  if (G.stk.done || G.t - G.stk.since < CYC) return; G.stk.done = 1; G.stk.doneL[o.t] = 1;
  const [h1] = objHint(o), A = adviser(); if (A.name === 'Lia') liaSay(h1 + ' (Tocca la missione in alto per altri dettagli.)'); else toast((A.name === 'Kevin' ? '💭 ' : '💬 ' + A.name + ': ') + h1, '#ffc4d6');
}
/*</hint>*/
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
    { t: 'Cosa devo fare adesso?', f: () => { const [a, b] = objHint(o); note('consiglio_' + (o ? o.t : 'x'), a, 'Lia'); dlgShow(n, a, [...(b ? [{ t: '💡 Dimmi di più', f: () => { note('consiglio2_' + o.t, b, 'Lia'); dlgShow(n, b, [{ t: 'Ok', f: dlgClose }]); } }] : []), { t: 'Ok', f: dlgClose }]); } },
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
