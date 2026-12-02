/* =========================================================
 *  Web Audio API 절차적 사운드 엔진 — 외부 음원 파일 없음
 *  <전설의 고향> 고전 오컬트 사운드스케이프 & 물리 효과음 합성
 * ========================================================= */
window.Sound = (() => {
  let ctx = null, comp = null, master = null, sfxBus = null, ambBus = null, revBus = null;
  let muted = false, ambientOn = true, volume = 0.85;
  let ambientRunning = false, currentDay = 1;
  let cricketTimer = null, nightEventTimer = null, windSrc = null;
  let noiseBuf = null, brownBuf = null;
  let mirrorNodes = null, lastHeartAt = 0, lastHoverAt = 0;
  let bgmEl = null, bgmTrack = null, bgmFadeTimer = null;
  let bgmDuck = false, bgmVol = 0.85, sfxVol = 0.85;

  function bgmTargetVol() {
    if (muted || !ambientOn) return 0;
    const base = Math.max(0, Math.min(1, volume * bgmVol * 0.28));
    return bgmDuck ? base * 0.3 : base;
  }
  function setDuck(active) {
    bgmDuck = !!active;
    if (bgmEl) fadeBgmTo(bgmTargetVol(), bgmDuck ? 250 : 600);
  }
  function setBgmVolume(v) {
    bgmVol = Math.max(0, Math.min(1, Number(v)));
    if (bgmEl) fadeBgmTo(bgmTargetVol(), 120);
  }
  function setSfxVolume(v) {
    sfxVol = Math.max(0, Math.min(1, Number(v)));
    if (sfxBus && ctx) sfxBus.gain.setTargetAtTime(sfxVol, ctx.currentTime, 0.04);
  }
  function fadeBgmTo(target, ms = 600, onDone) {
    if (!bgmEl) { if (onDone) onDone(); return; }
    clearInterval(bgmFadeTimer);
    const start = bgmEl.volume;
    const steps = Math.max(1, Math.round(ms / 40));
    let i = 0;
    bgmFadeTimer = setInterval(() => {
      i++;
      if (!bgmEl) { clearInterval(bgmFadeTimer); return; }
      const t = i / steps;
      bgmEl.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (i >= steps) {
        clearInterval(bgmFadeTimer);
        if (onDone) onDone();
      }
    }, 40);
  }
  function playBGM(track) {
    if (!track) return;
    if (bgmTrack === track && bgmEl) {
      if (bgmEl.paused) bgmEl.play().catch(() => {});
      fadeBgmTo(bgmTargetVol(), 500);
      return;
    }
    stopBGM(true);
    bgmTrack = track;
    try {
      const a = new Audio('assets/audio/' + track + '.mp3');
      a.loop = true;
      a.volume = 0;
      bgmEl = a;
      a.play().then(() => {
        if (bgmEl === a) fadeBgmTo(bgmTargetVol(), 900);
      }).catch(() => {});
    } catch (e) {}
  }
  function stopBGM(immediate = false) {
    clearInterval(bgmFadeTimer);
    if (!bgmEl) { bgmTrack = null; return; }
    const old = bgmEl;
    bgmEl = null;
    bgmTrack = null;
    if (immediate) {
      try { old.pause(); old.src = ''; } catch (e) {}
      return;
    }
    const start = old.volume;
    let i = 0;
    const t = setInterval(() => {
      i++;
      old.volume = Math.max(0, start * (1 - i / 10));
      if (i >= 10) {
        clearInterval(t);
        try { old.pause(); old.src = ''; } catch (e) {}
      }
    }, 40);
  }

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);

    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    master.connect(comp);

    sfxBus = ctx.createGain(); sfxBus.gain.value = 1.0; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = ambientOn ? 0.9 : 0; ambBus.connect(master);

    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(2.1, 2.8);
    revBus = ctx.createGain();
    revBus.gain.value = 0.42;
    revBus.connect(conv);
    conv.connect(master);

    noiseBuf = makeWhiteNoise(2.5);
    brownBuf = makeBrownNoise(3.0);
  }

  function resume() {
    init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function makeWhiteNoise(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function makeBrownNoise(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.2;
    }
    return buf;
  }

  function makeImpulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buf;
  }

  const ok = () => {
    if (!ctx) init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return !!(ctx && !muted);
  };

  function env(g, st, a, peak, d, end = 0.0001) {
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), st + Math.max(0.001, a));
    g.gain.exponentialRampToValueAtTime(end, st + a + Math.max(0.005, d));
  }

  function noiseBurst({ t = 0, dur = 0.2, type = 'bandpass', freq = 2000, toFreq = null, q = 1, peak = 0.4, attack = 0.005, bus = sfxBus, wet = 0, brown = false }) {
    const s = ctx.createBufferSource();
    s.buffer = brown ? brownBuf : noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    const st = ctx.currentTime + t;
    f.frequency.setValueAtTime(freq, st);
    if (toFreq) f.frequency.exponentialRampToValueAtTime(toFreq, st + attack + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    env(g, st, attack, peak, dur);
    s.connect(f); f.connect(g); g.connect(bus);
    if (wet > 0 && revBus) {
      const wg = ctx.createGain(); wg.gain.value = wet;
      g.connect(wg); wg.connect(revBus);
    }
    const maxOffset = Math.max(0, s.buffer.duration - (attack + dur + 0.08));
    s.start(st, Math.random() * maxOffset);
    s.stop(st + attack + dur + 0.05);
    return f;
  }

  function tone({ t = 0, freq = 440, to = null, type = 'sine', dur = 0.3, peak = 0.3, attack = 0.005, bus = sfxBus, wet = 0, vibRate = 0, vibDepth = 0 }) {
    const o = ctx.createOscillator();
    o.type = type;
    const st = ctx.currentTime + t;
    o.frequency.setValueAtTime(freq, st);
    if (to) o.frequency.exponentialRampToValueAtTime(to, st + attack + dur);
    if (vibRate > 0 && vibDepth > 0) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = vibRate;
      lg.gain.value = vibDepth;
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(st); lfo.stop(st + attack + dur + 0.06);
    }
    const g = ctx.createGain();
    env(g, st, attack, peak, dur);
    o.connect(g); g.connect(bus);
    if (wet > 0 && revBus) {
      const wg = ctx.createGain(); wg.gain.value = wet;
      g.connect(wg); wg.connect(revBus);
    }
    o.start(st); o.stop(st + attack + dur + 0.05);
    return o;
  }

  /* ---------- 서류 · 책상 · UI 물리 효과음 ---------- */
  function paper() {
    if (!ok()) return;
    noiseBurst({ dur: 0.16, freq: 3400, toFreq: 1900, q: 0.7, peak: 0.32, attack: 0.008 });
    noiseBurst({ t: 0.07, dur: 0.22, freq: 1800, toFreq: 1100, q: 0.9, peak: 0.24, attack: 0.015 });
  }
  function paperSoft() {
    if (!ok()) return;
    noiseBurst({ dur: 0.11, freq: 2700, toFreq: 1700, q: 0.6, peak: 0.14, attack: 0.008 });
  }
  function woodClack() {
    if (!ok()) return;
    tone({ freq: 780, to: 340, type: 'triangle', dur: 0.065, peak: 0.38, attack: 0.001, wet: 0.15 });
    tone({ t: 0.004, freq: 1420, to: 820, type: 'sine', dur: 0.04, peak: 0.2, attack: 0.001 });
    noiseBurst({ dur: 0.035, freq: 1800, q: 2.2, peak: 0.22, attack: 0.001 });
  }
  function bookFlip() {
    if (!ok()) return;
    noiseBurst({ dur: 0.09, freq: 4200, toFreq: 2200, q: 1.1, peak: 0.2, attack: 0.005 });
    noiseBurst({ t: 0.05, dur: 0.16, freq: 2400, toFreq: 900, q: 0.8, peak: 0.22, attack: 0.01 });
    tone({ t: 0.12, freq: 150, to: 70, type: 'triangle', dur: 0.09, peak: 0.18, attack: 0.003 });
  }
  function pouchJingle() {
    if (!ok()) return;
    noiseBurst({ dur: 0.12, freq: 1200, q: 0.8, peak: 0.15, attack: 0.01 });
    [0, 0.045, 0.095].forEach((t, i) => {
      const f = 2600 + i * 420 + Math.random() * 250;
      tone({ t, freq: f, dur: 0.13, peak: 0.11, attack: 0.001, wet: 0.2 });
      tone({ t: t + 0.005, freq: f * 1.48, dur: 0.09, peak: 0.06, attack: 0.001 });
    });
  }
  function docInteract(key, soft = false) {
    if (!ok()) return;
    if (key === 'hopae') return woodClack();
    if (key === 'registry') return bookFlip();
    if (key === 'pouch') return pouchJingle();
    return soft ? paperSoft() : paper();
  }

  function stamp(choice = 'pass') {
    if (!ok()) return;
    tone({ freq: 155, to: 36, dur: 0.34, peak: 0.95, attack: 0.002, wet: 0.25 });
    tone({ freq: 78, to: 28, type: 'triangle', dur: 0.42, peak: 0.65, attack: 0.002 });
    noiseBurst({ dur: 0.08, type: 'lowpass', freq: 950, q: 0.8, peak: 0.65, attack: 0.001 });
    noiseBurst({ t: 0.015, dur: 0.06, freq: 3400, q: 1.2, peak: 0.22, attack: 0.002 });
    if (choice === 'pass') {
      tone({ t: 0.04, freq: 587.33, dur: 0.45, peak: 0.12, attack: 0.005, type: 'triangle', wet: 0.45 });
      tone({ t: 0.09, freq: 880, dur: 0.55, peak: 0.09, attack: 0.008, type: 'sine', wet: 0.5 });
    } else {
      tone({ t: 0.03, freq: 220, to: 110, dur: 0.32, peak: 0.26, attack: 0.002, type: 'sawtooth', wet: 0.3 });
      noiseBurst({ t: 0.03, dur: 0.09, freq: 1550, q: 3.5, peak: 0.22, attack: 0.001 });
    }
  }

  function click() {
    if (!ok()) return;
    tone({ freq: 920, to: 520, dur: 0.055, peak: 0.18, attack: 0.001, type: 'triangle' });
  }
  function hover() {
    if (!ok()) return;
    const now = performance.now();
    if (now - lastHoverAt < 55) return;
    lastHoverAt = now;
    tone({ freq: 1350, to: 980, dur: 0.025, peak: 0.045, attack: 0.001, type: 'sine' });
  }
  function abacus(isMinus = false) {
    if (!ok()) return;
    const base = isMinus ? 640 : 980;
    tone({ freq: base, to: base * 0.58, dur: 0.055, peak: 0.24, attack: 0.001, type: 'triangle' });
    noiseBurst({ dur: 0.025, freq: 2600, q: 2, peak: 0.14, attack: 0.001 });
  }

  /* ---------- 손님 등장 · 퇴장 · 캐릭터별 대사 보이스 ---------- */
  function knock(isGhost = false) {
    if (!ok()) return;
    if (isGhost) {
      noiseBurst({ dur: 1.1, freq: 720, toFreq: 280, q: 2.5, peak: 0.25, attack: 0.2, wet: 0.75 });
      windChime(0.15);
      return;
    }
    [0, 0.24, 0.46].forEach((t, i) => {
      noiseBurst({ t, dur: 0.09, freq: 900 + i * 180, q: 1.1, peak: 0.14 + i * 0.05, attack: 0.004, brown: true });
    });
    [0.64, 0.81].forEach(t => {
      tone({ t, freq: 510, to: 270, dur: 0.085, peak: 0.36, attack: 0.001, type: 'triangle', wet: 0.2 });
      noiseBurst({ t, dur: 0.04, freq: 1350, q: 2.2, peak: 0.22, attack: 0.001 });
    });
  }

  function footstepsExit(mode = 'exit') {
    if (!ok()) return;
    if (mode === 'vanish') {
      noiseBurst({ dur: 1.3, freq: 1800, toFreq: 380, q: 1.8, peak: 0.22, attack: 0.15, wet: 0.8 });
      tone({ freq: 880, to: 440, dur: 1.2, peak: 0.09, attack: 0.1, wet: 0.8 });
      return;
    }
    const steps = mode === 'flee' ? [0, 0.11, 0.22, 0.33, 0.44] : [0, 0.28, 0.56];
    steps.forEach((t, i) => {
      const atten = 1 - i / (steps.length + 1);
      noiseBurst({ t, dur: 0.08, freq: 1050, q: 1.0, peak: 0.2 * atten, attack: 0.003, brown: true });
    });
  }

  function voiceBlip(v) {
    if (!ok()) return;
    const look = (v && v.look) || {};
    let base = 260, wave = 'triangle', peak = 0.055;
    if (v && v.trueForm === 'wonhon') {
      base = 420; wave = 'sine'; peak = 0.045;
      noiseBurst({ dur: 0.045, freq: 2200, q: 2, peak: 0.03, attack: 0.005, wet: 0.4 });
    } else if (v && v.trueForm === 'dokkaebi') {
      base = 155; wave = 'sawtooth'; peak = 0.045;
    } else if (v && v.trueForm === 'tiger') {
      base = 118; wave = 'sawtooth'; peak = 0.05;
    } else if (v && v.trueForm === 'reaper') {
      base = 142; wave = 'sine'; peak = 0.055;
      tone({ freq: 284, dur: 0.06, peak: 0.025, attack: 0.005, type: 'triangle', wet: 0.5 });
    } else if (look.gender === 'f') {
      base = look.age === 'old' ? 275 : 355;
      wave = 'sine'; peak = 0.055;
    } else if (look.age === 'old') {
      base = 205; wave = 'triangle'; peak = 0.05;
    } else if (look.beard === 'full') {
      base = 175; wave = 'sawtooth'; peak = 0.04;
    }
    const f = base + (Math.random() * 44 - 22);
    tone({ freq: f, to: f * 0.94, dur: 0.048, peak, attack: 0.003, type: wave });
  }
  function blip() { voiceBlip(null); }

  /* ---------- 업경대(청동거울) & <전설의 고향> 오컬트 효과음 ---------- */
  function reveal() {
    if (!ok()) return;
    tone({ freq: 528, to: 1320, dur: 0.55, peak: 0.13, attack: 0.04, wet: 0.6 });
    tone({ t: 0.05, freq: 792, to: 1980, dur: 0.55, peak: 0.08, attack: 0.05, type: 'triangle', wet: 0.6 });
  }

  function startMirrorHum() {
    if (!ok() || mirrorNodes) return;
    const st = ctx.currentTime;
    const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 196;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 393.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(0.045, st + 0.25);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(sfxBus);
    o1.start(st); o2.start(st);
    mirrorNodes = { o1, o2, g, lp };
  }
  function updateMirrorProximity(prox, isYokai) {
    if (!mirrorNodes || !ctx || muted) return;
    const p = Math.max(0, Math.min(1, prox));
    mirrorNodes.o2.frequency.setTargetAtTime(393.5 + p * (isYokai ? 78 : 24), ctx.currentTime, 0.06);
    mirrorNodes.lp.frequency.setTargetAtTime(750 + p * 1400, ctx.currentTime, 0.06);
    if (isYokai && p > 0.35) {
      const now = performance.now();
      const interval = 680 - p * 340;
      if (now - lastHeartAt > interval) {
        lastHeartAt = now;
        heartbeat(0.16 + p * 0.22);
      }
    }
  }
  function stopMirrorHum() {
    if (!mirrorNodes || !ctx) return;
    const { o1, o2, g } = mirrorNodes;
    mirrorNodes = null;
    try {
      const st = ctx.currentTime;
      g.gain.setTargetAtTime(0.0001, st, 0.06);
      o1.stop(st + 0.25); o2.stop(st + 0.25);
    } catch (e) {}
  }

  function heartbeat(peak = 0.28) {
    if (!ok()) return;
    tone({ freq: 72, to: 38, dur: 0.13, peak, attack: 0.006 });
    tone({ t: 0.16, freq: 64, to: 34, dur: 0.16, peak: peak * 0.72, attack: 0.008 });
  }

  function eerie() {
    if (!ok()) return;
    const st = ctx.currentTime;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2500; lp.Q.value = 3.5;
    const out = ctx.createGain(); out.gain.setValueAtTime(0.0001, st);
    out.gain.exponentialRampToValueAtTime(0.36, st + 0.18);
    out.gain.exponentialRampToValueAtTime(0.0001, st + 3.1);
    lp.connect(out); out.connect(sfxBus);
    if (revBus) out.connect(revBus);

    const lfo = ctx.createOscillator(); lfo.frequency.value = 6.2;
    const lfoG = ctx.createGain(); lfoG.gain.value = 11;
    lfo.connect(lfoG); lfo.start(st); lfo.stop(st + 3.2);

    [196, 207.65, 293.66, 311.13, 466.16].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(f * 1.08, st);
      o.frequency.exponentialRampToValueAtTime(f * 0.92, st + 2.9);
      lfoG.connect(o.frequency);
      const g = ctx.createGain(); g.gain.value = 0.19;
      o.connect(g); g.connect(lp);
      o.start(st + i * 0.035); o.stop(st + 3.2);
    });
    tone({ t: 0.1, freq: 1760, to: 1580, dur: 2.1, peak: 0.07, attack: 0.2, wet: 0.7 });
    noiseBurst({ dur: 1.3, freq: 650, q: 4, peak: 0.12, attack: 0.2, wet: 0.6 });
    heartbeat(0.35);
  }

  function ghostSigh() {
    if (!ok()) return;
    eerie();
    tone({ t: 0.08, freq: 698, to: 523, dur: 1.5, peak: 0.16, attack: 0.22, type: 'sine', vibRate: 5.5, vibDepth: 8, wet: 0.85 });
    tone({ t: 0.12, freq: 1396, to: 1046, dur: 1.3, peak: 0.05, attack: 0.25, type: 'sine', wet: 0.85 });
    noiseBurst({ t: 0.05, dur: 1.5, freq: 1100, toFreq: 450, q: 3.0, peak: 0.14, attack: 0.25, wet: 0.8 });
    windChime(0.35);
  }

  function foxCry(loud = true) {
    if (!ok()) return;
    const p = loud ? 0.26 : 0.07;
    const bus = loud ? sfxBus : ambBus;
    const st = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, st);
    o.frequency.exponentialRampToValueAtTime(1480, st + 0.22);
    o.frequency.exponentialRampToValueAtTime(620, st + 0.95);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1250; bp.Q.value = 3.2;
    const g = ctx.createGain();
    env(g, st, 0.04, p, 0.95);
    o.connect(bp); bp.connect(g); g.connect(bus);
    if (revBus) { const wg = ctx.createGain(); wg.gain.value = 0.75; g.connect(wg); wg.connect(revBus); }
    o.start(st); o.stop(st + 1.05);
    noiseBurst({ dur: 0.65, freq: 1600, toFreq: 800, q: 2.5, peak: p * 0.55, attack: 0.05, bus, wet: 0.7 });
  }
  function gumihoScream() {
    if (!ok()) return;
    eerie();
    foxCry(true);
    setTimeout(() => ok() && foxCry(true), 420);
  }

  function dokkaebiBeat() {
    if (!ok()) return;
    [0, 0.22, 0.36].forEach((t, i) => {
      tone({ t, freq: 145 - i * 12, to: 52, dur: 0.24, peak: 0.45, attack: 0.002, wet: 0.35 });
      noiseBurst({ t, dur: 0.05, freq: 1100, q: 1.5, peak: 0.2, attack: 0.001 });
    });
    wisp();
  }

  function wisp() {
    if (!ok()) return;
    tone({ freq: 320, to: 1280, dur: 0.65, peak: 0.15, attack: 0.03, type: 'sine', wet: 0.6 });
    noiseBurst({ dur: 0.65, type: 'bandpass', freq: 2400, toFreq: 4200, q: 1.2, peak: 0.14, attack: 0.05, wet: 0.5 });
  }

  function tigerRoar(loud = true) {
    if (!ok()) return;
    const p = loud ? 0.42 : 0.09;
    const bus = loud ? sfxBus : ambBus;
    if (loud) eerie();
    tone({ freq: 135, to: 42, dur: 1.35, peak: p, attack: 0.05, type: 'sawtooth', vibRate: 24, vibDepth: 14, bus, wet: 0.65 });
    tone({ t: 0.06, freq: 88, to: 32, dur: 1.45, peak: p * 0.85, attack: 0.06, type: 'triangle', bus, wet: 0.5 });
    noiseBurst({ dur: 1.25, type: 'bandpass', freq: 420, toFreq: 160, q: 1.4, peak: p * 0.9, attack: 0.04, bus, wet: 0.6, brown: true });
  }

  function reaperBell() {
    if (!ok()) return;
    [110, 164.8, 233.08, 311.13, 622.25].forEach((f, i) => {
      tone({ t: i * 0.03, freq: f, to: f * 0.985, dur: 2.8 - i * 0.3, peak: 0.28 / (i * 0.6 + 1), attack: 0.01, type: i % 2 ? 'triangle' : 'sine', wet: 0.85 });
    });
    noiseBurst({ dur: 1.6, freq: 900, toFreq: 260, q: 2.2, peak: 0.16, attack: 0.15, wet: 0.8 });
    heartbeat(0.32);
  }

  function yokaiReveal(form) {
    if (form === 'wonhon') return ghostSigh();
    if (form === 'gumiho') return gumihoScream();
    if (form === 'tiger') return tigerRoar(true);
    if (form === 'reaper') return reaperBell();
    if (form === 'dokkaebi') { eerie(); return setTimeout(() => dokkaebiBeat(), 180); }
    return eerie();
  }

  /* ---------- 판정 피드백 · 정산 · 징 · 엔딩 테마 ---------- */
  function wrong() {
    if (!ok()) return;
    tone({ freq: 175, to: 138, dur: 0.75, peak: 0.34, attack: 0.004, type: 'sawtooth', wet: 0.25 });
    tone({ freq: 186, to: 146, dur: 0.75, peak: 0.26, attack: 0.004, type: 'triangle' });
    noiseBurst({ dur: 0.12, freq: 1400, q: 1.2, peak: 0.22, attack: 0.002 });
  }
  function good() {
    if (!ok()) return;
    [587.33, 880].forEach((f, i) => {
      tone({ t: i * 0.085, freq: f, dur: 0.42, peak: 0.16, attack: 0.003, type: 'triangle', wet: 0.4 });
      noiseBurst({ t: i * 0.085, dur: 0.02, freq: 3200, q: 2, peak: 0.08, attack: 0.001 });
    });
  }
  function loreUnlock() {
    if (!ok()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone({ t: i * 0.09, freq: f, dur: 0.65, peak: 0.12, attack: 0.005, type: 'sine', wet: 0.6 });
    });
  }
  function coin() {
    if (!ok()) return;
    for (let i = 0; i < 5; i++) {
      const f = 2300 + i * 240 + Math.random() * 500;
      tone({ t: i * 0.055, freq: f, dur: 0.2, peak: 0.12, attack: 0.002, wet: 0.25 });
      tone({ t: i * 0.055 + 0.004, freq: f * 1.52, dur: 0.12, peak: 0.05, attack: 0.002 });
    }
  }
  function gong() {
    if (!ok()) return;
    [98, 147, 203, 294, 412].forEach((f, i) => {
      tone({ freq: f, to: f * 0.992, dur: 3.6 - i * 0.45, peak: 0.34 / (i + 1), attack: 0.008, type: i === 1 ? 'triangle' : 'sine', wet: 0.7 });
    });
    noiseBurst({ dur: 0.28, type: 'lowpass', freq: 580, q: 0.7, peak: 0.28, attack: 0.002, wet: 0.4 });
  }
  function endingTheme(toneType) {
    if (!ok()) return;
    if (toneType === 'blood') {
      gumihoScream();
      tone({ freq: 55, to: 42, dur: 3.5, peak: 0.45, attack: 0.1, type: 'sawtooth', wet: 0.7 });
      return;
    }
    if (toneType === 'gold') {
      gong();
      [0.35, 0.65].forEach(t => tone({ t, freq: 440, to: 415, dur: 0.5, peak: 0.22, attack: 0.01, type: 'sawtooth', wet: 0.5 }));
      return;
    }
    if (toneType === 'spirit') {
      windChime(0);
      [392, 440, 523.25, 659.25, 783.99].forEach((f, i) => {
        tone({ t: 0.2 + i * 0.22, freq: f, dur: 1.4, peak: 0.14, attack: 0.04, type: 'sine', vibRate: 4.5, vibDepth: 3, wet: 0.8 });
      });
      return;
    }
    gong();
    [293.66, 329.63, 392.0, 440.0, 587.33].forEach((f, i) => {
      tone({ t: 0.25 + i * 0.18, freq: f, dur: 1.3, peak: 0.15, attack: 0.01, type: 'triangle', wet: 0.65 });
    });
  }

  /* ---------- 밤 산속 앰비언스 ---------- */
  function chirp(pitch) {
    const pulses = 3 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pulses; i++) {
      tone({ t: i * 0.044, freq: pitch, dur: 0.026, peak: 0.032, attack: 0.004, bus: ambBus });
    }
  }
  function owl() {
    if (!ctx || muted || !ambientOn) return;
    tone({ freq: 460, to: 420, dur: 0.36, peak: 0.075, attack: 0.05, bus: ambBus, wet: 0.8 });
    tone({ t: 0.48, freq: 445, to: 375, dur: 0.62, peak: 0.085, attack: 0.06, bus: ambBus, vibRate: 6, vibDepth: 4, wet: 0.85 });
  }
  function windChime(delay = 0) {
    if (!ctx || muted) return;
    const notes = [2093, 2349, 2637, 3136];
    const f1 = notes[Math.floor(Math.random() * notes.length)];
    const f2 = notes[Math.floor(Math.random() * notes.length)];
    tone({ t: delay, freq: f1, dur: 1.1, peak: 0.05, attack: 0.002, bus: ambBus, wet: 0.75 });
    tone({ t: delay + 0.14, freq: f2, dur: 1.25, peak: 0.04, attack: 0.002, bus: ambBus, wet: 0.75 });
  }

  function startAmbient(dayId = 1) {
    init();
    currentDay = dayId || currentDay;
    if (!ctx || ambientRunning) return;
    ambientRunning = true;

    windSrc = ctx.createBufferSource();
    windSrc.buffer = brownBuf;
    windSrc.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 340; wf.Q.value = 0.75;
    const wg = ctx.createGain(); wg.gain.value = 0.14;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lg = ctx.createGain(); lg.gain.value = 170;
    lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
    windSrc.connect(wf); wf.connect(wg); wg.connect(ambBus);
    windSrc.start();
    windSrc._lfo = lfo;

    const cricketLoop = () => {
      if (!ambientRunning) return;
      if (ctx.state === 'running' && ambientOn && !muted) {
        chirp(4250 + Math.random() * 240);
        if (Math.random() < 0.55) setTimeout(() => ambientRunning && chirp(4850 + Math.random() * 180), 210);
      }
      cricketTimer = setTimeout(cricketLoop, 420 + Math.random() * 780);
    };
    cricketLoop();

    const nightLoop = () => {
      if (!ambientRunning) return;
      if (ctx.state === 'running' && ambientOn && !muted) {
        const r = Math.random();
        if ((currentDay === 3 || currentDay === 6) && r < 0.34) foxCry(false);
        else if (currentDay === 5 && r < 0.34) tigerRoar(false);
        else if (r < 0.68) owl();
        else windChime(0);
      }
      nightEventTimer = setTimeout(nightLoop, 6500 + Math.random() * 7500);
    };
    nightEventTimer = setTimeout(nightLoop, 2800);
  }

  function stopAmbient() {
    ambientRunning = false;
    clearTimeout(cricketTimer);
    clearTimeout(nightEventTimer);
    stopMirrorHum();
    if (windSrc) {
      try { windSrc.stop(); windSrc._lfo.stop(); } catch (e) {}
      windSrc = null;
    }
  }

  function setMuted(m) {
    muted = !!m;
    if (muted) stopMirrorHum();
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.04);
    if (bgmEl) fadeBgmTo(bgmTargetVol(), 120);
    if (window.Voice) Voice.setMuted(muted);
  }
  function setAmbient(on) {
    ambientOn = !!on;
    if (ambBus && ctx) ambBus.gain.setTargetAtTime(ambientOn ? 0.9 : 0, ctx.currentTime, 0.08);
    if (bgmEl) fadeBgmTo(bgmTargetVol(), 200);
  }
  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    if (master && ctx && !muted) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
    if (bgmEl) bgmEl.volume = bgmTargetVol();
  }

  function vibrate(p) {
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {}
  }

  return {
    resume,
    paper, paperSoft, woodClack, bookFlip, pouchJingle, docInteract,
    stamp, knock, footstepsExit, click, hover, abacus, voiceBlip, blip,
    reveal, startMirrorHum, updateMirrorProximity, stopMirrorHum, heartbeat,
    eerie, ghostSigh, foxCry, gumihoScream, dokkaebiBeat, tigerRoar, reaperBell, yokaiReveal, wisp,
    wrong, good, loreUnlock, coin, gong, endingTheme, owl, windChime,
    startAmbient, stopAmbient, playBGM, stopBGM, setDuck, setBgmVolume, setSfxVolume, setMuted, setAmbient, setVolume, vibrate,
    get muted() { return muted; },
    get ambientOn() { return ambientOn; },
    get volume() { return volume; }
  };
})();
