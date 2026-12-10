'use strict';
/* Suoni di Zona Morta: registrazioni CC0 (assets/sfxpack.json) con variazioni casuali; il sintetizzatore resta come riserva finché il pacchetto non è caricato. */
window.SFX = (() => {
  let ctx = null, master, sfx, mus, amb, noiseBuf, wind, windGain, crickGain, drone, droneGain, heart = 0, ready = false;
  const BUF = {}, GRP = {}, LAST = {}, LOOP = {}; let packOK = false;
  const vol = { all: .8, music: .6 };
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = vol.all; master.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(master);
    mus = ctx.createGain(); mus.gain.value = vol.music; mus.connect(master);
    amb = ctx.createGain(); amb.gain.value = .5; amb.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // vento
    wind = noiseSrc(true); const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380; windGain = ctx.createGain(); windGain.gain.value = .12;
    wind.connect(wf).connect(windGain).connect(amb); wind.start();
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .08; lg.gain.value = 160; lfo.connect(lg).connect(wf.frequency); lfo.start();
    // grilli
    crickGain = ctx.createGain(); crickGain.gain.value = 0; crickGain.connect(amb);
    const co = ctx.createOscillator(); co.frequency.value = 4600; const am = ctx.createGain(); am.gain.value = 0;
    const cl = ctx.createOscillator(); cl.type = 'square'; cl.frequency.value = 28; const clg = ctx.createGain(); clg.gain.value = .5; cl.connect(clg).connect(am.gain);
    const cl2 = ctx.createOscillator(); cl2.frequency.value = .7; const cl2g = ctx.createGain(); cl2g.gain.value = .5; cl2.connect(cl2g).connect(am.gain);
    co.connect(am).connect(crickGain); co.start(); cl.start(); cl2.start();
    // musica di tensione
    droneGain = ctx.createGain(); droneGain.gain.value = 0; const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 420; droneGain.connect(dlp).connect(mus);
    drone = [55, 55.7, 82.4].map(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(droneGain); o.start(); return o; });
    musInit();
    ready = true;
    loadPack();
  }
  async function loadPack() {
    try {
      const v = (document.querySelector('script[src*="audio.js"]') || {}).src || '', q = v.includes('?') ? v.slice(v.indexOf('?')) : '';
      const P = await (await fetch('assets/sfxpack.json' + q)).json();
      Object.assign(GRP, P.groups);
      await Promise.all(Object.entries(P.data).map(async ([n, b64]) => {
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        try { BUF[n] = await new Promise((ok, ko) => ctx.decodeAudioData(u.buffer, ok, ko)); } catch (e) {}
      }));
      packOK = true;
      for (const [k, dest, v] of [['ambday', amb, 0], ['ambnight', amb, 0], ['fire', sfx, 0]]) {
        const b = BUF[(GRP[k] || [])[0]]; if (!b) continue;
        const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.loop = true; g.gain.value = v; src.connect(g).connect(dest); src.start(0, Math.random() * b.duration); LOOP[k] = g;
      }
    } catch (e) { console.warn('sfxpack', e); }
  }
  const has = k => packOK && GRP[k] && GRP[k].some(n => BUF[n]);
  // suona un campione a caso del gruppo k (mai lo stesso due volte di fila), con tono e volume leggermente variati
  function play(k, v = 1, pan = 0, rate = 1, spread = .08, delay = 0) {
    const L = GRP[k].filter(n => BUF[n]); let i = (Math.random() * L.length) | 0; if (L.length > 1 && L[i] === LAST[k]) i = (i + 1) % L.length; LAST[k] = L[i];
    const src = ctx.createBufferSource(); src.buffer = BUF[L[i]]; src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread);
    src.connect(out(v * (.85 + Math.random() * .3), pan)); src.start(ctx.currentTime + delay); return src;
  }
  function noiseSrc(loop) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = !!loop; if (!loop) s.loopStart = 0; return s; }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function out(v, pan) { const g = ctx.createGain(); let node = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(sfx); } else g.connect(sfx); g.gain.value = v; return node; }
  function burst(type, freq, q, peak, dec, dest, rate) {
    const t = ctx.currentTime, s = noiseSrc(); s.playbackRate.value = rate || 1;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); env(g, t, .004, peak, dec); s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dec + .05);
  }
  function tone(type, f0, f1, peak, dur, dest, att) {
    const t = ctx.currentTime, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); env(g, t, att || .005, peak, dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .05);
  }

  /* ===== MUSICA ADATTIVA: cresce con il pericolo =====
     0 esplori: accordi morbidi e qualche nota sparsa
     1 tensione (ti notano): basso pulsante e charleston
     2 combattimento: batteria, basso incalzante, arpeggio
     3 boss/orda: ottoni e tempo più veloce */
  const MZ = { lvl: 0, want: 0, hold: 0, next: 0, step: 0, g: {} };
  const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // la minore, fa, do, sol
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function musInit() { for (const k of ['pad', 'pluck', 'bass', 'perc', 'lead']) { const g = ctx.createGain(); g.gain.value = 0; g.connect(mus); MZ.g[k] = g; } }
  function mnote(dest, type, f, t, dur, peak, att, cut) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + (att || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let n = o; if (cut) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; } n.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05); }
  function mdrum(k, t) { const d = MZ.g.perc;
    if (k === 'kick') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .18); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(d); o.start(t); o.stop(t + .3); }
    else { const s = noiseSrc(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = k === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = k === 'hat' ? 7000 : 1700; f.Q.value = k === 'hat' ? .7 : .9; const pk = k === 'hat' ? .18 : .5, dec = k === 'hat' ? .045 : .16; g.gain.setValueAtTime(pk, t); g.gain.exponentialRampToValueAtTime(.001, t + dec); s.connect(f).connect(g).connect(d); s.start(t, Math.random()); s.stop(t + dec + .05); if (k === 'snare') mnote(d, 'triangle', 190, t, .1, .25, .002); } }
  function musTick(dt, want) {
    // sale subito, scende solo dopo qualche secondo di calma
    if (want >= MZ.lvl) { MZ.lvl = want; MZ.hold = 6; } else { MZ.hold -= dt; if (MZ.hold <= 0) { MZ.lvl = Math.max(want, MZ.lvl - 1); MZ.hold = 3; } }
    const L = MZ.lvl, t = ctx.currentTime, G2 = MZ.g, set = (k, v) => G2[k].gain.setTargetAtTime(v, t, L >= 2 ? .4 : 1.5);
    set('pad', L >= 2 ? .55 : .8); set('pluck', L === 0 ? .9 : L === 1 ? .5 : 0); set('bass', L >= 1 ? (L >= 2 ? .9 : .6) : 0); set('perc', L >= 1 ? (L >= 2 ? .8 : .45) : 0); set('lead', L >= 2 ? (L >= 3 ? .9 : .6) : 0);
    const spb = 60 / (L >= 3 ? 146 : L >= 2 ? 132 : L === 1 ? 100 : 84) / 2;
    if (MZ.next < t) MZ.next = t + .05;
    while (MZ.next < t + .2) { const s = MZ.step, ch = CH[Math.floor(s / 16) % 4], tt = MZ.next;
      if (s % 16 === 0) for (const m of ch) mnote(G2.pad, 'triangle', mtof(m - 12), tt, spb * 16, .045, .9, 900);
      if (L <= 1 && s % 4 === 0 && Math.random() < .55) mnote(G2.pluck, 'triangle', mtof(ch[((s / 4) | 0) % 3] + 12), tt, .7, .05, .005);
      if (L >= 1) { if (s % 4 === 0) mnote(G2.bass, 'sawtooth', mtof(ch[0] - 24), tt, spb * 1.8, .12, .01, 320); if (s % 2 === 1) mdrum('hat', tt); }
      if (L >= 2) { if (s % 4 === 0) mdrum('kick', tt); if (s % 8 === 4) mdrum('snare', tt); if (s % 4 !== 0) mnote(G2.bass, 'sawtooth', mtof(ch[0] - 24 + (s % 2 ? 12 : 0)), tt, spb * .9, .08, .005, 420); if (s % 2 === 0) mnote(G2.lead, 'square', mtof(ch[((s / 2) | 0) % 3] + 12), tt, spb * .8, .025, .005, 1700); }
      if (L >= 3 && s % 8 === 0) for (const m of ch) mnote(G2.lead, 'sawtooth', mtof(m), tt, spb * 5, .045, .03, 1300);
      MZ.step++; MZ.next += spb; }
  }
  const api = {
    init,
    get ready() { return ready; },
    setVolume(a, m) { vol.all = a; vol.music = m; if (ready) { master.gain.value = a; mus.gain.value = m; } },
    step(surface, quiet) {
      if (!ready) return; if (has('stepg')) { const w = surface === 'wood' && has('stepw'); return void play(w ? 'stepw' : 'stepg', (quiet ? .18 : .42) * (surface === 'asphalt' ? .8 : 1), 0, surface === 'asphalt' ? 1.25 : w ? 1 : .95, .1); } const v = quiet ? .25 : .6, o = out(v);
      if (surface === 'asphalt') burst('highpass', 1800, .7, .5, .05, o, 1 + Math.random() * .3);
      else if (surface === 'wood') { burst('lowpass', 500, 1, .7, .08, o); tone('sine', 140, 90, .25, .06, o); }
      else burst('bandpass', 900 + Math.random() * 500, .8, .55, .09, o, .8 + Math.random() * .4);
    },
    swing() { if (!ready) return; if (has('swing')) return void play('swing', .5, 0, 1, .12); const o = out(.35), t = ctx.currentTime, s = noiseSrc(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2400, t + .16); const g = ctx.createGain(); env(g, t, .03, .8, .15); s.connect(f).connect(g).connect(o); s.start(t, Math.random()); s.stop(t + .25); },
    hit(heavy) { if (!ready) return; if (has('hit')) { play('hit', heavy ? 1 : .8, 0, heavy ? .8 : 1); if (heavy) tone('sine', 110, 40, .5, .14, out(.5)); return; } const o = out(.9); tone('sine', heavy ? 160 : 130, 45, .9, .16, o); burst('lowpass', 1200, .7, .6, .07, o); },
    // colpo che arriva a segno: tonfo basso + schiocco, più pieno sui colpi pesanti
    impact(heavy) { if (!ready) return; const o = out(heavy ? 1 : .75); tone('sine', heavy ? 95 : 120, 38, 1, heavy ? .18 : .11, o); burst('lowpass', heavy ? 900 : 1500, .8, .9, heavy ? .09 : .05, o); },
    chop() { if (!ready) return; if (has('chop')) return void play('chop', .85); const o = out(.7); tone('triangle', 260 + Math.random() * 40, 140, .6, .09, o); burst('bandpass', 1600, 2, .4, .05, o); },
    stone() { if (!ready) return; if (has('stone')) return void play('stone', .8); const o = out(.6); tone('square', 900 + Math.random() * 200, 700, .2, .04, o); burst('highpass', 3000, .6, .5, .04, o); },
    rustle() { if (!ready) return; if (has('swing')) return void play('swing', .25, 0, .55, .15); const o = out(.4); for (let i = 0; i < 3; i++) setTimeout(() => burst('bandpass', 2200 + Math.random() * 800, 1.2, .35, .12, o), i * 110); },
    pickup() { if (!ready) return; if (has('pickup')) return void play('pickup', .55); const o = out(.35); tone('sine', 660, 660, .5, .12, o); setTimeout(() => tone('sine', 990, 990, .5, .18, o), 90); },
    craft() { if (!ready) return; if (has('craft')) { play('craft', .7); play('craft', .5, 0, 1, .1, .35); return; } const o = out(.5); for (let i = 0; i < 3; i++) setTimeout(() => { tone('square', 420, 300, .25, .05, o); burst('highpass', 2500, 1, .4, .04, o); }, i * 140); },
    eat() { if (!ready) return; if (has('eat')) return void play('eat', .7); const o = out(.45); for (let i = 0; i < 4; i++) setTimeout(() => burst('bandpass', 700 + Math.random() * 400, 1.5, .5, .06, o), i * 160); },
    drink() { if (!ready) return; if (has('drink')) { for (let i = 0; i < 3; i++) play('drink', .45, 0, 1, .15, i * .28); return; } const o = out(.4); for (let i = 0; i < 3; i++) setTimeout(() => tone('sine', 300 + Math.random() * 120, 520, .35, .1, o), i * 230); },
    hurt() { if (!ready) return; if (has('hit')) { play('hit', .9, 0, .7); tone('sawtooth', 170, 110, .18, .2, out(.4), .02); return; } const o = out(.6); tone('sawtooth', 180, 110, .35, .22, o, .02); burst('lowpass', 600, 1, .5, .15, o); },
    groan(dist, pan) {
      if (!ready || dist > 22) return; if (has('groan')) return void play('groan', Math.min(.75, 5 / (dist + 2.5)), pan, .95, .1); const o = out(Math.min(.55, 4 / (dist + 2)), pan), t = ctx.currentTime, dur = .8 + Math.random() * .7;
      const os = ctx.createOscillator(); os.type = 'sawtooth'; const f0 = 85 + Math.random() * 45; os.frequency.setValueAtTime(f0, t); os.frequency.linearRampToValueAtTime(f0 * (.75 + Math.random() * .2), t + dur);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5 + Math.random() * 3; vg.gain.value = 6; vib.connect(vg).connect(os.frequency);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 450 + Math.random() * 250; f.Q.value = 3;
      const g = ctx.createGain(); env(g, t, .15, .9, dur); os.connect(f).connect(g).connect(o); os.start(t); vib.start(t); os.stop(t + dur + .2); vib.stop(t + dur + .2);
    },
    scream(dist, pan) { if (!ready) return; if (has('scream')) return void play('scream', Math.min(1, 7 / (dist + 3)), pan, .9); const o = out(Math.min(.7, 6 / (dist + 2)), pan); tone('sawtooth', 260, 640, .55, .9, o, .08); burst('bandpass', 1500, 2, .35, .8, o); },
    alarm() { if (!ready) return; const o = out(.35); for (let i = 0; i < 12; i++) setTimeout(() => tone('square', i % 2 ? 620 : 860, i % 2 ? 620 : 860, .4, .45, o), i * 500); },
    // voce "blablabla": una sillaba breve con formanti diversi per vocale, tono diverso per personaggio
    voice(base, ch) { if (!ready) return; const t = ctx.currentTime, V = { a: [800, 1200], e: [500, 1900], i: [320, 2300], o: [500, 900], u: [350, 800] }, f = V[ch] || V['aeiou'[(Math.random() * 5) | 0]], o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), b1 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(), d = .055 + Math.random() * .035, f0 = base * (.9 + Math.random() * .25);
      o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (Math.random() < .5 ? 1.12 : .9), t + d); o2.frequency.value = f0 * 2;
      b1.type = 'bandpass'; b1.frequency.value = f[0]; b1.Q.value = 5; b2.type = 'bandpass'; b2.frequency.value = f[1]; b2.Q.value = 7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d);
      const m = ctx.createGain(); m.gain.value = .5; o.connect(b1).connect(g); o.connect(b2).connect(m).connect(g); o2.connect(b1); g.connect(out(.5));
      o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02); },
    tick() { if (!ready) return; tone('triangle', 520 + Math.random() * 120, 480, .035, .025, out(.25)); },
    click() { if (!ready) return; if (has('click')) return void play('click', .5, 0, 1, .04); tone('sine', 1200, 900, .15, .03, out(.3)); },
    levelup() { if (!ready) return; if (has('level')) return void play('level', .8, 0, 1, 0); const o = out(.45); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone('triangle', f, f, .5, .25, o), i * 110)); },
    gun(kind) { if (!ready) return; const g = kind === 'fucile' ? 'rifle' : 'pistol'; if (has(g)) return void play(g, 1, 0, 1, .05); const o = out(1); burst('lowpass', 2500, .5, 1, .35, o); tone('sine', 120, 40, 1, .3, o); },
    build() { if (!ready) return; if (has('build')) { play('build', .8); play('build', .7, 0, 1, .1, .22); return; } const o = out(.55); for (let i = 0; i < 2; i++) setTimeout(() => { tone('sine', 180, 80, .7, .12, o); burst('lowpass', 900, 1, .5, .08, o); }, i * 180); },
    fire(near) { if (LOOP.fire) { LOOP.fire.gain.setTargetAtTime(near < 10 ? .55 * (1 - near / 10) : 0, ctx.currentTime, .3); return; } if (!ready || near > 9 || Math.random() > .35) return; burst('highpass', 2500 + Math.random() * 2500, .8, .25 * (1 - near / 9), .02, out(.5)); },
    _st() { return { packOK, n: Object.keys(BUF).length, loops: Object.keys(LOOP) }; },
    // pioggia sintetica (rumore filtrato), tuono, corvi e cani
    weather(rain, storm) {
      if (!ready) return; const t = ctx.currentTime;
      if (!api._rain) { const src = noiseSrc(true), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 5200; g.gain.value = 0; src.connect(hp).connect(lp).connect(g).connect(amb); src.start(); api._rain = g; }
      api._rain.gain.setTargetAtTime(Math.min(.55, rain * .32), t, 1.2);
    },
    thunder(delay) { if (!ready) return; const v = Math.max(.35, 1 - delay * .25); if (has('thunder')) return void play('thunder', v, (Math.random() - .5) * .8, .9 + Math.random() * .25, .05); burst('lowpass', 180, .7, v, 2.2, out(.9)); },
    caw(dist, pan) { if (!ready || dist > 40) return; const o = out(Math.min(.5, 6 / (dist + 4)), pan); for (let i = 0; i < 3; i++) setTimeout(() => { tone('sawtooth', 820 + Math.random() * 120, 560, .32, .16, o, .01); burst('bandpass', 1400, 3, .25, .12, o); }, i * 230 + Math.random() * 80); },
    growl(dist, pan) { if (!ready || dist > 45) return; const o = out(Math.min(.7, 8 / (dist + 4)), pan); tone('sawtooth', 92, 70, .55, .9, o, .08); burst('lowpass', 420, 1.2, .35, .8, o); },
    distantGun(rifle, pan) { if (!ready) return; const g = rifle ? 'rifle' : 'pistol'; if (!has(g)) return; const L = GRP[g].filter(n => BUF[n]), src = ctx.createBufferSource(), f = ctx.createBiquadFilter(); src.buffer = BUF[L[(Math.random() * L.length) | 0]]; src.playbackRate.value = .8 + Math.random() * .15; f.type = 'lowpass'; f.frequency.value = 900; src.connect(f).connect(out(.22 + Math.random() * .12, pan)); src.start(); },
    // motore di un'auto non tua: il volume dipende dalla distanza
    farEngine(vol, speed) { if (!ready) return; const t = ctx.currentTime;
      if (!api._feng) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 340; g.gain.value = 0; o.connect(f).connect(g).connect(out(1)); o.start(); api._feng = { o, f, g }; }
      const E = api._feng; E.g.gain.setTargetAtTime(Math.max(0, Math.min(.12, vol)), t, .2); E.o.frequency.setTargetAtTime(34 + speed * 5, t, .15); E.f.frequency.setTargetAtTime(260 + speed * 30, t, .2); },
    engine(on, speed) {
      if (!ready) return; const t = ctx.currentTime;
      if (!api._eng) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(out(1)); o.start(); o2.start(); api._eng = { o, o2, g, f }; }
      const E = api._eng; E.g.gain.setTargetAtTime(on ? .13 + Math.min(14, speed) * .006 : 0, t, .15); E.o.frequency.setTargetAtTime(36 + speed * 5.5, t, .12); E.o2.frequency.setTargetAtTime(18 + speed * 2.75, t, .12); E.f.frequency.setTargetAtTime(300 + speed * 40, t, .2);
    },
    fell() { if (ready && has('fell')) play('fell', .8, 0, 1, .05); },
    zdie(dist, pan) { if (ready && has('zdie') && dist < 25) play('zdie', Math.min(.8, 5 / (dist + 2)), pan, .75, .1); },
    reload() { if (ready && has('reload')) play('reload', .6); },
    // aggiornamento continuo: notte, inseguimento, battito
    update(dt, night, chase, hp, lvl) {
      if (!ready) return; const t = ctx.currentTime; musTick(dt, lvl == null ? (chase ? 2 : 0) : lvl);
      crickGain.gain.setTargetAtTime(LOOP.ambnight ? 0 : night * .05, t, 1.5);
      if (LOOP.ambday) { LOOP.ambday.gain.setTargetAtTime(.45 * (1 - night), t, 3); LOOP.ambnight.gain.setTargetAtTime(.5 * night, t, 3); }
      windGain.gain.setTargetAtTime(.08 + night * .06, t, 2);
      droneGain.gain.setTargetAtTime(0, t, 1);
      heart -= dt; if ((chase || hp < 30) && heart <= 0) { heart = hp < 30 ? .7 : .9; const o = out(.5); tone('sine', 62, 45, .8, .12, o); setTimeout(() => tone('sine', 58, 42, .6, .1, o), 170); }
    }
  };
  return api;
})();
