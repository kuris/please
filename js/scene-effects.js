/* =========================================================
 *  NIGHT SERIES 공통 공간 미세 연출 엔진 (SceneEffects)
 * ========================================================= */
window.SceneEffects = (() => {
  const $ = s => document.querySelector(s);
  let timer = null, active = false, currentLoc = 'checkpoint', mode = 'normal';
  const isReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function triggerLantern() {
    const gl = $('#scene-glass-glint');
    if (!gl) return;
    gl.classList.remove('active'); void gl.offsetWidth; gl.classList.add('active');
  }
  function triggerShadow() {
    const sh = $('#scene-shadow-layer');
    if (!sh || sh.classList.contains('active')) return;
    sh.classList.remove('passing'); void sh.offsetWidth; sh.classList.add('passing');
  }
  function scheduleNext() {
    clearTimeout(timer);
    if (!active || mode === 'off' || isReducedMotion()) return;
    const profiles = (window.ANIMATION_PRESETS && window.ANIMATION_PRESETS.HOSPITAL_PROFILES) || {};
    const prof = profiles[currentLoc] || { ambientIntervalMs: [10000, 18000], ambientPool: ['wind', 'cricket', 'shadow'] };
    const [minMs, maxMs] = prof.ambientIntervalMs;
    const waitMs = Math.round((minMs + Math.random() * (maxMs - minMs)) * (mode === 'enhanced' ? 0.72 : 1));
    timer = setTimeout(() => {
      if (!active) return;
      if ($('#screen-game')?.classList.contains('active')) {
        const pool = prof.ambientPool || ['wind'];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick === 'shadow') triggerShadow();
        else if (pick === 'lantern') triggerLantern();
        else if (window.AmbientSfx) AmbientSfx.playAmbientEvent(pick, currentLoc);
      }
      scheduleNext();
    }, waitMs);
  }
  function start(loc = 'checkpoint', level = 'normal') {
    stop(); currentLoc = loc; mode = level || 'normal';
    if (mode === 'off') return;
    active = true; scheduleNext();
  }
  function setLevel(level) {
    mode = level || 'normal';
    if (mode === 'off') stop();
    else if (!active && $('#screen-game')?.classList.contains('active')) { active = true; scheduleNext(); }
  }
  function stop() {
    active = false; clearTimeout(timer); timer = null;
    $('#scene-glass-glint')?.classList.remove('active');
    $('#scene-shadow-layer')?.classList.remove('passing', 'active');
  }
  return { start, stop, setLevel };
})();
