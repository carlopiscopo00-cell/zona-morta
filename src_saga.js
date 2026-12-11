
/* ================= LA STORIA NUOVA: 3 atti, 8 capitoli, scelte che pesano =================
   Atto 1 (cap. 1-3) la macchina di Lia · Atto 2 (cap. 4-6) alleati e nemici · Atto 3 (cap. 7-8) il ritorno alla Rocca.
   Le scelte finiscono nel diario; ogni fazione ha una fiducia da -100 a 100. */
const SCUOLA = { cx: -2, cz: 0, x: -64, z: 10 };
function sagaItemFor(id) { if (!G || G.mode !== 'storia' || !G.story) return null; const C = STORY[G.story.ch]; if (!C) return null; if (id === 'dg2' && C.id === 'porto' && !SF().med) return 'medicinali'; if (id === 'dg5' && C.id === 'kronos' && !SF().dati) return 'daticura'; return null; }
const LIACAR = { x: -36, z: 4.6, rot: 0 };
const FAC_N = { guarnigione: 'La Guarnigione', corvi: 'I Corvi', cenere: 'Figli della Cenere', porto: 'Lega del Porto', varena: 'Liberi di Varena', kronos: 'Kronos', rocca: 'La Rocca' };
function trust(k, d, why) { G.fac = G.fac || {}; const v = Math.max(-100, Math.min(100, (G.fac[k] || 0) + d)); G.fac[k] = v; if (d) toast((d > 0 ? '🤝 ' : '💢 ') + FAC_N[k] + (d > 0 ? ' si fida di più di te' : ' si fida meno di te'), d > 0 ? '#9fd67a' : '#ff9a6a'); }
const allies = () => Object.entries(G.fac || {}).filter(([k, v]) => v >= 30 && k !== 'rocca').map(([k]) => k);
function choose(t) { G.choices = G.choices || []; G.choices.push({ ch: G.story.ch, t, d: Math.floor(G.t / CYC) + 1 }); note('scelta_' + G.choices.length, t, 'Scelta'); save(); }
function sagaNpc(o) { return spawnNpc(Object.assign({ chunk: 'follow' }, o)); }
function inCaveOf(id) { return S.cave && S.cave.cave === id; }
const SAGA = [
  { id: 'fuori', act: 1, title: 'Capitolo 1 · Fuori dalle mura', intro: 'Ti hanno buttato fuori senza niente. Lia ti ha trovato: prima di tutto, restare vivi fino a domani.',
    obj: [
      { t: 'Bevi qualcosa', chk: () => SF().drink },
      { t: 'Accendi un falò (scheda Base)', chk: () => cntB('falo') > 0 },
      { t: 'Costruisci un banco da lavoro', chk: () => cntB('banco') > 0 },
      { t: 'Costruisci un letto', chk: () => cntB('letto') > 0 },
      { t: 'Passa la notte al fuoco con Lia', chk: () => SF().liaFire, tgt: () => myFire() },
      { t: 'Qualcuno bussa: decidi cosa fare', chk: () => SF().ferito },
      { t: 'Sopravvivi alla prima notte', chk: () => Math.floor(G.t / CYC) >= 1 }],
    reward: { xp: 40, items: [['cibo', 2]] },
    outro: 'Al mattino Lia ti porta in un garage di Ripalta e toglie un telo: sotto c\'è una vecchia utilitaria. "È mia. Con questa arriviamo da mia sorella, al Porto. Peccato che non sappia guidare nessuno dei due."' },
  { id: 'patente', act: 1, title: 'Capitolo 2 · La patente', intro: 'L\'auto di Lia è ferma a Ripalta. Senza patente non sai guidarla: il libro è nella vecchia scuola guida, piena di zombie.',
    obj: [
      { t: 'Guarda l\'auto di Lia', chk: () => SF().carSeen, tgt: () => [LIACAR.x, LIACAR.z] },
      { t: 'Trova «La patente» nella scuola guida', chk: () => hasBook('patente') || SF().nico, tgt: () => [SCUOLA.x, SCUOLA.z] },
      { t: 'Il ragazzo nascosto: decidi cosa fare', chk: () => SF().nico, tgt: () => [SCUOLA.x, SCUOLA.z] }],
    reward: { xp: 60, items: [['bende', 2]] },
    outro: 'Lia sfoglia il libro e ride: "Cambio, frizione, specchietti. Sembra facile, detto così." Ora all\'auto servono una ruota e la benzina.' },
  { id: 'ruote', act: 1, title: 'Capitolo 3 · Ruote', intro: 'All\'auto mancano una ruota e la benzina. Cercale in officine, garage e distributori. I Corvi pattugliano la strada.',
    obj: [
      { t: 'Trova una ruota', chk: () => { const c = G.cars && G.cars.storia; return (c && c.w >= 4) || count('ruota') > 0; } },
      { t: 'Trova una tanica di benzina', chk: () => { const c = G.cars && G.cars.storia; return (c && c.fuel > 0) || count('tanica') > 0; } },
      { t: 'Il posto di blocco dei Corvi', chk: () => !!SF().pedaggio && SF().pedaggio !== 'lotta?', cnt: () => SF().pedaggio === 'lotta?' ? 'combatti!' : '' },
      { t: 'Monta i pezzi e metti in moto l\'auto di Lia', chk: () => SF().drove, tgt: () => { const c = G.cars && G.cars.storia; return c ? [c.x, c.z] : null; } },
      { t: 'Fonda la comunità con Lia: pianta la bandiera', chk: () => !!G.com }],
    reward: { xp: 120, items: [['chiodi', 10], ['metallo', 4]] },
    outro: 'La bandiera sventola sul garage. Lia ti dà una gomitata: "Guarda qua. Una casa vera. Ora però mantieni la promessa: andiamo al Porto."', act1: 1 },
  { id: 'porto', act: 2, title: 'Capitolo 4 · Il Porto', intro: 'Accompagna Lia da sua sorella, alla Lega del Porto. Con l\'auto la strada è lunga ma si fa.',
    obj: [
      { t: 'Porta Lia alla Lega del Porto', chk: () => SF().porto, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 14]; } },
      { t: 'Parla con la capitana Greta', chk: () => SF().greta, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 6]; } },
      { t: 'Prendi i medicinali all\'Ospedale San Lazzaro', chk: () => count('medicinali') > 0 || SF().med, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg2'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Decidi: i medicinali alla Lega o alla tua gente', chk: () => !!SF().med, tgt: () => { const f = ATLAS.FACT.find(q => q.k === 'porto'); return [f.x, f.z + 6]; } }],
    reward: { xp: 150, items: [['munizioni', 8]] },
    outro: 'Sulla via del ritorno trovi un biglietto infilato nel tergicristallo: "Di notte, al cancello della Rocca. Ho le prove. — T."' },
  { id: 'registro', act: 2, title: 'Capitolo 5 · Il registro del Capo', intro: 'Tommaso vuole parlarti, ma solo col buio. Il Capo nasconde qualcosa.',
    obj: [
      { t: 'Di notte, parla con Tommaso al cancello della Rocca', chk: () => SF().t2, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Trova le 3 pagine del registro', chk: () => (G.story.pages || []).length === 3 && G.story.pages.every(p => p.got), tgt: () => { const p = (G.story.pages || []).find(q => !q.got); return p ? [p.x, p.z] : null; }, cnt: () => (G.story.pages || []).filter(p => p.got).length + '/3' },
      { t: 'Riporta le pagine a Tommaso', chk: () => SF().t2b, tgt: () => [ROCCA.gx + 1, ROCCA.gz + 1] },
      { t: 'Chiedi aiuto: Guarnigione o Liberi di Varena', chk: () => !!SF().ally, tgt: () => { const a = ATLAS.FACT.find(q => q.k === 'varena'), b = ATLAS.FACT.find(q => q.k === 'guarnigione'); const da = Math.hypot(a.x - G.p.x, a.z - G.p.z), db = Math.hypot(b.x - G.p.x, b.z - G.p.z); const f = da < db ? a : b; return [f.x, f.z + 14]; } }],
    reward: { xp: 150, items: [['medkit', 1]] },
    outro: 'Quando torni a casa il falò è spento e la porta è sfondata. Sul muro, col carbone: un cerchio con un occhio. Il segno dei Figli della Cenere.' },
  { id: 'palude', act: 2, title: 'Capitolo 6 · La palude', intro: 'I Figli della Cenere hanno preso Lia e uno dei tuoi, per offrirli alle orde. Sono nella Cattedrale della Cenere, nella Palude Morta.',
    obj: [
      { t: 'Entra nella Cattedrale della Cenere', chk: () => SF().catt, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg14'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Raggiungi il fondo della cripta', chk: () => !!SF().altare, tgt: () => S.cave && S.cave.downAt ? [S.cave.downAt.x, S.cave.downAt.z] : null }],
    reward: { xp: 200, items: [] },
    outro: 'Tra le cose del Profeta trovi una cassetta frigo con il logo di un fulmine e una K: campioni del virus, rubati al Laboratorio Kronos.' },
  { id: 'kronos', act: 3, title: 'Capitolo 7 · Kronos', intro: 'I campioni vengono dal Laboratorio Kronos, nel Bosco Nero. Là sotto c\'è la verità sul virus.',
    obj: [
      { t: 'Entra nel Laboratorio Kronos', chk: () => SF().lab, tgt: () => { const d = ATLAS.DUNG.find(q => q.id === 'dg5'); return [d.cx * CS, d.cz * CS]; } },
      { t: 'Trova i dati sulla cura', chk: () => count('daticura') > 0 || SF().dati },
      { t: 'Decidi cosa fare dei dati', chk: () => !!SF().dati }],
    reward: { xp: 220, items: [['medkit', 2]] },
    outro: 'Per tutta la strada del ritorno vedi fumo alzarsi dalla Rocca. Tommaso ti aspetta sulla collina, ferito: "Il Capo ha capito tutto. Vuole aprire i cancelli alle orde, piuttosto che arrendersi."' },
  { id: 'ritorno', act: 3, title: 'Capitolo 8 · Ritorno alla Rocca', intro: 'Torna alla Rocca con i tuoi. Il Capo sta per aprire i cancelli alle orde.',
    obj: [
      { t: 'Raggiungi la Rocca', chk: () => SF().rocca, tgt: () => [ROCCA.gx, ROCCA.gz + 14] },
      { t: 'Decidi come entrare', chk: () => !!SF().rway },
      { t: 'Fermate l\'orda alla Rocca', chk: () => !!G.story.end || SF().rway === 'cade', cnt: () => { const n = zs.filter(z => z.rocca && z.hp > 0).length; return n ? n + ' zombie' : ''; } }],
    reward: { xp: 300, items: [] },
    outro: '' }
];
const CH_FUORI = 0;
/* --- capitolo 1: il ferito alla porta --- */
function feritoEvent(then) {
  if (SF().ferito) { then && then(); return; }
  cineLines([
    ['', 'Mezzanotte. Qualcuno batte forte sulla porta.', 3],
    ['Voce', 'Vi prego… aprite! Mi chiamo Bruno. Mi hanno morso a una gamba, ma è solo un graffio, lo giuro!'],
    ['Lia', '(sottovoce) Decidi tu. Io ho già visto come finisce, con i morsi.']
  ], () => sysDlg('🚪 Bruno alla porta', 'Una scelta', 'Fuori è buio pesto e si sentono i lamenti avvicinarsi.', [
    ['🚪 Fallo entrare', () => { dlgClose(); SF().ferito = 'dentro'; SF().feritoTurn = RND() < .5 ? 1 : 0; G.liaT = (G.liaT || 0) + 1; choose('Hai fatto entrare Bruno, il ferito, anche se era stato morso.'); liaSay('Hai un cuore grande. Speriamo che non ci costi caro.'); then && then(); }],
    ['🔒 Lascialo fuori', () => { dlgClose(); SF().ferito = 'fuori'; G.liaT = (G.liaT || 0) - 1; choose('Hai lasciato Bruno fuori dalla porta, nella notte.'); liaSay('…Va bene. Ma me lo ricorderò, quella voce.'); then && then(); }]]), liaN());
}
function feritoMorning() { // al mattino: Bruno si è trasformato oppure resta con voi
  const sf = SF(); if (sf.ferito !== 'dentro' || sf.feritoDone || Math.floor(G.t / CYC) < 1) return; sf.feritoDone = 1;
  if (sf.feritoTurn) { const z = spawnZombie(G.p.x + 2.5, G.p.z + 1.5, 'chase'); if (z) z.name = 'Bruno'; toast('Bruno si è trasformato nella notte!', '#ff6a5a'); liaSay('L\'avevo detto… colpiscilo, presto!'); choose('Bruno si è trasformato. Il morso non era un graffio.'); }
  else { const n = sagaNpc({ id: 'bruno', type: 'civ', name: 'Bruno', x: G.p.x + 2, z: G.p.z + 1.5 }); if (n) { joinParty(n); saveFollowers(); } toast('Bruno è ancora vivo: la febbre è passata. Ora è dei vostri.', '#9fd67a'); choose('Bruno è sopravvissuto e si è unito a voi.'); }
  save();
}
/* --- capitolo 2: la scuola guida --- */
function genScuola(ch, occ) {
  const x = SCUOLA.x, z = SCUOLA.z, b = buckets(); occ.push({ x, z, hx: 5, hz: 4 });
  b.add('vm', part(Bx(7, .2, 5), '#8a8a84', x, .1, z)); b.add('vm', part(Bx(7, 3, .2), '#c8c0a8', x, 1.5, z - 2.4)); for (const sx of [-1, 1]) b.add('vm', part(Bx(.2, 3, 5), '#c8c0a8', x + sx * 3.4, 1.5, z));
  b.add('vm', part(Bx(2.4, 3, .2), '#c8c0a8', x - 2.3, 1.5, z + 2.4)); b.add('vm', part(Bx(2.4, 3, .2), '#c8c0a8', x + 2.3, 1.5, z + 2.4)); b.add('vm', part(Bx(7.6, .25, 5.6), '#5a5a58', x, 3.1, z));
  b.add('vm', part(Bx(2.4, .9, .7), '#6a4a2a', x + 1.4, .45, z - 1.2)); b.add('vm', part(Bx(1.2, .05, .8), '#e8e0c0', x - 1.6, .9, z - 1.4)); b.add('vm', part(Bx(1.2, .9, .8), '#7a5a3a', x - 1.6, .45, z - 1.4));
  ch.col.push({ t: 'b', x, z: z - 2.4, hw: 3.6, hd: .3 }, { t: 'b', x: x - 3.4, z, hw: .3, hd: 2.6 }, { t: 'b', x: x + 3.4, z, hw: .3, hd: 2.6 }, { t: 'b', x: x - 2.3, z: z + 2.4, hw: 1.2, hd: .3 }, { t: 'b', x: x + 2.3, z: z + 2.4, hw: 1.2, hd: .3 }, { t: 'b', x: x + 1.4, z: z - 1.2, hw: 1.2, hd: .4 });
  ch.group.add(bucketGroup(b, ch));
  const sm = textMat('scuola', 512, 128, (c, w, h) => { c.fillStyle = '#1d4f8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUTOSCUOLA', w / 2, h / 2 + 4); });
  plane(ch, sm, 4, 1, x, 3.7, z + 2.82, 0);
}
function scuolaTick() {
  const C = storyCh(); if (!C || C.id !== 'patente') return; const sf = SF(), d = Math.hypot(SCUOLA.x - G.p.x, SCUOLA.z - G.p.z);
  if (d < 32 && !sf.scuolaZ) { sf.scuolaZ = 1; for (let i = 0; i < 5; i++) { const a = RND() * 6.28; spawnZombie(SCUOLA.x + Math.cos(a) * (4 + RND() * 5), SCUOLA.z + Math.sin(a) * (4 + RND() * 5), 'wander'); } toast('La scuola guida è infestata. Pulisci la zona.', '#ff9a6a'); }
  if (d < 2.6 && !sf.nico && !DLG && !S.cineL && !zs.some(z => z.hp > 0 && Math.hypot(z.x - SCUOLA.x, z.z - SCUOLA.z) < 10)) {
    learnBook('patente');
    cineLines([['', 'Sul bancone, sotto la polvere: «La patente». Poi un rumore dietro gli scaffali.', 3], ['Ragazzo', 'Non sparate! Mi chiamo Nico, ho quindici anni. Sto qui da un mese. Ho un po\' di scorte… prendetele, ma non fatemi male.'], ['Lia', 'Dio mio, è solo un ragazzino.']], () => sysDlg('🎒 Nico, il ragazzo della scuola guida', 'Una scelta', 'Nico stringe uno zaino pieno: scatolette, acqua, bende.', [
      ['🤝 Dividete le scorte', () => { dlgClose(); sf.nico = 'diviso'; addItem('cibo', 2); addItem('acqua', 2); G.liaT = (G.liaT || 0) + 1; choose('Hai diviso le scorte con Nico e l\'hai lasciato alla scuola guida.'); liaSay('Giusto così. Ognuno la sua parte.'); save(); }],
      ['🎒 Prendi tutto', () => { dlgClose(); sf.nico = 'derubato'; addItem('cibo', 4); addItem('acqua', 4); addItem('bende', 2); G.liaT = (G.liaT || 0) - 2; choose('Hai preso tutte le scorte di Nico, un ragazzino solo.'); liaSay('…Non ti riconosco. Andiamocene.'); save(); }],
      ['🚗 Portalo con voi', () => { dlgClose(); sf.nico = 'con noi'; const n = sagaNpc({ id: 'nico', type: 'civ', name: 'Nico', x: SCUOLA.x, z: SCUOLA.z + 1 }); if (n) { joinParty(n); saveFollowers(); } G.liaT = (G.liaT || 0) + 1; choose('Hai portato Nico con voi.'); liaSay('Benvenuto in famiglia, Nico.'); save(); }]]), liaN());
  }
}
/* --- capitolo 3: il pedaggio dei Corvi --- */
function pedaggioTick() {
  const C = storyCh(); if (!C || C.id !== 'ruote') return; const sf = SF();
  if (sf.pedaggio === 'lotta?') { if (!npcs.some(n => n.corvoP && n.hp > 0 && !n.dead)) { sf.pedaggio = 'lotta'; choose('Hai combattuto i Corvi al posto di blocco.'); trust('corvi', -40); save(); } return; }
  if (sf.pedaggio || DLG || S.cineL || S.drive) return;
  const has = count('ruota') > 0 || count('tanica') > 0, far = Math.hypot(G.p.x, G.p.z) > 70; if (!has || !far) return;
  const a = (G.p.rot || 0), xs = [];
  for (let i = 0; i < 3; i++) { const x = G.p.x + Math.sin(a) * 7 + (i - 1) * 2, z = G.p.z + Math.cos(a) * 7; const n = sagaNpc({ id: 'corvoP' + i, type: 'guard', fac: 'corvi', name: ['Becco', 'Artiglio', 'Spina'][i], x, z, weapon: i ? 'mazza' : 'chiodata' }); if (n) { n.corvoP = 1; n.rot = a + PI; xs.push(n); } }
  const nico = npcs.find(n => n.id === 'nico' && n.follow);
  cineLines([['', 'Tre figure in nero vi tagliano la strada. Sul giubbotto, un corvo dipinto.', 3], ['Becco', 'Strada dei Corvi, amico. Qui si paga il pedaggio: cibo e acqua. O ci prendiamo quello che porti.']], () => {
    const ops = [['💰 Paga (4 cibo, 3 acqua)', () => { if (count('cibo') < 4 || count('acqua') < 3) { toast('Non hai abbastanza cibo e acqua', '#ff6a5a'); return; } take('cibo', 4); take('acqua', 3); dlgClose(); sf.pedaggio = 'pagato'; trust('corvi', 20); choose('Hai pagato il pedaggio ai Corvi.'); corviGo(); save(); }],
      ['⚔️ Combatti', () => { dlgClose(); sf.pedaggio = 'lotta?'; for (const n of npcs) if (n.corvoP) { n.type = 'bandit'; n.hostile = true; } toast('I Corvi attaccano!', '#ff6a5a'); save(); }]];
    if (nico) ops.push(['🗣️ Tratta: usa Nico come esca', () => { dlgClose(); sf.pedaggio = 'esca'; removeNpc(nico); G.npcGone.nico = 1; saveFollowers(); G.liaT = (G.liaT || 0) - 2; choose('Hai usato Nico come esca per passare il posto di blocco. Non l\'hai più rivisto.'); trust('corvi', 10); liaSay('Come hai potuto…'); corviGo(); save(); }]);
    sysDlg('🐦‍⬛ Il pedaggio dei Corvi', 'Una scelta', 'Sono armati e vi guardano lo zaino.', ops);
  }, xs[0]);
}
function corviGo() { for (const n of npcs.slice()) if (n.corvoP) setTimeout(() => removeNpc(n), 1500); }
/* --- capitolo 4: Greta e la sorella di Lia --- */
function portoTick() {
  const C = storyCh(); if (!C || C.id !== 'porto') return; const f = ATLAS.FACT.find(q => q.k === 'porto'), sf = SF(), n = liaN();
  if (!sf.porto && Math.hypot(f.x - G.p.x, f.z - G.p.z) < 30 && n && Math.hypot(f.x - n.x, f.z - n.z) < 40) { sf.porto = 1; cineLines([['', 'Una ragazza corre giù dal pontile e salta al collo di Lia.', 3], ['Sara', 'Lia! Sei viva! Pensavo… pensavo di non vederti più.'], ['Lia', 'Te l\'avevo promesso, no? Lui è quello che mi ha riportata a casa.'], ['Sara', 'Allora sei dei nostri. Vai a parlare con Greta, la capitana: qui comanda lei.']], () => save(), n); }
}
function gretaTalk(n) {
  const C = storyCh(), sf = SF();
  if (C && C.id === 'porto' && sf.porto && !sf.greta) return !dlgShow(n, 'Così tu sei quello che ha riportato la sorella di Sara. Bene. Qui c\'è posto per te e per la tua gente… ma niente è gratis. All\'Ospedale San Lazzaro, a Varena, ci sono ancora medicine. Portamele e avrai la Lega dalla tua parte.', [{ t: 'Ci vado', f: () => { sf.greta = 1; dlgClose(); save(); } }]);
  if (C && C.id === 'porto' && sf.greta && !sf.med && count('medicinali')) return !dlgShow(n, 'Le hai? Fammi vedere.', [
    { t: '📦 Consegnale alla Lega', f: () => { take('medicinali', 1); sf.med = 'lega'; trust('porto', 40); addItem('munizioni', 6); addItem('pesce', 4); choose('Hai consegnato i medicinali alla Lega del Porto.'); dlgClose(); } },
    { t: '🏠 Le tengo per la mia gente', f: () => { take('medicinali', 1); sf.med = 'tenuti'; trust('porto', -25); addItem('medkit', 3); choose('Hai tenuto i medicinali per la tua comunità, rompendo la parola data a Greta.'); dlgClose(); } }]);
  return null;
}
/* --- capitolo 5: l'alleato --- */
function allyTalk(n) {
  const C = storyCh(), sf = SF(); if (!C || C.id !== 'registro' || !sf.t2b || sf.ally) return null;
  if (n.fac === 'guarnigione') return !dlgShow(n, 'Il Capo vende la sua gente ai Corvi? Lo sospettavamo. Ti daremo armi e uomini… ma quando sarà finita, la Rocca la teniamo d\'occhio noi.', [{ t: '🎖️ Accetto l\'aiuto della Guarnigione', f: () => { sf.ally = 'guarnigione'; trust('guarnigione', 50); addItem('munizioni', 10); choose('Hai chiesto aiuto alla Guarnigione: armi in cambio di controllo.'); dlgClose(); } }, { t: 'Ci penso', f: dlgClose }]);
  if (n.fac === 'varena') return !dlgShow(n, 'Siamo pochi, ma liberi. Nessuno comanda nessuno, qui. Se vuoi una mano contro il Capo, ci saremo. Alle nostre condizioni: niente padroni, dopo.', [{ t: '🏙️ Accetto l\'aiuto dei Liberi di Varena', f: () => { sf.ally = 'varena'; trust('varena', 50); addItem('bende', 4); choose('Hai chiesto aiuto ai Liberi di Varena: pochi, ma liberi.'); dlgClose(); } }, { t: 'Ci penso', f: dlgClose }]);
  return null;
}
/* --- capitolo 6: il rapimento e l'altare --- */
function rapimento() {
  const sf = SF(); if (sf.rapiti) return; sf.rapiti = 1; const n = liaN();
  const pool = followers().filter(q => !q.lia), who = pool[(RND() * pool.length) | 0];
  sf.preso = who ? who.name : 'Marco'; if (who) { removeNpc(who); G.npcGone[who.id] = 1; } if (n) { removeNpc(n); } sf.liaTaken = 1; saveFollowers(); save();
}
function altareTick() {
  const C = storyCh(); if (!C || C.id !== 'palude') return; const sf = SF();
  if (!sf.rapiti) rapimento();
  if (inCaveOf('dg14') && !sf.catt) { sf.catt = 1; save(); }
  if (!inCaveOf('dg14') || sf.altare || DLG || S.cineL || !S.cave.downAt) return;
  if (Math.hypot(S.cave.downAt.x - G.p.x, S.cave.downAt.z - G.p.z) > 5) return;
  const who = sf.preso || 'Marco';
  cineLines([['', 'In fondo alla cripta, due gabbie sopra una fossa. In una c\'è Lia. Nell\'altra, ' + who + '.', 3.6], ['Il Profeta', 'Benvenuto, fratello. La Cenere chiede un dono. Le corde sono due, ma il tempo per tagliarle… è per una sola.'], ['Lia', 'Non pensare a me! Salva ' + who + '!'], ['', 'Le gabbie iniziano a scendere verso le mani che si agitano là sotto.', 3]], () => sysDlg('⚖️ La scelta della Cenere', 'Puoi salvare solo uno', 'Le corde scricchiolano. Hai un solo colpo di coltello.', [
    ['❤️ Salva Lia', () => { dlgClose(); sf.altare = 'lia'; sf.liaTaken = 0; choose('Alla Cattedrale hai salvato Lia. ' + who + ' è caduto tra le orde.'); G.fac = G.fac || {}; for (const m of followers()) m.mor = Math.max(0, (m.mor ?? 70) - 30); toast('La tua gente non ti perdonerà facilmente', '#ff9a6a'); cineLines([['Lia', 'Mi hai… scelto. Non so se ringraziarti o odiarti.'], ['', 'Torni a casa con Lia. Nessuno, alla comunità, ti guarda negli occhi.', 3.5]], () => { spawnLia(true); sagaClues(); save(); }); }],
    ['🤝 Salva ' + who, () => { dlgClose(); sf.altare = 'gruppo'; sf.liaDead = 1; choose('Alla Cattedrale hai salvato ' + who + '. Lia è morta.'); trust('porto', -40); cineLines([['Lia', 'Hai fatto bene. Davvero. Di\' a Sara… che le voglio bene.'], ['', 'La gabbia di Lia scompare nel buio. Il suo braccialetto resta impigliato tra le sbarre.', 4], ['', who + ' piange in silenzio per tutta la strada del ritorno.', 3]], () => { addItem('braccialetto', 1); const n = sagaNpc({ id: 'salvato', type: 'civ', name: who, x: G.p.x + 1.5, z: G.p.z + 1 }); if (n) { joinParty(n); saveFollowers(); } sagaClues(); save(); }); }]]));
}
function sagaClues() { addItem('campioni', 1); note('campioni', 'La Cenere aveva campioni del virus rubati al Laboratorio Kronos, nel Bosco Nero.', 'Kevin'); }
/* --- capitolo 7: i dati sulla cura --- */
function kronosTick() {
  const C = storyCh(); if (!C || C.id !== 'kronos') return; const sf = SF();
  if (inCaveOf('dg5') && !sf.lab) { sf.lab = 1; save(); }
  if (count('daticura') && !sf.dati && !DLG && !S.cineL) {
    cineLines([['', 'Nel disco del laboratorio: il virus è nato qui, in un progetto militare. E c\'è una cura a metà: per finirla serve il sangue di qualcuno che è immune.', 4.2], ['Kevin', 'Questi dati valgono più di qualsiasi arma. A chi li do?']], () => sysDlg('💾 I dati sulla cura', 'Una scelta', 'Chi avrà la cura, avrà la valle.', [
      ['🎖️ Alla Guarnigione', () => { dlgClose(); take('daticura', 1); sf.dati = 'guarnigione'; trust('guarnigione', 40); trust('porto', -10); choose('Hai dato i dati sulla cura alla Guarnigione.'); }],
      ['⚓ Alla Lega del Porto', () => { dlgClose(); take('daticura', 1); sf.dati = 'lega'; trust('porto', 40); trust('guarnigione', -15); choose('Hai dato i dati sulla cura alla Lega del Porto.'); }],
      ['🔥 Distruggili', () => { dlgClose(); take('daticura', 1); sf.dati = 'distrutti'; trust('kronos', -30); choose('Hai distrutto i dati sulla cura: nessuno deve avere quel potere.'); }]]));
  }
}
/* --- capitolo 8: la Rocca --- */
function roccaTick() {
  const C = storyCh(); if (!C || C.id !== 'ritorno') return; const sf = SF();
  if (!sf.rocca && Math.hypot(ROCCA.gx - G.p.x, ROCCA.gz + 10 - G.p.z) < 26) { sf.rocca = 1; save(); }
  if (sf.rocca && !sf.rway && !DLG && !S.cineL) {
    const tom = !G.npcGone.roccaGuardia && !sf.tomDead, A = allies();
    cineLines([['', 'Dalle mura della Rocca sale un urlo. Il cancello si apre da solo: il Capo ha tagliato le corde.', 3.5], ['Il Capo', 'Volevate la Rocca? Prendetevela! Ma prima dovete passare da LORO!'], ['', 'Dalla valle, centinaia di sagome barcollano verso il cancello aperto.', 3]], () => {
      const ops = [['⚔️ Entra con la forza' + (A.length ? ' (con ' + A.map(k => FAC_N[k]).join(', ') + ')' : ''), () => { dlgClose(); sf.rway = 'forza'; choose('Sei entrato alla Rocca con la forza.'); if (A.length < 2) { sf.tomDead = 1; choose('Tommaso è morto aprendo il cancello per te: eravate troppo pochi.'); } roccaHorde(10); save(); }]];
      if (tom) ops.push(['🤫 Di nascosto, con Tommaso', () => { dlgClose(); sf.rway = 'nascosto'; choose('Sei entrato alla Rocca di nascosto, con Tommaso.'); roccaHorde(5); save(); }]);
      ops.push(['🚶 Lascia che la Rocca cada', () => { dlgClose(); sf.rway = 'cade'; choose('Hai lasciato che la Rocca cadesse.'); sagaEnd(sf.dati === 'lega' ? 'cura' : 'spenta'); }]);
      sysDlg('🏰 La Rocca', 'L\'ultima scelta', 'I cancelli sono aperti, le orde arrivano. Cosa fai?', ops);
    });
  }
  if ((sf.rway === 'forza' || sf.rway === 'nascosto') && !G.story.end && sf.hordeOn && !zs.some(z => z.rocca && z.hp > 0)) {
    const A = allies(), tom = !sf.tomDead;
    sagaEnd((sf.ally === 'guarnigione' || sf.dati === 'guarnigione') && sf.rway === 'forza' ? 'potere' : tom && A.length >= 2 ? 'nuova' : 'potere');
  }
}
function roccaHorde(n) { SF().hordeOn = 1; for (let i = 0; i < n; i++) { const a = RND() * 6.28, z = spawnZombie(ROCCA.gx + Math.cos(a) * (10 + RND() * 8), ROCCA.gz + 8 + Math.sin(a) * (8 + RND() * 6), 'chase', i === 0 ? 'brute' : 'normal'); if (z) z.rocca = 1; } toast('Fermate l\'orda!', '#ff6a5a'); }
const ENDINGS = {
  nuova: ['Finale · La nuova Rocca', 'Il Capo fugge nella notte e i cancelli si richiudono dietro l\'ultima orda. Tommaso ti mette in mano le chiavi: "Non farla diventare quello che era." Con i tuoi alleati accanto, la Rocca diventa una casa per tutti, non solo per chi paga.'],
  potere: ['Finale · Il prezzo del potere', 'La Rocca è vostra. I soldati della Guarnigione pattugliano le mura, i fucili sempre carichi. Nessuno muore più di fame… ma nessuno può più dire di no. Sei al sicuro. Ti chiedi se sia la stessa cosa che essere liberi.'],
  cura: ['Finale · La cura', 'Volti le spalle alla Rocca in fiamme. Al Porto, nella stiva della nave di Greta, i dati sulla cura diventano provette e speranza. La Rocca non c\'è più, ma la valle forse ha un futuro.'],
  spenta: ['Finale · La comunità si spegne', 'Uno dopo l\'altro, se ne sono andati tutti. Il falò del garage si spegne e nessuno lo riaccende. Kevin cammina da solo verso nord, mentre le orde si prendono la valle, un paese alla volta.']
};
function sagaEnd(kind) {
  if (G.story.end) return; G.story.end = kind; G.story.fin = true; const [t, txt0] = ENDINGS[kind], sfE = SF(), txt = kind === 'potere' && sfE.ally !== 'guarnigione' && sfE.dati !== 'guarnigione' ? 'La Rocca è vostra, ma a caro prezzo. Per tenerla ci vogliono guardie sulle mura e regole dure, proprio come prima. Nessuno muore più di fame… ma la gente abbassa gli occhi quando passi. Ti chiedi se sei diventato come il Capo.' : txt0;
  if (kind === 'nuova' || kind === 'potere') { G.roccaOpen = 1; for (const ch of chunks.values()) setGate(ch, false); G.npcGone.roccaCapo = 1; const capo = npcs.find(n => n.id === 'roccaCapo'); if (capo) removeNpc(capo); }
  choose('Finale: ' + t.replace('Finale · ', ''));
  setTimeout(() => sysDlg(t, 'Fine della storia — il mondo continua', txt + '\n\n' + recap(true), [['Continua a giocare', dlgClose]]), 400);
  gainXP(300, G.p.x, G.p.z); SFX.levelup(); save();
}
function recap(all) { const L2 = (G.choices || []).filter(c => all || c.ch === G.story.ch); return L2.length ? 'Le tue scelte:\n' + L2.map(c => '• ' + c.t).join('\n') : ''; }
/* la comunità si spegne: dopo l'atto 1, se resti senza comunità per un giorno intero */
function comFailTick() {
  if (!storyOn() || G.story.ch < 3) return; const sf = SF(); const ok = G.com && followers().length > 0;
  if (ok) { sf.comLost = null; return; } if (sf.comLost == null) { sf.comLost = G.t; toast('⚠️ La tua comunità è vuota. Se resta così fino a domani, la storia finisce male.', '#ff9a6a'); return; }
  if (G.t - sf.comLost > CYC) sagaEnd('spenta');
}
function sagaTick() {
  if (!G || G.mode !== 'storia' || !G.story || G.story.fin) return;
  feritoMorning(); scuolaTick(); pedaggioTick(); portoTick(); altareTick(); kronosTick(); roccaTick(); comFailTick();
  const C = storyCh(); if (C && C.id === 'fuori' && SF().liaFire && !SF().ferito && nightW > .4 && !DLG && !S.cineL) feritoEvent();
}
/* vecchi salvataggi della storia a 6 capitoli: ripartono dal capitolo 2 con Lia viva */
function sagaMigrate() { if (!G || G.mode !== 'storia' || !G.story || G.story.v === 2) return; const old = G.story.ch; G.story.v = 2; if (old > 0 && !G.story.fin) { G.story.ch = 1; G.story.seen = null; const sf = SF(); sf.liaDead = 0; sf.liaGrave = null; sf.ferito = sf.ferito || 'fuori'; toast('📖 La storia è cambiata: riparti dal capitolo 2, con Lia.', '#ffd36a'); } }
