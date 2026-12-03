/* =========================================================
 *  야간 검문소: 전설의 고향 — 게임 로직
 * ========================================================= */
(() => {
  'use strict';
  const D = window.GAME_DATA;
  const CFG = D.config;
  const IMG_DIR = 'assets/img/';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
  const FORM_NAMES = {
    gumiho: '아홉 꼬리의 여우 — 구미호(九尾狐)',
    wonhon: '피눈물 흘리는 원혼(冤魂)',
    dokkaebi: '뿔 달린 도깨비',
    tiger: '사람 잡아먹는 영물 — 식인 대호(大虎)',
    reaper: '명부의 사자 — 저승차사(差使)'
  };

  /* ---------------- 상태 ---------------- */
  let S = null;          // 저장되는 진행 상태
  let cur = null;        // 현재 손님 런타임
  let busy = false;
  let zTop = 20;
  let mirrorActive = false;
  let settleTransitioning = false;
  let settleIsLast = false;
  let storageWarned = false;
  const ENABLE_SETTLE_INTERSTITIAL = false;
  const docs = {};

  function notifyStorageUnavailable() {
    if (storageWarned || (Store.isWritable && Store.isWritable())) return;
    storageWarned = true;
    toast('브라우저 저장이 제한되어 새로고침 시 이어하기가 불가능합니다. 현재 플레이는 계속할 수 있습니다.', '', 4200);
  }

  const newState = () => ({
    dayIdx: 0, coins: CFG.startCoins, warnings: 0, corruption: 0,
    flags: {}, stats: { correct: 0, wrong: 0, total: 0 }, dayLog: null, visitorIdx: 0
  });
  const day = () => D.days[S.dayIdx];

  /* ---------------- 이미지 탐색 (생성 이미지 → 없으면 SVG) ---------------- */
  const imgCache = {};
  function findImage(base) {
    if (imgCache[base] !== undefined) return Promise.resolve(imgCache[base]);
    const file = (D.images || {})[base];
    if (!file) { imgCache[base] = null; return Promise.resolve(null); }
    return new Promise(resolve => {
      const src = IMG_DIR + file;
      const im = new Image();
      im.onload = () => { imgCache[base] = src; resolve(src); };
      im.onerror = () => { imgCache[base] = null; resolve(null); };
      im.src = src;
    });
  }
  function cssUrl(src) {
    try { return `url("${new URL(src, document.baseURI).href}")`; } catch (e) { return `url("${src}")`; }
  }
  function preloadArt() {
    findImage('title').then(src => { if (src) { const t = $('#screen-title'); t.style.setProperty('--title-img', cssUrl(src)); t.classList.add('has-img'); } });
    findImage('scene-bg').then(src => { if (src) { const s = $('#scene'); s.style.setProperty('--scene-img', cssUrl(src)); s.classList.add('has-img'); } });
    findImage('desk').then(src => { if (src) { const d = $('#desk-surface'); d.style.setProperty('--desk-img', cssUrl(src)); d.classList.add('has-img'); } });
    D.days.forEach(d => d.visitors.forEach(v => { findImage(v.id); if (v.trueForm) findImage(v.id + '-true'); }));
  }
  /* 반환: { html, img } — 일러스트가 없으면 SVG.
   * 본모습 일러스트가 없고 인간 일러스트만 있으면 인간 일러스트에 요괴 필터/덧칠을 입혀 일관성 유지 */
  async function portraitHTML(v, form) {
    const human = await findImage(v.id);
    if (!form) return human ? { html: `<img src="${human}" alt="" draggable="false">`, img: true } : { html: Portraits.render(v.look, null), img: false };
    const tsrc = await findImage(v.id + '-true');
    if (tsrc) return { html: `<img src="${tsrc}" alt="" draggable="false">`, img: true };
    if (human) return { html: `<img class="morph morph-${form}" src="${human}" alt="" draggable="false"><div class="morph-fx morph-fx-${form}"></div>`, img: true };
    return { html: Portraits.render(v.look, form), img: false };
  }

  /* ---------------- 화면 전환 ---------------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $('#' + id).classList.add('active');
  }

  /* ---------------- 토스트 / 모달 ---------------- */
  function toast(msg, type = '', ms = 3200) {
    const t = el('div', 'toast ' + type, msg);
    $('#toast-layer').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
  }
  function openModal(html) {
    $('#modal-body').innerHTML = html;
    $('#modal').classList.add('open');
    $('#modal').setAttribute('aria-hidden', 'false');
  }
  function closeModal() { $('#modal').classList.remove('open'); $('#modal').setAttribute('aria-hidden', 'true'); }
  function flash(type) {
    const f = $('#fx-flash');
    f.className = ''; void f.offsetWidth; f.className = type;
  }

  function applyAccessibility() {
    const st = Store.getSettings();
    const app = $('#app');
    if (app) {
      const animOff = st.fastMode || st.visitorAnim === 'off';
      const animSimple = !animOff && st.visitorAnim === 'simple';
      app.classList.toggle('anim-off', animOff);
      app.classList.toggle('anim-simple', animSimple);
    }
    if (window.AmbientSfx) AmbientSfx.setVolume(st.ambientSfxVolume ?? 0.8);
    if (window.SceneEffects) SceneEffects.setLevel(st.sceneFx || 'normal');
  }

  /* ---------------- 사운드 설정 ---------------- */
  function syncSoundButtons() {
    const m = Sound.muted;
    ['#btn-mute', '#btn-mute-title'].forEach(s => { const b = $(s); b.textContent = m ? '🔇' : '🔊'; b.classList.toggle('off', m); });
    $('#btn-ambient').classList.toggle('off', !Sound.ambientOn);
  }
  function toggleMute() {
    Sound.resume();
    Sound.setMuted(!Sound.muted);
    Store.setSettings({ muted: Sound.muted });
    applyAccessibility();
    syncSoundButtons();
  }
  function toggleAmbient() {
    Sound.resume();
    Sound.setAmbient(!Sound.ambientOn);
    Store.setSettings({ ambient: Sound.ambientOn });
    applyAccessibility();
    syncSoundButtons();
    toast(Sound.ambientOn ? '🦗 귀뚜라미 소리를 켰다.' : '귀뚜라미 소리를 껐다.', '', 1600);
  }

  /* =========================================================
   *  타이틀
   * ========================================================= */
  function refreshTitle() {
    $('#btn-continue').disabled = !Store.getSave();
    $('#codex-count').textContent = `(${Store.getLore().length}/${D.lore.length})`;
  }
  function newGame() {
    Sound.resume(); Sound.click();
    S = newState();
    Store.setSave(S);
    notifyStorageUnavailable();
    goIntro();
  }
  function continueGame() {
    Sound.resume(); Sound.click();
    const s = Store.getSave();
    if (!s) return;
    S = Object.assign(newState(), s);
    goIntro();
  }

  /* =========================================================
   *  일차 소개
   * ========================================================= */
  function rulesListHTML(d) {
    return `<ol class="rules-list">${d.rules.map(r => `<li class="${r.isNew ? 'new' : ''} ${r.hint ? 'hint' : ''}">${r.text}</li>`).join('')}</ol>`;
  }
  function goIntro() {
    const d = day();
    if (!S.dayLog || S.dayLog.day !== S.dayIdx) {
      S.dayLog = { day: S.dayIdx, entries: [], income: [] };
      S.visitorIdx = 0;
    }
    $('#screen-intro').dataset.day = d.id;
    $('#intro-hanja').textContent = d.hanja;
    $('#intro-title').textContent = d.title;
    $('#intro-sub').textContent = `${d.subtitle} · ${d.date}`;
    $('#intro-story').innerHTML = d.intro.map(p => `<p>${p}</p>`).join('');

    // 특수 이벤트 (조건 플래그)
    const evBox = $('#intro-events'); evBox.innerHTML = '';
    (d.events || []).forEach(ev => {
      if (ev.requireFlag && !S.flags[ev.requireFlag]) return;
      const key = 'event_' + ev.id;
      if (!S.flags[key]) {
        S.flags[key] = true;
        if (ev.coins) S.dayLog.income.push({ label: ev.title, amount: ev.coins });
      }
      evBox.appendChild(el('div', 'event', `<h4>${ev.title}</h4>${ev.text}${ev.coins ? ` <span class="coins">(+${ev.coins}냥)</span>` : ''}`));
    });

    $('#intro-bang').innerHTML = `<h3>관아 방(榜) <small>${d.date}</small></h3>${rulesListHTML(d)}`;
    Store.setSave(S);
    show('screen-intro');
    Sound.resume(); Sound.gong();
  }

  /* =========================================================
   *  검문 — 일차 시작
   * ========================================================= */
  function startDay() {
    Sound.resume(); Sound.click();
    const d = day();
    if (!Sound.ambientOn) Sound.setAmbient(false);
    Sound.startAmbient(d.id);
    Sound.playBGM('bgm_night');
    if (window.Voice) {
      Voice.stop(true);
      if (d.id === 1) Voice.play('intro_narration', 'intro/intro_narration.mp3', { priority: 2 });
    }
    $('#tb-day').textContent = d.title;
    $('#tb-date').textContent = d.date;
    $('#rules-panel').innerHTML = `<h3>관아 방(榜) <small>${d.date}</small></h3>${rulesListHTML(d)}`;
    $('#screen-game').classList.toggle('day3', d.id === 3);
    const mb = $('#btn-mirror');
    mb.classList.toggle('locked', d.mirror === 'locked');
    mb.classList.toggle('pulse', d.mirror === 'rule');
    setMirror(false);
    updateTopbar();
    clearDesk(true);
    lockStamps(true);
    $('#speech-name').textContent = '검문소';
    $('#speech-text').textContent = '손님이 다가오는 중…';
    $('#scene-caption').className = 'scene-caption';
    show('screen-game');
    $('#desk-hint').classList.remove('hide');
    if (window.VisitorAnim) VisitorAnim.cancel();
    if (window.SceneEffects) SceneEffects.start('checkpoint', Store.getSettings().sceneFx || 'normal');
    nextVisitor();
  }
  function updateTopbar() {
    const d = day();
    $('#tb-coins').textContent = S.coins;
    $('#tb-warn').textContent = S.warnings;
    $('#tb-visitor').textContent = `손님 ${Math.min(S.visitorIdx + 1, d.visitors.length)} / ${d.visitors.length}`;
  }
  function bumpStat(sel) { const n = $(sel).parentElement; n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }

  /* =========================================================
   *  손님 등장
   * ========================================================= */
  async function nextVisitor() {
    const d = day();
    if (S.visitorIdx >= d.visitors.length) return endDay();
    const v = d.visitors[S.visitorIdx];
    const presets = window.ANIMATION_PRESETS;
    const pattern = presets ? presets.pickPattern(v, d, S.visitorIdx) : null;
    const hesitationAction = presets ? presets.pickHesitationAction(v, d) : '';
    cur = { v, pattern, revealed: false, decided: false, ready: false, asked: new Set() };
    busy = false;
    lockStamps(true);
    $('#speech-name').textContent = '검문소';
    $('#speech-text').textContent = '손님이 다가오는 중…';
    $('#question-list').innerHTML = '';
    updateTopbar();
    setMirror(false);
    $('#scene-caption').className = 'scene-caption';
    $('#lens').classList.remove('yokai');
    $('#lens-caption').textContent = '';
    $('#reveal').classList.remove('yokai', 'full');

    const unlockReady = () => {
      if (!cur || cur.v.id !== v.id || cur.decided) return;
      renderQuestions();
      cur.ready = true;
      lockStamps(false);
    };

    if (window.VisitorAnim) {
      await VisitorAnim.playEntrance({
        visitor: v, dayData: d, index: S.visitorIdx, hospitalId: 'checkpoint',
        pattern, hesitationAction, isStatic: !!v.trueForm,
        settings: Store.getSettings(),
        onRenderPortrait: async () => {
          const [h, t] = await Promise.all([portraitHTML(v, null), portraitHTML(v, v.trueForm)]);
          if (!cur || cur.v.id !== v.id) return;
          const ph = $('#portrait-human'), pt = $('#portrait-true');
          ph.innerHTML = h.html; pt.innerHTML = t.html;
          [[ph, h], [pt, t]].forEach(([p, r]) => { p.className = 'portrait-wrap is-hidden' + (r.img ? ' img' : ''); });
          $('#reveal').classList.toggle('yokai', !!v.trueForm);
        },
        onShowDialogue: () => {
          if (!cur || cur.v.id !== v.id) return;
          say(v.title, v.dialogue);
          if (v.voice && window.Voice) Voice.play(v.id, v.voice, { priority: 2 });
        },
        onRenderDocs: () => {
          if (!cur || cur.v.id !== v.id || cur.decided) return;
          spawnDocs(v);
          Sound.paper();
          setTimeout(() => Sound.woodClack(), 90);
          if (v.bribe) setTimeout(() => Sound.pouchJingle(), 200);
        },
        onReady: unlockReady
      });
    } else {
      const [h, t] = await Promise.all([portraitHTML(v, null), portraitHTML(v, v.trueForm)]);
      if (!cur || cur.v.id !== v.id) return;
      const ph = $('#portrait-human'), pt = $('#portrait-true');
      ph.innerHTML = h.html; pt.innerHTML = t.html;
      [[ph, h], [pt, t]].forEach(([p, r]) => { p.className = 'portrait-wrap' + (r.img ? ' img' : ''); void p.offsetWidth; p.classList.add('enter'); });
      $('#reveal').classList.toggle('yokai', !!v.trueForm);
      Sound.knock(v.trueForm === 'wonhon');
      say(v.title, v.dialogue);
      setTimeout(() => {
        if (!cur || cur.v.id !== v.id || cur.decided) return;
        spawnDocs(v); Sound.paper(); unlockReady();
      }, 450);
    }
  }

  /* ---------------- 대사 (타자기) ---------------- */
  let typeTimer = null, sayQueue = [], typing = false, fullText = '';
  function say(name, lines, response = false) {
    $('#speech-name').textContent = name;
    $('#speech').classList.toggle('response', response);
    sayQueue = Array.isArray(lines) ? lines.slice() : [lines];
    nextLine();
  }
  function nextLine() {
    const txt = sayQueue.shift();
    if (txt == null) return;
    clearInterval(typeTimer);
    const box = $('#speech-text');
    fullText = txt;
    const st = Store.getSettings();
    const speedMode = st.fastMode ? 'instant' : (st.typeSpeed || 'normal');
    if (speedMode === 'instant') { finishTyping(); return; }
    const stepMs = speedMode === 'fast' ? 12 : 26;
    box.textContent = ''; typing = true;
    $('#speech').classList.remove('has-more');
    let i = 0;
    typeTimer = setInterval(() => {
      i++;
      box.textContent = fullText.slice(0, i);
      if (i % 3 === 0) Sound.voiceBlip(cur && cur.v);
      if (i >= fullText.length) finishTyping();
    }, stepMs);
  }
  function finishTyping() {
    clearInterval(typeTimer); typing = false;
    $('#speech-text').textContent = fullText;
    $('#speech').classList.toggle('has-more', sayQueue.length > 0);
  }
  function onSpeechClick() {
    if (typing) finishTyping();
    else if (sayQueue.length) { Sound.paperSoft(); nextLine(); }
  }

  /* ---------------- 질문 ---------------- */
  function renderQuestions() {
    const box = $('#question-list'); box.innerHTML = '';
    (cur.v.questions || []).forEach((q, i) => {
      const b = el('button', 'q-chip', '💬 ' + q.q);
      b.addEventListener('click', () => {
        if (!cur || cur.decided) return;
        Sound.click();
        cur.asked.add(i); b.classList.add('asked');
        $('#speech-name').textContent = cur.v.title;
        sayQueue = [];
        $('#speech').classList.remove('response');
        sayQueue = [q.a]; nextLine();
      });
      box.appendChild(b);
    });
  }

  /* =========================================================
   *  책상 & 서류
   * ========================================================= */
  const field = (lbl, val) => `<div class="field"><span class="lbl">${lbl}</span><span class="val">${val}</span></div>`;
  const sealHTML = (txt) => txt ? `<span class="seal-mark">${txt}</span>` : `<span class="seal-none">직인 없음</span>`;

  function makeHopae(h) {
    return `<div class="doc-title">號牌</div>
      ${field('성명(姓名)', h.name)}${field('생년(生年)', h.birth)}${field('거주(居住)', h.home)}${field('직역(職役)', h.job)}
      <div class="seal-row">${sealHTML(h.seal)}</div>`;
  }
  function makePermit(p) {
    return `<div class="doc-title">夜間通行帖</div><div class="doc-sub">야간 통행첩 · 당일 한정</div>
      ${field('성명', p.name)}${field('거주', p.home)}${field('목적', p.purpose)}${field('기한', p.date)}
      <div class="seal-row"><span>고갯마루 초소 제출용</span>${sealHTML(p.seal)}</div>`;
  }
  function registryEntries() { return D.registry.filter(r => r.fromDay <= day().id); }
  function makeRegistry() {
    const rows = registryEntries().map(r => `<tr class="${r.fromDay === day().id ? 'fresh' : ''}"><td class="nm">${r.name}</td><td>${r.home}</td><td>${r.date}<br><small>${r.cause}</small></td></tr>`).join('');
    return `<div class="doc-title">縣監 殺生簿 <small>최근 사망자 명부</small></div>
      <div class="reg-scroll"><table class="reg-table"><thead><tr><th>성명</th><th>거주</th><th>사망일 · 사인</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function makeRulesDoc() {
    const d = day();
    return `<div class="doc-title">관아 방(榜)</div><small>${d.date}</small>${rulesListHTML(d)}`;
  }

  function clearDesk(instant) {
    Object.keys(docs).forEach(k => {
      const n = docs[k];
      if (instant) n.remove();
      else { n.classList.remove('slide-in'); n.classList.add('slide-out'); setTimeout(() => n.remove(), 450); }
      delete docs[k];
    });
    $('#desk-tabs').innerHTML = '';
  }

  const LAYOUT = {
    pc: { hopae: [0.04, 0.06], permit: [0.27, 0.04], registry: [0.6, 0.05], pouch: [0.06, 0.66], rules: [0.3, 0.3] },
    mobile: { hopae: [0.03, 0.04], permit: [0.36, 0.05], registry: [0.12, 0.1], pouch: [0.62, 0.55], rules: [0.08, 0.06] }
  };
  function spawnDocs(v) {
    const d = day();
    const list = [
      { key: 'hopae', label: '호패', cls: 'hopae', html: makeHopae(v.hopae) },
      { key: 'permit', label: '통행첩', cls: 'permit paper', html: makePermit(v.permit) }
    ];
    if (d.registry) list.push({ key: 'registry', label: '살생부', cls: 'registry paper', html: makeRegistry() });
    if (v.bribe) list.push({ key: 'pouch', label: '엽전 꾸러미', cls: 'pouch', html: `<div><b>${v.bribe.amount}냥</b>엽전 꾸러미<br><small>통과시키면 내 것</small></div>` });
    list.push({ key: 'rules', label: '방(규칙)', cls: 'rules-doc paper', html: makeRulesDoc(), mobileOnly: true });

    const surf = $('#desk-surface');
    const lay = isMobile() ? LAYOUT.mobile : LAYOUT.pc;
    const tabs = $('#desk-tabs');
    list.forEach((it, i) => {
      if (it.mobileOnly && !isMobile()) {
        // PC에서는 방을 좌측 패널로 대신하므로 서류를 만들지 않음 (탭도 숨김)
      } else {
        const n = el('div', 'doc slide-in ' + it.cls, it.html);
        n.dataset.key = it.key;
        n.style.setProperty('--rot', ((Math.random() * 6) - 3).toFixed(1) + 'deg');
        n.style.animationDelay = (i * 0.08) + 's';
        surf.appendChild(n);
        const [px, py] = lay[it.key];
        setPos(n, px * surf.clientWidth, py * surf.clientHeight);
        n.style.zIndex = ++zTop;
        makeDraggable(n);
        docs[it.key] = n;
      }
      const tab = el('button', 'desk-tab' + (it.mobileOnly ? ' mobile-only' : ''), it.label);
      tab.dataset.key = it.key;
      tab.addEventListener('click', () => focusDoc(it.key));
      tabs.appendChild(tab);
    });
    // 모바일: 기본으로 호패와 통행첩을 앞에
    if (isMobile()) { bringToFront(docs.hopae); }
  }
  function setPos(n, x, y) {
    const surf = $('#desk-surface');
    const W = surf.clientWidth, H = surf.clientHeight, w = n.offsetWidth, h = n.offsetHeight;
    x = clamp(x, -w * 0.35, Math.max(0, W - w * 0.65));
    y = clamp(y, -h * 0.2, Math.max(0, H - Math.min(h, 80)));
    n.style.left = x + 'px'; n.style.top = y + 'px';
  }
  function bringToFront(n) {
    if (!n) return;
    n.style.zIndex = ++zTop;
    document.querySelectorAll('.desk-tab').forEach(t => t.classList.toggle('active', t.dataset.key === n.dataset.key));
  }
  function focusDoc(key) {
    const n = docs[key];
    if (!n) return;
    Sound.docInteract(key, false);
    bringToFront(n);
    if (isMobile()) {
      const surf = $('#desk-surface');
      setPos(n, (surf.clientWidth - n.offsetWidth) / 2, 8);
    }
    n.classList.remove('focus'); void n.offsetWidth; n.classList.add('focus');
  }
  function makeDraggable(n) {
    n.addEventListener('pointerdown', e => {
      if (e.button != null && e.button > 0) return;
      if (e.target.closest('.reg-scroll') && e.pointerType !== 'mouse') { bringToFront(n); return; }
      e.preventDefault();
      Sound.resume();
      bringToFront(n);
      Sound.docInteract(n.dataset.key, true);
      $('#desk-hint').classList.add('hide');
      const sx = e.clientX, sy = e.clientY, ox = n.offsetLeft, oy = n.offsetTop;
      let moved = false;
      try { n.setPointerCapture(e.pointerId); } catch (err) {}
      n.classList.add('dragging');
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 6) { moved = true; Sound.paperSoft(); }
        setPos(n, ox + dx, oy + dy);
      };
      const up = () => {
        n.classList.remove('dragging');
        if (moved && n.dataset.key === 'hopae') Sound.woodClack();
        n.removeEventListener('pointermove', move);
        n.removeEventListener('pointerup', up);
        n.removeEventListener('pointercancel', up);
      };
      n.addEventListener('pointermove', move);
      n.addEventListener('pointerup', up);
      n.addEventListener('pointercancel', up);
    });
  }

  /* =========================================================
   *  청동거울 (업경대)
   * ========================================================= */
  let lensPos = { x: 0, y: 0 };
  function lensRadius() { return $('#lens').offsetWidth / 2 || 60; }
  function faceCenter() {
    const scene = $('#scene').getBoundingClientRect();
    const p = $('#portrait-human').getBoundingClientRect();
    return { x: p.left - scene.left + p.width * 0.5, y: p.top - scene.top + p.height * 0.38 };
  }
  function setMirror(on) {
    mirrorActive = on;
    $('#booth').classList.toggle('mirror-on', on);
    $('#btn-mirror').classList.toggle('active', on);
    if (on) {
      Sound.startMirrorHum();
      const fc = faceCenter();
      moveLens(fc.x + 30, fc.y + 20);
    } else {
      Sound.stopMirrorHum();
      $('#reveal').style.clipPath = 'circle(0px at -200px -200px)';
    }
  }
  function toggleMirror() {
    Sound.resume();
    const d = day();
    if (d.mirror === 'locked') {
      Sound.wrong();
      toast('🔒 아직 관아에서 업경대를 내려주지 않았다. (제2야부터 사용 가능)', 'bad');
      return;
    }
    if (!cur || cur.decided) return;
    setMirror(!mirrorActive);
    if (mirrorActive) { Sound.reveal(); toast(isMobile() ? '거울을 손님 얼굴 위로 끌어 보세요.' : '거울을 손님 얼굴 위로 가져가 보세요.', '', 1800); }
    else Sound.click();
  }
  function moveLens(x, y) {
    const scene = $('#scene');
    x = clamp(x, 0, scene.clientWidth); y = clamp(y, 0, scene.clientHeight);
    lensPos = { x, y };
    const lens = $('#lens');
    lens.style.left = x + 'px'; lens.style.top = y + 'px';
    const r = lensRadius();
    $('#reveal').style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
    if (cur && !cur.decided) {
      const fc = faceCenter();
      const dist = Math.hypot(fc.x - x, fc.y - y);
      const prox = 1 - Math.min(1, dist / (r * 2.4));
      Sound.updateMirrorProximity(prox, !!cur.v.trueForm);
    }
    checkReveal();
  }
  function checkReveal() {
    if (!cur || cur.revealed || cur.decided) return;
    const fc = faceCenter();
    if (Math.hypot(fc.x - lensPos.x, fc.y - lensPos.y) < lensRadius() * 0.7) {
      cur.revealed = true;
      const v = cur.v, cap = $('#scene-caption'), lc = $('#lens-caption');
      if (v.trueForm) {
        Sound.yokaiReveal(v.trueForm); Sound.vibrate([90, 40, 180]);
        if (window.Voice) Voice.play('event_mirror_reveal', 'events/event_mirror_reveal.mp3', { priority: 3 });
        $('#lens').classList.add('yokai');
        lc.textContent = '본모습이 비친다!';
        cap.textContent = '⚠ ' + FORM_NAMES[v.trueForm];
        cap.className = 'scene-caption show';
        $('#booth').classList.add('shake'); setTimeout(() => $('#booth').classList.remove('shake'), 500);
      } else {
        Sound.good();
        lc.textContent = '평범한 사람';
        cap.textContent = '거울 속 모습: 평범한 사람이다';
        cap.className = 'scene-caption show human';
        setTimeout(() => cap.classList.remove('show'), 2200);
      }
    }
  }
  function bindLens() {
    const scene = $('#scene');
    let dragging = false;
    const rel = e => { const r = scene.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    scene.addEventListener('pointerdown', e => {
      if (!mirrorActive) return;
      dragging = true;
      try { scene.setPointerCapture(e.pointerId); } catch (err) {}
      const p = rel(e); moveLens(p.x, p.y);
    });
    scene.addEventListener('pointermove', e => {
      if (!mirrorActive) return;
      if (dragging || e.pointerType === 'mouse') { const p = rel(e); moveLens(p.x, p.y); }
    });
    const end = () => { dragging = false; };
    scene.addEventListener('pointerup', end);
    scene.addEventListener('pointercancel', end);
  }

  /* =========================================================
   *  도장 & 판정
   * ========================================================= */
  function lockStamps(lock) { $('#btn-pass').disabled = lock; $('#btn-deny').disabled = lock; }

  function decide(choice) {
    if (!cur || !cur.ready || cur.decided || busy) return;
    Sound.resume();
    cur.decided = true; busy = true;
    lockStamps(true);
    finishTyping(); sayQueue = [];
    setMirror(false);

    const btn = choice === 'pass' ? $('#btn-pass') : $('#btn-deny');
    btn.classList.add('pressed'); setTimeout(() => btn.classList.remove('pressed'), 200);

    const permit = docs.permit;
    if (permit) {
      bringToFront(permit);
      if (isMobile()) { const surf = $('#desk-surface'); setPos(permit, (surf.clientWidth - permit.offsetWidth) / 2, 10); }
      const mark = el('div', 'stamp-mark ' + choice, choice === 'pass' ? '通' : '禁');
      mark.style.setProperty('--srot', (Math.random() * 24 - 12).toFixed(1) + 'deg');
      setTimeout(() => {
        permit.appendChild(mark);
        Sound.stamp(choice); Sound.vibrate(45);
        const surf = $('#desk-surface'); surf.classList.remove('thud'); void surf.offsetWidth; surf.classList.add('thud');
      }, 120);
    }
    setTimeout(() => resolveDecision(choice), 750);
  }

  function getOutcome(v, choice) {
    const base = (v.outcomes && v.outcomes[choice]) || {};
    const o = Object.assign({ rewards: [], coins: [], flags: [], corruption: 0 }, JSON.parse(JSON.stringify(base)));
    o.correct = base.correct !== undefined ? base.correct : (choice === v.verdict);
    if (!o.correct && !o.citation) o.citation = choice === 'pass' ? (v.violation || '규정 위반자 통과') : '결격 사유 없는 백성을 반려함 (오판)';
    o.line = (v.lines && v.lines[choice]) || '...';
    o.epilogue = (v.epilogue && v.epilogue[choice]) || '';
    if (choice === 'deny' && cur.revealed && v.mirrorBonus) o.rewards.push(v.mirrorBonus);
    if (choice === 'pass' && v.bribe) { o.bribe = v.bribe.amount; o.corruption += 1; }
    return o;
  }

  async function resolveDecision(choice) {
    const v = cur.v;
    const o = getOutcome(v, choice);
    S.stats.total++;
    if (o.correct) S.stats.correct++; else { S.stats.wrong++; S.warnings++; }
    o.flags.forEach(f => { S.flags[f] = true; });
    S.corruption += o.corruption;

    S.dayLog.entries.push({
      id: v.id, name: v.permit.name, choice, correct: o.correct, citation: o.citation || null,
      rewards: o.rewards, coins: o.coins, bribe: o.bribe || 0, epilogue: o.epilogue
    });

    // 구미호 통과 → 배드엔딩 직행
    if (o.ending === 'eaten') return gumihoEnding(v, o);

    say(v.title, o.line, true);
    if (o.fx === 'eerie' || (v.trueForm && cur.revealed && choice === 'deny')) { Sound.yokaiReveal(v.trueForm); Sound.vibrate([60, 40, 120]); }
    if (window.Voice && (o.fx === 'eerie' || S.warnings >= 2)) Voice.play('event_danger_whisper', 'events/event_danger_whisper.mp3', { priority: 2 });
    if (o.fx === 'tiger') { Sound.tigerRoar(true); Sound.vibrate([120, 40, 180]); }
    if (o.fx === 'reaper') { Sound.reaperBell(); flash('wisp'); Sound.vibrate([80, 50, 120]); }
    if (o.fx === 'wisp') { Sound.dokkaebiBeat(); flash('wisp'); }

    if (!o.correct) {
      Sound.wrong(); Sound.vibrate([30, 60, 30]);
      showCitation(o.citation);
      bumpStat('#tb-warn');
    } else if (o.rewards.length) {
      Sound.coin();
      o.rewards.forEach(r => toast(`🏅 ${r.label} +${r.amount}냥`, 'good'));
    }
    if (o.bribe) { Sound.pouchJingle(); setTimeout(() => Sound.coin(), 160); toast(`🪙 뒷돈 ${o.bribe}냥을 슬쩍 챙겼다...`, '', 2600); }
    o.coins.forEach(c => { Sound.coin(); toast(`✨ ${c.label} +${c.amount}냥`, 'good'); });
    if (o.toast) toast(o.toast, o.correct ? '' : 'bad', 4000);
    updateTopbar();

    if (v.lore && Store.unlockLore(v.lore)) {
      const l = D.lore.find(x => x.id === v.lore);
      setTimeout(() => { Sound.loreUnlock(); toast(`📜 야사 도감에 「${l.title}」이(가) 기록되었다.`, 'lore', 3200); }, 900);
    }
    Store.setSave(Object.assign({}, S, { visitorIdx: S.visitorIdx + 1 }));

    await wait(2400);
    const exit = o.exit || 'exit';
    [$('#portrait-human'), $('#portrait-true')].forEach(p => { p.classList.remove('enter'); p.classList.add(exit); });
    Sound.footstepsExit(exit);
    clearDesk(false);
    Sound.paperSoft();
    await wait(exit === 'vanish' ? 1500 : 900);
    S.visitorIdx++;
    nextVisitor();
  }

  function showCitation(text) {
    const c = el('div', 'citation', `<h4>警告 경고장</h4>${text}<br><small>벌금 ${CFG.finePerMistake}냥이 일당에서 공제됩니다.</small>`);
    $('#desk-surface').appendChild(c);
    setTimeout(() => { c.classList.add('out'); setTimeout(() => c.remove(), 500); }, 3400);
  }

  async function gumihoEnding(v, o) {
    say(v.title, o.line, true);
    await wait(1600);
    const r = $('#reveal');
    const fc = faceCenter();
    r.classList.add('full');
    r.style.clipPath = `circle(150% at ${fc.x}px ${fc.y}px)`;
    if (v.trueForm === 'tiger') Sound.tigerRoar(true);
    else Sound.gumihoScream();
    Sound.vibrate([200, 80, 200, 80, 400]);
    flash('blood');
    $('#app').classList.add('quake');
    await wait(2600);
    $('#app').classList.remove('quake');
    if (v.lore) Store.unlockLore(v.lore);
    showEnding('eaten');
  }

  /* =========================================================
   *  정산
   * ========================================================= */
  function endDay() {
    busy = true;
    Sound.stopAmbient();
    if (window.VisitorAnim) VisitorAnim.cancel();
    if (window.SceneEffects) SceneEffects.stop();
    const d = day(), log = S.dayLog;
    const rows = [];
    rows.push({ label: '기본 일당', amount: CFG.baseWage, cls: 'plus' });
    const correct = log.entries.filter(e => e.correct).length;
    const wrong = log.entries.length - correct;
    if (correct) rows.push({ label: `정확도 보너스 (${correct}건 × ${CFG.accuracyBonus})`, amount: correct * CFG.accuracyBonus, cls: 'plus' });
    log.entries.forEach(e => e.rewards.forEach(r => rows.push({ label: r.label, amount: r.amount, cls: 'plus' })));
    log.entries.forEach(e => e.coins.forEach(c => rows.push({ label: c.label, amount: c.amount, cls: 'plus' })));
    log.income.forEach(c => rows.push({ label: c.label, amount: c.amount, cls: 'plus' }));
    log.entries.filter(e => e.bribe).forEach(e => rows.push({ label: `${e.name}의 엽전 꾸러미`, amount: e.bribe, cls: 'shady' }));
    if (wrong) rows.push({ label: `오판 벌금 (${wrong}건 × ${CFG.finePerMistake})`, amount: -wrong * CFG.finePerMistake, cls: 'minus' });
    CFG.upkeep.forEach(u => rows.push({ label: u.label, amount: -u.amount, cls: 'minus' }));

    const net = rows.reduce((a, r) => a + r.amount, 0);
    const before = S.coins;
    S.coins += net;

    $('#settle-title').textContent = `${d.title} 정산`;
    $('#settle-sub').textContent = `${d.date} · 검문 ${log.entries.length}건 중 정확 ${correct}건`;
    $('#ledger').innerHTML = `<div class="row"><span class="lbl">어제까지 모은 엽전</span><span class="amt">${before}냥</span></div>` +
      rows.map((r, i) => `<div class="row ${r.cls}" style="animation-delay:${0.15 + i * 0.12}s"><span class="lbl">${r.label}</span><span class="amt">${r.amount > 0 ? '+' : ''}${r.amount}냥</span></div>`).join('');
    const delay = 0.3 + rows.length * 0.12;
    $('#settle-total').style.animationDelay = delay + 's';
    $('#settle-total').innerHTML = `<span>남은 엽전</span><span class="coins ${S.coins < 0 ? 'neg' : ''}">${S.coins}냥</span>`;

    const eps = log.entries.map(e => e.epilogue).filter(Boolean);
    if (S.coins < 0) eps.push('살림이 바닥나 빚을 졌다. 집에서는 식구들이 끼니를 거르고 있다...');
    $('#epilogue').innerHTML = eps.length ? `<h4>그 밤 이후의 이야기</h4>` + eps.map((t, i) => `<p style="animation-delay:${delay + 0.4 + i * 0.35}s">${t}</p>`).join('') : '';

    const last = S.dayIdx >= D.days.length - 1;
    settleIsLast = last;
    settleTransitioning = false;
    const nextBtn = $('#btn-next-day');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.textContent = last ? '결말 보기' : '다음 밤으로';
    }
    S.dayLog = null;
    if (!last) { S.dayIdx++; S.visitorIdx = 0; Store.setSave(S); }
    show('screen-settle');
    Sound.paper();
    if (window.Voice) Voice.stop(true);
    loadAdSenseOnce();
    rows.forEach((r, i) => setTimeout(() => Sound.abacus(r.amount < 0), Math.round((0.15 + i * 0.12) * 1000)));
    setTimeout(() => Sound.coin(), Math.round(delay * 1000));
  }

  function loadAdSenseOnce() {
    const sp = $('#settle-partner');
    if (sp && !sp.dataset.loaded) {
      sp.dataset.loaded = '1';
      sp.innerHTML = `<div class="partner-card">
        <div class="partner-head">🏮 야간 검문소 추천 (제휴 링크)</div>
        <p class="partner-desc">조선 괴담 · 미스터리 소품을 쿠팡에서 둘러보세요.</p>
        <a class="partner-link" href="https://coupa.ng/cry4qw" target="_blank" rel="noopener noreferrer">제휴 상품 보러가기 ↗</a>
        <p class="partner-notice">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
      </div>`;
      sp.hidden = false;
    }
    // SPA 내 전역 AdSense Auto Ads(앵커/전면) 누수 및 콜백 누락으로 인한 진행 차단을 막기 위해
    // 전면 광고 스크립트 주입은 비활성화한다.
  }

  function runNextNightAd(onDone) {
    let done = false;
    const finish = () => { if (done) return; done = true; onDone(); };
    const allowAd = ENABLE_SETTLE_INTERSTITIAL || !!window.__TEST_AD_BREAK__;
    if (!allowAd || typeof window.adBreak !== 'function') return finish();

    let adStarted = false;
    let adClosed = false;
    const preTimer = setTimeout(() => { if (!adStarted) finish(); }, 1200);
    const postSafety = setTimeout(() => { finish(); }, 12000);
    try {
      window.adBreak({
        type: 'next',
        name: 'next-night',
        beforeAd: () => {
          adStarted = true;
          clearTimeout(preTimer);
          Sound.stopBGM();
        },
        afterAd: () => {
          adClosed = true;
          setTimeout(() => { clearTimeout(postSafety); finish(); }, 50);
        },
        adBreakDone: () => {
          clearTimeout(preTimer);
          clearTimeout(postSafety);
          if (!adStarted || adClosed) finish();
          else setTimeout(finish, 0);
        }
      });
    } catch (e) {
      clearTimeout(preTimer);
      clearTimeout(postSafety);
      finish();
    }
  }

  function afterSettle() {
    if (settleTransitioning) return;
    settleTransitioning = true;
    Sound.click();
    const btn = $('#btn-next-day');
    if (btn) btn.disabled = true;
    runNextNightAd(() => {
      if (btn) btn.disabled = false;
      if (!settleIsLast && S.dayIdx < D.days.length) {
        return goIntro();
      }
      showEnding(determineEnding());
    });
  }

  /* =========================================================
   *  엔딩
   * ========================================================= */
  function determineEnding() {
    if (S.flags.gumihoPassed || S.flags.tigerPassed) return 'eaten';
    if (S.corruption >= CFG.corruptThreshold) return 'corrupt';
    if (S.flags.arang || S.flags.janghwa) return 'haewon';
    return 'upright';
  }
  function showEnding(id) {
    Sound.stopAmbient();
    if (window.Voice) Voice.stop(true);
    const e = D.endings.find(x => x.id === id);
    Store.unlockEnding(id);
    Store.clearSave();
    S.endingId = id;
    const scr = $('#screen-ending');
    scr.className = 'screen tone-' + e.tone;
    $('#ending-seal').textContent = e.hanja;
    $('#ending-title').textContent = e.title;
    const extra = [];
    if (id !== 'eaten') {
      if (S.flags.hyoja) extra.push('훗날 효자 김첨지는 그대의 이름을 넣어 산신당에 비석을 세웠다고 한다.');
      if (S.flags.defiedReaper) extra.push('저승차사 강림조차 그대의 기개 앞에 길을 비켰다는 전설이 팔도에 퍼졌다.');
      if (S.flags.inspectorPraised && id !== 'corrupt') extra.push('암행어사 박문수의 장계를 읽은 임금께서 친히 비단 도포와 어사주를 하사하였다.');
    }
    $('#ending-text').innerHTML = e.text.concat(extra).map((t, i) => `<p style="animation-delay:${0.6 + i * 0.5}s">${t}</p>`).join('');
    const acc = S.stats.total ? Math.round(S.stats.correct / S.stats.total * 100) : 0;
    $('#ending-stats').innerHTML = `
      <div>⚖ 판정 정확도: <b>${S.stats.correct} / ${S.stats.total}</b> (${acc}%)</div>
      <div>🪙 남은 엽전: <b>${S.coins}냥</b></div>
      <div>⚠ 받은 경고장: <b>${S.warnings}회</b> · 받은 뒷돈: <b>${S.corruption}번</b></div>
      <div>📜 야사 도감: <b>${Store.getLore().length} / ${D.lore.length}</b> · 획득 엔딩: <b>${Store.getEndings().length} / ${D.endings.length}</b></div>`;
    show('screen-ending');
    Sound.endingTheme(e.tone);
    Sound.playBGM('bgm_ending');
    if (e.voice && window.Voice) Voice.play('end_' + e.id, e.voice, { priority: 3 });
    setTimeout(() => { Sound.stamp(id === 'eaten' || id === 'corrupt' ? 'deny' : 'pass'); Sound.vibrate(60); }, 350);
  }
  function shareText() {
    const e = D.endings.find(x => x.id === S.endingId);
    const acc = S.stats.total ? Math.round(S.stats.correct / S.stats.total * 100) : 0;
    return `🏮 야간 검문소: 전설의 고향\n` +
      `결말: 「${e.title}」 ${e.hanja}\n` +
      `판정 정확도: ${S.stats.correct}/${S.stats.total} (${acc}%)\n` +
      `남은 엽전: ${S.coins}냥 · 경고장 ${S.warnings}회\n` +
      `야사 도감: ${Store.getLore().length}/${D.lore.length}\n` +
      `오늘 밤, 고개를 넘으려는 자는 사람인가?\n👉 ${CFG.shareUrl}`;
  }
  async function share() {
    const txt = shareText();
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = el('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (err) {}
      ta.remove();
    }
    toast(ok ? '📋 결과가 클립보드에 복사되었습니다!' : '복사에 실패했습니다.', ok ? 'good' : 'bad');
  }

  /* =========================================================
   *  모달: 도감 / 도움말 / 메뉴
   * ========================================================= */
  function openCodex() {
    Sound.resume(); Sound.paper();
    const got = Store.getLore(), ends = Store.getEndings();
    const cards = D.lore.map(l => got.includes(l.id)
      ? `<button class="codex-card" data-lore="${l.id}"><div class="ico">${l.icon}</div><div class="nm">${l.title}</div><div class="sb">${l.sub}</div></button>`
      : `<div class="codex-card locked"><div class="ico">？</div><div class="nm">미해금</div><div class="sb">아직 마주치지 못한 이야기</div></div>`).join('');
    const chips = D.endings.map(e => `<span class="${ends.includes(e.id) ? 'got' : ''}">${ends.includes(e.id) ? e.hanja + ' ' + e.title : '？？？'}</span>`).join('');
    openModal(`<h2>📜 야사 도감 (${got.length}/${D.lore.length})</h2>
      <p style="margin-top:0;opacity:.7">검문소에서 마주친 이들에 얽힌 옛이야기가 기록됩니다.</p>
      <div class="codex-grid">${cards}</div>
      <h3>획득한 결말 (${ends.length}/${D.endings.length})</h3><div class="ending-chips">${chips}</div>`);
    document.querySelectorAll('[data-lore]').forEach(b => b.addEventListener('click', () => openLore(b.dataset.lore)));
  }
  function openLore(id) {
    Sound.paper();
    const l = D.lore.find(x => x.id === id);
    openModal(`<div class="lore-view"><div class="ico">${l.icon}</div><h2 style="text-align:center">${l.title}</h2>
      <p style="text-align:center;text-indent:0;opacity:.6;margin-top:-8px">${l.sub}</p>${l.story.map(p => `<p>${p}</p>`).join('')}
      <p style="text-align:center;text-indent:0"><button class="btn" id="lore-back">← 도감으로</button></p></div>`);
    $('#lore-back').addEventListener('click', openCodex);
  }
  function openHelp() {
    Sound.resume(); Sound.paper();
    openModal(`<h2>🏮 검문 요령</h2>
      <p>그대는 조선 깊은 산속 고갯마루 야간 검문소의 포졸이다. 밤마다 찾아오는 손님의 서류와 정체를 살펴 <b>통과(通)</b> 또는 <b>반려(禁)</b> 도장을 찍어라.</p>
      <h3>서류 대조</h3>
      <ul><li><b>호패</b>와 <b>통행첩</b>을 책상 위에서 끌어 나란히 놓고 성명·거주지·날짜를 비교한다.</li>
      <li>매일 밤 <b>관아 방(규칙)</b>이 추가된다. PC는 왼쪽 아래, 모바일은 서류 탭의 「방(규칙)」에서 확인.</li>
      <li>제2야부터 <b>현감 살생부</b>가 지급된다. 죽은 자의 이름은 절대 통과 불가.</li></ul>
      <h3>업경대 (청동거울)</h3>
      <ul><li>제2야부터 사용 가능. 「업경대」 버튼을 누르고 거울을 손님 얼굴 위로 가져가면 <b>본모습</b>이 비친다.</li>
      <li>요괴의 정체를 밝힌 뒤 반려하면 큰 포상을 받는다.</li></ul>
      <h3>질문 · 판정 · 정산</h3>
      <ul><li>💬 질문 버튼으로 손님을 추궁할 수 있다.</li>
      <li>잘못 판정하면 <b>경고장</b>과 벌금. 하루가 끝나면 일당·보너스·벌금·땔감/쌀값이 정산된다.</li>
      <li>뇌물을 받거나, 규정을 어기고 누군가를 도우면… 그 선택은 결말로 돌아온다.</li></ul>
      <p style="opacity:.7">결말은 모두 4가지. 진행 상황과 도감은 브라우저에 자동 저장된다.</p>`);
  }
  function openMenu() {
    Sound.resume(); Sound.click();
    const st = Store.getSettings();
    const volPct = Math.round(Sound.volume * 100);
    const bgmPct = Math.round((st.bgmVolume !== undefined ? st.bgmVolume : 0.85) * 100);
    const sfxPct = Math.round((st.sfxVolume !== undefined ? st.sfxVolume : 0.85) * 100);
    const voicePct = Math.round((st.voiceVolume !== undefined ? st.voiceVolume : 0.9) * 100);
    const voiceOn = st.voiceEnabled !== false;
    openModal(`<h2>☰ 메뉴 및 음향 설정</h2>
      <div class="sound-box">
        <div class="sound-row">
          <label for="m-vol">🔊 전체 음량 (<b id="m-vol-val">${volPct}%</b>)</label>
          <input type="range" id="m-vol" min="0" max="100" value="${volPct}">
        </div>
        <div class="sound-row">
          <label for="m-bgm">🎵 배경음악 음량 (<b id="m-bgm-val">${bgmPct}%</b>)</label>
          <input type="range" id="m-bgm" min="0" max="100" value="${bgmPct}">
        </div>
        <div class="sound-row">
          <label for="m-sfx">🔔 효과음 음량 (<b id="m-sfx-val">${sfxPct}%</b>)</label>
          <input type="range" id="m-sfx" min="0" max="100" value="${sfxPct}">
        </div>
        <div class="sound-row">
          <label for="m-ambsfx">🏮 환경 효과음 음량 (<b id="m-ambsfx-val">${Math.round((st.ambientSfxVolume ?? 0.8) * 100)}%</b>)</label>
          <input type="range" id="m-ambsfx" min="0" max="100" value="${Math.round((st.ambientSfxVolume ?? 0.8) * 100)}">
        </div>
        <div class="sound-row">
          <label for="m-voice">🎙 음성 음량 (<b id="m-voice-val">${voicePct}%</b>)</label>
          <input type="range" id="m-voice" min="0" max="100" value="${voicePct}">
        </div>
        <div class="sound-row"><label>🚶 방문객 연출</label>
          <select id="opt-vanim">
            <option value="off" ${st.visitorAnim === 'off' ? 'selected' : ''}>끄기</option>
            <option value="simple" ${st.visitorAnim === 'simple' ? 'selected' : ''}>간소화</option>
            <option value="normal" ${!st.visitorAnim || st.visitorAnim === 'normal' ? 'selected' : ''}>기본</option>
          </select>
        </div>
        <div class="sound-row"><label>🌙 환경 연출</label>
          <select id="opt-scenefx">
            <option value="off" ${st.sceneFx === 'off' ? 'selected' : ''}>끄기</option>
            <option value="normal" ${!st.sceneFx || st.sceneFx === 'normal' ? 'selected' : ''}>기본</option>
            <option value="enhanced" ${st.sceneFx === 'enhanced' ? 'selected' : ''}>강화</option>
          </select>
        </div>
        <div class="sound-row"><label>⌨ 대사 타이핑</label>
          <select id="opt-typespeed">
            <option value="instant" ${st.typeSpeed === 'instant' ? 'selected' : ''}>즉시 표시</option>
            <option value="fast" ${st.typeSpeed === 'fast' ? 'selected' : ''}>빠르게</option>
            <option value="normal" ${!st.typeSpeed || st.typeSpeed === 'normal' ? 'selected' : ''}>기본</option>
          </select>
        </div>
        <div class="sound-row"><label><input type="checkbox" id="opt-fastmode" ${st.fastMode ? 'checked' : ''}> 빠른 진행 모드 (등장 연출 생략)</label></div>
        <div class="sound-row"><label><input type="checkbox" id="opt-voice" ${voiceOn ? 'checked' : ''}> AI 음성 연출 사용</label></div>
        <div class="sound-test">
          <span>효과음 시연:</span>
          <button class="q-chip sfx-demo" data-sfx="stamp">도장(通)</button>
          <button class="q-chip sfx-demo" data-sfx="hopae">나무 호패</button>
          <button class="q-chip sfx-demo" data-sfx="coin">엽전</button>
          <button class="q-chip sfx-demo" data-sfx="ghost">원혼 곡소리</button>
          <button class="q-chip sfx-demo" data-sfx="fox">구미호</button>
        </div>
      </div>
      <div class="menu-list">
        <button class="btn" id="m-help">검문 요령</button>
        <button class="btn" id="m-codex">야사 도감</button>
        <button class="btn" id="m-title">처음 화면으로 (오늘 밤 처음부터 이어하기)</button>
        <button class="btn ghost" id="m-reset" style="color:#b8292f">모든 기록 초기화</button>
      </div>`);
    const volInput = $('#m-vol');
    volInput.oninput = () => {
      const v = Number(volInput.value) / 100;
      $('#m-vol-val').textContent = volInput.value + '%';
      Sound.resume();
      if (Sound.muted && v > 0) { Sound.setMuted(false); syncSoundButtons(); }
      Sound.setVolume(v);
      Store.setSettings({ volume: v, muted: Sound.muted });
    };
    volInput.onchange = () => Sound.abacus(false);
    $('#m-bgm').oninput = e => {
      const v = Number(e.target.value) / 100;
      $('#m-bgm-val').textContent = e.target.value + '%';
      Sound.setBgmVolume(v);
      Store.setSettings({ bgmVolume: v });
    };
    $('#m-sfx').oninput = e => {
      const v = Number(e.target.value) / 100;
      $('#m-sfx-val').textContent = e.target.value + '%';
      Sound.setSfxVolume(v);
      Store.setSettings({ sfxVolume: v });
    };
    $('#m-ambsfx').oninput = e => {
      const v = Number(e.target.value) / 100;
      $('#m-ambsfx-val').textContent = e.target.value + '%';
      if (window.AmbientSfx) AmbientSfx.setVolume(v);
      Store.setSettings({ ambientSfxVolume: v });
    };
    $('#m-voice').oninput = e => {
      const v = Number(e.target.value) / 100;
      $('#m-voice-val').textContent = e.target.value + '%';
      if (window.Voice) Voice.setVolume(v);
      Store.setSettings({ voiceVolume: v });
    };
    $('#opt-vanim').onchange = e => { Store.setSettings({ visitorAnim: e.target.value }); applyAccessibility(); };
    $('#opt-scenefx').onchange = e => { Store.setSettings({ sceneFx: e.target.value }); applyAccessibility(); };
    $('#opt-typespeed').onchange = e => { Store.setSettings({ typeSpeed: e.target.value }); };
    $('#opt-fastmode').onchange = e => { Store.setSettings({ fastMode: e.target.checked }); applyAccessibility(); };
    $('#opt-voice').onchange = e => {
      if (window.Voice) Voice.setEnabled(e.target.checked);
      Store.setSettings({ voiceEnabled: e.target.checked });
    };
    document.querySelectorAll('.sfx-demo').forEach(b => b.addEventListener('click', () => {
      Sound.resume();
      if (Sound.muted) { Sound.setMuted(false); syncSoundButtons(); }
      const k = b.dataset.sfx;
      if (k === 'stamp') Sound.stamp('pass');
      else if (k === 'hopae') Sound.woodClack();
      else if (k === 'coin') Sound.coin();
      else if (k === 'ghost') Sound.ghostSigh();
      else if (k === 'fox') Sound.gumihoScream();
    }));
    $('#m-help').onclick = openHelp;
    $('#m-codex').onclick = openCodex;
    $('#m-title').onclick = () => { closeModal(); Sound.stopAmbient(); if (window.VisitorAnim) VisitorAnim.cancel(); if (window.SceneEffects) SceneEffects.stop(); if (window.Voice) Voice.stop(true); refreshTitle(); show('screen-title'); Sound.playBGM('bgm_title'); };
    $('#m-reset').onclick = () => {
      if (confirm('진행 상황, 야사 도감, 엔딩 기록이 모두 지워집니다. 계속할까요?')) {
        Store.resetAll(); closeModal(); Sound.stopAmbient(); if (window.VisitorAnim) VisitorAnim.cancel(); if (window.SceneEffects) SceneEffects.stop(); if (window.Voice) Voice.resetSession(); refreshTitle(); show('screen-title'); toast('모든 기록을 지웠습니다.');
      }
    };
  }

  /* =========================================================
   *  초기화
   * ========================================================= */
  function init() {
    const st = Store.getSettings();
    if (st.volume !== undefined) Sound.setVolume(st.volume);
    if (st.bgmVolume !== undefined) Sound.setBgmVolume(st.bgmVolume);
    if (st.sfxVolume !== undefined) Sound.setSfxVolume(st.sfxVolume);
    Sound.setMuted(!!st.muted);
    Sound.setAmbient(st.ambient !== false);
    if (window.Voice) {
      Voice.setEnabled(st.voiceEnabled !== false);
      if (st.voiceVolume !== undefined) Voice.setVolume(st.voiceVolume);
      Voice.setMuted(!!st.muted);
    }
    applyAccessibility();
    syncSoundButtons();
    refreshTitle();
    preloadArt();

    // 첫 사용자 입력 시 Web Audio 자동 활성화 및 타이틀 밤바람 앰비언스 시작
    const unlockAudio = () => {
      Sound.resume();
      if ($('#screen-title').classList.contains('active')) {
        if (Sound.ambientOn && !Sound.muted) Sound.startAmbient(1);
        Sound.playBGM('bgm_title');
      }
      document.removeEventListener('pointerdown', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };
    document.addEventListener('pointerdown', unlockAudio, { passive: true });
    document.addEventListener('keydown', unlockAudio);
    document.addEventListener('pointerover', e => {
      if (e.target.closest('button')) Sound.hover();
    });

    $('#btn-new').addEventListener('click', () => {
      if (Store.getSave() && !confirm('저장된 진행 상황이 있습니다. 새로 시작할까요?')) return;
      newGame();
    });
    $('#btn-continue').addEventListener('click', continueGame);
    $('#btn-codex').addEventListener('click', openCodex);
    $('#btn-help').addEventListener('click', openHelp);
    $('#btn-mute-title').addEventListener('click', toggleMute);
    $('#btn-mute').addEventListener('click', toggleMute);
    $('#btn-ambient').addEventListener('click', toggleAmbient);
    $('#btn-menu').addEventListener('click', openMenu);
    $('#btn-start-day').addEventListener('click', startDay);
    $('#speech').addEventListener('click', onSpeechClick);
    $('#btn-mirror').addEventListener('click', toggleMirror);
    $('#btn-pass').addEventListener('click', () => decide('pass'));
    $('#btn-deny').addEventListener('click', () => decide('deny'));
    $('#btn-next-day').addEventListener('click', afterSettle);
    $('#btn-share').addEventListener('click', share);
    $('#btn-ending-codex').addEventListener('click', openCodex);
    $('#btn-restart').addEventListener('click', newGame);
    $('#btn-to-title').addEventListener('click', () => { Sound.click(); if (window.Voice) Voice.stop(true); refreshTitle(); show('screen-title'); Sound.playBGM('bgm_title'); });
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
      if (!$('#screen-game').classList.contains('active') || $('#modal').classList.contains('open')) return;
      if (e.key === 'm' || e.key === 'M') toggleMirror();
      if (e.key === ' ' ) { e.preventDefault(); onSpeechClick(); }
    });
    bindLens();
    window.addEventListener('resize', () => Object.values(docs).forEach(n => setPos(n, n.offsetLeft, n.offsetTop)));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { Sound.stopAmbient(); Sound.stopBGM(); if (window.Voice) Voice.stop(true); }
      else if ($('#screen-game').classList.contains('active')) { Sound.startAmbient(); Sound.playBGM('bgm_night'); }
      else if ($('#screen-title').classList.contains('active')) { Sound.playBGM('bgm_title'); }
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
