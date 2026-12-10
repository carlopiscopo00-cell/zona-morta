
/* ================= SENTIRE E VEDERE: effetti sonori visualizzati + visuale dentro casa ================= */
const SENSE = (() => {
  const box = document.createElement('div'); box.id = 'sndFx'; document.body.appendChild(box);
  const pool = [], live = new Map(); let scanT = 0, key = 0;
  const IC = { zpassi: ['👣', '#ff7a6a'], zcorsa: ['👣', '#ff3a2a'], passi: ['👣', '#f2ead6'], spari: ['🔫', '#ffd36a'], grido: ['😱', '#ff6a5a'], verso: ['🧟', '#b9d68a'], colpi: ['💥', '#ffb48a'], allarme: ['🚨', '#ff6a5a'], cane: ['🐕', '#ffb48a'], orda: ['🧟', '#ff3a2a'] };
  function ping(x, z, k, life, id) { live.set(id || ('p' + (key++)), { x, z, k, t: life || 2.2, l: life || 2.2 }); }
  const hidOut = (x, z) => { const h = S.inside; return !!h && (Math.abs(x - h.x) > h.hw + .2 || Math.abs(z - h.z) > h.hd + .2); };
  function scan() {
    const p = G.p;
    for (const z of zs) { if (z.hp <= 0) continue; const d = Math.hypot(z.x - p.x, z.z - p.z); const mv = z.state === 'chase' || z.state === 'wander' || z.state === 'inv' || z.state === 'migr';
      if (mv && d < (z.state === 'chase' ? 30 : 22) * (G.sneakEar || 1)) { z.sid = z.sid || ('z' + (key++)); ping(z.x, z.z, z.state === 'chase' ? 'zcorsa' : 'zpassi', .45, z.sid); } }
    for (const n of npcs) { if (n.follow || n.down) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (d > 4 && d < 30 && (n.travel || isFoe(n))) { n.sid = n.sid || ('n' + (key++)); ping(n.x, n.z, 'passi', .45, n.sid); } }
    for (const a of ans) if (a.k === 'cane' && a.state === 'chase' && a.hp > 0) { a.sid = a.sid || ('a' + (key++)); ping(a.x, a.z, 'cane', .45, a.sid); }
    if (G.migr && Math.hypot(G.migr.x - p.x, G.migr.z - p.z) < 140) ping(G.migr.x, G.migr.z, 'orda', .45, 'migr');
  }
  function tick(dt) {
    const on = SET.sndfx !== false && G && !S.intro && !S.dead; box.hidden = !on; if (!on) { live.clear(); return; }
    if ((scanT -= dt) <= 0) { scanT = .25; scan(); }
    const p = G.p, cy = Math.cos(camYaw), sy = Math.sin(camYaw), [px, py] = toScreen(p.x, 1, p.z);
    const W = innerWidth, H = innerHeight, rx = Math.min(W * .42, 190), ry = Math.min(H * .34, 230);
    const shown = [];
    for (const [k, s] of live) { s.t -= dt; if (s.t <= 0) { live.delete(k); continue; }
      const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d < 2.5) continue;
      const [sx, sy2, front] = toScreen(s.x, 1, s.z), onS = front && sx > 30 && sx < W - 30 && sy2 > 90 && sy2 < H - 120;
      if (onS && !hidOut(s.x, s.z) && d < 26) continue;
      shown.push({ s, d, a: Math.atan2(dx * sy + dz * cy, dx * cy - dz * sy) });
    }
    shown.sort((a, b) => a.d - b.d); shown.length = Math.min(shown.length, 10);
    while (pool.length < shown.length) { const e = document.createElement('div'); e.className = 'snd'; e.innerHTML = '<i></i><b></b>'; box.appendChild(e); pool.push(e); }
    pool.forEach((e, i) => { const o = shown[i]; if (!o) { e.style.display = 'none'; return; } const s = o.s, ic = IC[s.k] || IC.passi;
      const near = Math.max(0, 1 - o.d / 45), x = px + Math.cos(o.a) * rx, y = Math.max(110, Math.min(H - 195, py + Math.sin(o.a) * ry)), sc = .75 + near * .6, al = Math.min(1, s.t / Math.min(.4, s.l)) * (.45 + near * .55);
      e.style.display = ''; e.style.opacity = al.toFixed(2); e.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,-50%) scale(${sc.toFixed(2)})`;
      if (e.dataset.k !== s.k) { e.dataset.k = s.k; e.firstChild.textContent = ic[0]; e.style.setProperty('--c', ic[1]); }
      e.lastChild.style.transform = `rotate(${(o.a * 180 / PI).toFixed(0)}deg)`; });
  }
  /* dentro casa: zoom sulla casa, fuori buio; si vede fuori solo da porte e finestre aperte */
  const shM = new T.MeshBasicMaterial({ color: '#05070b', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, side: T.DoubleSide });
  let shroud = null, shH = null, shSig = '', shA = 0; const SHY = 2.3;
  function buildShroud(h) {
    const L = 6.5, F = 2.2, x0 = h.x - h.hw, x1 = h.x + h.hw, z0 = h.z - h.hd, z1 = h.z + h.hd;
    const opens = []; // aperture: [lato, centro, mezza larghezza]
    for (const w of h.wins || []) { if (barrHp(w) > 0) continue; const side = Math.abs(w.z - z0) < .6 ? 'n' : Math.abs(w.z - z1) < .6 ? 's' : Math.abs(w.x - x0) < .6 ? 'w' : Math.abs(w.x - x1) < .6 ? 'e' : null; if (side) opens.push([side, side === 'n' || side === 's' ? w.x : w.z, (w.ww || 1.2) / 2]); }
    for (const d of h.doors || []) { const mx = (d.ix + d.ox) / 2, mz = (d.iz + d.oz) / 2; if (builds.some(b => b.k === 'porta' && Math.hypot(b.x - mx, b.z - mz) < 1.4)) continue; const side = Math.abs(mz - z0) < 1 ? 'n' : Math.abs(mz - z1) < 1 ? 's' : Math.abs(mx - x0) < 1 ? 'w' : Math.abs(mx - x1) < 1 ? 'e' : null; if (side) opens.push([side, side === 'n' || side === 's' ? mx : mz, .75]); }
    // perimetro in senso orario (vista dall'alto, piano x/-z): n (z0) da x0 a x1, e (x1) da z0 a z1, s (z1) da x1 a x0, w (x0) da z1 a z0
    const pts = [], E = { n: [x0, x1, 1], e: [z0, z1, 1], s: [x1, x0, -1], w: [z1, z0, -1] };
    const P = (side, u, out) => side === 'n' ? [u, z0 - out] : side === 's' ? [u, z1 + out] : side === 'w' ? [x0 - out, u] : [x1 + out, u];
    for (const side of ['n', 'e', 's', 'w']) { const [a, b, dir] = E[side], lo = Math.min(a, b) + .05, hi = Math.max(a, b) - .05;
      let os = opens.filter(o => o[0] === side).map(o => [Math.max(lo, o[1] - o[2]), Math.min(hi, o[1] + o[2])]).sort((p, q) => dir * (p[0] - q[0]));
      const mg = []; for (const o of os.sort((p, q) => p[0] - q[0])) { const l = mg[mg.length - 1]; if (l && o[0] - F * 2 < l[1]) l[1] = Math.max(l[1], o[1]); else mg.push([o[0], o[1]]); }
      if (dir < 0) mg.reverse();
      pts.push(P(side, a, 0));
      for (const [u0, u1] of mg) { const s0 = dir > 0 ? u0 : u1, s1 = dir > 0 ? u1 : u0; pts.push(P(side, s0, 0), P(side, Math.max(lo, Math.min(hi, s0 - dir * F)), L), P(side, Math.max(lo, Math.min(hi, s1 + dir * F)), L), P(side, s1, 0)); }
    }
    const sh = new T.Shape(); sh.moveTo(h.x - 90, h.z - 90); sh.lineTo(h.x + 90, h.z - 90); sh.lineTo(h.x + 90, h.z + 90); sh.lineTo(h.x - 90, h.z + 90); sh.closePath();
    const hole = new T.Path(); pts.forEach((q, i) => i ? hole.lineTo(q[0], q[1]) : hole.moveTo(q[0], q[1])); hole.closePath(); sh.holes.push(hole);
    const g = new T.ShapeGeometry(sh); g.rotateX(PI / 2); // shape (x,y) -> mondo (x, 0, y)
    const m = new T.Mesh(g, shM); m.renderOrder = 6; m.frustumCulled = false; return m;
  }
  function houseView(dt) {
    const h = S.inside && !S.drive ? S.inside : null;
    shA = lerp(shA, 0, Math.min(1, dt * 4)); // ora il buio fuori lo fa interiorCull shM.opacity = shA;
    if (h) { const sig = h.id + '|' + (h.wins || []).map(w => barrHp(w) > 0 ? 1 : 0).join('') + '|' + builds.filter(b => b.k === 'porta').length;
      if (sig !== shSig || h !== shH) { if (shroud) { scene.remove(shroud); shroud.geometry.dispose(); } shroud = buildShroud(h); scene.add(shroud); shSig = sig; shH = h; } }
    if (shroud) { shroud.visible = shA > .02; const hh = shH || h, ddx = cam.position.x - (hh ? hh.x : G.p.x), ddz = cam.position.z - (hh ? hh.z : G.p.z), kk = SHY / Math.max(3, cam.position.y); shroud.position.set(ddx * kk, SHY, ddz * kk); if (!shroud.visible && !h) { scene.remove(shroud); shroud.geometry.dispose(); shroud = null; shH = null; shSig = ''; } }
  }
  return { ping, tick, houseView, hidOut };
})();
