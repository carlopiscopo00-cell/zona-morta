
/* ================= DIALOGHI COERENTI: ogni sopravvissuto ha una storia sola ================= */
const FEM = new Set(['Giulia', 'Sara', 'Elena', 'Chiara', 'Francesca', 'Valentina', 'Martina', 'Alessia', 'Federica', 'Ilaria', 'Rita', 'Anna']);
const JOBS = [
  { k: 'meccanico', m: 'il meccanico', f: 'la meccanica', perk: 'ti sistemo le armi, così si consumano molto meno.', tell: 'Dice di fare il meccanico, ma ha le mani lisce e pulitissime, senza un graffio.', clue: 'Ha le mani nere di grasso, come chi lavora sui motori.' },
  { k: 'infermiere', m: 'l\'infermiere', f: 'l\'infermiera', perk: 'se sei ferito ti curo con le bende che porto con me.', tell: 'Dice di essere infermiere, ma ha guardato le tue bende come se non sapesse a cosa servono.', clue: 'Ti ha guardato le ferite con occhio esperto.' },
  { k: 'cuoco', m: 'il cuoco', f: 'la cuoca', perk: 'so arrangiarmi: mi basta un pasto al giorno invece di due.', tell: 'Dice di aver fatto il cuoco per vent\'anni, ma non sa cosa sia un soffritto.', clue: 'Annusa l\'aria cercando qualcosa da mettere sul fuoco.' },
  { k: 'cacciatore', m: 'il cacciatore', f: 'la cacciatrice', perk: 'colpisco forte e miro bene.', tell: 'Dice di essere un cacciatore, ma tiene l\'ascia al contrario.', clue: 'Si muove piano, senza fare rumore, come chi è abituato ai boschi.' },
  { k: 'poliziotto', m: 'il poliziotto', f: 'la poliziotta', perk: 'reggo bene i colpi e picchio forte.', tell: 'Dice di essere un poliziotto, ma non sa nemmeno come si toglie la sicura.', clue: 'Controlla gli angoli prima di parlare, come chi ha fatto le ronde.' },
  { k: 'muratore', m: 'il muratore', f: 'la muratrice', perk: 'porto più roba: 8 oggetti invece di 6.', tell: 'Dice di aver fatto il muratore, ma non riesce a sollevare nemmeno il suo zaino.', clue: 'Ha spalle larghe e calli sulle mani.' },
  { k: 'insegnante', m: 'il professore', f: 'la professoressa', perk: 'ti insegno qualcosa ogni giorno: guadagni più esperienza.', tell: 'Dice di essere un professore, ma sbaglia i verbi a ogni frase.', clue: 'Parla piano e sceglie le parole con cura.' },
  { k: 'contadino', m: 'il contadino', f: 'la contadina', perk: 'raccolgo bacche per strada e te le metto nello zaino.', tell: 'Dice di essere contadino, ma non distingue le bacche buone da quelle velenose.', clue: 'Ha terra sotto le unghie e la pelle cotta dal sole.' }
];
const LOSS = ['Ho perso mia moglie il primo giorno. Era andata a prendere il pane.', 'Mio figlio era a scuola quando è cominciato. Non so dove sia.', 'Il mio gruppo è stato travolto da un\'orda al ponte. Solo io sono scappato.', 'I miei genitori… si sono trasformati in casa. Ho dovuto chiudere la porta e andarmene.', 'Sono rimasto chiuso in cantina per settimane. Quando sono uscito, non c\'era più nessuno.', 'Avevo un cane, Pepe. Mi ha salvato due volte. La terza no.', 'Eravamo in quindici in palestra. Una notte qualcuno ha lasciato aperta la porta.'];
const LOSS_F = ['Ho perso mio marito il primo giorno. Era andato a prendere il pane.', 'Mia figlia era a scuola quando è cominciato. Non so dove sia.', 'Il mio gruppo è stato travolto da un\'orda al ponte. Solo io sono scappata.', 'I miei genitori… si sono trasformati in casa. Ho dovuto chiudere la porta e andarmene.', 'Sono rimasta chiusa in cantina per settimane. Quando sono uscita, non c\'era più nessuno.', 'Avevo un cane, Pepe. Mi ha salvata due volte. La terza no.', 'Eravamo in quindici in palestra. Una notte qualcuno ha lasciato aperta la porta.'];
const TEMPER = { diffidente: ['E tu? Chi mi dice che posso fidarmi?', 'Tieni le mani dove posso vederle.'], chiacchierone: ['Scusa, parlo tanto: è che non vedevo una persona viva da giorni.', 'Sai che prima la gente si lamentava del traffico? Ah!'], nervoso: ['Parliamo piano, ti prego. Loro sentono tutto.', 'Hai sentito? No… niente. Scusa.'], calmo: ['Siamo vivi. Per oggi basta questo.', 'Un passo alla volta. Così si sopravvive.'] };
const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
function bio(n) {
  if (n.bio) return n.bio;
  const R = rng(strHash(n.id + '|' + n.name)), fem = FEM.has(n.name), job = JOBS[(R() * JOBS.length) | 0], tk = Object.keys(TEMPER);
  const town = TOWNS[(R() * TOWNS.length) | 0]; let fake = TOWNS[(R() * TOWNS.length) | 0]; if (fake === town) fake = TOWNS[(TOWNS.indexOf(town) + 7) % TOWNS.length];
  n.bio = { fem, job, town, fake, loss: (fem ? LOSS_F : LOSS)[(R() * LOSS.length) | 0], temper: tk[(R() * tk.length) | 0], tl: R() };
  return n.bio;
}
const jobName = n => { const b = bio(n); return b.fem ? b.job.f : b.job.m; };
const mem = n => { G.met = G.met || {}; return G.met[n.id] = G.met[n.id] || {}; };
function greet(n) {
  const b = bio(n), M = mem(n), R = rng(strHash(n.id)), t = TEMPER[b.temper];
  let txt;
  if (M.fed) txt = 'Sei tu! Non ho dimenticato quello che hai fatto per me.';
  else if (M.who) txt = `Di nuovo tu. Sono ${n.name}, ti ricordi? ` + t[1];
  else txt = LINES.hello[(R() * LINES.hello.length) | 0];
  talkMenu(n, txt);
}
// una domanda alla volta: quando ha risposto, quella domanda sparisce e compare la successiva
function talkMenu(n, text) {
  const b = bio(n), M = mem(n), trait = n.type === 'trait';
  const Q = [
    ['who', 'Chi sei?', () => `Mi chiamo ${n.name}. Facevo ${jobName(n)} a ${b.town}. ${TEMPER[b.temper][0]}`],
    ['story', 'Cosa ti è successo?', () => trait && b.tl < .7 ? `Quando sono scappato da ${b.fake}… cioè, da ${b.town}… è stato un caos. Preferisco non parlarne. Tu piuttosto: hai una base? Scorte?` : b.loss],
    ['skill', 'Cosa sai fare?', () => `Facevo ${jobName(n)}. Se viaggiamo insieme, ${b.job.perk}`],
    ['info', 'Hai visto qualcosa qui intorno?', () => {
      let best = null, bd = 1e9; for (const P of poiNear(6)) { if (G.poi && G.poi[P.id] === 'f') continue; const d = Math.hypot(P.x - G.p.x, P.z - G.p.z); if (d > 25 && d < bd) { bd = d; best = P; } }
      if (best && !(trait && b.tl < .5)) { G.poi = G.poi || {}; G.poi[best.id] = 'k'; return `Sì. ${best.k === 'campi' ? 'Ci sono' : 'C\'è'} ${art(best.k)}${POI_N[best.k].toLowerCase()}, a ${fmtDist(bd)} da qui. Te l'ho segnato: segui il ? sulla bussola.`; }
      return trait ? 'Qui intorno? Niente di interessante. Dimmi di te, piuttosto: dove dormi?' : 'Niente di buono. Solo morti che camminano.';
    }]
  ];
  const nx = Q.find(q => !M[q[0]]), opts = [];
  if (nx) opts.push({ t: '💬 ' + nx[1], f: () => { M[nx[0]] = 1; talkMenu(n, nx[2]()); } });
  if (!n.observed) opts.push({ t: '👁 Osserva bene', f: () => { n.observed = true; const r = rng(strHash(n.id + 'o'))(); const line = trait ? (r < .8 ? (M.who ? b.job.tell : pickLine(LINES.clue_trait)) : pickLine(LINES.clue_vague)) : (r < .85 ? (M.who ? b.job.clue : pickLine(LINES.clue_civ)) : pickLine(LINES.clue_vague)); talkMenu(n, '(' + line + ')'); } });
  if (n.inv.length) opts.push({ t: '🔁 Scambiamo?', f: () => tradeMenu(n) });
  opts.push({ t: '🤝 Unisciti a me', f: () => recruitMenu(n) }, { t: 'Ciao', f: dlgClose });
  dlgShow(n, text, opts);
}
const art = k => ({ incidente: 'un ', campeggio: 'un ', pozzo: 'un ', frutteto: 'un ', campi: 'dei ', torre: 'una ', elicottero: 'un ', chiesa: 'una ', cadavere: 'un ', antenna: 'un\'', autofumo: 'un\'', pontile: 'un ' }[k] || '');

