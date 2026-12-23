
// stile crudo: grafica generata con Higgsfield (Nano Banana 3 / Seedream) — icone, scritte, erba, cielo, schermata iniziale
const HF = 'assets/hf/';
const HF_ICONS = new Set('carne acqua ascia piccone lancia libro medicinali ruota torcia stufato pesce katana coltello mazza asciaf chiodata machete spranga cappello giacca jeans picconef pistola fucile pompa mitra revolver cecchino pala munizioni zaino smartwatch tanica lingotto braccialetto spada legno metallo pile bacche'.split(' '));
function HF_ICO(id) { const f = id.startsWith('libro') ? 'libro' : id === 'tanicav' ? 'tanica' : id === 'spadaf' ? 'spada' : id; return HF_ICONS.has(f) ? `<img src="${HF}icons/${f}.png" alt="" draggable="false">` : ''; }
const HF_IVY = new Set([10, 11]);
const hfImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = HF + src; });
const hfTex = (src, rep) => { const t = new T.TextureLoader().load(HF + src); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
if (GRIM) {
  // scritte vere con la bomboletta e edera, nello stesso atlante 4x3 delle scritte
  Promise.all(['g_zona', 'g_aiuto', 'g_infetti', 'g_x', 'g_freccia', 'g_teschio', 'g_zona', 'g_infetti', 'g_x', 'g_aiuto', 'v_edera', 'v_edera'].map((n, i) => hfImg((i >= 10 ? 'veg/' : 'decals/') + n + '.png'))).then(ims => {
    if (ims.some(x => !x)) return; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const g = cv.getContext('2d'), cw = 256, chh = 256;
    ims.forEach((im, i) => { const k = Math.min((cw - 12) / im.width, (chh - 12) / im.height), w = im.width * k, h = im.height * k, x = (i % 4) * cw + (cw - w) / 2, y = ((i / 4) | 0) * chh + (i >= 10 ? 6 : (chh - h) / 2); g.drawImage(im, x, y, w, h); });
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; TM.graffiti.map = t; TM.graffiti.alphaTest = .08; TM.graffiti.needsUpdate = true; });
  // erba alta vera al posto dei ciuffi disegnati
  GRASSM.map = hfTex('veg/v_erba.png'); GRASSM.alphaTest = .35; GRASSM.needsUpdate = true;
  // titolo: illustrazione dietro il menu iniziale
  const st = document.getElementById('start'); if (st) st.style.background = `linear-gradient(rgba(10,8,6,.35),rgba(10,8,6,.78)),url(${HF}title.jpg) center/cover`;
}
// cielo del tramonto: panorama sul fondo, solo di giorno e all'aperto
const HF_SKY = GRIM ? (() => { const t = hfTex('sky_tramonto.jpg'); t.wrapS = T.MirroredRepeatWrapping; t.repeat.set(4, 1);
  const m = new T.Mesh(new T.CylinderGeometry(132, 132, 95, 48, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false, transparent: true }));
  m.renderOrder = -9; m.frustumCulled = false; scene.add(m); return m; })() : null;
function hfSkyTick(dayK, on) { if (!HF_SKY) return; HF_SKY.visible = on && dayK > .02; if (!HF_SKY.visible) return; HF_SKY.position.set(cam.position.x, cam.position.y + 30, cam.position.z); HF_SKY.material.opacity = Math.min(1, dayK * 1.2); HF_SKY.material.color.setScalar(.55 + .45 * dayK); }
// crepe e sangue secco sulle strade
const HF_DEC = GRIM ? ['d_crepe', 'd_blood'].map(n => new T.MeshLambertMaterial({ map: hfTex('decals/' + n + '.png'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })) : null;
const HF_DGEO = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function hfGround(ch, ox, oz, rX, rZ, r, town) {
  if (!HF_DEC || (!rX && !rZ)) return; const n = town ? 6 : 3;
  for (let i = 0; i < n; i++) { const along = (r() - .5) * 30, side = (r() - .5) * 5, blood = r() < .25, m = new T.Mesh(HF_DGEO, HF_DEC[blood ? 1 : 0]);
    const s = blood ? .9 + r() * .9 : 2.2 + r() * 2.2; m.scale.set(s, 1, s); m.rotation.y = r() * 6.28; if (rX && (!rZ || r() < .5)) m.position.set(ox + along, .025 + i * .001, oz + side); else m.position.set(ox + side, .025 + i * .001, oz + along);
    m.renderOrder = 1; m.receiveShadow = true; ch.group.add(m); }
}
