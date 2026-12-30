/* =========================================================================
   Yüzyılın İzinde — başlatıcı
   Girdi, ana döngü, olay bağlantıları, hata ayıklama kancaları.
   ========================================================================= */
(function () {
  'use strict';
  const IZ = window.IZ, U = IZ.U, G = IZ.G, R = IZ.R, UI = IZ.UI, AU = IZ.Audio;
  const params = U.params;
  // Test sürümü: engelsiz, hızlandırılabilir, olaylar arası atlanabilir (js/debug.js)
  const DEBUG = (IZ.DEBUG_MODE = !!(window.IZ_DEBUG_BUILD || U.flag('debug')));

  const canvas = document.getElementById('game');
  // görüntü kalitesi her açılışta tam başlar; yavaş cihazda koşarken düşer (watchPerf). ?q=0.7 elle sabitler.
  const fixedQ = parseFloat(params.q);
  R.q = isNaN(fixedQ) ? 1 : U.clamp(fixedQ, 0.5, 1);
  R.init(canvas);
  IZ.debugAuto = U.flag('auto');

  function startEventFor(eraIdx) { return params.ev !== undefined ? U.clamp(parseInt(params.ev, 10) || 0, 0, IZ.EVENTS.length - 1) : IZ.eraFirstEvent(eraIdx); }

  // Oyuncu burada değil mi? (pencere odağı ya da uygulama arka planda) Koşu tam o sırada başlarsa duraklatılmış başlar.
  let away = false;

  function enterMenu() {
    // duraklatıp menüye dönen oyuncunun koşusu da sayılır (rekor ve liderlik tablosu)
    if (G.mode === 'pause' || G.mode === 'play') { UI.commitBest(G); G.emit('quit'); }
    qualityBack();
    G.reset({ attract: true, gender: UI.state.gender, startEvent: IZ.eraFirstEvent(UI.state.era) });
    R.snapAtm();
    UI.show('menu');
    UI.resetHud();
    AU.stop();
    if (!document.hidden && !away) AU.resume(); // duraklatmadan gelindiyse ses askıda kalmasın
  }

  // İlk oyunda (ya da menüden istenirse) başlangıç eğitimi
  function startRun(o) {
    o = o || {};
    const tutorial = DEBUG ? false : o.tutorial !== undefined ? o.tutorial : (U.flag('tut') || (params.tut !== '0' && params.ev === undefined && !U.store.get('tutorialDone', false)));
    const startEvent = o.startEvent !== undefined ? o.startEvent : startEventFor(UI.state.era);
    UI.fade(o.instant ? 1 : 260, () => {
      G.reset({ gender: UI.state.gender, startEvent: startEvent, god: U.flag('god') || DEBUG, tutorial: tutorial });
      R.snapAtm();
      qualityBack();
      perfReset();
      G.buildAll(R.tabDens);
      UI.resetHud();
      UI.show('play');
      if (G.tut) UI.tutorialStart();
      releaseAll();
      AU.init();
      AU.resume();
      AU.setMood(G.story.eraIdx, (IZ.EVENTS[G.story.startIdx].m) || 'day', 0.4);
      AU.start();
      lastStepPhase = null;
      if (document.hidden || away) pause();
    });
  }

  function pause() {
    if (G.mode !== 'play') return;
    G.mode = 'pause';
    UI.commitBest(G); // uygulama duraklatılmışken kapatılabilir
    qualityBack();
    perfReset();
    UI.showPause(G);
    UI.show('pause');
    AU.suspend();
    setTimeout(() => { const b = document.getElementById('btnResume'); if (b && G.mode === 'pause') b.focus({ preventScroll: true }); }, 30);
  }
  function resume() {
    if (G.mode !== 'pause') return;
    G.mode = 'play';
    releaseAll();
    UI.show('play');
    AU.resume();
    last = performance.now();
  }

  UI.init({
    onStart: () => startRun(),
    onTutorial: () => startRun({ tutorial: true }),
    onSkipTut: () => { G.skipTutorial(); },
    onPause: pause,
    onResume: resume,
    onMenu: () => UI.fade(220, enterMenu),
    onEra: () => { G.reset({ attract: true, gender: UI.state.gender, startEvent: IZ.eraFirstEvent(UI.state.era) }); R.snapAtm(); },
    onGender: (g) => { G.char.setGender(g); },
  });

  // ------------------------------------------------------------- oyun olayları
  G.on('event', (ev) => {
    if (G.attract) return;
    const fx = ev.fx || [];
    AU.eventChime(ev.c);
    if (fx.indexOf('shake') >= 0) AU.quake();
    if (fx.indexOf('siren') >= 0) AU.siren();
    if (fx.indexOf('fireworks') >= 0) AU.fireworks(5);
    if (fx.indexOf('cheer') >= 0) AU.cheer();
    if (fx.indexOf('whistle') >= 0) AU.whistle();
    if (fx.indexOf('cannon') >= 0) AU.cannon();
    AU.setMood(G.story.eraIdx, ev.m || 'day', 0.5);
    if (ev.final) setTimeout(() => { if (G.mode === 'play') UI.toast('<b>Bugüne ulaştın.</b> Koşmaya devam et; gelecek senin izinle yazılıyor.', 4200); }, 1800);
  });
  // dönem adı ve yılı sahnede dev rakamlarla görünür; burada yalnızca kilit açılışı bildirilir
  G.on('era', (i) => {
    if (G.attract) return;
    if (UI.unlock(i)) {
      UI.toast('<span class="t-n">' + IZ.ERAS[i].name + '</span><span class="t-u">Yeni başlangıç dönemi açıldı</span>', 3000);
      AU.unlock();
    }
  });
  G.on('life', (n) => { UI.lives(n, true); UI.toast('<b>Bir can kazandın</b>', 1800); AU.unlock(); });
  G.on('tut', (id, wait) => UI.tutorial(id, wait));
  G.on('tutGo', () => UI.tutorialGo());
  G.on('tutEnd', (skipped) => { U.store.set('tutorialDone', true); UI.tutorialEnd(skipped); });
  G.on('jump', (n) => AU.jump(n));
  G.on('land', (v) => AU.land(v));
  G.on('light', () => AU.light());
  G.on('hurt', (lives) => { UI.lives(Math.max(0, lives)); AU.hurt(); if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) { /* yok */ } } });
  G.on('break', () => AU.breakObj());
  G.on('fall', () => AU.fall());
  G.on('dying', () => { AU.die(); AU.stop(); });
  G.on('over', () => UI.showOver(G));
  G.on('outfit', () => { const p = G.player; G.puff(p.x, p.y - 40, 14, { sv: 140, up: 60, su: 80, g: -40, size: 1.4 }); });

  // ------------------------------------------------------------- girdi
  const JUMP_KEYS = { Space: 1, ArrowUp: 1, KeyW: 1, KeyZ: 1 };
  window.addEventListener('keydown', (e) => {
    if (JUMP_KEYS[e.code]) {
      if (G.mode === 'play') { e.preventDefault(); if (!e.repeat) G.press(); }
      // basılı tutulan tuşun tekrarı, o sırada açılan ekrandaki düğmeye basmasın
      else if (e.repeat && e.code === 'Space') e.preventDefault();
      else if (G.mode === 'menu' && e.code === 'Space' && document.activeElement === document.body) { e.preventDefault(); AU.init(); startRun(); }
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') { if (G.mode === 'play') pause(); else if (G.mode === 'pause') resume(); }
    if (e.code === 'KeyM') { AU.init(); AU.setEnabled(!AU.enabled); UI.syncSound(); }
    // (preventDefault: odaktaki "Yeniden koş" düğmesi Enter ile ayrıca tıklanmasın, oyun iki kez başlamasın)
    // odak başka bir düğmedeyse (Menü, Liderlik tablosu) Enter o düğmenindir
    if (e.code === 'Enter' && G.mode === 'over') {
      const a = document.activeElement;
      if (a && a.tagName === 'BUTTON' && a.id !== 'btnRetry' && !e.repeat) return;
      e.preventDefault();
      if (!e.repeat && !UI.overLock) { AU.init(); startRun({ tutorial: false }); }
    }
  });
  window.addEventListener('keyup', (e) => { if (JUMP_KEYS[e.code]) G.release(); });

  const touchLayer = document.getElementById('touch');
  // ekranda basılı parmaklar: dokunmatikte her parmak için hem 'up' hem 'leave' gelir, sayaç tutulmaz
  const fingers = new Set();
  function releaseAll() { fingers.clear(); G.release(); }
  touchLayer.addEventListener('pointerdown', (e) => {
    if (G.mode !== 'play') return;
    e.preventDefault();
    fingers.add(e.pointerId);
    AU.resume();
    G.press();
  });
  const up = (e) => { if (fingers.delete(e.pointerId) && !fingers.size) G.release(); };
  touchLayer.addEventListener('pointerup', up);
  touchLayer.addEventListener('pointercancel', up);
  touchLayer.addEventListener('pointerleave', up);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play') pause(); AU.suspend(); } else if (G.mode !== 'pause') AU.resume(); });
  window.addEventListener('blur', () => { away = true; if (G.mode === 'play') pause(); });
  ['focus', 'pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, () => { away = false; }, true));

  let rzT = null;
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { R.resize(); checkRotate(); }, 120); });
  function checkRotate() {
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    UI.el.rotate.hidden = !(small && window.innerHeight > window.innerWidth * 1.15);
  }
  checkRotate();

  // ------------------------------------------------------------- performans izleme
  // Kareler uzun süre yavaşsa çözünürlük basamak basamak düşürülür. En alta inmek bile kare süresini
  // belirgin (≥ %10) iyileştirmediyse sorun çizim değildir (ör. 30 Hz'e sınırlı ekran): başlangıçtaki kaliteye
  // dönülür ve bu oturumda bir daha denenmez. Dönüş önbelleği yeniler (kısa bir takılma); bu yüzden
  // önün boş olduğu bir anı, duraklatmayı ya da yeni koşuyu bekler. Hiçbir şey kaydedilmez.
  const perf = { acc: 0, n: 0, slowFor: 0, skip: 0, ref: null, back: 0, passed: false, off: DEBUG || !isNaN(fixedQ) };
  function perfReset() { perf.acc = 0; perf.n = 0; perf.slowFor = 0; }
  function setQuality(q) { R.q = q; R.resize(); }
  function qualityBack() { if (perf.back) { const q = perf.back; perf.back = 0; setQuality(q); } }
  // yerde koşuyor ve önündeki 1,2 saniyelik yolda engel, platform ya da çukur yok
  function clearAhead() {
    const p = G.player, a = p.x - 60, b = p.x + 1.2 * G.speed, on = (o) => o.alive && o.x < b && o.x + o.w > a;
    return p.ground && p.y === 0 && !G.obs.some(on) && !G.plats.some(on) && G.segAfter(p.x).x1 > b;
  }
  function watchPerf(dtRaw) {
    if (G.mode !== 'play') return;
    if (perf.back && clearAhead()) qualityBack();
    if (perf.off || perf.back || dtRaw > 0.25) return; // tek seferlik takılma (sahne kurma, sekme dönüşü) sayılmaz
    perf.acc += dtRaw; perf.n++;
    if (perf.acc > 2) {
      const avg = perf.acc / perf.n;
      perf.acc = 0; perf.n = 0;
      if (perf.skip) { perf.skip--; return; } // düşürdükten sonra önbelleğin yenilendiği ilk ölçüm
      if (perf.ref && avg < perf.ref.avg * 0.9) {
        // düşürmek işe yaradı; ama süre yarıdan da aza indiyse bunu bir basamak yapamaz: yavaşlık geçiciymiş
        if (avg < perf.ref.avg * 0.45 && !perf.passed) { perf.passed = true; perf.back = perf.ref.q; }
        perf.ref = null; perf.slowFor = 0;
      }
      if (avg > 0.024) perf.slowFor++; else perf.slowFor = 0;
      if (perf.slowFor < (perf.ref ? 2 : 3)) return; // ilk düşüş için en az 6 sn yavaşlık
      if (R.q > 0.62) {
        if (!perf.ref) perf.ref = { q: R.q, avg: avg };
        perf.skip = 1;
        setQuality(Math.max(0.6, R.q - 0.14));
      } else { perf.off = true; if (perf.ref) perf.back = perf.ref.q; }
    }
  }

  // ------------------------------------------------------------- boşta iş kuyruğu
  let idlePending = false;
  function idleWork() {
    idlePending = false;
    if (!G.buildStep(R.tabDens)) R.prepare();
  }
  function requestIdle() {
    if (idlePending) return;
    idlePending = true;
    if (window.requestIdleCallback) window.requestIdleCallback(idleWork, { timeout: 150 });
    else setTimeout(idleWork, 1);
  }

  // ------------------------------------------------------------- döngü
  let last = performance.now();
  let lastStepPhase = null;
  function frame(now) {
    requestAnimationFrame(frame); // başta: tek karelik bir hata oyunu kalıcı dondurmasın
    const dtRaw = Math.max(0, (now - last) / 1000);
    last = now;
    const dt = Math.min(dtRaw, 1 / 20);
    // test sürümünde zaman katlanabilir (her karede birden çok güncelleme)
    const mul = G.mode === 'play' && IZ.Dbg ? IZ.Dbg.mul() : 1;
    if (G.mode === 'play' || G.mode === 'menu' || G.mode === 'dying') {
      for (let i = 0; i < mul; i++) {
        G.update(dt);
        if (mul > 1 && (i & 3) === 3) { if (!G.buildStep(R.tabDens)) R.prepare(); }
      }
    }
    // arka plan işleri: kare başına tek iş, mümkünse tarayıcı boştayken
    requestIdle();
    R.frame(G.mode === 'pause' ? 0 : dt * Math.min(mul, 8));
    UI.update(G);
    UI.drawPreviews(dt);
    if (AU.ready) {
      const a = R.atm || {};
      AU.update(dt, { speed: G.mode === 'play' ? G.speed : 0, rain: a.rain || 0 });
      // ayak sesleri
      if (G.mode === 'play' && G.player.ground && G.player.alive && !(G.tut && G.tut.wait) && mul <= 2) {
        // adım sesi topuğun yere değdiği anda (iki ayak için evre π/2 + kπ)
        const ph = Math.floor((G.char.phase - Math.PI / 2) / Math.PI);
        if (lastStepPhase !== null && ph !== lastStepPhase) AU.step(ph % 2);
        lastStepPhase = ph;
      }
    }
    watchPerf(dtRaw);
  }

  // ------------------------------------------------------------- hata ayıklama / test
  window.IZ_DEBUG = {
    start(evIdx, opts) { opts = opts || {}; G.reset({ gender: opts.g || UI.state.gender, startEvent: evIdx, god: opts.god !== false, tutorial: !!opts.tutorial }); R.snapAtm(); G.buildAll(R.tabDens); UI.resetHud(); UI.show('play'); if (G.tut) UI.tutorialStart(); IZ.debugAuto = opts.auto !== false; },
    step(n, dt) { dt = dt || 1 / 60; for (let i = 0; i < n; i++) { G.update(dt); G.buildStep(R.tabDens) || R.prepare(); } R.frame(dt); UI.update(G); },
    frame() { R.frame(1 / 60); UI.update(G); },
    G: G, R: R,
  };

  // yazı tipleri yüklenince sahnedeki yazılar yeniden çizilir
  IZ.WT.watchFonts(() => R.clearText());

  // test sürümü ve diğer modüller için
  IZ.App = { setAway: (v) => { away = v; }, startRun: startRun, enterMenu: enterMenu, pause: pause, resume: resume, DEBUG: DEBUG };

  enterMenu();
  if (U.flag('start') || params.ev !== undefined) { setTimeout(() => { AU.init(); startRun(); }, 60); }
  requestAnimationFrame((t) => { last = t; frame(t); });
  document.body.classList.add('ready');
})();
