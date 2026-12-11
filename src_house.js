
/* ================= CASE: giardini, barricate, casa sicura ================= */
// giardino attorno alle case grandi: recinzione, capanno, altalena, cuccia, siepi…
function houseYard(kind, W, D, X0, X1, Z0, Z1, gaps, full, cols, dr, trim, ch, wx, wz, id, conts, propsIn) {
  const front = gaps.find(g => g.ext && g.z > 0), fx = front ? front.x : 0, pz = kind === 'campagna' ? 2.6 : 0;
  const FZ = Z1 + 1.5 + pz, BZ = Z0 - 4.2, LX = X0 - 2.4, RX = X1 + 2.4, wood = '#e8e0d0', post = '#d8d0c0';
  const box = (w, h, d, col, x, y, z, rx = 0, ry = 0, rz = 0) => full.add('vm', part(Bx(w, h, d), col, x, y, z, rx, ry, rz));
  const pl = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => full.add('planks', tpart(1.2, Bx(w, h, d), '#ffffff', x, y, z, rx, ry, rz));
  const colB = (x, z, hw, hd) => cols.push({ t: 'b', x: wx(x), z: wz(z), hw, hd });
  const fenceCol = dr() < .5 ? wood : '#8a6a46', picket = (a, b, fixed, ax, gap) => {
    for (let v = a; v <= b + .01; v += .38) { if (gap && v > gap[0] && v < gap[1]) continue; box(.08, .9, .05, fenceCol, ax === 'x' ? v : fixed, .45, ax === 'x' ? fixed : v); }
    const segs = gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]];
    for (const [p, q] of segs) { if (q - p < .2) continue; const c = (p + q) / 2, L = q - p; for (const y of [.3, .7]) box(ax === 'x' ? L : .05, .07, ax === 'x' ? .05 : L, fenceCol, ax === 'x' ? c : fixed, y, ax === 'x' ? fixed : c); cols.push({ t: 'b', x: wx(ax === 'x' ? c : fixed), z: wz(ax === 'x' ? fixed : c), hw: ax === 'x' ? L / 2 : .1, hd: ax === 'x' ? .1 : L / 2, low: 1 }); }
  };
  picket(LX, RX, FZ, 'x', [fx - 1, fx + 1]); picket(LX, RX, BZ, 'x'); picket(BZ, FZ, LX, 'z'); picket(BZ, FZ, RX, 'z');
  // vialetto
  full.add('concrete', tpart(1.5, Bx(1.4, .04, FZ - Z1 + .1), '#c8c0b0', fx, .02, (Z1 + FZ) / 2));
  // portico per la casa di campagna
  if (kind === 'campagna') { const pw = W * .72; pl(pw, .14, 2.4, -W * .1, .07, Z1 + 1.2); for (const sx of [-1, 1]) for (const sz of [Z1 + 2.3]) { pl(.16, 2.5, .16, -W * .1 + sx * (pw / 2 - .1), 1.25, sz); colB(-W * .1 + sx * (pw / 2 - .1), sz, .12, .12); } box(pw + .3, .1, 2.8, '#5a4a3a', -W * .1, 2.55, Z1 + 1.3, -.12, 0, 0); for (let i = 0; i < 2; i++) box(.6, .5, .6, '#7a5a3a', -W * .1 + (i ? 1.4 : -1.4), .3, Z1 + 1.4); }
  // oggetti del giardino dietro casa
  const spots = [[LX + 1.6, BZ + 1.6], [RX - 1.6, BZ + 1.6], [(X0 + X1) / 2, BZ + 1.4]];
  const yardCrate = (x, z, t, k2) => { if (dr() < .45) return; const cid = id + '/y' + conts.length, cm = crateMesh(t, !!G.cont[cid]); cm.position.set(x, 0, z); cm.rotation.y = dr() * .6 - .3; propsIn.push(cm); colB(x, z, .5, .4); conts.push({ id: cid, k: k2, x: wx(x), z: wz(z), ix: wx(x), iz: wz(z + 1) , crate: cm }); };
  const pickK = () => ['capanno', 'altalena', 'cuccia', 'orto', 'stendino', 'barbecue', 'fienile'][(dr() * 7) | 0];
  for (const [x, z] of spots) {
    if (dr() < .25) continue; let k = pickK(); if (k === 'fienile' && kind !== 'campagna') k = 'capanno';
    if (k === 'capanno') { pl(2, 2, 1.8, x, 1, z + .1); box(2.3, .12, 2.1, '#5a5a58', x, 2.1, z + .1, .1, 0, 0); box(.7, 1.6, .05, '#4a3a2a', x, .8, z + 1.02); colB(x, z + .1, 1, .9); yardCrate(x + 1.6, z + .3, 'g', 'cg'); }
    else if (k === 'fienile') { box(3.4, 2.8, 3, '#a83a2a', x, 1.4, z); full.add('vm', part(Cy(1.8, 1.8, 3.2, 3), '#5a3a2a', x, 3.4, z, PI / 2, 0, 0, 1, 1, .55)); box(1.4, 2, .05, '#f0e8d8', x, 1, z + 1.51); colB(x, z, 1.7, 1.5); yardCrate(x + 2.35, z + .6, 'v', 'fattoria'); }
    else if (k === 'altalena') { for (const sx of [-1, 1]) { box(.08, 2.2, .08, '#c83a2a', x + sx * 1, 1.05, z - .5, .25, 0, 0); box(.08, 2.2, .08, '#c83a2a', x + sx * 1, 1.05, z + .5, -.25, 0, 0); } box(2.2, .08, .08, '#c83a2a', x, 2.1, z); for (const sx of [-.45, .45]) { box(.02, 1.5, .02, '#8a8a8a', x + sx - .15, 1.3, z); box(.02, 1.5, .02, '#8a8a8a', x + sx + .15, 1.3, z); box(.45, .05, .25, '#3a6aa8', x + sx, .55, z, 0, 0, sx > 0 ? .15 : 0); } colB(x, z, 1.1, .6); }
    else if (k === 'cuccia') { box(1, .8, 1.1, '#9a6a3a', x, .4, z); full.add('vm', part(Cy(.75, .75, 1.2, 3), '#6a3a22', x, 1, z, PI / 2, 0, 0, 1, 1, .5)); box(.4, .5, .05, '#1a1410', x, .3, z + .56); colB(x, z, .55, .6); }
    else if (k === 'orto') { box(2.4, .25, 1.4, '#7a5434', x, .12, z); for (let i = 0; i < 6; i++) full.add('vm', part(Ic(.16 + dr() * .08), dr() < .5 ? '#5aa83a' : '#7ab84a', x - .9 + (i % 3) * .9, .38, z - .3 + (i >> 1 & 1) * .6)); colB(x, z, 1.2, .7); }
    else if (k === 'stendino') { for (const sx of [-1.2, 1.2]) box(.06, 1.8, .06, '#9a9a96', x + sx, .9, z); box(2.4, .015, .015, '#e8e0d0', x, 1.75, z); for (let i = 0; i < 4; i++) box(.4, .55, .02, ['#c83a2a', '#3a6aa8', '#e8e0d0', '#d8b040'][i], x - .9 + i * .6, 1.45, z, 0, 0, (dr() - .5) * .1); colB(x - 1.2, z, .1, .1); colB(x + 1.2, z, .1, .1); }
    else if (k === 'barbecue') { full.add('vm', part(Cy(.4, .3, .5, 10), '#2a2a2a', x, .85, z)); for (let i = 0; i < 3; i++) box(.05, .7, .05, '#2a2a2a', x + Math.cos(i * 2.1) * .3, .35, z + Math.sin(i * 2.1) * .3); colB(x, z, .4, .4); }
  }
  // siepi lungo i lati e bidoni davanti
  for (const sx of [LX + .5, RX - .5]) for (let z = BZ + 4.5; z < FZ - 1.2; z += 1.1) if (dr() < .55) full.add('vm', part(Ic(.48 + dr() * .15), dr() < .5 ? '#4a8a3a' : '#5a9a42', sx, .42, z, 0, dr() * 3, 0, 1, .85, 1));
  if (dr() < .7) { const bx = fx + (dr() < .5 ? -1 : 1) * 2.2; for (let i = 0; i < 2; i++) { box(.55, .9, .55, i ? '#3a6a3a' : '#3a3a42', bx + i * .65, .45, FZ - .5); } colB(bx + .3, FZ - .5, .6, .3); }
}

