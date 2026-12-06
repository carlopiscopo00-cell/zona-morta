'use strict';
/* Suoni di Zona Morta: tutti generati col codice (Web Audio), nessun file da scaricare. */
window.SFX = (() => {
  let ctx = null, master, sfx, mus, amb, noiseBuf, wind, windGain, crickGain, drone, droneGain, heart = 0, ready = false;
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
    ready = true;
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
  const api = {
    init,
    get ready() { return ready; },
    setVolume(a, m) { vol.all = a; vol.music = m; if (ready) { master.gain.value = a; mus.gain.value = m; } },
    step(surface, quiet) {
      if (!ready) return; const v = quiet ? .25 : .6, o = out(v);
      if (surface === 'asphalt') burst('highpass', 1800, .7, .5, .05, o, 1 + Math.random() * .3);
      else if (surface === 'wood') { burst('lowpass', 500, 1, .7, .08, o); tone('sine', 140, 90, .25, .06, o); }
      else burst('bandpass', 900 + Math.random() * 500, .8, .55, .09, o, .8 + Math.random() * .4);
    },
    swing() { if (!ready) return; const o = out(.35), t = ctx.currentTime, s = noiseSrc(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2400, t + .16); const g = ctx.createGain(); env(g, t, .03, .8, .15); s.connect(f).connect(g).connect(o); s.start(t, Math.random()); s.stop(t + .25); },
    hit(heavy) { if (!ready) return; const o = out(.9); tone('sine', heavy ? 160 : 130, 45, .9, .16, o); burst('lowpass', 1200, .7, .6, .07, o); },
    chop() { if (!ready) return; const o = out(.7); tone('triangle', 260 + Math.random() * 40, 140, .6, .09, o); burst('bandpass', 1600, 2, .4, .05, o); },
    stone() { if (!ready) return; const o = out(.6); tone('square', 900 + Math.random() * 200, 700, .2, .04, o); burst('highpass', 3000, .6, .5, .04, o); },
    rustle() { if (!ready) return; const o = out(.4); for (let i = 0; i < 3; i++) setTimeout(() => burst('bandpass', 2200 + Math.random() * 800, 1.2, .35, .12, o), i * 110); },
    pickup() { if (!ready) return; const o = out(.35); tone('sine', 660, 660, .5, .12, o); setTimeout(() => tone('sine', 990, 990, .5, .18, o), 90); },
    craft() { if (!ready) return; const o = out(.5); for (let i = 0; i < 3; i++) setTimeout(() => { tone('square', 420, 300, .25, .05, o); burst('highpass', 2500, 1, .4, .04, o); }, i * 140); },
    eat() { if (!ready) return; const o = out(.45); for (let i = 0; i < 4; i++) setTimeout(() => burst('bandpass', 700 + Math.random() * 400, 1.5, .5, .06, o), i * 160); },
    drink() { if (!ready) return; const o = out(.4); for (let i = 0; i < 3; i++) setTimeout(() => tone('sine', 300 + Math.random() * 120, 520, .35, .1, o), i * 230); },
    hurt() { if (!ready) return; const o = out(.6); tone('sawtooth', 180, 110, .35, .22, o, .02); burst('lowpass', 600, 1, .5, .15, o); },
    groan(dist, pan) {
      if (!ready || dist > 22) return; const o = out(Math.min(.55, 4 / (dist + 2)), pan), t = ctx.currentTime, dur = .8 + Math.random() * .7;
      const os = ctx.createOscillator(); os.type = 'sawtooth'; const f0 = 85 + Math.random() * 45; os.frequency.setValueAtTime(f0, t); os.frequency.linearRampToValueAtTime(f0 * (.75 + Math.random() * .2), t + dur);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5 + Math.random() * 3; vg.gain.value = 6; vib.connect(vg).connect(os.frequency);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 450 + Math.random() * 250; f.Q.value = 3;
      const g = ctx.createGain(); env(g, t, .15, .9, dur); os.connect(f).connect(g).connect(o); os.start(t); vib.start(t); os.stop(t + dur + .2); vib.stop(t + dur + .2);
    },
    scream(dist, pan) { if (!ready) return; const o = out(Math.min(.7, 6 / (dist + 2)), pan); tone('sawtooth', 260, 640, .55, .9, o, .08); burst('bandpass', 1500, 2, .35, .8, o); },
    alarm() { if (!ready) return; const o = out(.35); for (let i = 0; i < 12; i++) setTimeout(() => tone('square', i % 2 ? 620 : 860, i % 2 ? 620 : 860, .4, .45, o), i * 500); },
    click() { if (!ready) return; tone('sine', 1200, 900, .15, .03, out(.3)); },
    levelup() { if (!ready) return; const o = out(.45); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone('triangle', f, f, .5, .25, o), i * 110)); },
    gun(dist) { if (!ready) return; const o = out(1); burst('lowpass', 2500, .5, 1, .35, o); tone('sine', 120, 40, 1, .3, o); },
    build() { if (!ready) return; const o = out(.55); for (let i = 0; i < 2; i++) setTimeout(() => { tone('sine', 180, 80, .7, .12, o); burst('lowpass', 900, 1, .5, .08, o); }, i * 180); },
    fire(near) { if (!ready || near > 9 || Math.random() > .35) return; burst('highpass', 2500 + Math.random() * 2500, .8, .25 * (1 - near / 9), .02, out(.5)); },
    // aggiornamento continuo: notte, inseguimento, battito
    update(dt, night, chase, hp) {
      if (!ready) return; const t = ctx.currentTime;
      crickGain.gain.setTargetAtTime(night * .05, t, 1.5);
      windGain.gain.setTargetAtTime(.08 + night * .06, t, 2);
      droneGain.gain.setTargetAtTime(chase ? .16 : 0, t, chase ? .6 : 2.5);
      heart -= dt; if ((chase || hp < 30) && heart <= 0) { heart = hp < 30 ? .7 : .9; const o = out(.5); tone('sine', 62, 45, .8, .12, o); setTimeout(() => tone('sine', 58, 42, .6, .1, o), 170); }
    }
  };
  return api;
})();
