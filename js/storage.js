/* =========================================================
 *  localStorage 저장 — 진행 상태 / 야사 도감 / 엔딩 / 설정
 * ========================================================= */
window.Store = (() => {
  const KEY = 'yagan-geommunso-v1';
  const blank = () => ({ save: null, lore: [], endings: [], settings: { muted: false, ambient: true, volume: 0.85, bgmVolume: 0.85, sfxVolume: 0.85, voiceEnabled: true, voiceVolume: 0.9, visitorAnim: 'normal', sceneFx: 'normal', typeSpeed: 'normal', ambientSfxVolume: 0.8, fastMode: false }, plays: 0 });
  let writable = true;

  function checkWritable() {
    try {
      const k = '__yagan_test__';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      writable = true;
    } catch (e) {
      writable = false;
    }
    return writable;
  }
  checkWritable();

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      return Object.assign(blank(), JSON.parse(raw));
    } catch (e) { return blank(); }
  }
  function write(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); writable = true; } catch (e) { writable = false; }
  }
  function update(fn) { const d = read(); fn(d); write(d); return d; }

  return {
    isWritable: () => writable,
    getSave: () => read().save,
    setSave: s => update(d => { d.save = JSON.parse(JSON.stringify(s)); }),
    clearSave: () => update(d => { d.save = null; }),
    getLore: () => read().lore,
    unlockLore: id => {
      let isNew = false;
      update(d => { if (!d.lore.includes(id)) { d.lore.push(id); isNew = true; } });
      return isNew;
    },
    getEndings: () => read().endings,
    unlockEnding: id => update(d => { if (!d.endings.includes(id)) d.endings.push(id); d.plays++; }),
    getSettings: () => read().settings,
    setSettings: s => update(d => { d.settings = Object.assign(d.settings, s); }),
    resetAll: () => write(blank())
  };
})();

