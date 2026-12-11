
/* ================= COMUNITÀ: bandiera, carte dei sopravvissuti, rarità, livelli, lavori e mini-fabbrica ================= */
const RAR = { comune: { n: 'Comune', col: '#9aa8b0' }, epico: { n: 'Epico', col: '#b06ae8' } };
const WORKS = {
  riposo: { n: 'Riposo', ico: '🛏', d: 'Recupera umore e vita' },
  legna: { n: 'Taglialegna', ico: '🪓', d: 'Porta legna al magazzino' },
  orto: { n: 'Ortolano', ico: '🌱', need: 'orto', d: 'Coltiva verdure negli orti vicino alla bandiera' },
  fornace: { n: 'Fonditore', ico: '🔥', need: 'fornace', d: '2 rottami + 1 legno del magazzino → 1 lingotto' },
  officina: { n: 'Armaiolo', ico: '🔧', need: 'banco', d: '1 lingotto → 6 munizioni, oppure 1 rottame → 3 chiodi' },
  ricerca: { n: 'Esploratore', ico: '🔍', d: 'Va a frugare e torna con roba a caso. A volte si ferisce' },
  guardia: { n: 'Sentinella', ico: '👁', d: 'Tiene lontani gli zombie dalla comunità' }
};
const TAL = { meccanico: ['officina', 'Armaiolo nato: produce il doppio in officina'], infermiere: ['cura', 'Medico: ogni sera cura tutta la comunità'], cuoco: ['cibo', 'Cuoco: la comunità mangia la metà'], cacciatore: ['guardia', 'Cecchino: come sentinella vale il doppio'], poliziotto: ['guardia', 'Capo delle guardie: come sentinella vale il doppio'], muratore: ['legna', 'Boscaiolo: porta il doppio della legna'], insegnante: ['xp', 'Maestro: tutti salgono di livello più in fretta'], contadino: ['orto', 'Pollice verde: raccolto doppio negli orti'] };
const COM_T = CYC / 6, COM_STORE = 'comstore';
const comMembers = () => followers().filter(n => n.mode === 'com');
function comInit(n) { if (!n.rar) n.rar = n.lia || (strHash(n.id + 'r') % 100) < 20 ? 'epico' : 'comune'; n.lvl = n.lvl || 1; n.xp = n.xp || 0; n.work = n.work || 'riposo'; return n; }
const comXpNeed = L => 20 + L * 15;
function comMult(n) { comInit(n); const t = n.rar === 'epico' ? TAL[bio(n).job.k] : null; return (n.rar === 'epico' ? 1.5 + .1 * (n.lvl - 1) : 1 + .15 * (n.lvl - 1)) * (t && t[0] === n.work ? 2 : 1); }
const comNear = k => builds.filter(b => b.k === k && G.com && Math.hypot(b.x - G.com.x, b.z - G.com.z) < 30);
const store = () => G.cont[COM_STORE] = G.cont[COM_STORE] || [];
const sCount = id => store().reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
function sTake(id, q) { const S2 = store(); for (const s of S2) if (s && s.id === id && q > 0) { const k = Math.min(q, s.n); s.n -= k; q -= k; } G.cont[COM_STORE] = S2.filter(s => s && s.n > 0); }
const sAdd = (id, q) => addTo(store(), id, q, 40);
function comLog(t) { const L = G.com.log = G.com.log || []; L.unshift(t); if (L.length > 12) L.length = 12; }
function comFound(x, z) { G.com = { x, z, name: 'Comunità di Kevin', tt: 0, day: Math.floor(G.t / CYC), log: [] }; comLog('Hai fondato la comunità.'); toast('Hai fondato la tua comunità!', '#ffd36a'); tipNote('Comunità: dai ai compagni "Manda alla comunità". Lavorano da soli, ma mangiano dal magazzino ogni giorno: tienilo pieno.', '#ffd36a'); save(); }
function comTurn() {
  const M = comMembers(); if (!M.length) return; const maestro = M.some(n => n.rar === 'epico' && bio(n).job.k === 'insegnante');
  for (const n of M) {
    comInit(n); if (n.down != null) continue; const m = comMult(n), w = n.work; let did = '';
    if (w === 'riposo') { n.mor = Math.min(100, (n.mor ?? 70) + 6); n.hp = Math.min(n.max || 80, n.hp + 15); }
    else if (w === 'legna') { const q = Math.round(2 * m); sAdd('legno', q); did = '+' + q + ' legno'; }
    else if (w === 'orto') { const o = Math.min(3, comNear('orto').length); if (o) { const q = Math.round(o * 1.5 * m); sAdd('verdura', q); did = '+' + q + ' verdure'; } else did = 'manca un orto'; }
    else if (w === 'fornace') { if (!comNear('fornace').length) did = 'manca la fornace'; else { const k = Math.min(Math.max(1, Math.floor(m)), Math.floor(sCount('metallo') / 2), sCount('legno')); if (k > 0) { sTake('metallo', k * 2); sTake('legno', k); sAdd('lingotto', k); did = '+' + k + ' lingotti'; } else did = 'servono rottami e legna'; } }
    else if (w === 'officina') { if (!comNear('banco').length) did = 'manca il banco'; else { const k = Math.max(1, Math.floor(m)); if (sCount('lingotto') >= k) { sTake('lingotto', k); sAdd('munizioni', 6 * k); did = '+' + 6 * k + ' munizioni'; } else if (sCount('metallo') >= 1) { sTake('metallo', 1); sAdd('chiodi', 3); did = '+3 chiodi'; } else did = 'servono lingotti o rottami'; } }
    else if (w === 'ricerca') { if (RND() < Math.min(.9, .5 * m)) { const L = roll(RND() < .6 ? 'cv' : 'cg'); for (const s of L) if (s) sAdd(s.id, s.n); did = L.length ? 'è tornato con ' + L.map(s => s.n + ' ' + IT[s.id].n.toLowerCase()).join(', ') : 'niente di utile'; } if (RND() < .1) { n.hp = Math.max(10, n.hp - 25); did += ' (ferito)'; } }
    else if (w === 'guardia') { let k = 0; for (const z of zs) if (Math.hypot(z.x - G.com.x, z.z - G.com.z) < 24 && RND() < .5 * m) { z.hp -= 45 * m; z.hit = .2; k++; } n.mor = Math.min(100, (n.mor ?? 70) + 1); if (k) did = 'ha respinto ' + k + ' zombie'; }
    n.xp += Math.round(6 * (maestro ? 1.5 : 1)); while (n.lvl < 10 && n.xp >= comXpNeed(n.lvl)) { n.xp -= comXpNeed(n.lvl); n.lvl++; comLog(`${n.name} è salit${bio(n).fem ? 'a' : 'o'} al livello ${n.lvl}!`); if (Math.hypot(n.x - G.p.x, n.z - G.p.z) < 25) floater(n.x, 2.6, n.z, 'Livello ' + n.lvl + '!', '#ffd36a'); }
    if (did) { comLog(`${n.name} (${WORKS[w].n.toLowerCase()}): ${did}`); if (Math.hypot(n.x - G.p.x, n.z - G.p.z) < 20 && did.startsWith('+')) floater(n.x, 2.3, n.z, did, '#9fd67a'); }
  }
  saveFollowers(); if (comOpen()) comRender();
}
function comDay() {
  const M = comMembers(); if (!M.length) return; const cuoco = M.some(n => n.rar === 'epico' && bio(n).job.k === 'cuoco'), medico = M.some(n => n.rar === 'epico' && bio(n).job.k === 'infermiere');
  let hungry = 0;
  for (const n of M) {
    if (n.lia && n.down != null) continue; let fed = cuoco && (G.com.day % 2) ? true : false;
    if (!fed) { const f = ['cibo', 'carnecotta', 'verdura', 'pesce', 'bacche'].find(id => sCount(id) >= (id === 'bacche' ? 2 : 1)); if (f) { sTake(f, f === 'bacche' ? 2 : 1); fed = true; } }
    const drank = sCount('acqua') > 0; if (drank) sTake('acqua', 1);
    if (fed && drank) n.mor = Math.min(100, (n.mor ?? 70) + 5); else { n.mor = Math.max(0, (n.mor ?? 70) - 20); hungry++; }
    if (medico) n.hp = n.max || 80;
    if ((n.mor ?? 70) <= 10 && !n.lia) { n.follow = false; n.mode = 'follow'; n.hx = n.x; n.hz = n.z; n.roam = 1; const it = []; for (const k of [bagT(n), bagP(n)]) { for (const s of G.cont[k] || []) if (s) it.push(s); delete G.cont[k]; } dropBag(G.com.x + 1.5, G.com.z, it); comLog(`${n.name} se n'è andat${bio(n).fem ? 'a' : 'o'}: troppa fame e paura.`); toast(`${n.name} ha lasciato la comunità`, '#ff6a5a'); }
  }
  if (hungry) { comLog(`${hungry} ${hungry === 1 ? 'persona è rimasta' : 'persone sono rimaste'} senza cibo o acqua.`); toast('La comunità ha fame: metti cibo e acqua nel magazzino', '#ffb48a'); }
  saveFollowers();
}
function comTick(dt) {
  const hb = document.getElementById('bCom'); if (hb) hb.hidden = !(G.com || followers().length);
  if (!G.com) return; G.com.tt = (G.com.tt || 0) + dt; if (G.com.tt >= COM_T) { G.com.tt -= COM_T; comTurn(); }
  const day = Math.floor(G.t / CYC); if (G.com.day !== day) { G.com.day = day; comDay(); }
}
// dove si mette ogni membro: alla sua postazione, oppure attorno alla bandiera
function comGoal(n) {
  const W = WORKS[n.work || 'riposo'], st = W && W.need && comNear(W.need)[0], a = (strHash(n.id) % 360) / 57.3;
  return st ? { x: st.x + Math.cos(a) * 1.4, z: st.z + Math.sin(a) * 1.4 } : { x: G.com.x + Math.cos(a) * 3.2, z: G.com.z + Math.sin(a) * 3.2 };
}
/* ---- schermata a carte ---- */
const comOpen = () => { const e = document.getElementById('comP'); return e && !e.hidden; };
function openCom() { if (!G) return; let e = document.getElementById('comP'); if (!e) { e = document.createElement('div'); e.id = 'comP'; document.body.appendChild(e); } e.hidden = false; S.paused = true; comRender(); }
function closeCom() { const e = document.getElementById('comP'); if (e) e.hidden = true; S.paused = false; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function comCard(n) {
  comInit(n); const r = RAR[n.rar], b = bio(n), t = n.rar === 'epico' ? TAL[b.job.k] : null, inCom = n.mode === 'com', need = comXpNeed(n.lvl);
  const works = Object.entries(WORKS).map(([k, w]) => `<button class="cw${n.work === k ? ' on' : ''}" data-w="${k}" data-id="${esc(n.id)}" title="${esc(w.d)}">${w.ico} ${w.n}</button>`).join('');
  return `<div class="ccard ${n.rar}" style="--rc:${r.col}">
    <div class="cc-top"><div class="cc-av">${esc(n.name[0])}</div><div class="cc-nm"><b>${esc(n.name)}</b><span class="cc-r">${r.n}</span><small>${esc(jobName(n))}</small></div><div class="cc-lv">Lv ${n.lvl}</div></div>
    <div class="cc-bar"><i style="width:${n.lvl >= 10 ? 100 : Math.round(n.xp / need * 100)}%"></i></div>
    <div class="cc-st">❤ ${Math.round(n.hp)}/${n.max || 80} · Umore ${Math.round(n.mor ?? 70)}%</div>
    ${t ? `<div class="cc-tal">★ ${esc(t[1])}</div>` : `<div class="cc-tal dim">Sale di livello lavorando: a livello 5 vale quanto un epico</div>`}
    ${inCom ? `<div class="cc-w">${works}</div><div class="cc-wd">${esc(WORKS[n.work].d)}</div>` : ''}
    <div class="cc-act">${inCom ? `<button data-go="${esc(n.id)}">👣 Vieni con me</button>` : G.com ? `<button data-send="${esc(n.id)}">🏠 Manda alla comunità</button>` : ''}</div></div>`;
}
function comRender() {
  const e = document.getElementById('comP'); if (!e) return; const M = followers().map(comInit), inC = M.filter(n => n.mode === 'com'), out = M.filter(n => n.mode !== 'com');
  const food = ['cibo', 'carnecotta', 'verdura', 'pesce'].reduce((a, id) => a + sCount(id), 0) + Math.floor(sCount('bacche') / 2), water = sCount('acqua'), days = inC.length ? Math.floor(Math.min(food, water) / inC.length) : 0;
  e.innerHTML = `<div class="com-box"><div class="com-h">${G.com ? `<input id="comName" maxlength="28" value="${esc(G.com.name)}"><span class="com-sub">${inC.length} ${inC.length === 1 ? 'persona' : 'persone'} · cibo ${food} · acqua ${water} · ${inC.length ? (days >= 1 ? 'scorte per ' + days + (days === 1 ? ' giorno' : ' giorni') : '<b class="warn">scorte finite!</b>') : 'nessuno al lavoro'}</span>` : `<b>Nessuna comunità</b><span class="com-sub">Costruisci la Bandiera della comunità (in Base) per fondarla</span>`}<button id="comX">✕</button></div>
    ${G.com ? `<div class="com-tools"><button id="comStore">📦 Magazzino</button><button id="comDep">⬇ Deposita cibo e acqua</button></div>` : ''}
    ${inC.length ? `<div class="sec"><span>Nella comunità</span></div><div class="com-cards">${inC.map(comCard).join('')}</div>` : ''}
    ${out.length ? `<div class="sec"><span>Con te</span></div><div class="com-cards">${out.map(comCard).join('')}</div>` : ''}
    ${!M.length ? '<p class="com-empty">Non hai ancora compagni. Aiuta i sopravvissuti che incontri: dopo un favore si uniscono a te.</p>' : ''}
    ${G.com && G.com.log && G.com.log.length ? `<div class="sec"><span>Ultime notizie</span></div><ul class="com-log">${G.com.log.slice(0, 6).map(l => '<li>' + esc(l) + '</li>').join('')}</ul>` : ''}</div>`;
  e.querySelector('#comX').onclick = closeCom;
  const nm = e.querySelector('#comName'); if (nm) nm.onchange = () => { G.com.name = nm.value.trim() || 'Comunità di Kevin'; save(); };
  const st = e.querySelector('#comStore'); if (st) st.onclick = () => { closeCom(); openContainer({ id: COM_STORE, k: 'cassa', x: G.com.x, z: G.com.z, title: 'Magazzino · ' + G.com.name }, 40); };
  const dp = e.querySelector('#comDep'); if (dp) dp.onclick = () => { let k = 0; for (let i = 0; i < G.inv.length; i++) { const s = G.inv[i]; if (s && (FOODS[s.id] || s.id === 'verdura' || s.id === 'acqua')) { const left = sAdd(s.id, s.n); k += s.n - left; if (left) s.n = left; else G.inv[i] = null; } } toast(k ? 'Depositati ' + k + ' tra cibo e acqua' : 'Non hai cibo o acqua da depositare', k ? '#9fd67a' : '#c9c0aa'); save(); comRender(); };
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.id); if (!n) return; n.work = b.dataset.w; const W = WORKS[n.work]; if (W.need && !comNear(W.need).length) toast(`Per questo lavoro serve: ${PIECES[W.need].n.toLowerCase()} vicino alla bandiera`, '#ffb48a'); saveFollowers(); comRender(); });
  e.querySelectorAll('[data-send]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.send); if (!n) return; comInit(n); n.mode = 'com'; comLog(`${n.name} si è unit${bio(n).fem ? 'a' : 'o'} alla comunità.`); saveFollowers(); comRender(); });
  e.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const n = npcs.find(q => q.id == b.dataset.go); if (!n) return; n.mode = 'follow'; saveFollowers(); comRender(); });
}
{ const hb = document.getElementById('bCom'); if (hb) hb.onclick = () => openCom(); }
