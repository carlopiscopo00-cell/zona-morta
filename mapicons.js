// Segnalini della mappa: badge colorati con pittogramma bianco, stile "cartello stradale cartoon".
// MAPI.draw(ctx, nome, x, y, raggio, alpha)  ·  MAPI.list (per la legenda)
(function () {
  const W = '#fff', D = 'rgba(0,0,0,.35)';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); };
  const star = (c, r1, r2, n = 5) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
  // pittogrammi in un box -12..12
  const G = {
    house(c) { c.fillStyle = W; poly(c, [0, -10, 11, 0, 8, 0, 8, 10, -8, 10, -8, 0, -11, 0]); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, -2.5, 3, 5, 7, 1); c.fill(); },
    cabin(c) { c.fillStyle = W; poly(c, [0, -10, 11, 0, 8, 0, 8, 10, -8, 10, -8, 0, -11, 0]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; for (const y of [2, 5, 8]) { c.beginPath(); c.moveTo(-8, y); c.lineTo(8, y); c.stroke(); } },
    cart(c) { c.strokeStyle = W; c.fillStyle = W; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-11, -8); c.lineTo(-7, -8); c.lineTo(-4, 4); c.lineTo(8, 4); c.stroke(); poly(c, [-6.5, -5, 10, -5, 8, 2, -4.6, 2]); c.fill(); circ(c, -3, 8, 2.3); c.fill(); circ(c, 7, 8, 2.3); c.fill(); },
    pharm(c) { c.fillStyle = W; rr(c, -3.5, -10, 7, 20, 1.5); c.fill(); rr(c, -10, -3.5, 20, 7, 1.5); c.fill(); },
    police(c) { c.fillStyle = W; c.beginPath(); c.moveTo(0, -11); c.lineTo(9, -7); c.quadraticCurveTo(9, 6, 0, 11); c.quadraticCurveTo(-9, 6, -9, -7); c.closePath(); c.fill(); c.save(); c.translate(0, 0); c.fillStyle = '#2a4fa8'; star(c, 5.5, 2.4); c.fill(); c.restore(); },
    hammer(c) { c.save(); c.rotate(-.75); c.fillStyle = W; rr(c, -1.8, -4, 3.6, 16, 1.5); c.fill(); rr(c, -8, -10, 16, 6.5, 1.6); c.fill(); c.restore(); },
    barn(c) { c.fillStyle = W; poly(c, [-10, -1, -6, -8, 0, -11, 6, -8, 10, -1, 10, 10, -10, 10]); c.fill(); c.strokeStyle = '#a8462e'; c.lineWidth = 1.6; c.strokeRect(-4, 2, 8, 8); c.beginPath(); c.moveTo(-4, 2); c.lineTo(4, 10); c.moveTo(4, 2); c.lineTo(-4, 10); c.stroke(); },
    military(c) { c.fillStyle = W; star(c, 11, 4.4); c.fill(); },
    fuel(c) { c.fillStyle = W; rr(c, -9, -10, 12, 20, 2); c.fill(); c.fillStyle = '#d23b2f'; rr(c, -6.5, -7.5, 7, 5, 1); c.fill(); c.strokeStyle = W; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -5); c.lineTo(7, -2); c.lineTo(7, 6); c.quadraticCurveTo(7, 9, 9.5, 7); c.lineTo(9.5, -3); c.stroke(); },
    wrench(c) { c.save(); c.rotate(.78); c.fillStyle = W; rr(c, -2.2, -3, 4.4, 15, 2); c.fill(); circ(c, 0, -6, 6); c.fill(); c.globalCompositeOperation = 'destination-out'; rr(c, -2.3, -13, 4.6, 7.5, .5); c.fill(); c.restore(); },
    bed(c) { c.fillStyle = W; rr(c, -11, -1, 22, 6, 1.5); c.fill(); rr(c, -11, -8, 3, 16, 1); c.fill(); rr(c, 8.5, 0, 2.5, 8, 1); c.fill(); rr(c, -7, -5, 6, 4, 2); c.fill(); rr(c, 0, -4, 11, 3.5, 1.5); c.fill(); },
    bunker(c) { c.fillStyle = W; c.beginPath(); c.moveTo(-11, 9); c.lineTo(-11, 2); c.arc(0, 2, 11, Math.PI, 0); c.lineTo(11, 9); c.closePath(); c.fill(); c.fillStyle = '#4a4a4a'; rr(c, -4, -1, 8, 10, 1.5); c.fill(); c.fillStyle = W; circ(c, 2, 4, 1); c.fill(); },
    car(c) { c.fillStyle = W; c.beginPath(); c.moveTo(-11, 5); c.lineTo(-11, 0); c.lineTo(-7, -1); c.lineTo(-4, -7); c.lineTo(5, -7); c.lineTo(8, -1); c.lineTo(11, 0); c.lineTo(11, 5); c.closePath(); c.fill(); c.fillStyle = '#3d8a95'; poly(c, [-2.8, -5, 0, -5, 0, -1.2, -5, -1.2]); c.fill(); poly(c, [1.4, -5, 4, -5, 6, -1.2, 1.4, -1.2]); c.fill(); c.fillStyle = W; c.strokeStyle = '#3d8a95'; c.lineWidth = 1.5; for (const x of [-6, 6]) { circ(c, x, 6, 3); c.fill(); c.stroke(); } },
    ambulance(c) { c.fillStyle = W; c.beginPath(); c.moveTo(-11, 6); c.lineTo(-11, -7); c.lineTo(4, -7); c.lineTo(4, -3); c.lineTo(8, -3); c.lineTo(11, 1); c.lineTo(11, 6); c.closePath(); c.fill(); c.fillStyle = '#d6302a'; rr(c, -6.5, -5.5, 3, 9, .5); c.fill(); rr(c, -9.5, -2.5, 9, 3, .5); c.fill(); c.fillStyle = W; c.strokeStyle = '#d6302a'; c.lineWidth = 1.5; for (const x of [-6, 6]) { circ(c, x, 7, 2.8); c.fill(); c.stroke(); } },
    goal(c) { c.fillStyle = W; star(c, 11.5, 5); c.fill(); },
    tent(c) { c.fillStyle = W; poly(c, [0, -10, 11, 9, -11, 9]); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; poly(c, [0, -1, 4, 9, -4, 9]); c.fill(); },
    drop(c) { c.fillStyle = W; c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(4, -5, 8, -1, 8, 3); c.arc(0, 3, 8, 0, Math.PI); c.bezierCurveTo(-8, -1, -4, -5, 0, -11); c.fill(); },
    apple(c) { c.fillStyle = W; c.beginPath(); c.arc(-3.5, 2, 7, 0, 6.3); c.arc(3.5, 2, 7, 0, 6.3); c.fill(); c.fillRect(-1, -10, 2, 6); c.beginPath(); c.ellipse(4, -8, 4, 2, -.4, 0, 6.3); c.fill(); },
    tower(c) { c.strokeStyle = W; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-8, 11); c.lineTo(-4, -4); c.lineTo(4, -4); c.lineTo(8, 11); c.moveTo(-6, 4); c.lineTo(6, 4); c.moveTo(-5, 4); c.lineTo(5, -4); c.stroke(); c.fillStyle = W; poly(c, [-7, -4, 7, -4, 0, -11]); c.fill(); },
    heli(c) { c.fillStyle = W; c.beginPath(); c.ellipse(-2, 2, 7, 5, 0, 0, 6.3); c.fill(); rr(c, 3, 0, 9, 2.5, 1); c.fill(); rr(c, -12, -6, 20, 2, 1); c.fill(); c.fillRect(-3, -5, 2, 3); c.fillRect(-7, 7, 2, 3); c.fillRect(1, 7, 2, 3); rr(c, -9, 9.5, 14, 1.8, .8); c.fill(); },
    church(c) { c.fillStyle = W; rr(c, -2, -11, 4, 22, 1); c.fill(); rr(c, -8, -5, 16, 4, 1); c.fill(); },
    skull(c) { c.fillStyle = W; c.beginPath(); c.arc(0, -2, 9, 0, 6.3); c.fill(); rr(c, -5, 4, 10, 7, 2); c.fill(); c.fillStyle = '#333'; circ(c, -3.5, -1, 2.6); c.fill(); circ(c, 3.5, -1, 2.6); c.fill(); poly(c, [0, 2.5, 1.5, 5, -1.5, 5]); c.fill(); },
    antenna(c) { c.strokeStyle = W; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -3); c.lineTo(-5, 11); c.moveTo(0, -3); c.lineTo(5, 11); c.moveTo(-3, 5); c.lineTo(3, 5); c.stroke(); c.beginPath(); c.arc(0, -5, 5, -2.5, -.65); c.stroke(); c.beginPath(); c.arc(0, -5, 9, -2.5, -.65); c.stroke(); c.fillStyle = W; circ(c, 0, -4, 2.2); c.fill(); },
    fire(c) { c.fillStyle = W; c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(8, -3, 10, 3, 8, 7); c.quadraticCurveTo(5, 11, 0, 11); c.quadraticCurveTo(-5, 11, -8, 7); c.bezierCurveTo(-10, 2, -6, -1, -4, -6); c.quadraticCurveTo(-3, -1, -1, 0); c.quadraticCurveTo(-1, -6, 0, -11); c.fill(); c.fillStyle = '#e0622a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(5, 4, 3.5, 8); c.quadraticCurveTo(0, 10, -3.5, 8); c.quadraticCurveTo(-4, 4, 0, 0); c.fill(); },
    anchor(c) { c.strokeStyle = W; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, -8, 2.5, 0, 6.3); c.moveTo(0, -5.5); c.lineTo(0, 10); c.moveTo(-5, -2); c.lineTo(5, -2); c.moveTo(-9, 3); c.quadraticCurveTo(-7, 10, 0, 10); c.quadraticCurveTo(7, 10, 9, 3); c.stroke(); },
    boom(c) { c.fillStyle = W; star(c, 11.5, 5.5, 8); c.fill(); c.fillStyle = '#c0392b'; star(c, 5, 2.4, 8); c.fill(); },
    question(c) { c.fillStyle = W; c.font = '900 20px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 1); },
  };
  // casse: disegnate come la cassa del gioco (stesso colore) su badge chiaro
  const crate = col => c => { c.fillStyle = col; rr(c, -10, -8, 20, 17, 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.6; c.strokeRect(-10, -8, 20, 17); c.beginPath(); c.moveTo(-10, -2); c.lineTo(10, -2); c.stroke(); c.fillStyle = '#f2d36b'; rr(c, -2.5, -4.5, 5, 5, 1); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-8, -6); c.lineTo(8, -6); c.stroke(); };
  G.crateG = crate('#3c9a3e'); G.crateR = crate('#cf3a2f');
  // nome → [disegno, colore del badge, etichetta legenda]
  const L = {
    rifugio: ['house', '#3f9d4a', 'Rifugio'], casa: ['house', '#8a8a80', 'Casa'], baita: ['cabin', '#8a5a2b', 'Baita'],
    super: ['cart', '#2f7fd0', 'Supermercato'], farmacia: ['pharm', '#1fa35b', 'Farmacia'], polizia: ['police', '#2a4fa8', 'Polizia'],
    ferramenta: ['hammer', '#d9822b', 'Ferramenta'], fattoria: ['barn', '#a8462e', 'Fattoria'], militare: ['military', '#5f6b2e', 'Base militare'],
    benzina: ['fuel', '#d23b2f', 'Distributore'], officina: ['wrench', '#5a6b7a', 'Officina'], motel: ['bed', '#7a4fb0', 'Motel'], bunker: ['bunker', '#4a4a4a', 'Bunker'],
    cassaV: ['crateG', '#efe6d2', 'Cassa verde'], cassaR: ['crateR', '#efe6d2', 'Cassa rossa'], auto: ['car', '#3d8a95', 'Auto da frugare'], ambulanza: ['ambulance', '#d6302a', 'Ambulanza'],
    obiettivo: ['goal', '#f2a805', 'Obiettivo'],
    letto: ['bed', '#2f8f8a', 'Il tuo letto'],
    incidente: ['boom', '#e07b24', 'Incidente'], campeggio: ['tent', '#c9772f', 'Campeggio'], pozzo: ['drop', '#2f8fc9', 'Pozzo'], frutteto: ['apple', '#c0392b', 'Frutteto'], campi: ['barn', '#b59a2a', 'Campi'],
    torre: ['tower', '#6a5a4a', 'Torre'], elicottero: ['heli', '#556b2f', 'Elicottero caduto'], chiesa: ['church', '#8a6fb0', 'Chiesa'], cadavere: ['skull', '#5a5048', 'Cadavere'],
    antenna: ['antenna', '#4f6f8f', 'Antenna'], autofumo: ['fire', '#b8401f', 'Auto in fiamme'], pontile: ['anchor', '#2f6f9f', 'Pontile'], ignoto: ['question', '#777', '?'],
  };
  function draw(c, name, x, y, r, alpha) {
    const e = L[name] || L.ignoto, g = G[e[0]] || G.question; c.save(); c.globalAlpha = alpha ?? 1; c.translate(x, y);
    // ombra, bordo bianco, badge colorato con lucido
    c.fillStyle = 'rgba(0,0,0,.45)'; circ(c, 0, r * .12, r * 1.04); c.fill();
    c.fillStyle = '#fff'; circ(c, 0, 0, r); c.fill();
    c.fillStyle = alpha != null && alpha < .7 ? '#7a7a72' : e[1]; circ(c, 0, 0, r * .84); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(0, -r * .38, r * .62, r * .34, 0, 0, 6.3); c.fill();
    const s = r * .84 / 13; c.scale(s, s); g(c); c.restore();
  }
  const UC = {}; function url(name, px = 64) { const k = name + px; if (UC[k]) return UC[k]; const c = document.createElement('canvas'); c.width = c.height = px; draw(c.getContext('2d'), name, px / 2, px / 2 - px * .03, px * .44); return UC[k] = c.toDataURL(); }
  window.MAPI = { draw, url, list: L };
})();
