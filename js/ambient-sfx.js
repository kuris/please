/* =========================================================
 *  야간 검문소: 전설의 고향 (LEGEND PLEASE) 사운드 엔진 (AmbientSfx)
 *  - 흙길/짚신 발소리, 나무 대문 노크, 옷자락 스침, 바람·풀벌레·개 짖는 소리
 *  - 현대 전자음/자동문 완전 배제 · Web Audio 폴백 내장
 * ========================================================= */
window.AmbientSfx = (() => {
  let sfxVol = 0.8;
  let audioCtx = null;
  let noiseBuf = null;
  const activeEls = new Set();
  const timers = new Set();

  function isMuted() { return !!(window.Sound && window.Sound.muted); }
  function masterVol() {
    if (isMuted()) return 0;
    const base = window.Sound ? window.Sound.volume : 0.85;
    return Math.max(0, Math.min(1, base * sfxVol));
  }
  function setVolume(v) {
    sfxVol = Math.max(0, Math.min(1, Number(v)));
    activeEls.forEach(a => { try { a.volume = masterVol() * (a._scale || 0.6); } catch (e) {} });
  }
  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    if (!noiseBuf && audioCtx) {
      const len = Math.floor(audioCtx.sampleRate * 1.5);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return audioCtx;
  }
  function synthTone(freq, dur, type = 'sine', gain = 0.1, delay = 0, endFreq = null) {
    const vol = masterVol(); if (vol <= 0) return;
    const ctx = ensureCtx(); if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function synthNoise(dur, freq, q = 1.2, gain = 0.08, delay = 0, filterType = 'bandpass') {
    const vol = masterVol(); if (vol <= 0) return;
    const ctx = ensureCtx(); if (!ctx || !noiseBuf) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter(); flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t); flt.Q.setValueAtTime(q, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur + 0.03);
  }
  function playFile(relName, scale = 0.55, onFail = null) {
    const vol = masterVol(); if (vol <= 0) return null;
    try {
      const a = new Audio(`assets/audio/sfx/visitor/${relName}.mp3`);
      a._scale = scale; a.volume = Math.max(0, Math.min(1, vol * scale));
      activeEls.add(a);
      const clean = () => activeEls.delete(a);
      a.addEventListener('ended', clean, { once: true });
      a.addEventListener('error', () => { clean(); if (onFail) onFail(); }, { once: true });
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(err => { clean(); if (err && err.name !== 'NotAllowedError' && onFail) onFail(); });
      return a;
    } catch (e) { if (onFail) onFail(); return null; }
  }
  function schedule(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id); return id;
  }
  function stopAll() {
    timers.forEach(id => clearTimeout(id)); timers.clear();
    activeEls.forEach(a => { try { a.pause(); a.src = ''; } catch (e) {} });
    activeEls.clear();
  }

  function playFootsteps(loc = 'checkpoint', speed = 'normal', exiting = false) {
    if (speed === 'silent' || masterVol() <= 0) return;
    const file = speed === 'fast' ? 'footsteps_fast' : speed === 'slow' ? 'footsteps_slow' : 'footsteps_normal';
    playFile(file, exiting ? 0.34 : 0.48, () => {
      const steps = speed === 'fast' ? 4 : 3;
      const gap = speed === 'fast' ? 0.16 : speed === 'slow' ? 0.34 : 0.24;
      for (let i = 0; i < steps; i++) {
        const vol = exiting ? 0.07 * (1 - i * 0.2) : 0.06 + i * 0.015;
        synthNoise(0.08, 480 - i * 30, 1.1, vol, i * gap);
      }
    });
    // 옷자락 스치는 소리
    if (!exiting) synthNoise(0.18, 1600, 0.9, 0.03, 0.12);
  }
  function playKnock(loc = 'checkpoint', count = 1) {
    if (masterVol() <= 0) return;
    const doOnce = delayMs => schedule(() => {
      playFile('knock_wood', 0.56, () => {
        for (let i = 0; i < 3; i++) synthTone(135 - i * 8, 0.09, 'triangle', 0.16, i * 0.15, 62);
      });
    }, delayMs);
    doOnce(0);
    if (count > 1) doOnce(420);
  }
  function playDoor() {
    if (masterVol() <= 0) return;
    playFile('door_handle', 0.4, () => synthTone(190, 0.18, 'triangle', 0.06, 0, 130));
  }
  function playPaperSlide() {
    if (masterVol() <= 0) return;
    synthNoise(0.16, 2100, 0.9, 0.09, 0);
    synthNoise(0.12, 2900, 1.2, 0.05, 0.06);
  }
  function playTerminalCheck() {} // 조선 검문소: 전자음 없음

  function playAmbientEvent(type) {
    if (masterVol() <= 0) return;
    if (type === 'wind') synthNoise(1.4, 340, 0.8, 0.04, 0, 'bandpass');
    else if (type === 'dog') { synthTone(280, 0.11, 'sawtooth', 0.028, 0, 210); synthTone(260, 0.12, 'sawtooth', 0.024, 0.22, 190); }
    else if (type === 'woodCreak') synthTone(165, 0.28, 'triangle', 0.035, 0, 135);
    else if (type === 'cricket') { synthTone(4200, 0.04, 'sine', 0.02, 0); synthTone(4200, 0.04, 'sine', 0.02, 0.07); }
  }

  return { setVolume, stopAll, playFootsteps, playKnock, playDoor, playPaperSlide, playTerminalCheck, playAmbientEvent };
})();
