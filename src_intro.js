
/* ================= LA ROCCA: la comunità che ti caccia, e la scena iniziale ================= */
const ROCCA = { cx: 1, cz: -2, x: 32, z: -64, gx: 32, gz: -52, P0: [32, -55.6], P1: [32, -48.4] };
const inRocca = (x, z) => x > ROCCA.x - 12.6 && x < ROCCA.x + 12.6 && z > ROCCA.z - 12.6 && z < ROCCA.z + 12.6;
function genRocca(ch, occ) {
  occ.push({ x: ROCCA.x, z: ROCCA.z, hx: 15, hz: 15 });
  const b = buckets(), X0 = ROCCA.x - 12, X1 = ROCCA.x + 12, Z0 = ROCCA.z - 12, Z1 = ROCCA.z + 12, R2 = rng(4242);
  const logRow = (ax, a0, a1, fixed, skip) => { for (let v = a0; v <= a1; v += .46) { if (skip && v > skip[0] && v < skip[1]) continue; const h = 3.1 + R2() * .5, x = ax === 'x' ? v : fixed, z = ax === 'x' ? fixed : v; b.add('vm', part(Cy(.22, .24, h, 7), R2() < .5 ? '#7a5434' : '#6a4a2e', x, h / 2, z)); b.add('vm', part(Co(.22, .5, 7), '#c8a878', x, h + .25, z)); } };
  logRow('x', X0, X1, Z0); logRow('z', Z0, Z1, X0); logRow('z', Z0, Z1, X1); logRow('x', X0, X1, Z1, [ROCCA.gx - 2.1, ROCCA.gx + 2.1]);
  for (const [x0, x1, z] of [[X0, X1, Z0]]) ch.col.push({ t: 'b', x: (x0 + x1) / 2, z, hw: (x1 - x0) / 2 + .3, hd: .4 });
  ch.col.push({ t: 'b', x: X0, z: ROCCA.z, hw: .4, hd: 12.3 }, { t: 'b', x: X1, z: ROCCA.z, hw: .4, hd: 12.3 });
  ch.col.push({ t: 'b', x: (X0 + ROCCA.gx - 2.1) / 2, z: Z1, hw: (ROCCA.gx - 2.1 - X0) / 2, hd: .4 }, { t: 'b', x: (X1 + ROCCA.gx + 2.1) / 2, z: Z1, hw: (X1 - ROCCA.gx - 2.1) / 2, hd: .4 });
  // traverse orizzontali e passerella interna
  for (const [ax, fx, a0, a1] of [['x', Z0 + .35, X0, X1], ['z', X0 + .35, Z0, Z1], ['z', X1 - .35, Z0, Z1]]) for (const y of [1.2, 2.5]) b.add('planks', tpart(1.2, Bx(ax === 'x' ? a1 - a0 : .12, .14, ax === 'x' ? .12 : a1 - a0), '#ffffff', ax === 'x' ? (a0 + a1) / 2 : fx, y, ax === 'x' ? fx : (a0 + a1) / 2));
  // torri ai lati del cancello
  for (const sx of [-1, 1]) { const tx = ROCCA.gx + sx * 3.6, tz = Z1 - .6; for (const [a, c] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) b.add('planks', tpart(1.2, Bx(.22, 5.2, .22), '#ffffff', tx + a, 2.6, tz + c)); b.add('planks', tpart(1.2, Bx(2.3, .16, 2.3), '#ffffff', tx, 4.4, tz)); for (const [a, c, ry] of [[0, 1.1, 0], [0, -1.1, 0], [1.1, 0, PI / 2], [-1.1, 0, PI / 2]]) b.add('planks', tpart(1.2, Bx(2.3, .5, .08), '#ffffff', tx + a, 4.8, tz + c, 0, ry)); b.add('vm', part(Co(1.9, 1.2, 4), '#5a3a22', tx, 5.9, tz, 0, PI / 4)); ch.col.push({ t: 'c', x: tx, z: tz, r: 1.3 }); }
  b.add('planks', tpart(1.2, Bx(6.2, .3, .3), '#ffffff', ROCCA.gx, 3.6, Z1)); // architrave
  // dentro: tende, baracche, bandiera
  const tent = (x, z, ry, c) => b.add('vm', part(Cy(1.3, 1.3, 2.8, 3), c, x, .66, z, 0, ry, PI / 2, 1, 1, .9));
  tent(ROCCA.x - 6, ROCCA.z - 6, .2, '#4a6a8a'); tent(ROCCA.x + 6.5, ROCCA.z - 5, -.3, '#8a4a3a'); tent(ROCCA.x - 7, ROCCA.z + 3, 1.4, '#6a7a4a');
  for (const [x, z] of [[ROCCA.x + 6, ROCCA.z + 3]]) { b.add('planks', tpart(1.2, Bx(4, 2.6, 3.4), '#ffffff', x, 1.3, z)); b.add('vm', part(Bx(4.4, .15, 3.8), '#5a5a58', x, 2.7, z, 0, 0, .08)); ch.col.push({ t: 'b', x, z, hw: 2, hd: 1.7 }); }
  b.add('vm', part(Cy(.07, .07, 7, 6), '#9a9a96', ROCCA.x, 3.5, ROCCA.z)); b.add('vm', part(Bx(1.6, 1, .05), '#a82a22', ROCCA.x + .82, 6.4, ROCCA.z));
  const g = bucketGroup(b, ch); ch.group.add(g);
  const sg = plane(ch, textMat('rocca', 512, 128, (c, w, h) => { c.fillStyle = '#3a2614'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8a070'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#f0d8a0'; c.font = '900 70px Impact,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LA ROCCA', w / 2, h / 2 + 4); }), 3.6, .9, ROCCA.gx, 4.25, Z1 + .2, 0); void sg;
  addFire(ch, ROCCA.x - 1.5, ROCCA.z + 2);
  // ante del cancello (si chiudono alla fine della scena)
  const doors = []; for (const sx of [-1, 1]) { const pv = new T.Group(); pv.position.set(ROCCA.gx + sx * 2.05, 0, Z1); const pb = buckets(); for (let i = 0; i < 4; i++) pb.add('planks', tpart(1.2, Bx(.48, 3, .14), '#ffffff', -sx * (.25 + i * .5), 1.5, 0)); pb.add('planks', tpart(1.2, Bx(2, .16, .18), '#ffffff', -sx * 1, .7, .08)); pb.add('planks', tpart(1.2, Bx(2, .16, .18), '#ffffff', -sx * 1, 2.3, .08)); const dm = bucketGroup(pb, ch); pv.add(dm); ch.group.add(pv); doors.push(pv); }
  ch.rocca = { doors, gate: { t: 'b', x: ROCCA.gx, z: Z1, hw: 2.1, hd: .4 } };
  setGate(ch, (!G.intro || G.intro.done) && !G.roccaOpen);
  // le guardie
  for (const [id, name, x, z, rot] of [['roccaCapo', 'Il Capo', ROCCA.x, ROCCA.z + 4, 0], ['roccaGuardia', 'Guardia Tommaso', ROCCA.gx + 1.6, Z1 - 1.6, PI]]) if (!npcs.some(q => q.id === id)) { const n = spawnNpc({ id, chunk: ch.cx + ',' + ch.cz, type: 'guard', name, x, z, hx: x, hz: z, rot, weapon: id === 'roccaGuardia' ? 'lancia' : null }); if (n) n.rot = rot; }
}
function setGate(ch, closed) { const R2 = ch.rocca; if (!R2) return; R2.doors.forEach((d, i) => d.rotation.y = closed ? 0 : (i ? -1 : 1) * 1.6); const k = ch.col.indexOf(R2.gate); if (closed && k < 0) ch.col.push(R2.gate); if (!closed && k >= 0) ch.col.splice(k, 1); }

