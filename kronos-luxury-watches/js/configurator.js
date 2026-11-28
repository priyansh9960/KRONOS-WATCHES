/**
 * Kronos Horology Bespoke Configurator & Interaction Controller
 * Manages custom watch material builds, pricing calculation, bespoke engravings,
 * chronograph stop-watch complications, and camera perspective orchestration.
 */

class WatchConfigurator {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.watch = sceneManager.watch;

    // Pricing Matrix
    this.prices = {
      base: 44500,
      materials: {
        titanium: 0,
        roseGold: 7500,
        forgedCarbon: 13500,
        platinum: 24500
      },
      dials: {
        skeleton: 2800,
        navy: 1200,
        black: 0,
        emerald: 1800
      },
      straps: {
        leather: 0,
        bracelet: 3200,
        rubber: 800
      }
    };

    // Current selection
    this.currentConfig = {
      material: 'roseGold',
      dial: 'black',
      strap: 'leather',
      lume: 'cyan',
      isExploded: false,
      isNightMode: false,
      engravingText: 'KRONOS • NO. 089'
    };

    this.initUI();
    this.updatePrice();
  }

  initUI() {
    // 1. Material Selector Buttons
    const materialBtns = document.querySelectorAll('[data-material]');
    materialBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mat = btn.getAttribute('data-material');
        this.setMaterial(mat);

        materialBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 2. Dial Selector Buttons
    const dialBtns = document.querySelectorAll('[data-dial]');
    dialBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const dialKey = btn.getAttribute('data-dial');
        this.setDial(dialKey);

        dialBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 3. Strap Selector Buttons
    const strapBtns = document.querySelectorAll('[data-strap]');
    strapBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const strapKey = btn.getAttribute('data-strap');
        this.setStrap(strapKey);

        strapBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 4. Lume Color Buttons
    const lumeBtns = document.querySelectorAll('[data-lume]');
    lumeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const color = btn.getAttribute('data-lume');
        this.setLumeColor(color);

        lumeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 5. Exploded View Toggle
    const explodedToggle = document.getElementById('toggle-exploded');
    if (explodedToggle) {
      explodedToggle.addEventListener('click', () => {
        const isExploded = this.watch.toggleExploded();
        this.currentConfig.isExploded = isExploded;
        explodedToggle.classList.toggle('active', isExploded);

        if (window.watchAudio) {
          window.watchAudio.playExplodeSound(isExploded);
        }

        const badge = explodedToggle.querySelector('.btn-badge');
        if (badge) badge.textContent = isExploded ? 'ACTIVE' : 'OFF';
      });
    }

    // 6. Night Luminescence Toggle
    const lumeToggle = document.getElementById('toggle-lume');
    if (lumeToggle) {
      lumeToggle.addEventListener('click', () => {
        this.currentConfig.isNightMode = !this.currentConfig.isNightMode;
        this.sceneManager.setNightMode(this.currentConfig.isNightMode);
        lumeToggle.classList.toggle('active', this.currentConfig.isNightMode);

        if (window.watchAudio) {
          window.watchAudio.playChime(780, 0.3);
        }
      });
    }

    // 7. Sound Toggle
    const soundToggle = document.getElementById('toggle-sound');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => {
        const isUnmuted = window.watchAudio.toggleMute();
        soundToggle.classList.toggle('active', isUnmuted);
        const icon = soundToggle.querySelector('.sound-icon');
        if (icon) {
          icon.innerHTML = isUnmuted
            ? `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5zM19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`
            : `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg>`;
        }
      });
    }

    // 8. Perspective View Buttons
    const viewBtns = document.querySelectorAll('[data-view]');
    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view');
        this.sceneManager.setCameraPreset(view);

        viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (window.watchAudio) {
          window.watchAudio.playChime(540, 0.25);
        }
      });
    });

    // 9. Chronograph Controls
    const btnChronoStart = document.getElementById('chrono-start');
    const btnChronoReset = document.getElementById('chrono-reset');
    const chronoDisplay = document.getElementById('chrono-display');

    if (btnChronoStart) {
      btnChronoStart.addEventListener('click', () => {
        if (!this.watch.chronoRunning) {
          this.watch.startChronograph();
          btnChronoStart.innerHTML = `<span>PAUSE</span>`;
          btnChronoStart.classList.add('running');
        } else {
          this.watch.stopChronograph();
          btnChronoStart.innerHTML = `<span>START</span>`;
          btnChronoStart.classList.remove('running');
        }
        if (window.watchAudio) window.watchAudio.playWindingClick();
      });
    }

    if (btnChronoReset) {
      btnChronoReset.addEventListener('click', () => {
        this.watch.resetChronograph();
        if (btnChronoStart) {
          btnChronoStart.innerHTML = `<span>START</span>`;
          btnChronoStart.classList.remove('running');
        }
        if (chronoDisplay) chronoDisplay.textContent = '00:00:00';
        if (window.watchAudio) window.watchAudio.playWindingClick();
      });
    }

    // Timer updater for chronograph HUD
    setInterval(() => {
      if (this.watch.chronoRunning && chronoDisplay) {
        const elapsed = performance.now() - this.watch.chronoStartTime;
        const totalSecs = Math.floor(elapsed / 1000);
        const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
        const secs = String(totalSecs % 60).padStart(2, '0');
        const ms = String(Math.floor((elapsed % 1000) / 10)).padStart(2, '0');
        chronoDisplay.textContent = `${mins}:${secs}:${ms}`;
      }
    }, 40);

    // 10. Custom Engraving Input
    const engravingInput = document.getElementById('custom-engraving-input');
    if (engravingInput) {
      engravingInput.addEventListener('input', (e) => {
        this.currentConfig.engravingText = e.target.value.toUpperCase();
        const display = document.getElementById('engraving-preview-text');
        if (display) display.textContent = this.currentConfig.engravingText || 'KRONOS • GENÈVE';
      });
    }
  }

  setMaterial(key) {
    this.currentConfig.material = key;
    this.watch.applyTheme(key);
    this.updatePrice();
  }

  setDial(key) {
    this.currentConfig.dial = key;
    const dialColors = {
      skeleton: 0x14161a,
      navy: 0x0a1b2e,
      black: 0x090a0d,
      emerald: 0x082618
    };
    if (dialColors[key] !== undefined) {
      this.watch.setDialColor(dialColors[key]);
    }
    if (window.watchAudio) window.watchAudio.playWindingClick();
    this.updatePrice();
  }

  setStrap(key) {
    this.currentConfig.strap = key;
    const strapColors = {
      leather: 0x2b1d19,
      bracelet: this.watch.themes[this.currentConfig.material].metalColor,
      rubber: 0x111317
    };
    if (strapColors[key] !== undefined) {
      this.watch.setStrapColor(strapColors[key]);
    }
    if (window.watchAudio) window.watchAudio.playWindingClick();
    this.updatePrice();
  }

  setLumeColor(colorHexStr) {
    this.currentConfig.lume = colorHexStr;
    const hex = parseInt(colorHexStr.replace('#', '0x'), 16);
    this.watch.setLumeColor(hex);
    if (window.watchAudio) window.watchAudio.playChime(640, 0.2);
  }

  updatePrice() {
    const total =
      this.prices.base +
      (this.prices.materials[this.currentConfig.material] || 0) +
      (this.prices.dials[this.currentConfig.dial] || 0) +
      (this.prices.straps[this.currentConfig.strap] || 0);

    const priceEls = document.querySelectorAll('.calculated-price');
    const formatted = `$${total.toLocaleString('en-US')} USD`;
    priceEls.forEach(el => {
      el.textContent = formatted;
    });
  }
}

window.WatchConfigurator = WatchConfigurator;