/* --- barricate sulle finestre e porte rinforzate --- */
const barrHp = w => G.barr && G.barr[w.id] != null ? G.barr[w.id] : w.pre ? 60 : w.sealed ? 80 : 0;
function barrMesh(ch, w) {
  ch.barrM = ch.barrM || {}; if (ch.barrM[w.id]) return;
  const ax = w.ax === 'x', ps = []; for (let i = 0; i < 3; i++) { const y = 1.25 + i * .3; ps.push(tpart(1.2, Bx(ax ? w.ww + .4 : .1, .17, ax ? .1 : w.ww + .4), '#c8b08a', 0, y, 0, ax ? 0 : (i - 1) * .12, 0, ax ? (i - 1) * .12 : 0)); }
  const g = merge(ps), m = new T.Mesh(g, TM.planks || VM); const sg = ax ? Math.sign(w.oz - w.z) : Math.sign(w.ox - w.x); m.position.set(w.x + (ax ? 0 : sg * .17), 0, w.z + (ax ? sg * .17 : 0)); m.castShadow = true; ch.group.add(m); ch.disp.push(g); ch.barrM[w.id] = m;
}
function dropBarrMesh(w) { for (const ch of chunks.values()) if (ch.barrM && ch.barrM[w.id]) { ch.group.remove(ch.barrM[w.id]); delete ch.barrM[w.id]; } }
function houseOf(w) { for (const ch of chunks.values()) for (const h of ch.houses) if (h.wins && h.wins.includes(w)) return [ch, h]; return [null, null]; }
function syncBarr() { for (const ch of chunks.values()) for (const h of ch.houses) for (const w of h.wins || []) if (((G.barr && G.barr[w.id] > 0) || (w.sealed && !(G.barr && G.barr[w.id] != null))) && !w.pre) barrMesh(ch, w); }
function nearWin(p, r = 1.5) { let best = null, bd = r; for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const h of ch.houses) for (const w of h.wins || []) { const d = Math.min(Math.hypot(w.ix - p.x, w.iz - p.z), Math.hypot(w.ox - p.x, w.oz - p.z)); if (d < bd) { bd = d; best = w; } } } return best; }
function nearDoorGap(p) { for (const ch of chunks.values()) { if (Math.abs(ch.ox - p.x) > CS || Math.abs(ch.oz - p.z) > CS) continue; for (const h of ch.houses) { if (!h.kind) continue; for (const d of h.doors) { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; if (Math.hypot(mx - p.x, mz - p.z) < 1.7 && !builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.2)) return { x: mx, z: mz, rot: Math.abs(d.ox - d.ix) > Math.abs(d.oz - d.iz) ? 1 : 0, h }; } } } return null; }
function barricadeWin(w) {
  if (count('legno') < 2 || count('chiodi') < 2) { toast('Servono 2 legno e 2 chiodi', '#ff6a5a'); return; }
  take('legno', 2); take('chiodi', 2); G.barr = G.barr || {}; G.barr[w.id] = 100; const [ch] = houseOf(w); if (ch && !w.pre) barrMesh(ch, w); SFX.build(); gainXP(2, w.x, w.z); noise(w.x, w.z, 6, false); save();
}
function repairWin(w) { if (!count('legno')) { toast('Serve 1 legno', '#ff6a5a'); return; } take('legno', 1); G.barr = G.barr || {}; G.barr[w.id] = 100; SFX.build(); save(); }
function barricadeDoor(dg) {
  if (count('legno') < 2 || count('chiodi') < 2) { toast('Servono 2 legno e 2 chiodi', '#ff6a5a'); return; }
  take('legno', 2); take('chiodi', 2); addBuild({ id: G.bid++, k: 'porta', x: dg.x, z: dg.z, rot: dg.rot, hp: PIECES.porta.hp, gt: G.t }); syncBuilds(); SFX.build(); gainXP(3, dg.x, dg.z); toast('Porta rinforzata: tu passi, loro no', '#9fd67a'); save();
}
/* barricare tutta la casa in un colpo: dalla porta d'ingresso vedi il conto totale, il personaggio lavora qualche secondo e la casa si chiude */
function barrNeeds(h) { const doors = h.doors.filter(d => { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; return !builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.3); }), wins = (h.wins || []).filter(w => barrHp(w) <= 0); const n = doors.length + wins.length; return { doors, wins, n, legno: doors.length * 2 + wins.length, chiodi: doors.length * 2 + wins.length }; }
function barrHouseDlg(dg) {
  const h = dg.h, N = barrNeeds(h); if (!N.n) { barricadeDoor(dg); return; }
  const hl = count('legno'), hc = count('chiodi'), ok = hl >= N.legno && hc >= N.chiodi, one = hl >= 2 && hc >= 2;
  const bed = (h.beds && h.beds.length) || builds.some(b => b.k === 'letto' && Math.abs(b.x - h.x) < h.hw && Math.abs(b.z - h.z) < h.hd);
  const parts = []; if (N.doors.length) parts.push(N.doors.length + (N.doors.length > 1 ? ' porte' : ' porta')); if (N.wins.length) parts.push(N.wins.length + (N.wins.length > 1 ? ' finestre' : ' finestra'));
  const txt = `Da chiudere: ${parts.join(' e ')}.\nServono ${N.legno} legno (ne hai ${hl}) e ${N.chiodi} chiodi (ne hai ${hc}).${ok ? '' : '\nNon ti basta il materiale per tutta la casa.'}${bed ? '\nC\'è un letto: una volta chiusa ci puoi dormire.' : '\nQui non c\'è un letto: portane uno per dormirci.'}`;
  const ops = []; if (ok) ops.push(['🔨 Barrica tutta la casa', () => { dlgClose(); startBarrHouse(h, N); }]); if (one) ops.push(['🚪 Solo questa porta (2 legno, 2 chiodi)', () => { dlgClose(); barricadeDoor(dg); }]); ops.push(['Lascia stare', () => dlgClose()]);
  sysDlg('🔨 Barrica la casa', ok ? 'Hai tutto' : 'Materiale insufficiente', txt, ops);
}
function startBarrHouse(h, N) { face(h.x, h.z); S.search = { c: { barrH: h, need: N, id: 'barrH', k: 'barrH', x: G.p.x, z: G.p.z, ix: G.p.x, iz: G.p.z, pts: [...N.doors.map(d => [(d.ox + d.ix) / 2, (d.oz + d.iz) / 2]), ...N.wins.map(w => [w.ox, w.oz])] }, t: 0, dur: Math.min(9, 2.5 + N.n * .45), nt: 0 }; toast('Inchiodi assi su porte e finestre… resta qui', '#c9c0aa'); }
function finishBarrHouse(c) {
  const h = c.barrH, N = barrNeeds(h); if (count('legno') < N.legno || count('chiodi') < N.chiodi) { toast('Ti manca il materiale', '#ff6a5a'); return; }
  take('legno', N.legno); take('chiodi', N.chiodi); G.barr = G.barr || {};
  for (const w of N.wins) { G.barr[w.id] = 100; const [ch] = houseOf(w); if (ch && !w.pre) barrMesh(ch, w); SPLAT.play('smoke', w.ox, 1.3, w.oz, 2.4, '#c9c2b4'); }
  for (const d of N.doors) { const mx = (d.ox + d.ix) / 2, mz = (d.oz + d.iz) / 2; addBuild({ id: G.bid++, k: 'porta', x: mx, z: mz, rot: Math.abs(d.ox - d.ix) > Math.abs(d.oz - d.iz) ? 1 : 0, hp: PIECES.porta.hp, gt: G.t }); SPLAT.play('smoke', d.ox, 1.3, d.oz, 2.6, '#c9c2b4'); }
  syncBuilds(); SFX.build(); gainXP(3 * N.n, h.x, h.z); S.shake = Math.max(S.shake || 0, .15); S.hT = 0; toast('Casa barricata: tu passi, loro no', '#9fd67a'); save();
}
// gli zombie entrano dalle finestre senza barricate, o le prendono a pugni
function houseTick(dt) {
  const p = G.p, H = houseAt(p.x, p.z);
  S.hT = (S.hT || 0) - dt;
  if (H && H.wins) for (const z of zs) {
    if (z.state !== 'chase' || z.d > 14) continue; let w = null, bd = 1.5; for (const q of H.wins) { const d = Math.hypot(q.ox - z.x, q.oz - z.z); if (d < bd) { bd = d; w = q; } } if (!w) { z.winT = 0; continue; }
    const hp = barrHp(w);
    if (hp > 0) { z.winT = (z.winT || 0) + dt; G.barr = G.barr || {}; G.barr[w.id] = hp - dt * 9 * (z.T ? z.T.bd || 1 : 1); if (z.winT > .9) { z.winT = 0; SENSE.ping(w.x, w.z, 'colpi', 1.5); SFX.hit(false); floater(w.x, 1.8, w.z, 'BANG', '#ffb48a'); } if (G.barr[w.id] <= 0) { G.barr[w.id] = 0; w.pre = false; dropBarrMesh(w); toast('Una barricata ha ceduto!', '#ff6a5a'); S.shake = Math.max(S.shake || 0, .35); } }
    else { z.winT = (z.winT || 0) + dt; if (z.winT > 1.6) { z.winT = 0; z.x = w.ix; z.z = w.iz; SENSE.ping(w.x, w.z, 'colpi', 2.5); SFX.hit(true); floater(w.x, 1.8, w.z, 'CRASH!', '#ff6a5a'); S.shake = Math.max(S.shake || 0, .4); if (!S.tipWin) { S.tipWin = 1; tipNote('Entrano dalle finestre! Barricale con legno e chiodi', '#ffb48a'); } } }
  }
  if (S.hT > 0) return; S.hT = 2; syncBarr();
  // casa sicura: tutte le porte rinforzate, tutte le finestre barricate, un letto dentro
  if (H && H.kind && !(G.safeH && G.safeH[H.id])) {
    const doorsOk = H.doors.every(d => builds.some(b => b.k === 'porta' && Math.hypot(b.x - (d.ox + d.ix) / 2, b.z - (d.oz + d.iz) / 2) < 1.3)), winsOk = H.wins.every(w => barrHp(w) > 0), bed = (H.beds && H.beds.length > 0) || builds.some(b => b.k === 'letto' && Math.abs(b.x - H.x) < H.hw && Math.abs(b.z - H.z) < H.hd);
    if (doorsOk && winsOk && bed) { G.safeH = G.safeH || {}; G.safeH[H.id] = { x: H.x, z: H.z }; SFX.levelup(); gainXP(40, p.x, p.z); sysDlg('🏠 Casa sicura!', 'Porte rinforzate, finestre sbarrate, un letto', 'Questa casa ora è tua. Gli zombie dovranno sfondare le barricate per entrare: tienile riparate. La trovi segnata sulla mappa.', [['Ottimo', dlgClose]]); save(); }
    else if (!S.tipSafe && (doorsOk || bed || H.wins.some(w => G.barr && G.barr[w.id] > 0))) { S.tipSafe = 1; const miss = []; if (!doorsOk) miss.push('rinforzare le porte'); if (!winsOk) miss.push('barricare ' + H.wins.filter(w => barrHp(w) <= 0).length + ' finestre'); if (!bed) miss.push('un letto'); toast('Per renderla una casa sicura: ' + miss.join(', '), '#c9c0aa'); }
  }
}