/* ================= COMPAGNI: ti seguono, combattono, portano roba ================= */
const MAXF = 2;
const bagT = n => 'fb' + n.id, bagP = n => 'fp' + n.id;
// uno zaino a terra (segnato sulla mappa) con dentro le cose: niente va mai perso
function dropBag(x, z, items) { items = (items || []).filter(s => s && s.n > 0); if (!items.length) return null; const id = 'zaino' + (G.cid = (G.cid || 0) + 1); G.cont[id] = items; (G.ev = G.ev || []).push({ id, kind: 'start', x, z, t0: G.t, reward: 1, bag: 1 }); return id; }
// rimette nello zaino del giocatore le cose di un compagno; quello che non entra finisce in uno zaino a terra
function giveBackBags(n) { const over = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) { const left = addTo(G.inv, s.id, s.n, capacity()); if (left) over.push(Object.assign({}, s, { n: left })); } delete G.cont[k]; } if (over.length) { dropBag(G.p.x, G.p.z, over); toast('Zaino pieno: il resto è in uno zaino a terra', '#ffb48a'); } }
const capT = n => bio(n).job.k === 'muratore' ? 8 : 6;
function joinParty(n, gift) {
  n.follow = true; n.mode = 'follow'; n.sit = false; n.roam = 0; n.free = 0; n.travel = null; n.mor = 70; n.miss = 0;
  const P2 = G.cont[bagP(n)] = G.cont[bagP(n)] || [], T2 = G.cont[bagT(n)] = G.cont[bagT(n)] || [];
  for (const [id, q] of gift || []) addTo(P2, id, q, 5);
  for (const s of n.inv) { const pers = FOODS[s.id] || s.id === 'acqua' || s.id === 'bende' || s.id === 'medkit'; const left = pers ? addTo(P2, s.id, s.n, 5) : s.n; if (left) addTo(T2, s.id, left, capT(n)); } n.inv = [];
  if (bio(n).job.k === 'poliziotto') { n.max = 110; n.hp = Math.min(110, n.hp + 30); }
  comInit(n); if (n.rar === 'epico') setTimeout(() => toast(`★ ${n.name} è un sopravvissuto EPICO: ${TAL[bio(n).job.k][1]}`, '#d9a6ff'), 1600);
  G.cont[bagT(n)] = G.cont[bagT(n)] || []; mem(n).fed = gift && gift.length ? 1 : mem(n).fed;
  saveFollowers(); gainXP(10, n.x, n.z); toast(n.name + ' si unisce a te', '#9fd67a');
}
function recruitMenu(n) {
  if (n.type === 'bandit') return dlgShow(n, 'Con te? Mai.', [{ t: 'Chiudi', f: dlgClose }]);
  if (followers().filter(q => !q.lia).length >= MAXF) return talkMenu(n, 'Siete già in due con te. Troppe bocche da sfamare: per altri servirà una base vera.');
  if (n.free) { joinParty(n); dlgShow(n, 'Mi hai salvato la vita. Vengo con te, e non lo dimentico.', [{ t: 'Andiamo', f: dlgClose }]); return; }
  if (n.type === 'trait') return dlgShow(n, 'Certo, volentieri! Non serve niente, davvero. Allora… dove tieni le tue scorte?', [
    { t: 'Andiamo', f: () => { joinParty(n); n.betrayT = 120 + RND() * 200; dlgClose(); } },
    { t: 'Ci ho ripensato', f: () => talkMenu(n, 'Peccato. Sarà per un\'altra volta.') }]);
  if (!mem(n).favOk && n.type === 'civ' && !n.rescued) return favorOffer(n);
  const can = count('cibo') >= 2 && count('acqua') >= 1;
  dlgShow(n, 'Vengo con te, ma ho bisogno di mangiare: due scatolette e una bottiglia d\'acqua. Le tengo nel mio zaino per i prossimi pasti.', [
    { cls: 'trade', t: `<span class="trr"><span class="tri">${ico('cibo')}<b>×2</b></span><span class="tri">${ico('acqua')}<b>×1</b></span><em>→</em><span class="tri">🤝</span></span><small>Dai 2 scatolette e 1 acqua</small>`, dis: !can, f: () => { take('cibo', 2); take('acqua', 1); joinParty(n, [['cibo', 2], ['acqua', 1]]); dlgClose(); } },
    { t: can ? 'Non ora' : 'Non le ho', f: () => talkMenu(n, 'Torna quando le avrai. Io resto qui.') }]);
}
const morTxt = m => m > 75 ? 'alto' : m > 45 ? 'buono' : m > 20 ? 'basso' : 'pessimo';
function followerMenu(n, msg) {
  const P2 = G.cont[bagP(n)] || [], food = P2.filter(s => s && FOODS[s.id]).reduce((a, s) => a + s.n, 0), water = P2.filter(s => s && s.id === 'acqua').reduce((a, s) => a + s.n, 0);
  const hurt = n.hp < (n.max || 80), hasB = count('bende') || count('medkit');
  const head = msg || (n.mode === 'wait' ? 'Resto qui finché non mi chiami.' : n.mode === 'base' ? 'Tengo d\'occhio la base.' : 'Sono con te. Cosa facciamo?');
  const info = `Vita ${Math.max(0, Math.round(n.hp))}/${n.max || 80} · Morale ${morTxt(n.mor ?? 70)} · Scorte: ${food} cibo, ${water} acqua\nCosa sa fare: «${bio(n).job.perk}»`;
  sysDlg(n.name, 'Nel tuo gruppo · ' + jobName(n).replace(/^(il |la |l')/, ''), head + '\n' + info, [
    ['🎒 Zaino', () => { dlgClose(); openContainer({ id: bagT(n), k: 'fbag', x: n.x, z: n.z, title: 'Zaino di ' + n.name }, capT(n)); }],
    ['🃏 Scheda e comunità', () => { dlgClose(); openCom(); }],
    ['🍞 Scorte e arma', () => { dlgClose(); openContainer({ id: bagP(n), k: 'fpers', x: n.x, z: n.z, title: 'Scorte di ' + n.name }, 5); }],
    ...(hurt && hasB ? [['🩹 Curalo', () => { const k = count('bende') ? 'bende' : 'medkit'; take(k, 1); n.hp = Math.min(n.max || 80, n.hp + (k === 'bende' ? 30 : 75)); SFX.pickup(); saveFollowers(); followerMenu(n, 'Grazie. Va molto meglio.'); }]] : []),
    [n.mode === 'follow' ? '✋ Aspetta qui' : '👣 Seguimi', () => { if (n.mode === 'follow') { n.mode = 'wait'; n.wx = n.x; n.wz = n.z; } else n.mode = 'follow'; saveFollowers(); dlgClose(); }],
    ...(n.lia ? [] : [['Lascia il gruppo', () => { n.follow = false; n.betrayT = null; n.hx = n.x; n.hz = n.z; n.roam = 1; giveBackBags(n); saveFollowers(); dlgClose(); toast(n.name + ' se ne va per la sua strada', '#c9c0aa'); }, 'red']]),
    ['Chiudi', dlgClose]
  ]);
}
function talkMenuF(n) { // con un compagno si chiacchiera, senza ripetere le presentazioni
  const b = bio(n), M = mem(n); M.who = 1;
  const lines = [b.loss, `Penso spesso a ${b.town}. Chissà se c'è ancora qualcuno.`, TEMPER[b.temper][1], `Quando facevo ${jobName(n)} non avrei mai immaginato una cosa del genere.`];
  M.chat = ((M.chat || 0) + 1) % lines.length; followerMenu(n, '"' + lines[M.chat] + '"');
}
const FOODS = { cibo: 1, carnecotta: 1, bacche: .5 };
// pasti, cure con le bende, perk del mestiere, arma dallo zaino personale
function partyTick(dt) {
  const ph = G.t % CYC, meal = ph >= 60 * DK && ph < 60 * DK + 2 ? 'm' : ph >= 300 * DK && ph < 300 * DK + 2 ? 's' : null, day = Math.floor(G.t / CYC);
  for (const n of followers()) {
    const P2 = G.cont[bagP(n)] = G.cont[bagP(n)] || [], b = bio(n);
    if (n.down != null) continue;
    if (n.hp < (n.max || 80) * .6 && !zs.some(z => Math.hypot(z.x - n.x, z.z - n.z) < 12)) n.hp = Math.min((n.max || 80) * .6, n.hp + dt * .8);
    // arma migliore dello zaino personale
    let best = null; for (const s of P2) if (s && IT[s.id].slot === 'mano' && !IT[s.id].gun && (!best || IT[s.id].dmg > IT[best].dmg)) best = s.id;
    if (best !== (n.weapon || null)) { n.weapon = best; attachWeapon(n.c, best); }
    // si cura da solo, ma solo con bende o kit
    if (n.hp < (n.max || 80) * .45) { const k = P2.find(s => s && (s.id === 'bende' || s.id === 'medkit')); if (k) { k.n--; if (!k.n) P2.splice(P2.indexOf(k), 1); n.hp = Math.min(n.max || 80, n.hp + (k.id === 'bende' ? 30 : 75)); floater(n.x, 2.4, n.z, '+cura', '#9fd67a'); } }
    // pasti: due al giorno (il cuoco uno)
    const key = day + meal;
    if (n.freeUntil && G.t >= n.freeUntil) { n.freeUntil = 0; toast(n.name + ': da adesso mi servono cibo e acqua nel mio zaino', '#ffd36a'); saveFollowers(); }
    if (meal && !n.lia && n.mode !== 'com' && !(n.freeUntil > G.t) && n.lastMeal !== key && !(b.job.k === 'cuoco' && meal === 'm')) {
      n.lastMeal = key; let ate = false;
      const f = P2.find(s => s && (s.id === 'cibo' || s.id === 'carnecotta')) || P2.find(s => s && s.id === 'bacche' && s.n >= 2);
      if (f) { const q = f.id === 'bacche' ? 2 : 1; f.n -= q; if (f.n <= 0) P2.splice(P2.indexOf(f), 1); ate = true; }
      if (meal === 's') { const w = P2.find(s => s && s.id === 'acqua'); if (w) { w.n--; if (!w.n) P2.splice(P2.indexOf(w), 1); } else ate = false; }
      if (ate) { n.miss = 0; n.mor = Math.min(100, (n.mor ?? 70) + 8); floater(n.x, 2.4, n.z, 'mangia', '#c9c0aa'); }
      else { n.miss = (n.miss || 0) + 1; n.mor = Math.max(0, (n.mor ?? 70) - 25); toast(`${n.name} ha fame${meal === 's' ? ' e sete' : ''}: mettigli cibo${meal === 's' ? ' e acqua' : ''} nello zaino personale`, '#ffb48a');
        if (n.miss >= 3) { if (n.betrayT != null) betray(n); else { n.follow = false; n.hx = n.x; n.hz = n.z; n.roam = 1; const it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } dropBag(n.x, n.z, it); toast(`${n.name} se n'è andato: non poteva più aspettare${it.length ? '. Ha lasciato a terra le tue cose' : ''}`, '#ff6a5a'); } saveFollowers(); continue; } }
      saveFollowers();
    }
    // perk
    n.pk = (n.pk || 0) - dt;
    if (b.job.k === 'infermiere' && G.p.hp < 45 && n.pk <= 0 && n.d < 6) { const k = P2.find(s => s && s.id === 'bende'); if (k) { k.n--; if (!k.n) P2.splice(P2.indexOf(k), 1); G.p.hp = Math.min(100, G.p.hp + 30); n.pk = 20; toast(n.name + ' ti fascia le ferite (+30 vita)', '#9fd67a'); } }
    if (b.job.k === 'contadino' && n.pk <= 0) { n.pk = 120 + RND() * 60; const T2 = G.cont[bagT(n)] = G.cont[bagT(n)] || []; if (!addTo(T2, 'bacche', 1 + ((RND() * 2) | 0), capT(n))) floater(n.x, 2.4, n.z, '+bacche', '#d23a3a'); }
  }
}
const partyHas = k => followers().some(n => n.down == null && bio(n).job.k === k);
function downNpc(n) { n.hp = 0; n.down = 60; n.hostile = false; playA(n.c, 'die', .15, true); toast(n.name + ' è a terra! Rialzalo con delle bende prima che sia tardi', '#ff6a5a'); SFX.hurt(); }
function reviveNpc(n) { const k = count('bende') ? 'bende' : count('medkit') ? 'medkit' : null; if (!k) { toast('Ti servono bende o un kit medico', '#ff6a5a'); return; } take(k, 1); n.down = null; n.hp = k === 'bende' ? 30 : 70; playA(n.c, 'idle', .3); toast(n.name + ' è di nuovo in piedi', '#9fd67a'); gainXP(5, n.x, n.z); saveFollowers(); }
