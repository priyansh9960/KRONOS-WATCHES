/**
 * KRONOS ATELIER — Bespoke Studio (configure.html) Controller
 * Synchronizes 2D Photorealistic Canvas and 3D WebGL Viewer across all 7 complications,
 * 8 metals, 8 bezels (including Baguette gems), 8 dials, and 8 straps.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvas2D = document.getElementById('studio-watch-canvas');
  const stage3DWrapper = document.getElementById('studio-3d-wrapper');
  const stage3DHost = document.getElementById('studio-3d-host');
  const loading3DBadge = document.getElementById('loading-3d-badge');
  const flipWrapper = document.getElementById('watch-flip-wrapper');
  const presets3DBar = document.getElementById('stage-3d-presets');

  if (!canvas2D || typeof WatchRenderer === 'undefined' || !window.KRONOS_CATALOG) return;

  const catalog = window.KRONOS_CATALOG;
  const params = new URLSearchParams(window.location.search);
  const presetId = params.get('preset');
  const initialPreset = catalog.presets.find((p) => p.id === presetId) || catalog.presets[0];

  const state = {
    mode: '2d',
    complication: initialPreset.complication,
    metal: initialPreset.metal,
    bezel: initialPreset.bezel,
    dial: initialPreset.dial,
    handStyle: initialPreset.handStyle,
    strap: initialPreset.strap,
    accentColor: initialPreset.accentColor,
    lume: initialPreset.lume,
    lumeOn: false,
    view: 'front',
    zoomed: false,
    exploded3D: false,
    engraving: 'KRONOS • NO. 089'
  };

  const watch2D = new WatchRenderer(canvas2D, {
    size: 540,
    complication: state.complication,
    metal: state.metal,
    bezel: state.bezel,
    dial: state.dial,
    handStyle: state.handStyle,
    strap: state.strap,
    accentColor: state.accentColor,
    lume: state.lume,
    engraving: state.engraving
  });

  let watch3D = null;

  function ensure3DViewer() {
    if (watch3D) return watch3D;
    if (typeof window.Watch3DViewer === 'undefined' || !window.THREE || !window.Watch3DViewer.isWebGLAvailable()) {
      alert('WebGL 3D is not available on this device; showing 2D Macro view.');
      return null;
    }
    if (loading3DBadge) loading3DBadge.classList.remove('hidden');
    try {
      watch3D = new window.Watch3DViewer(stage3DHost, {
        complication: state.complication,
        metal: state.metal,
        bezel: state.bezel,
        dial: state.dial,
        handStyle: state.handStyle,
        strap: state.strap,
        accentColor: state.accentColor,
        lume: state.lume,
        lumeOn: state.lumeOn,
        engraving: state.engraving
      });
      stage3DHost.addEventListener('kronos:webgllost', () => switchMode('2d'));
    } finally {
      setTimeout(() => { if (loading3DBadge) loading3DBadge.classList.add('hidden'); }, 180);
    }
    return watch3D;
  }

  function switchMode(newMode) {
    if (newMode === state.mode) return;
    if (newMode === '3d') {
      stage3DWrapper.classList.remove('hidden');
      flipWrapper.classList.add('hidden');
      if (presets3DBar) presets3DBar.classList.remove('hidden');

      requestAnimationFrame(() => {
        const v = ensure3DViewer();
        if (!v) return switchMode('2d');
        state.mode = '3d';
        watch2D.stop();
        v.resize();
        v._animate();
        if (state.view === 'caseback') v.setCameraPreset('caseback');
        else if (state.zoomed) v.setCameraPreset('tourbillon');
        else if (state.exploded3D) v.setCameraPreset('exploded');
        else v.setCameraPreset('hero');
        updateModeButtons();
      });
    } else {
      state.mode = '2d';
      if (watch3D) watch3D.stop();
      stage3DWrapper.classList.add('hidden');
      flipWrapper.classList.remove('hidden');
      if (presets3DBar) presets3DBar.classList.add('hidden');
      watch2D.start();
      updateModeButtons();
    }
    if (window.watchAudio) window.watchAudio.playChime(newMode === '3d' ? 680 : 540, 0.22);
  }

  function updateModeButtons() {
    document.querySelectorAll('[data-stage-mode]').forEach((btn) =>
      btn.classList.toggle('active', btn.dataset.stageMode === state.mode)
    );
    const modeHint = document.getElementById('stage-mode-hint');
    if (modeHint) {
      modeHint.textContent = state.mode === '3d'
        ? 'Drag to Rotate 360° · 28,800 vph Live 3D'
        : 'Live 28,800 vph Escapement · Macro View';
    }
  }

  document.querySelectorAll('[data-stage-mode]').forEach((btn) =>
    btn.addEventListener('click', () => switchMode(btn.dataset.stageMode))
  );

  const stageEl = document.getElementById('studio-stage');
  const flipInner = document.getElementById('watch-flip-inner');
  const refBadge = document.getElementById('stage-ref-badge');
  const priceDisplay = document.getElementById('studio-price-display');
  const modalPriceDisplay = document.getElementById('modal-price-display');
  const modalSpecSummary = document.getElementById('modal-spec-summary');

  function syncUI() {
    document.querySelectorAll('[data-complication]').forEach((b) =>
      b.classList.toggle('active', b.dataset.complication === state.complication)
    );
    document.querySelectorAll('[data-metal]').forEach((b) =>
      b.classList.toggle('active', b.dataset.metal === state.metal)
    );
    document.querySelectorAll('[data-bezel]').forEach((b) =>
      b.classList.toggle('active', b.dataset.bezel === state.bezel)
    );
    document.querySelectorAll('[data-dial]').forEach((b) =>
      b.classList.toggle('active', b.dataset.dial === state.dial)
    );
    document.querySelectorAll('[data-hand]').forEach((b) =>
      b.classList.toggle('active', b.dataset.hand === state.handStyle)
    );
    document.querySelectorAll('[data-strap]').forEach((b) =>
      b.classList.toggle('active', b.dataset.strap === state.strap)
    );
    document.querySelectorAll('[data-lume]').forEach((b) =>
      b.classList.toggle('active', b.dataset.lume === state.lume)
    );

    const setLabel = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setLabel('label-complication', catalog.complications[state.complication]?.label || '');
    setLabel('label-metal', catalog.metals[state.metal]?.label || '');
    setLabel('label-bezel', catalog.bezels[state.bezel]?.label || '');
    setLabel('label-dial', catalog.dials[state.dial]?.label || '');
    setLabel('label-hand', catalog.handStyles[state.handStyle]?.label || '');
    setLabel('label-strap', catalog.straps[state.strap]?.label || '');

    const total = catalog.calculatePrice(state);
    const formatted = catalog.formatPrice(total);
    if (priceDisplay) priceDisplay.textContent = formatted;
    if (modalPriceDisplay) modalPriceDisplay.textContent = formatted;
    if (refBadge) {
      refBadge.textContent = `${catalog.complications[state.complication]?.label.toUpperCase()} · ${catalog.metals[state.metal]?.short.toUpperCase()}`;
    }
    if (modalSpecSummary) {
      modalSpecSummary.textContent = `${catalog.complications[state.complication]?.label} · ${catalog.metals[state.metal]?.label} · ${catalog.bezels[state.bezel]?.short}`;
    }
  }

  function applyChange(method, value) {
    watch2D[method](value);
    if (watch3D) watch3D[method](value);
  }

  function clickSound() {
    if (window.watchAudio) window.watchAudio.playWindingClick();
  }

  document.querySelectorAll('[data-preset-load]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = catalog.presets.find((item) => item.id === btn.dataset.presetLoad);
      if (!p) return;
      state.complication = p.complication;
      state.metal = p.metal;
      state.bezel = p.bezel;
      state.dial = p.dial;
      state.handStyle = p.handStyle;
      state.strap = p.strap;
      state.accentColor = p.accentColor;
      state.lume = p.lume;

      applyChange('setComplication', p.complication);
      applyChange('setMetal', p.metal);
      applyChange('setBezel', p.bezel);
      applyChange('setDial', p.dial);
      applyChange('setHandStyle', p.handStyle);
      applyChange('setStrap', p.strap);
      applyChange('setAccentColor', p.accentColor);
      applyChange('setLume', p.lume);

      document.querySelectorAll('[data-preset-load]').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-complication]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.complication = btn.dataset.complication;
      applyChange('setComplication', state.complication);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-metal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.metal = btn.dataset.metal;
      applyChange('setMetal', state.metal);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-bezel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.bezel = btn.dataset.bezel;
      applyChange('setBezel', state.bezel);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-dial]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dial = btn.dataset.dial;
      applyChange('setDial', state.dial);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-hand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.handStyle = btn.dataset.hand;
      applyChange('setHandStyle', state.handStyle);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-strap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.strap = btn.dataset.strap;
      applyChange('setStrap', state.strap);
      clickSound();
      syncUI();
    });
  });

  document.querySelectorAll('[data-lume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lume = btn.dataset.lume;
      applyChange('setLume', state.lume);
      if (window.watchAudio) window.watchAudio.playChime(660, 0.2);
      syncUI();
    });
  });

  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.camPreset;
      document.querySelectorAll('[data-cam-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.exploded3D = preset === 'exploded';
      if (watch3D) watch3D.setCameraPreset(preset);
      if (window.watchAudio) window.watchAudio.playChime(580, 0.2);
    });
  });

  document.getElementById('btn-3d-zoom-in')?.addEventListener('click', () => watch3D && watch3D.zoomBy(-1.1));
  document.getElementById('btn-3d-zoom-out')?.addEventListener('click', () => watch3D && watch3D.zoomBy(1.1));

  document.getElementById('btn-flip-view')?.addEventListener('click', (e) => {
    state.view = state.view === 'front' ? 'caseback' : 'front';
    e.currentTarget.classList.toggle('active', state.view === 'caseback');
    e.currentTarget.textContent = state.view === 'caseback' ? 'View Front Dial' : 'Caseback Rotor';
    if (state.mode === '3d' && watch3D) {
      watch3D.setView(state.view);
    } else if (flipInner) {
      flipInner.classList.add('flipping');
      setTimeout(() => { watch2D.setView(state.view); flipInner.classList.remove('flipping'); }, 280);
    }
    if (window.watchAudio) window.watchAudio.playExplodeSound(state.view === 'caseback');
  });

  document.getElementById('btn-macro-zoom')?.addEventListener('click', (e) => {
    state.zoomed = !state.zoomed;
    e.currentTarget.classList.toggle('active', state.zoomed);
    watch2D.setZoom(state.zoomed ? 1.85 : 1.0, state.zoomed ? 0.34 : 0.0);
    if (watch3D) watch3D.setCameraPreset(state.zoomed ? 'tourbillon' : 'hero');
    if (window.watchAudio) window.watchAudio.playChime(580, 0.2);
  });

  document.getElementById('btn-night-lume')?.addEventListener('click', (e) => {
    state.lumeOn = !state.lumeOn;
    e.currentTarget.classList.toggle('active', state.lumeOn);
    if (stageEl) stageEl.classList.toggle('night-active', state.lumeOn);
    applyChange('setLumeMode', state.lumeOn);
    if (window.watchAudio) window.watchAudio.playChime(780, 0.25);
  });

  const engInput = document.getElementById('engraving-input');
  const engPreview = document.getElementById('engraving-preview');
  engInput?.addEventListener('input', (e) => {
    const val = e.target.value.toUpperCase() || 'KRONOS • NO. 089';
    state.engraving = val;
    applyChange('setEngraving', val);
    if (engPreview) engPreview.textContent = val;
  });

  const btnChronoStart = document.getElementById('chrono-start');
  const btnChronoReset = document.getElementById('chrono-reset');
  const chronoDisplay = document.getElementById('chrono-display');

  btnChronoStart?.addEventListener('click', () => {
    if (!watch2D.chrono.running) {
      watch2D.startChronograph();
      if (watch3D) watch3D.startChronograph();
      btnChronoStart.textContent = 'PAUSE';
      btnChronoStart.classList.add('active');
    } else {
      watch2D.stopChronograph();
      if (watch3D) watch3D.stopChronograph();
      btnChronoStart.textContent = 'START';
      btnChronoStart.classList.remove('active');
    }
    clickSound();
  });

  btnChronoReset?.addEventListener('click', () => {
    watch2D.resetChronograph();
    if (watch3D) watch3D.resetChronograph();
    if (btnChronoStart) { btnChronoStart.textContent = 'START'; btnChronoStart.classList.remove('active'); }
    if (chronoDisplay) chronoDisplay.textContent = '00:00.00';
    clickSound();
  });

  setInterval(() => {
    if (watch2D.chrono.running && chronoDisplay) {
      const elapsed = performance.now() - watch2D.chrono.startTime;
      const totalSecs = Math.floor(elapsed / 1000);
      chronoDisplay.textContent = `${String(Math.floor(totalSecs / 60)).padStart(2, '0')}:${String(totalSecs % 60).padStart(2, '0')}.${String(Math.floor((elapsed % 1000) / 10)).padStart(2, '0')}`;
    }
  }, 40);

  const modal = document.getElementById('allocation-modal');
  const form = document.getElementById('allocation-form');
  const successBox = document.getElementById('allocation-success');

  document.getElementById('btn-open-allocation')?.addEventListener('click', () => {
    const serialEl = document.getElementById('modal-serial');
    if (serialEl) serialEl.textContent = `KRN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    modal?.classList.add('open');
    if (window.watchAudio) window.watchAudio.playChime(660, 0.3);
  });
  document.getElementById('close-allocation-modal')?.addEventListener('click', () => {
    modal?.classList.remove('open');
    form?.classList.remove('hidden');
    successBox?.classList.add('hidden');
  });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('hidden');
    successBox?.classList.remove('hidden');
    if (window.watchAudio) window.watchAudio.playChime(880, 0.5);
    if (typeof confetti === 'function') confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ['#d4af37', '#f0e4c0', '#ffffff'] });
  });

  document.querySelector(`[data-preset-load="${initialPreset.id}"]`)?.classList.add('active');
  syncUI();
  updateModeButtons();
});