/* --- la scena: ti cacciano con un calcio --- */
const CINE = [];
function introLines(normal) {
  return [
    [0.4, 'Il Capo', 'Tre mesi senza pagare le tasse. Qui alla Rocca si mangia solo se si paga.'],
    [4.2, 'Tu', 'Vi prego… datemi ancora una settimana!'],
    [6.8, 'Il Capo', 'Le regole sono regole. Fuori dalle mura!'],
    [9.4, 'Guardia Tommaso', normal ? 'Tieni, di nascosto: il mio vecchio smartwatch, ancora carico, e un coltello. Non l\'hai avuto da me.' : 'Per te niente. Muoviti.'],
    [13.4, '', ''],
    [15.0, 'Il Capo', 'E non tornare!']
  ];
}
function startIntro() {
  G.intro = { t: 0, done: false, normal: G.mode !== 'estrema', given: false };
  G.p.x = ROCCA.P0[0]; G.p.z = ROCCA.P0[1]; G.p.rot = PI;
  document.body.classList.add('cine'); $('cine').hidden = false; S.paused = true; S.intro = true;
  for (const ch of chunks.values()) setGate(ch, false);
}
function introNpc(id) { return npcs.find(q => q.id === id); }
function giveGifts() { if (G.intro.given) return; G.intro.given = true; if (!G.intro.normal) return; addItem('smartwatch', 1); const w = G.inv.find(s => s && s.id === 'smartwatch'); if (w) w.b = 100; addItem('coltello', 1); floater(G.p.x, 2.4, G.p.z, '+ Smartwatch  + Coltello', '#ffd36a'); SFX.pickup(); }
function endIntro() {
  const I = G.intro; if (!I || I.done) return; I.done = true; giveGifts();
  G.p.x = ROCCA.P1[0]; G.p.z = ROCCA.P1[1]; G.p.rot = 0; hero.g.position.y = 0; hero.g.rotation.x = 0; playA(hero, 'idle', .3);
  for (const ch of chunks.values()) setGate(ch, !G.roccaOpen);
  const cp = introNpc('roccaCapo'), gd = introNpc('roccaGuardia'); if (cp) { cp.x = ROCCA.x; cp.z = ROCCA.z + 4; cp.rot = 0; } if (gd) { gd.x = ROCCA.gx + 1.6; gd.z = ROCCA.gz - 1.6; gd.rot = PI; }
  document.body.classList.remove('cine'); $('cine').hidden = true; S.paused = false; S.intro = false; hotSig = '';
  toast(I.normal ? 'Sei solo. Equipaggia lo smartwatch al polso: ti mostra la mappa finché ha batteria.' : 'Modalità estrema: niente aiuti, se muori perdi il mondo.', '#ffd36a');
  save();
}
const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function introTick(dt) {
  const I = G.intro; if (!I || I.done) return; I.t += dt; const t = I.t, p = G.p, cp = introNpc('roccaCapo'), gd = introNpc('roccaGuardia'); if (cp) cp.d = 5; if (gd) gd.d = 5;
  // battute
  const L2 = introLines(I.normal); let cur = null; for (const l of L2) if (t >= l[0]) cur = l;
  if (cur && I.line !== cur[0]) { I.line = cur[0]; $('cSp').textContent = cur[1]; $('cTx').textContent = cur[2]; babble(cur[1] === 'Il Capo' ? cp : cur[1].startsWith('Guardia') ? gd : cur[1], cur[2]); $('cSub').hidden = !cur[2]; if (cur[1] === 'Il Capo' && cp) playA(cp.c, cur[0] > 6 ? 'no' : 'talk', .2, true, true); if (cur[1] === 'Tu') playA(hero, 'talk', .2, true, true); if (cur[1].startsWith('Guardia') && gd) playA(gd.c, 'talk', .2, true, true); }
  // il Capo e la guardia
  if (cp) { cp.x = ROCCA.gx; cp.z = ROCCA.gz - 6.4; cp.rot = 0; }
  if (gd) {
    if (t < 8.6) { gd.x = ROCCA.gx - 1.7; gd.z = ROCCA.gz - 4.4; gd.rot = PI / 2; }
    else if (t < 9.4) { const k = (t - 8.6) / .8; gd.x = ROCCA.gx - 1.7 + k * .7; gd.z = ROCCA.gz - 4.4 + k * .3; gd.rot = PI * .7; playA(gd.c, 'walk', .2); }
    else if (t < 12.2) { gd.x = ROCCA.gx - 1; gd.z = ROCCA.gz - 4.1; gd.rot = PI * .75; }
    else if (t < 13.1) { const k = easeIO(Math.min(1, (t - 12.2) / .9)); gd.x = ROCCA.gx - 1 + k * 1; gd.z = ROCCA.gz - 4.1 - k * .95; gd.rot = 0; playA(gd.c, 'walk', .2); }
    else { gd.x = ROCCA.gx; gd.z = ROCCA.gz - 5.05; gd.rot = 0; if (!I.kicked) playA(gd.c, 'idle', .2); }
  }
  if (t > 11 && !I.given) giveGifts();
  // il giocatore: prima guarda il Capo, poi si gira verso il cancello, poi vola fuori
  const [x0, z0] = ROCCA.P0, [x1, z1] = ROCCA.P1;
  let y = 0, pitch = 0;
  if (t < 12.4) { p.x = x0; p.z = z0; p.rot = PI; if (t > 9.4 && t < 11.2) p.rot = PI - .7; }
  else if (t < 13.3) { p.x = x0; p.z = z0; p.rot = lerp(PI, 0, Math.min(1, (t - 12.4) / .5)); if (hero.cur !== 'idle') playA(hero, 'idle', .2); }
  else if (t < 14.25) { // calcio nel sedere!
    if (!I.kicked) { I.kicked = true; SFX.hit(true); floater(x0, 1.6, z0 - .3, 'BAM!', '#ffd36a'); if (gd) playA(gd.c, 'idle', .1); playA(hero, 'hit', .05, true, true); }
    const k = (t - 13.3) / .95; p.x = lerp(x0, x1, k); p.z = lerp(z0, z1, k); p.rot = 0; y = Math.sin(k * PI) * 1.3; pitch = k * 1.1;
  } else if (t < 16) { if (!I.landed) { I.landed = true; playA(hero, 'die', .08, true, true); SFX.hurt(); floater(x1, 1.5, z1, 'Ahia!', '#ff9a6a'); } p.x = x1; p.z = z1; p.rot = 0; }
  else { if (!I.up) { I.up = true; playA(hero, 'idle', .5); } p.x = x1; p.z = z1; p.rot = 0; }
  hero.g.position.set(p.x, y, p.z); hero.g.rotation.set(pitch, p.rot, 0);
  // la gamba della guardia: il calcio
  if (gd && gd.c.m) { const k = t > 12.95 && t < 13.75 ? Math.sin((t - 12.95) / .8 * PI) : 0; gd.c.m.traverse(o => { if (o.isBone && o.name === 'UpperLeg.R') o.rotation.x += -k * 1.5; if (o.isBone && o.name === 'LowerLeg.R') o.rotation.x += k * .4; }); }
  // il cancello si chiude
  if (t > 14.6) { const k = Math.min(1, (t - 14.6) / 1.1); for (const ch of chunks.values()) if (ch.rocca) ch.rocca.doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * 1.6 * (1 - easeIO(k))); if (!I.slam && k >= 1) { I.slam = true; SFX.build(); } }
  // telecamera
  const c1 = [ROCCA.gx + 9.2 - t * .12, 4.4, ROCCA.gz - 4.6 + t * .04], l1 = [ROCCA.gx - .5, 1.1, ROCCA.gz - 5], c2 = [ROCCA.gx + 4.6, 6.2, ROCCA.gz + 9.5], l2 = [ROCCA.gx, .8, ROCCA.gz + 1.2];
  const k = t < 12.6 ? 0 : .82 + .18 * easeIO(clamp((t - 12.6) / 3, 0, 1)); cam.position.set(lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)); cam.lookAt(lerp(l1[0], l2[0], k), lerp(l1[1], l2[1], k), lerp(l1[2], l2[2], k));
  if (t > 17.2) endIntro();
}
$('cSkip').onclick = () => endIntro();
