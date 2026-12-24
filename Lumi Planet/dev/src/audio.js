/* ================= AUDIO — 100% synthesized (no external files): sfx + soft generative chiptune ================= */
const Audio2 = (() => {
  let ac = null, master, mus, sfx, musicOn = false, nextNote = 0, step = 0, timer = null, mood = 'day';
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); master.connect(ac.destination);
    apply(); musicOn = true; schedule();
  }
  function apply() { if (!ac) return; const s = Game.settings; master.gain.value = s.mute ? 0 : s.vol; mus.gain.value = s.music * .5; sfx.gain.value = s.sfx; }
  function tone(f, d, type = 'square', vol = .15, slide = 0, when = 0, dest) {
    if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), gn = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + .01); gn.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(gn); gn.connect(dest || sfx); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, vol = .1, hp = 1200) { if (!ac) return; const n = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), data = n.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length); const s = ac.createBufferSource(); s.buffer = n; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const gn = ac.createGain(); gn.gain.value = vol; s.connect(f); f.connect(gn); gn.connect(sfx); s.start(); }
  const SFX = {
    chop: () => { noise(.08, .18, 600); tone(180, .08, 'triangle', .12, -60); },
    mine: () => { noise(.06, .2, 2500); tone(520, .05, 'square', .06); },
    pick: () => { tone(660, .06, 'square', .08); tone(990, .08, 'square', .06, 0, .05); },
    collect: () => { tone(880, .05, 'square', .07); tone(1320, .07, 'square', .05, 0, .04); },
    build: () => { [0, .07, .14].forEach((w, i) => tone(300 + i * 120, .09, 'triangle', .14, 0, w)); noise(.1, .08, 400); },
    craft: () => { [523, 659, 784].forEach((f, i) => tone(f, .08, 'square', .07, 0, i * .05)); },
    buy: () => { tone(988, .06, 'square', .08); tone(1319, .12, 'square', .07, 0, .06); },
    ui: () => tone(740, .03, 'square', .04),
    level: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'square', .08, 0, i * .08)); },
    unlock: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .12, 0, i * .09)); },
    discover: () => { [880, 1175, 1568].forEach((f, i) => tone(f, .12, 'sine', .12, 0, i * .07)); },
    bud: () => { tone(600, .1, 'sine', .14, 500); tone(900, .14, 'sine', .1, 400, .1); },
    error: () => tone(160, .12, 'square', .08, -40),
    water: () => { noise(.25, .07, 3000); },
    step: () => tone(120, .02, 'triangle', .03),
  };
  function play(n) { if (!ac || Game.settings.mute) return; try { SFX[n] && SFX[n](); } catch (e) { } }
  function vibrate(ms) { if (Game.settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } }
  // generative chiptune: pentatonic arpeggios over a slow bass, mood follows day/night
  const SCALES = { day: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], night: [220, 246.9, 261.6, 329.6, 392, 440, 493.9, 523.3] };
  const PROG = [0, 3, 4, 2];
  function schedule() {
    if (!ac) return; clearTimeout(timer);
    const tempo = mood === 'day' ? .22 : .32;
    while (nextNote < ac.currentTime + .4) {
      if (nextNote < ac.currentTime) nextNote = ac.currentTime + .05;
      const sc = SCALES[mood], chord = PROG[Math.floor(step / 16) % 4];
      if (step % 8 === 0) tone(sc[chord] / 2, tempo * 7, 'triangle', .12, 0, nextNote - ac.currentTime, mus);
      if (step % 2 === 0 || mood === 'day') { const idx = (chord + [0, 2, 4, 2, 5, 4, 2, 1][step % 8]) % sc.length; if (Math.random() < .85) tone(sc[idx] * (mood === 'night' ? 1 : 2), tempo * 1.4, mood === 'day' ? 'square' : 'sine', mood === 'day' ? .035 : .06, 0, nextNote - ac.currentTime, mus); }
      nextNote += tempo; step++;
    }
    timer = setTimeout(schedule, 150);
  }
  function setMood(m) { mood = m; }
  return { start, play, apply, setMood, vibrate };
})();
