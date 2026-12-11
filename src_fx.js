
/* ================= ATMOSFERA: vento, luce dei fuochi, uccelli, foglie, schizzi e terreno bagnato ================= */
const FX = (() => {
  const WT = { value: 0 }, WS = { value: 1 };
  const sway = (mat, k) => { const prev = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.uWind = WT; sh.uniforms.uWStr = WS;
    sh.vertexShader = 'uniform float uWind; uniform float uWStr;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 wp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      #else
        vec2 wp = vec2(modelMatrix[3][0], modelMatrix[3][2]);
      #endif
      float hh = max(0.0, transformed.y);
      float sw = sin(uWind * 1.6 + wp.x * .35 + wp.y * .27) + .45 * sin(uWind * 3.3 + wp.x * .9 + wp.y * .4);
      transformed.x += sw * hh * ${k.toFixed(3)} * uWStr; transformed.z += cos(uWind * 1.25 + wp.y * .4 + wp.x * .2) * hh * ${(k * .6).toFixed(3)} * uWStr;`); }; mat.needsUpdate = true; };
  sway(GRASSM, .09); sway(LEAFT, .022);
  // luce calda dei fuochi: due luci riutilizzate sui fuochi più vicini
  const fl = [0, 1].map(() => { const l = new T.PointLight('#ff9a40', 0, 11, 2); l.castShadow = false; scene.add(l); return l; });
  // uccelli in volo, di giorno
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .15, -.5, .08, -.1, 0, 0, -.12, 0, 0, .15, .5, .08, -.1, 0, 0, -.12], 3)); bg.computeVertexNormals();
  const bm = new T.MeshBasicMaterial({ color: '#2a2622', side: T.DoubleSide, fog: true }), birds = [];
  for (let i = 0; i < 7; i++) { const m = new T.Mesh(bg, bm); m.scale.setScalar(1.1 + RND() * .5); m.userData = { a: RND() * 6.28, r: 10 + RND() * 9, h: 17 + RND() * 7, sp: .22 + RND() * .1, ph: RND() * 6 }; scene.add(m); birds.push(m); }
  let bcx = 0, bcz = 0, bT = 0;
  // foglie che cadono nei boschi
  const NL = 26, lm = new T.InstancedMesh(new T.PlaneGeometry(.16, .1), new T.MeshLambertMaterial({ side: T.DoubleSide }), NL); lm.frustumCulled = false; scene.add(lm);
  const leaves = []; const LC = ['#d88a2a', '#c8a030', '#a85a20', '#7a9a30', '#e0b040'].map(c => new T.Color(c));
  for (let i = 0; i < NL; i++) { leaves.push({ x: 0, y: -10, z: 0, vy: 0, ph: RND() * 6, r: RND() * 6 }); lm.setColorAt(i, LC[i % LC.length]); }
  // schizzi: sangue, schegge di legno e pietra, gocce di pioggia
  const NP = 70, pm = new T.InstancedMesh(new T.BoxGeometry(.07, .07, .07), new T.MeshBasicMaterial({ fog: true }), NP); pm.frustumCulled = false; scene.add(pm);
  const parts = []; for (let i = 0; i < NP; i++) parts.push({ t: 0 }); let pi = 0; const D = new T.Object3D(), CC = new T.Color();
  function burst(x, y, z, col, n, spd = 3, up = 2.5, size = 1) { CC.set(col); for (let i = 0; i < n; i++) { const P = parts[pi]; pi = (pi + 1) % NP; const a = RND() * 6.28, s = spd * (.4 + RND() * .6); Object.assign(P, { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (.5 + RND()), t: .45 + RND() * .35, s: size * (.7 + RND() * .6) }); pm.setColorAt(parts.indexOf(P), CC); } pm.instanceColor.needsUpdate = true; }
  const ground0 = GROUNDT.color.clone(), wet = new T.Color('#9aa4ae');
  let rainT = 0;
  function tick(dt) {
    if (!G) return; SPLAT.tick(dt); const p = G.p, night = nightW;
    const storm = (G.wx && G.wx.k === 'temporale') ? 2.2 : 1 + Math.min(1, S.rainI || 0) * .8; WS.value = lerp(WS.value, storm, Math.min(1, dt)); WT.value += dt * (.8 + WS.value * .35);
    // fuochi
    const near = flames.map(f => [f, Math.hypot(f.x - p.x, f.z - p.z)]).filter(a => a[1] < 35).sort((a, b) => a[1] - b[1]);
    fl.forEach((l, i) => { l.visible = SET.q !== 'bassa'; const f = near[i]; if (!f) { l.intensity = 0; return; } l.position.set(f[0].x, 1.3, f[0].z); l.intensity = (.35 + night * 1.9) * (1 + Math.sin(G.t * 13 + i) * .08 + Math.sin(G.t * 7.3 + i * 2) * .07); });
    // uccelli
    const day = nightW < .4 && !(S.rainI > .5); bT -= dt; if (bT <= 0) { bT = 25; bcx = p.x + (RND() - .5) * 40; bcz = p.z + (RND() - .5) * 40; }
    for (const b of birds) { b.visible = day; if (!day) continue; const u = b.userData; u.a += dt * u.sp; u.ph += dt * 9; const x = bcx + Math.cos(u.a) * u.r, z = bcz + Math.sin(u.a) * u.r; b.position.set(x, u.h + Math.sin(u.a * 2) * .8, z); b.rotation.set(0, -u.a, 0); const fl2 = Math.sin(u.ph); b.scale.y = .4 + fl2 * .9; }
    // foglie
    const ch = chunkAt(p.x, p.z), forest = ch && (ch.biome === 'forest' || ch.biome === 'lake') && !S.inside;
    leaves.forEach((L2, i) => { if (L2.y < 0) { if (!forest || RND() > dt * 2) { D.position.set(0, -50, 0); D.updateMatrix(); lm.setMatrixAt(i, D.matrix); return; } L2.x = p.x + (RND() - .5) * 22; L2.z = p.z + (RND() - .5) * 22; L2.y = 4 + RND() * 3; L2.vy = .5 + RND() * .4; }
      L2.y -= L2.vy * dt; L2.ph += dt * 2; L2.x += Math.sin(L2.ph) * dt * .6 + dt * .3 * WS.value; L2.z += Math.cos(L2.ph * .7) * dt * .4; D.position.set(L2.x, L2.y, L2.z); D.rotation.set(Math.sin(L2.ph) * 1.2, L2.r + L2.ph * .5, Math.cos(L2.ph) * .8); D.scale.setScalar(1); D.updateMatrix(); lm.setMatrixAt(i, D.matrix); });
    lm.instanceMatrix.needsUpdate = true;
    // pioggia: gocce che rimbalzano e terreno bagnato
    const ri = Math.min(1, S.rainI || 0); GROUNDT.color.copy(ground0).lerp(wet, ri * .35);
    if (ri > .2 && !S.inside) { rainT -= dt * ri * 28; while (rainT <= 0) { rainT += 1; burst(p.x + (RND() - .5) * 16, .05, p.z + (RND() - .5) * 16, '#cfe0ee', 1, .8, 1.2, .6); } }
    // particelle
    parts.forEach((P, i) => { if (P.t <= 0) { if (P.t > -1) { P.t = -2; D.position.set(0, -50, 0); D.scale.setScalar(.001); D.updateMatrix(); pm.setMatrixAt(i, D.matrix); } return; } P.t -= dt; P.vy -= 9.8 * dt; P.x += P.vx * dt; P.y = Math.max(.03, P.y + P.vy * dt); P.z += P.vz * dt; if (P.y <= .03) { P.vx *= .5; P.vz *= .5; } D.position.set(P.x, P.y, P.z); D.rotation.set(P.t * 9, P.t * 7, 0); D.scale.setScalar(P.s * Math.min(1, P.t * 4)); D.updateMatrix(); pm.setMatrixAt(i, D.matrix); });
    pm.instanceMatrix.needsUpdate = true;
  }
  return { tick, burst };
})();
