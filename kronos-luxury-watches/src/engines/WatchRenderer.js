/**
 * KRONOS × ATELIER — Photorealistic Haute Horlogerie Canvas Engine
 * Renders macro-grade luxury timepieces with Jacob & Co.-inspired complications:
 *  - astronomia: Rotating 4-arm celestial carousel, globe, Jacob-cut gem & tourbillon
 *  - bugatti:    Animated W16 hypercar pistons, twin tourbillons & fuel reserve
 *  - epicx:      Architectural X-bridges, skeleton gears & colored neoralithe ring
 *  - casino:     37-pocket European roulette wheel with orbiting ceramic ball
 *  - billionaire:Baguette-cut gemstone architecture across bezel, lugs & bridges
 *  - fivetime:   Asymmetric 5-Time-Zone world subdials
 *  - tourbillon: Classic 60s flying tourbillon, dual subdials & date aperture
 *
 * Includes IntersectionObserver visibility pausing so 50+ live watches run smoothly.
 */

class WatchRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.logicalSize = options.size || parseInt(canvas.getAttribute('width'), 10) || 480;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this._setupResolution(this.logicalSize);

    this.config = {
      complication: options.complication || 'tourbillon',
      metal: options.metal || 'roseGold',
      bezel: options.bezel || 'octagonal',
      dial: options.dial || 'black',
      handStyle: options.handStyle || 'dauphine',
      strap: options.strap || 'leather',
      accentColor: options.accentColor || '#d4af37',
      lume: options.lume || '#00f3c8',
      lumeOn: Boolean(options.lumeOn),
      view: options.view || 'front',
      engraving: options.engraving || 'KRONOS • NO. 089',
      zoom: options.zoom || 1.0,
      zoomY: options.zoomY || 0.0,
      interactive: options.interactive !== false
    };

    this.chrono = { running: false, startTime: 0, elapsed: 0 };

    this._animFrame = null;
    this._isVisible = true;
    this._shimmer = Math.random() * Math.PI * 2;
    this._lightX = -0.35;
    this._lightY = -0.45;
    this._targetLightX = -0.35;
    this._targetLightY = -0.45;
    this._rotorAngle = 0.6;
    this._rotorVel = 0;
    this._lumeAlpha = this.config.lumeOn ? 1 : 0;

    this._patterns = {};
    this._buildPatterns();

    if (this.config.interactive) {
      this._bindPointer();
    }
    this._observeVisibility();

    this._tick = this._tick.bind(this);
    this.draw();
    this.start();
  }

  _setupResolution(logicalSize) {
    this.logicalSize = logicalSize;
    this.canvas.width = Math.round(logicalSize * this.dpr);
    this.canvas.height = Math.round(logicalSize * this.dpr);
    if (!this.canvas.style.width) this.canvas.style.width = `${logicalSize}px`;
    if (!this.canvas.style.height) this.canvas.style.height = `${logicalSize}px`;
  }

  resize(newSize) {
    this._setupResolution(newSize);
  }

  _observeVisibility() {
    if (!('IntersectionObserver' in window)) return;
    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this._isVisible = entry.isIntersecting;
          if (this._isVisible) {
            this.start();
          } else {
            this.stop();
          }
        });
      },
      { rootMargin: '120px' }
    );
    this._observer.observe(this.canvas);
  }

  _bindPointer() {
    const onMove = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      this._targetLightX = Math.max(-1, Math.min(1, nx));
      this._targetLightY = Math.max(-1, Math.min(1, ny));
      this._rotorVel += nx * 0.08;
    };
    this._onMouseMove = (e) => onMove(e.clientX, e.clientY);
    this._onMouseLeave = () => {
      this._targetLightX = -0.35;
      this._targetLightY = -0.45;
    };
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
  }

  _buildPatterns() {
    const brushCanvas = document.createElement('canvas');
    brushCanvas.width = 160;
    brushCanvas.height = 160;
    const bctx = brushCanvas.getContext('2d');
    for (let y = 0; y < 160; y++) {
      const alpha = (Math.sin(y * 1.7) * 0.5 + 0.5) * 0.09 + Math.random() * 0.05;
      bctx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.9})`;
      bctx.fillRect(0, y, 160, 1);
    }
    this._patterns.brushed = this.ctx.createPattern(brushCanvas, 'repeat');

    const carbonCanvas = document.createElement('canvas');
    carbonCanvas.width = 128;
    carbonCanvas.height = 128;
    const cctx = carbonCanvas.getContext('2d');
    cctx.fillStyle = '#14161a';
    cctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * 128;
      const y = Math.random() * 128;
      const w = 6 + Math.random() * 18;
      const h = 3 + Math.random() * 8;
      const ang = Math.random() * Math.PI;
      const shade = 24 + Math.floor(Math.random() * 44);
      cctx.save();
      cctx.translate(x, y);
      cctx.rotate(ang);
      cctx.fillStyle = `rgba(${shade},${shade + 2},${shade + 6},0.65)`;
      cctx.fillRect(-w / 2, -h / 2, w, h);
      cctx.restore();
    }
    this._patterns.carbon = this.ctx.createPattern(carbonCanvas, 'repeat');
  }

  get theme() {
    const themes = {
      roseGold: {
        highlight: '#fce3cc', light: '#e5b18c', mid: '#c98860', dark: '#8d5333', deep: '#3f2010', screw: '#f4dcc7'
      },
      yellowGold: {
        highlight: '#fff3ba', light: '#f0cf65', mid: '#d4af37', dark: '#947119', deep: '#453105', screw: '#faecc0'
      },
      titanium: {
        highlight: '#eef3f8', light: '#bcc6d2', mid: '#8792a0', dark: '#525b66', deep: '#20252b', screw: '#e5ebf1'
      },
      forgedCarbon: {
        highlight: '#59606b', light: '#373b42', mid: '#23262b', dark: '#141619', deep: '#070809', screw: '#a0a8b3'
      },
      blackDLC: {
        highlight: '#454a54', light: '#282c34', mid: '#17191f', dark: '#0c0d11', deep: '#030304', screw: '#7a8290'
      },
      platinum: {
        highlight: '#ffffff', light: '#e4ebf2', mid: '#b9c4cf', dark: '#758290', deep: '#2f3740', screw: '#ffffff'
      },
      sapphireClear: {
        highlight: '#ffffff', light: '#c8e8ff', mid: '#6ba3d6', dark: '#274c72', deep: '#0b1826', screw: '#e8f6ff', translucent: true
      },
      emeraldSapphire: {
        highlight: '#d6ffea', light: '#48c78e', mid: '#147a4d', dark: '#084228', deep: '#031c10', screw: '#d6ffea', translucent: true
      }
    };
    return themes[this.config.metal] || themes.roseGold;
  }

  get dialTheme() {
    const dials = {
      black:      { center: '#1d2026', edge: '#07080a', sub: '#101216', accent: this.config.accentColor || '#d4af37', ink: '#f2ead8', isLight: false, skeleton: false },
      navy:       { center: '#132d52', edge: '#050c1a', sub: '#09182e', accent: this.config.accentColor || '#c9a961', ink: '#e8f0fc', isLight: false, skeleton: false },
      aventurine: { center: '#0a1633', edge: '#02050d', sub: '#060e20', accent: this.config.accentColor || '#f0cf65', ink: '#f0f4ff', isLight: false, skeleton: false, starry: true },
      emerald:    { center: '#0f3d28', edge: '#04140c', sub: '#082417', accent: this.config.accentColor || '#e3c06c', ink: '#e5f5ec', isLight: false, skeleton: false },
      crimson:    { center: '#4a0b16', edge: '#140205', sub: '#29050b', accent: this.config.accentColor || '#f2d085', ink: '#fce8ec', isLight: false, skeleton: false },
      silver:     { center: '#f2f4f7', edge: '#b5bec9', sub: '#d8dfe8', accent: '#1d2430', ink: '#171b22', isLight: true,  skeleton: false },
      champagne:  { center: '#3a2d14', edge: '#140e04', sub: '#21190b', accent: '#f3d478', ink: '#faecd0', isLight: false, skeleton: false },
      skeleton:   { center: '#15171c', edge: '#08090c', sub: '#0d0f13', accent: this.config.accentColor || '#d4af37', ink: '#f2ead8', isLight: false, skeleton: true }
    };
    return dials[this.config.dial] || dials.black;
  }

  get strapTheme() {
    const t = this.theme;
    const straps = {
      leather:  { edge: '#1a0a04', mid: '#482010', highlight: '#6c341d', stitch: '#dfc08c', style: 'alligator' },
      black:    { edge: '#07080a', mid: '#17191f', highlight: '#2d313c', stitch: '#7a8292', style: 'alligator' },
      blue:     { edge: '#060f1f', mid: '#11254a', highlight: '#1f3e75', stitch: '#95b2de', style: 'alligator' },
      green:    { edge: '#04170e', mid: '#0d3b25', highlight: '#195e3d', stitch: '#98d6b3', style: 'alligator' },
      red:      { edge: '#240409', mid: '#630b1a', highlight: '#91152a', stitch: '#f5b3be', style: 'alligator' },
      bracelet: { edge: t.deep, mid: t.mid, highlight: t.highlight, dark: t.dark, light: t.light, stitch: null, style: 'bracelet' },
      rubber:   { edge: '#0b0c0e', mid: '#181a1f', highlight: '#2c3038', stitch: null, style: 'rubber' },
      orange:   { edge: '#331203', mid: '#b8430b', highlight: '#e8611a', stitch: null, style: 'rubber' }
    };
    return straps[this.config.strap] || straps.leather;
  }

  /* ── Main Render Pipeline ──────────────────────────────────────── */
  draw() {
    const { ctx, logicalSize } = this;
    const cx = logicalSize / 2;
    const cy = logicalSize / 2;
    const R = logicalSize * 0.258;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, logicalSize, logicalSize);

    if (this.config.zoom !== 1.0 || this.config.zoomY !== 0) {
      ctx.translate(cx, cy);
      ctx.scale(this.config.zoom, this.config.zoom);
      ctx.translate(-cx, -cy - this.config.zoomY * R);
    }

    this._drawStudioShadow(cx, cy, R);
    this._drawStrap(cx, cy, R);
    this._drawCaseAndLugs(cx, cy, R);

    if (this.config.view === 'caseback') {
      this._drawCasebackView(cx, cy, R);
    } else {
      this._drawBezel(cx, cy, R);
      this._drawDial(cx, cy, R);
      this._drawComplicationLayer(cx, cy, R);
      this._drawSapphireCrystal(cx, cy, R);
    }

    this._drawCrownAndPushers(cx, cy, R);

    if (this._lumeAlpha > 0.01 && this.config.view === 'front') {
      this._drawLumeGlowLayer(cx, cy, R);
    }

    ctx.restore();
  }

  /* ── Studio Ambient Shadow ─────────────────────────────────────── */
  _drawStudioShadow(cx, cy, R) {
    const { ctx } = this;
    ctx.save();
    const g = ctx.createRadialGradient(cx + 6, cy + 12, R * 0.4, cx + 6, cy + 12, R * 1.45);
    g.addColorStop(0, 'rgba(0,0,0,0.68)');
    g.addColorStop(0.65, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + R * 0.12, R * 1.32, R * 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ── Straps & Integrated Bracelets ─────────────────────────────── */
  _drawStrap(cx, cy, R) {
    const st = this.strapTheme;
    const strapTopW = R * 0.94;
    const strapEndW = R * 0.72;
    const startDist = R * 1.02;
    const endDist = R * 1.88;

    [-1, 1].forEach((dirY) => {
      if (st.style === 'bracelet') {
        this._drawIntegratedBracelet(cx, cy, R, dirY, strapTopW, strapEndW, startDist, endDist, st);
      } else if (st.style === 'rubber') {
        this._drawRubberStrap(cx, cy, R, dirY, strapTopW, strapEndW, startDist, endDist, st);
      } else {
        this._drawAlligatorStrap(cx, cy, R, dirY, strapTopW, strapEndW, startDist, endDist, st);
      }
    });
  }

  _drawAlligatorStrap(cx, cy, R, dirY, wStart, wEnd, dStart, dEnd, st) {
    const { ctx } = this;
    const y0 = cy + dirY * dStart;
    const y1 = cy + dirY * dEnd;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - wStart / 2, y0);
    ctx.lineTo(cx - wEnd / 2, y1);
    ctx.quadraticCurveTo(cx, y1 + dirY * R * 0.06, cx + wEnd / 2, y1);
    ctx.lineTo(cx + wStart / 2, y0);
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - wStart / 2, 0, cx + wStart / 2, 0);
    grad.addColorStop(0.0, st.edge);
    grad.addColorStop(0.15, st.mid);
    grad.addColorStop(0.38, st.highlight);
    grad.addColorStop(0.65, st.mid);
    grad.addColorStop(1.0, st.edge);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    const curveGrad = ctx.createLinearGradient(0, y0, 0, y1);
    curveGrad.addColorStop(0.0, 'rgba(0,0,0,0.45)');
    curveGrad.addColorStop(0.25, 'rgba(0,0,0,0.0)');
    curveGrad.addColorStop(0.75, 'rgba(0,0,0,0.12)');
    curveGrad.addColorStop(1.0, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = curveGrad;
    ctx.fillRect(cx - wStart, Math.min(y0, y1) - 10, wStart * 2, Math.abs(y1 - y0) + 20);

    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      const ry0 = y0 + (y1 - y0) * t0;
      const ry1 = y0 + (y1 - y0) * t1;
      const hw0 = (wStart + (wEnd - wStart) * t0) / 2;
      const hw1 = (wStart + (wEnd - wStart) * t1) / 2;

      ctx.beginPath();
      ctx.moveTo(cx - hw0, ry0);
      ctx.quadraticCurveTo(cx, ry0 + dirY * 2.5, cx + hw0, ry0);
      ctx.strokeStyle = 'rgba(0,0,0,0.58)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      [-0.28, 0.28, -0.02].forEach((frac, idx) => {
        if (idx === 2 && r % 2 === 0) return;
        ctx.beginPath();
        ctx.moveTo(cx + hw0 * frac, ry0);
        ctx.lineTo(cx + hw1 * frac, ry1);
        ctx.strokeStyle = 'rgba(0,0,0,0.42)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });
    }

    const stitchCount = 9;
    [-1, 1].forEach((side) => {
      for (let i = 0; i < stitchCount; i++) {
        const tA = (i + 0.2) / stitchCount;
        const tB = (i + 0.72) / stitchCount;
        const syA = y0 + (y1 - y0) * tA;
        const syB = y0 + (y1 - y0) * tB;
        const sxA = cx + side * ((wStart + (wEnd - wStart) * tA) * 0.415);
        const sxB = cx + side * ((wStart + (wEnd - wStart) * tB) * 0.415);

        ctx.beginPath();
        ctx.moveTo(sxA, syA);
        ctx.lineTo(sxB, syB);
        ctx.strokeStyle = st.stitch;
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    });

    ctx.restore();
    ctx.restore();
  }

  _drawRubberStrap(cx, cy, R, dirY, wStart, wEnd, dStart, dEnd, st) {
    const { ctx } = this;
    const y0 = cy + dirY * dStart;
    const y1 = cy + dirY * dEnd;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - wStart / 2, y0);
    ctx.lineTo(cx - wEnd / 2, y1);
    ctx.lineTo(cx + wEnd / 2, y1);
    ctx.lineTo(cx + wStart / 2, y0);
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - wStart / 2, 0, cx + wStart / 2, 0);
    grad.addColorStop(0.0, st.edge);
    grad.addColorStop(0.25, st.mid);
    grad.addColorStop(0.5, st.highlight);
    grad.addColorStop(0.75, st.mid);
    grad.addColorStop(1.0, st.edge);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Honeycomb / Racing vents for Epic X & Bugatti style
    const isEpicOrBugatti = this.config.complication === 'epicx' || this.config.complication === 'bugatti';
    if (isEpicOrBugatti) {
      for (let row = 0; row < 5; row++) {
        const t = (row + 0.45) / 5.2;
        const ry = y0 + (y1 - y0) * t;
        const span = (wStart + (wEnd - wStart) * t) * 0.34;
        [-1, 0, 1].forEach((col) => {
          ctx.beginPath();
          ctx.ellipse(cx + col * span * 0.65, ry, R * 0.055, R * 0.032, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        });
      }
    } else {
      [-0.24, 0.24].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(cx + wStart * offset, y0);
        ctx.lineTo(cx + wEnd * offset, y1);
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.lineWidth = R * 0.09;
        ctx.stroke();
      });
    }

    ctx.restore();
    ctx.restore();
  }

  _drawIntegratedBracelet(cx, cy, R, dirY, wStart, wEnd, dStart, dEnd, st) {
    const { ctx } = this;
    const links = 5;
    const span = dEnd - dStart;
    const linkH = span / links;

    for (let i = 0; i < links; i++) {
      const t0 = i / links;
      const t1 = (i + 1) / links;
      const ly0 = cy + dirY * (dStart + i * linkH);
      const ly1 = cy + dirY * (dStart + (i + 1) * linkH - 2.2);
      const yTop = Math.min(ly0, ly1);
      const h = Math.abs(ly1 - ly0);

      const hw0 = (wStart + (wEnd - wStart) * t0) / 2;
      const hw1 = (wStart + (wEnd - wStart) * t1) / 2;
      const fade = 1 - t0 * 0.45;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - hw0, ly0);
      ctx.lineTo(cx - hw1, ly1);
      ctx.lineTo(cx + hw1, ly1);
      ctx.lineTo(cx + hw0, ly0);
      ctx.closePath();

      const lg = ctx.createLinearGradient(cx - hw0, 0, cx + hw0, 0);
      lg.addColorStop(0.0, st.edge);
      lg.addColorStop(0.18, st.mid);
      lg.addColorStop(0.42, st.highlight);
      lg.addColorStop(0.68, st.mid);
      lg.addColorStop(1.0, st.edge);
      ctx.fillStyle = lg;
      ctx.fill();

      if (this._patterns.brushed) {
        ctx.fillStyle = this._patterns.brushed;
        ctx.fill();
      }

      if (this.config.complication === 'billionaire') {
        // Baguette diamonds on bracelet center links
        this._drawBaguetteGem(cx, yTop + h / 2, hw0 * 0.72, h * 0.68, 0, 'diamond');
      } else {
        [-0.24, 0.24].forEach((offset) => {
          const pw = hw0 * 0.14;
          const px = cx + hw0 * offset;
          const pg = ctx.createLinearGradient(px - pw, yTop, px + pw, yTop + h);
          pg.addColorStop(0.0, '#ffffff');
          pg.addColorStop(0.45, st.light);
          pg.addColorStop(1.0, st.dark);
          ctx.fillStyle = pg;
          ctx.fillRect(px - pw / 2, yTop + 0.5, pw, h - 1);
        });
      }

      ctx.fillStyle = `rgba(0,0,0,${0.32 * (1 - fade)})`;
      ctx.fill();
      ctx.restore();
    }
  }

  /* ── Sculpted Case & Lugs ──────────────────────────────────────── */
  _drawCaseAndLugs(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const isTonneau = this.config.complication === 'bugatti';

    [-1, 1].forEach((dirY) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - R * 0.74, cy + dirY * R * 0.68);
      ctx.lineTo(cx - R * 0.52, cy + dirY * R * 1.12);
      ctx.lineTo(cx + R * 0.52, cy + dirY * R * 1.12);
      ctx.lineTo(cx + R * 0.74, cy + dirY * R * 0.68);
      ctx.closePath();

      const lugGrad = ctx.createLinearGradient(cx - R * 0.7, cy + dirY * R * 0.7, cx + R * 0.7, cy + dirY * R * 1.12);
      lugGrad.addColorStop(0.0, t.light);
      lugGrad.addColorStop(0.28, t.highlight);
      lugGrad.addColorStop(0.55, t.mid);
      lugGrad.addColorStop(0.85, t.dark);
      lugGrad.addColorStop(1.0, t.deep);
      ctx.fillStyle = lugGrad;
      ctx.fill();

      if (this.config.metal === 'forgedCarbon' && this._patterns.carbon) {
        ctx.fillStyle = this._patterns.carbon;
        ctx.fill();
      } else if (this._patterns.brushed && !t.translucent) {
        ctx.fillStyle = this._patterns.brushed;
        ctx.fill();
      }

      if (this.config.bezel.startsWith('baguette')) {
        const gemKind = this.config.bezel.replace('baguette', '').toLowerCase();
        [-0.30, 0, 0.30].forEach((xFrac) => {
          this._drawBaguetteGem(cx + R * xFrac, cy + dirY * R * 0.96, R * 0.14, R * 0.19, 0, gemKind);
        });
      }

      ctx.beginPath();
      ctx.moveTo(cx - R * 0.49, cy + dirY * R * 1.11);
      ctx.lineTo(cx + R * 0.49, cy + dirY * R * 1.11);
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.restore();
    });

    // Main Case Body (Round or Tonneau for Bugatti Chiron/Twin Turbo)
    ctx.save();
    const caseGrad = ctx.createRadialGradient(
      cx + this._lightX * R * 0.45,
      cy + this._lightY * R * 0.45,
      R * 0.1,
      cx,
      cy,
      R * 1.08
    );
    caseGrad.addColorStop(0.0, t.highlight);
    caseGrad.addColorStop(0.35, t.light);
    caseGrad.addColorStop(0.68, t.mid);
    caseGrad.addColorStop(0.92, t.dark);
    caseGrad.addColorStop(1.0, t.deep);

    ctx.beginPath();
    if (isTonneau) {
      ctx.roundRect(cx - R * 0.98, cy - R * 1.08, R * 1.96, R * 2.16, R * 0.56);
    } else {
      ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2);
    }
    ctx.fillStyle = caseGrad;
    ctx.fill();

    if (this.config.metal === 'forgedCarbon' && this._patterns.carbon) {
      ctx.fillStyle = this._patterns.carbon;
      ctx.fill();
    } else if (this._patterns.brushed && !t.translucent) {
      ctx.fillStyle = this._patterns.brushed;
      ctx.fill();
    }

    if (t.translucent) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  /* ── Baguette Gemstone Renderer (for Billionaire & Caviar Styles) ─ */
  _drawBaguetteGem(x, y, w, h, angle, kind = 'diamond', idx = 0) {
    const { ctx } = this;
    const shimmer = Math.sin(this._shimmer * 2 + idx * 0.6) * 0.5 + 0.5;
    let cTop, cMid, cBot;

    if (kind === 'rainbow') {
      const hue = (idx * 15) % 360;
      cTop = `hsl(${hue}, 95%, ${72 + shimmer * 15}%)`;
      cMid = `hsl(${hue}, 88%, 52%)`;
      cBot = `hsl(${hue}, 90%, 28%)`;
    } else if (kind === 'ruby') {
      cTop = shimmer > 0.65 ? '#ff9eb5' : '#f22450';
      cMid = '#b8062c';
      cBot = '#4f0213';
    } else if (kind === 'emerald') {
      cTop = shimmer > 0.65 ? '#a6ffd1' : '#19b36b';
      cMid = '#087542';
      cBot = '#03301b';
    } else if (kind === 'sapphire') {
      cTop = shimmer > 0.65 ? '#a3d5ff' : '#1b73e8';
      cMid = '#0b3e91';
      cBot = '#041a42';
    } else {
      cTop = shimmer > 0.72 ? '#ffffff' : '#e6eef8';
      cMid = '#b9c6d6';
      cBot = '#697585';
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0.0, cTop);
    g.addColorStop(0.45, cMid);
    g.addColorStop(0.75, cTop);
    g.addColorStop(1.0, cBot);
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h / 2, w, h);

    // Step-cut inner facet table
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 0.65;
    ctx.strokeRect(-w * 0.28, -h * 0.28, w * 0.56, h * 0.56);

    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    ctx.restore();
  }

  /* ── Bezel Variants (Includes Baguette Diamond / Rainbow / Ruby / Emerald) ─ */
  _drawBezel(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const style = this.config.bezel;
    const isTonneau = this.config.complication === 'bugatti';
    const outerR = R * 0.99;
    const innerR = R * 0.80;

    ctx.save();

    if (style === 'octagonal' && !isTonneau) {
      this._traceOctagon(cx, cy, outerR);
    } else if (isTonneau) {
      ctx.beginPath();
      ctx.roundRect(cx - R * 0.92, cy - R * 1.00, R * 1.84, R * 2.00, R * 0.50);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    }

    const bezGrad = ctx.createLinearGradient(
      cx + this._lightX * R, cy + this._lightY * R,
      cx - this._lightX * R, cy - this._lightY * R
    );
    if (style === 'tachymeter') {
      bezGrad.addColorStop(0.0, '#2a2e38');
      bezGrad.addColorStop(0.5, '#12141a');
      bezGrad.addColorStop(1.0, '#07080a');
    } else {
      bezGrad.addColorStop(0.0, t.highlight);
      bezGrad.addColorStop(0.35, t.light);
      bezGrad.addColorStop(0.7, t.mid);
      bezGrad.addColorStop(1.0, t.deep);
    }
    ctx.fillStyle = bezGrad;
    ctx.fill();

    if (style.startsWith('baguette')) {
      const gemKind = style.replace('baguette', '').toLowerCase();
      const count = 28;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const gr = (outerR + innerR) / 2;
        this._drawBaguetteGem(
          cx + Math.cos(a) * gr,
          cy + Math.sin(a) * gr,
          R * 0.145,
          (outerR - innerR) * 0.78,
          a + Math.PI / 2,
          gemKind,
          i
        );
      }
    } else if (style === 'octagonal') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        this._drawHexScrew(cx + Math.cos(a) * R * 0.90, cy + Math.sin(a) * R * 0.90, R * 0.041, a);
      }
    } else if (style === 'fluted') {
      const flutes = 72;
      for (let i = 0; i < flutes; i++) {
        const a = (i / flutes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (innerR + 2), cy + Math.sin(a) * (innerR + 2));
        ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.42)';
        ctx.lineWidth = R * 0.022;
        ctx.stroke();
      }
    } else if (style === 'tachymeter') {
      const marks = [
        [60, 0], [65, 330], [70, 305], [75, 285], [80, 267], [85, 251],
        [90, 237], [100, 213], [110, 194], [120, 178], [135, 158],
        [150, 142], [170, 125], [200, 107], [240, 89], [300, 71], [400, 53], [500, 42]
      ];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${R * 0.056}px 'Montserrat', sans-serif`;
      marks.forEach(([num, deg]) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const tr = R * 0.895;
        ctx.save();
        ctx.translate(cx + Math.cos(rad) * tr, cy + Math.sin(rad) * tr);
        ctx.rotate(rad + Math.PI / 2);
        ctx.fillStyle = '#e8d8b0';
        ctx.fillText(String(num), 0, 0);
        ctx.restore();
      });
    }

    ctx.beginPath();
    ctx.arc(cx, cy, innerR + R * 0.02, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.72)';
    ctx.lineWidth = R * 0.032;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, innerR + R * 0.008, 0, Math.PI * 2);
    ctx.strokeStyle = t.highlight;
    ctx.lineWidth = R * 0.015;
    ctx.stroke();

    ctx.restore();
  }

  _traceOctagon(cx, cy, r) {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  _drawHexScrew(x, y, r, angle) {
    const { ctx } = this;
    const t = this.theme;
    ctx.save();
    ctx.translate(x, y);

    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ha = (i / 6) * Math.PI * 2 + angle;
      const hx = Math.cos(ha) * r;
      const hy = Math.sin(ha) * r;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();

    const sg = ctx.createLinearGradient(-r, -r, r, r);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.5, t.screw);
    sg.addColorStop(1, '#58606b');
    ctx.fillStyle = sg;
    ctx.fill();

    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(-r * 0.72, -r * 0.14, r * 1.44, r * 0.28);
    ctx.restore();
  }

  /* ── Dial Base & Starfield / Sunburst / Skeleton ───────────────── */
  _drawDial(cx, cy, R) {
    const { ctx } = this;
    const dc = this.dialTheme;
    const dr = R * 0.80;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.clip();

    const bg = ctx.createRadialGradient(
      cx + this._lightX * dr * 0.3,
      cy + this._lightY * dr * 0.3,
      dr * 0.06,
      cx,
      cy,
      dr
    );
    bg.addColorStop(0.0, dc.center);
    bg.addColorStop(0.75, dc.edge);
    bg.addColorStop(1.0, '#020203');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - dr, cy - dr, dr * 2, dr * 2);

    if (dc.starry || this.config.complication === 'astronomia') {
      // Aventurine deep-space starfield
      for (let i = 0; i < 65; i++) {
        const sx = cx + Math.sin(i * 19.3) * dr * 0.92;
        const sy = cy + Math.cos(i * 31.7) * dr * 0.92;
        const rad = (i % 4 === 0 ? 1.6 : 0.9);
        const twink = 0.45 + 0.55 * Math.sin(this._shimmer * 1.8 + i);
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240,248,255,${twink})`;
        ctx.fill();
      }
    } else if (dc.skeleton || this.config.complication === 'epicx' || this.config.complication === 'billionaire') {
      this._drawSkeletonBridgesAndGears(cx, cy, dr);
    } else {
      for (let i = 0; i < 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * dr, cy + Math.sin(a) * dr);
        ctx.strokeStyle = i % 2 === 0
          ? (dc.isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.035)')
          : 'rgba(0,0,0,0.02)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Rehaut shadow depth
    const rehautInner = dr * 0.905;
    const rehautGrad = ctx.createRadialGradient(cx, cy, rehautInner, cx, cy, dr);
    rehautGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
    rehautGrad.addColorStop(0.2, 'rgba(0,0,0,0.55)');
    rehautGrad.addColorStop(1.0, 'rgba(0,0,0,0.85)');
    ctx.fillStyle = rehautGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.fill();

    // Neoralithe colored chapter ring for Epic X
    if (this.config.complication === 'epicx') {
      ctx.beginPath();
      ctx.arc(cx, cy, dr * 0.95, 0, Math.PI * 2);
      ctx.strokeStyle = this.config.accentColor || '#e02430';
      ctx.lineWidth = dr * 0.07;
      ctx.stroke();
    }

    ctx.restore();
  }

  /* ── Route to Jacob & Co.-Style Complication Renderer ──────────── */
  _drawComplicationLayer(cx, cy, R) {
    const comp = this.config.complication;
    const dr = R * 0.80;

    if (comp === 'astronomia') {
      this._drawAstronomiaComplication(cx, cy, R, dr);
      this._drawHands(cx, cy, R);
    } else if (comp === 'bugatti') {
      this._drawBugattiW16Complication(cx, cy, R, dr);
      this._drawHands(cx, cy, R * 0.82);
    } else if (comp === 'casino') {
      this._drawCasinoRouletteComplication(cx, cy, R, dr);
      this._drawHands(cx, cy, R);
    } else if (comp === 'epicx') {
      this._drawEpicXComplication(cx, cy, R, dr);
      this._drawIndices(cx, cy, R);
      this._drawHands(cx, cy, R);
    } else if (comp === 'billionaire') {
      this._drawBillionaireComplication(cx, cy, R, dr);
      this._drawHands(cx, cy, R);
    } else if (comp === 'fivetime') {
      this._drawFiveTimeZoneComplication(cx, cy, R, dr);
      this._drawHands(cx, cy, R * 0.72, cx - dr * 0.34, cy - dr * 0.28);
    } else {
      // Classic Haute Horlogerie Tourbillon + Subdials
      this._drawDialBrandText(cx, cy, R, dr);
      this._drawIndices(cx, cy, R);
      this._drawSubdialsAndTourbillon(cx, cy, R);
      this._drawHands(cx, cy, R);
    }
  }

  _drawDialBrandText(cx, cy, R, dr) {
    const { ctx } = this;
    const dc = this.dialTheme;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dc.ink;
    ctx.font = `700 ${R * 0.088}px 'Cinzel', serif`;
    ctx.fillText('KRONOS', cx, cy - dr * 0.44);
    ctx.fillStyle = dc.accent;
    ctx.font = `600 ${R * 0.040}px 'Montserrat', sans-serif`;
    ctx.fillText('G E N È V E', cx, cy - dr * 0.34);
    ctx.font = `500 ${R * 0.030}px 'Montserrat', sans-serif`;
    ctx.fillStyle = dc.isLight ? 'rgba(23,27,34,0.65)' : 'rgba(242,234,216,0.55)';
    ctx.fillText('SWISS MADE', cx, cy + dr * 0.84);
    ctx.restore();
  }

  /* ── 1. ASTRONOMIA CELESTIAL 4-ARM CAROUSEL ────────────────────── */
  _drawAstronomiaComplication(cx, cy, R, dr) {
    const { ctx } = this;
    const t = this.theme;
    const perfSec = performance.now() / 1000;
    const carouselAngle = perfSec * 0.14; // Smooth celestial rotation

    // Outer orbital ring
    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.88, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 4-Arm Celestial Carousel
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(carouselAngle);

    // Sculpted metallic cross arms
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      const ag = ctx.createLinearGradient(-R * 0.04, 0, R * 0.04, 0);
      ag.addColorStop(0, t.dark);
      ag.addColorStop(0.5, t.highlight);
      ag.addColorStop(1, t.dark);
      ctx.fillStyle = ag;
      ctx.fillRect(-R * 0.032, 0, R * 0.064, dr * 0.56);
      ctx.restore();
    }

    const armDist = dr * 0.54;

    // Satellite 1 (Top): Rotating Magnesium Celestial Globe
    ctx.save();
    ctx.translate(0, -armDist);
    const globeR = dr * 0.21;
    const gg = ctx.createRadialGradient(-globeR * 0.3, -globeR * 0.3, globeR * 0.1, 0, 0, globeR);
    gg.addColorStop(0, '#9bd6ff');
    gg.addColorStop(0.45, '#1966b8');
    gg.addColorStop(1, '#04152e');
    ctx.beginPath();
    ctx.arc(0, 0, globeR, 0, Math.PI * 2);
    ctx.fillStyle = gg;
    ctx.fill();
    // Continents rotating across globe
    ctx.save();
    ctx.clip();
    const lonShift = ((perfSec * 18) % (globeR * 4)) - globeR * 2;
    ctx.fillStyle = 'rgba(212,175,55,0.65)';
    ctx.beginPath();
    ctx.ellipse(lonShift, -globeR * 0.15, globeR * 0.45, globeR * 0.28, 0.3, 0, Math.PI * 2);
    ctx.ellipse(lonShift + globeR * 1.3, globeR * 0.2, globeR * 0.35, globeR * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Satellite 2 (Right): 288-Facet Jacob-Cut Spinning Gemstone Sphere
    ctx.save();
    ctx.translate(armDist, 0);
    ctx.rotate(perfSec * 0.8);
    const gemR = dr * 0.20;
    const gemColor = this.config.accentColor || '#38bdf8';
    const gemG = ctx.createRadialGradient(-gemR * 0.3, -gemR * 0.3, 2, 0, 0, gemR);
    gemG.addColorStop(0, '#ffffff');
    gemG.addColorStop(0.45, gemColor);
    gemG.addColorStop(1, '#090b12');
    ctx.beginPath();
    ctx.arc(0, 0, gemR, 0, Math.PI * 2);
    ctx.fillStyle = gemG;
    ctx.fill();
    // Facet wireframe mesh
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.7;
    for (let f = 0; f < 6; f++) {
      const fa = (f / 6) * Math.PI;
      ctx.beginPath();
      ctx.ellipse(0, 0, gemR, gemR * Math.abs(Math.cos(fa)) * 0.7 + 1, fa, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Satellite 3 (Bottom): Flying Double-Axis Tourbillon
    this._drawTourbillon(0, armDist, dr * 0.23);

    // Satellite 4 (Left): Roman Time Subdial kept upright!
    ctx.save();
    ctx.translate(-armDist, 0);
    ctx.rotate(-carouselAngle);
    this._drawSubdial(0, 0, dr * 0.21, 0, 'XII', 'VI');
    ctx.restore();

    ctx.restore();
  }

  /* ── 2. BUGATTI CHIRON W16 PISTON ENGINE + TWIN TURBO ──────────── */
  _drawBugattiW16Complication(cx, cy, R, dr) {
    const { ctx } = this;
    const t = this.theme;
    const perfSec = performance.now() / 1000;
    const accent = this.config.accentColor || '#1e78ff';

    // Carbon Honeycomb Intake Grille
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.92, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = cy - dr; y < cy + dr; y += dr * 0.14) {
      ctx.beginPath();
      ctx.moveTo(cx - dr, y);
      ctx.lineTo(cx + dr, y);
      ctx.stroke();
    }
    ctx.restore();

    // Animated W16 Engine Block (Top half) with 8 Pumping Pistons
    ctx.save();
    const blockW = dr * 0.95;
    const blockH = dr * 0.56;
    ctx.fillStyle = 'rgba(20,24,32,0.88)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - blockW / 2, cy - dr * 0.68, blockW, blockH, 8);
    ctx.fill();
    ctx.stroke();

    // Crankshaft + 8 animated titanium pistons
    const pistons = 8;
    for (let i = 0; i < pistons; i++) {
      const px = cx - blockW * 0.38 + (i * blockW * 0.76) / (pistons - 1);
      const stroke = Math.sin(perfSec * 9.0 + i * 0.9) * (dr * 0.085);
      const py = cy - dr * 0.42 + stroke;

      // Connecting rod
      ctx.strokeStyle = '#9aa4b2';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px, cy - dr * 0.22);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Piston crown
      const pg = ctx.createLinearGradient(px - 4, py, px + 4, py);
      pg.addColorStop(0, '#5a606d');
      pg.addColorStop(0.5, '#ffffff');
      pg.addColorStop(1, '#454a54');
      ctx.fillStyle = pg;
      ctx.fillRect(px - dr * 0.036, py - dr * 0.04, dr * 0.072, dr * 0.075);
    }

    // Bugatti-style Horse-Shoe Grille Bezel Accent at 12 o'clock
    ctx.beginPath();
    ctx.arc(cx, cy - dr * 0.72, dr * 0.14, Math.PI, 0);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Twin Tourbillons at 5 & 7 o'clock
    this._drawTourbillon(cx - dr * 0.36, cy + dr * 0.44, dr * 0.24);
    this._drawTourbillon(cx + dr * 0.36, cy + dr * 0.44, dr * 0.24);

    // Fuel-Gauge Power Reserve Arc at 9 o'clock
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx - dr * 0.56, cy + dr * 0.02, dr * 0.18, Math.PI * 0.65, Math.PI * 1.35);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.font = `bold ${R * 0.045}px 'Montserrat', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('W16', cx, cy + dr * 0.72);
    ctx.restore();
  }

  /* ── 3. EPIC X ARCHITECTURAL X-BRIDGES ─────────────────────────── */
  _drawEpicXComplication(cx, cy, R, dr) {
    const { ctx } = this;
    const t = this.theme;
    const accent = this.config.accentColor || '#d4af37';

    // Signature Diagonal "X" Bridges extending from 10->4 and 2->8
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.90, 0, Math.PI * 2);
    ctx.clip();

    const drawArm = (angle) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const ag = ctx.createLinearGradient(-dr * 0.12, 0, dr * 0.12, 0);
      ag.addColorStop(0, t.deep);
      ag.addColorStop(0.25, t.light);
      ag.addColorStop(0.5, t.highlight);
      ag.addColorStop(0.75, t.mid);
      ag.addColorStop(1, t.deep);
      ctx.fillStyle = ag;
      ctx.fillRect(-dr * 0.095, -dr, dr * 0.19, dr * 2);

      // Center skeleton cutout slit
      ctx.fillStyle = '#07080a';
      ctx.fillRect(-dr * 0.028, -dr * 0.85, dr * 0.056, dr * 1.7);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.strokeRect(-dr * 0.095, -dr, dr * 0.19, dr * 2);
      ctx.restore();
    };

    drawArm(Math.PI / 4);
    drawArm(-Math.PI / 4);

    // Center octagonal skeleton bridge ring
    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.34, 0, Math.PI * 2);
    ctx.strokeStyle = t.highlight;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    this._drawTourbillon(cx, cy + dr * 0.48, dr * 0.26);
    this._drawDialBrandText(cx, cy, R, dr);
  }

  /* ── 4. CASINO TOURBILLON ROULETTE WHEEL ───────────────────────── */
  _drawCasinoRouletteComplication(cx, cy, R, dr) {
    const { ctx } = this;
    const t = this.theme;
    const perfSec = performance.now() / 1000;

    // Rotating 37-pocket wheel (19 red/black + 0 emerald green)
    const wheelAngle = perfSec * 0.55;
    const ballAngle = -perfSec * 1.65;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);

    const pockets = 37;
    for (let i = 0; i < pockets; i++) {
      const a0 = (i / pockets) * Math.PI * 2;
      const a1 = ((i + 1) / pockets) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, dr * 0.72, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? '#0c7c3e' : i % 2 === 1 ? '#b80c24' : '#121418';
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Inner mahogany bowl ring
    ctx.beginPath();
    ctx.arc(0, 0, dr * 0.46, 0, Math.PI * 2);
    const bowlG = ctx.createRadialGradient(0, 0, 5, 0, 0, dr * 0.46);
    bowlG.addColorStop(0, '#5e2310');
    bowlG.addColorStop(0.8, '#2b0d05');
    bowlG.addColorStop(1, '#d4af37');
    ctx.fillStyle = bowlG;
    ctx.fill();

    // Central 4-Spoke Gold Turret
    for (let s = 0; s < 4; s++) {
      ctx.save();
      ctx.rotate((s * Math.PI) / 2);
      ctx.fillStyle = '#f3d478';
      ctx.fillRect(-dr * 0.025, -dr * 0.25, dr * 0.05, dr * 0.50);
      ctx.beginPath();
      ctx.arc(0, -dr * 0.26, dr * 0.032, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Orbiting Ceramic White Roulette Ball on Outer Ball Track
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ballAngle);
    const ballR = dr * 0.79;
    const bg = ctx.createRadialGradient(ballR - 1, -1, 1, ballR, 0, dr * 0.055);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(1, '#9ba4b2');
    ctx.beginPath();
    ctx.arc(ballR, 0, dr * 0.052, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    // Outer polished diamond-deflector track ring
    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.86, 0, Math.PI * 2);
    ctx.strokeStyle = t.highlight;
    ctx.lineWidth = 2;
    ctx.stroke();

    this._drawIndices(cx, cy, R);
  }

  /* ── 5. BILLIONAIRE BAGUETTE HIGH JEWELRY ──────────────────────── */
  _drawBillionaireComplication(cx, cy, R, dr) {
    const { ctx } = this;
    const gemKind = this.config.bezel.startsWith('baguette')
      ? this.config.bezel.replace('baguette', '').toLowerCase()
      : 'diamond';

    // Concentric rings of baguette gemstones across dial perimeter
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this._drawBaguetteGem(
        cx + Math.cos(a) * dr * 0.72,
        cy + Math.sin(a) * dr * 0.72,
        dr * 0.11,
        dr * 0.18,
        a + Math.PI / 2,
        gemKind,
        i
      );
    }

    this._drawTourbillon(cx, cy + dr * 0.44, dr * 0.25);
    this._drawDialBrandText(cx, cy, R, dr);
  }

  /* ── 6. FIVE TIME ZONE WORLD DIAL ──────────────────────────────── */
  _drawFiveTimeZoneComplication(cx, cy, R, dr) {
    const { ctx } = this;
    const now = new Date();
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;

    const zones = [
      { label: 'NYC', offset: -5, x: cx + dr * 0.42, y: cy - dr * 0.32, color: '#c8102e' },
      { label: 'TYO', offset: +9, x: cx + dr * 0.42, y: cy + dr * 0.32, color: '#1b4ea8' },
      { label: 'PAR', offset: +1, x: cx - dr * 0.40, y: cy + dr * 0.34, color: '#0f6b43' },
      { label: 'LAX', offset: -8, x: cx + dr * 0.04, y: cy + dr * 0.48, color: '#d4af37' }
    ];

    // Main Geneva subdial at upper left
    ctx.beginPath();
    ctx.arc(cx - dr * 0.34, cy - dr * 0.28, dr * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    ctx.strokeStyle = this.config.accentColor || '#d4af37';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    zones.forEach((z) => {
      const zr = dr * 0.22;
      ctx.save();
      ctx.beginPath();
      ctx.arc(z.x, z.y, zr, 0, Math.PI * 2);
      ctx.fillStyle = z.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${zr * 0.38}px 'Montserrat', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(z.label, z.x, z.y + zr * 0.44);

      const hAngle = (((utcHours + z.offset + 24) % 12) / 12) * Math.PI * 2;
      ctx.translate(z.x, z.y);
      ctx.rotate(hAngle);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.lineTo(0, -zr * 0.65);
      ctx.stroke();
      ctx.restore();
    });

    this._drawDialBrandText(cx, cy, R, dr);
  }

  /* ── Openworked Skeleton Bridges & Gears ───────────────────────── */
  _drawSkeletonBridgesAndGears(cx, cy, dr) {
    const { ctx } = this;
    const nowSec = performance.now() / 1000;

    ctx.fillStyle = '#090a0d';
    ctx.fillRect(cx - dr, cy - dr, dr * 2, dr * 2);

    for (let r = dr * 0.18; r < dr * 0.9; r += dr * 0.16) {
      const count = Math.max(6, Math.round((2 * Math.PI * r) / (dr * 0.16)));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, dr * 0.075, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    [
      { x: cx - dr * 0.32, y: cy - dr * 0.36, r: dr * 0.26, teeth: 24, speed: 0.22, color: '#d4af37' },
      { x: cx + dr * 0.34, y: cy - dr * 0.34, r: dr * 0.22, teeth: 20, speed: -0.26, color: '#c49b3a' },
      { x: cx + dr * 0.06, y: cy + dr * 0.05, r: dr * 0.20, teeth: 18, speed: 0.35, color: '#e2c168' }
    ].forEach((g) => this._drawGear(g.x, g.y, g.r, g.teeth, nowSec * g.speed, g.color, true));
  }

  _drawGear(x, y, r, teeth, rot, color, hasRuby) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.fillStyle = color;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-r * 0.07, -r * 1.07, r * 0.14, r * 0.15);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2, true);
    ctx.fillStyle = color;
    ctx.fill();

    for (let s = 0; s < 5; s++) {
      ctx.save();
      ctx.rotate((s / 5) * Math.PI * 2);
      ctx.fillRect(-r * 0.055, -r * 0.76, r * 0.11, r * 0.76);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#c8d0dc';
    ctx.fill();
    if (hasRuby) this._drawRubyJewel(0, 0, r * 0.12);
    ctx.restore();
  }

  _drawRubyJewel(x, y, r) {
    const { ctx } = this;
    const rg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, '#ff8aa8');
    rg.addColorStop(0.45, '#d10d44');
    rg.addColorStop(1, '#540218');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  }

  /* ── Applied Diamond-Cut Hour Indices ──────────────────────────── */
  _drawIndices(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const dr = R * 0.80;
    const indexR = dr * 0.76;

    for (let h = 0; h < 12; h++) {
      if (h === 6 && this.config.complication !== 'casino') continue;

      const angle = (h / 12) * Math.PI * 2;
      const ix = cx + Math.sin(angle) * indexR;
      const iy = cy - Math.cos(angle) * indexR;

      const isTwelve = h === 0;
      const isQuarter = h === 3 || h === 9;
      const w = isTwelve ? R * 0.068 : isQuarter ? R * 0.052 : R * 0.036;
      const len = isTwelve ? R * 0.145 : isQuarter ? R * 0.12 : R * 0.105;

      const drawSingleBaton = (offsetX) => {
        ctx.save();
        ctx.translate(offsetX, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(-w / 2 + 1.4, -len / 2 + 1.8, w, len);

        ctx.fillStyle = t.highlight;
        ctx.fillRect(-w / 2, -len / 2, w / 2, len);
        ctx.fillStyle = t.dark;
        ctx.fillRect(0, -len / 2, w / 2, len);

        const lw = w * 0.56;
        const ll = len * 0.78;
        ctx.fillStyle = this.config.lumeOn ? this.config.lume : '#e4efe9';
        ctx.fillRect(-lw / 2, -ll / 2, lw, ll);
        ctx.restore();
      };

      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(angle);
      if (isTwelve) {
        drawSingleBaton(-w * 0.65);
        drawSingleBaton(w * 0.65);
      } else {
        drawSingleBaton(0);
      }
      ctx.restore();
    }
  }

  /* ── Subdials, Date Window & Tourbillon ────────────────────────── */
  _drawSubdialsAndTourbillon(cx, cy, R) {
    const dr = R * 0.80;
    const now = new Date();
    const chronoSecs = this.chrono.running
      ? (performance.now() - this.chrono.startTime) / 1000
      : this.chrono.elapsed / 1000;

    this._drawSubdial(cx - dr * 0.44, cy + dr * 0.04, dr * 0.225, (chronoSecs / 1800) * Math.PI * 2, '30', '15');
    this._drawSubdial(
      cx + dr * 0.44, cy + dr * 0.04, dr * 0.225,
      this.chrono.running || chronoSecs > 0
        ? (chronoSecs / 60) * Math.PI * 2
        : ((now.getSeconds() + now.getMilliseconds() / 1000) / 60) * Math.PI * 2,
      '60', '30'
    );
    this._drawDateWindow(cx + dr * 0.42, cy + dr * 0.42, R * 0.13, now.getDate());
    this._drawTourbillon(cx, cy + dr * 0.48, dr * 0.285);
  }

  _drawSubdial(x, y, r, needleAngle, topLabel, botLabel) {
    const { ctx } = this;
    const dc = this.dialTheme;
    const t = this.theme;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(x, y - r * 0.2, r * 0.05, x, y, r);
    bg.addColorStop(0, dc.sub);
    bg.addColorStop(0.85, dc.edge);
    bg.addColorStop(1, '#020204');
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = t.light;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const major = i % 5 === 0;
      const r1 = r * (major ? 0.72 : 0.80);
      const r2 = r * 0.93;
      ctx.beginPath();
      ctx.moveTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1);
      ctx.lineTo(x + Math.sin(a) * r2, y - Math.cos(a) * r2);
      ctx.strokeStyle = major ? dc.ink : dc.accent;
      ctx.lineWidth = major ? 1.1 : 0.6;
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dc.ink;
    ctx.font = `600 ${r * 0.22}px 'Montserrat', sans-serif`;
    ctx.fillText(topLabel, x, y - r * 0.45);
    ctx.fillText(botLabel, x, y + r * 0.45);

    ctx.translate(x, y);
    ctx.rotate(needleAngle);
    ctx.beginPath();
    ctx.moveTo(-1.4, r * 0.16);
    ctx.lineTo(-0.7, -r * 0.76);
    ctx.lineTo(0.7, -r * 0.76);
    ctx.lineTo(1.4, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = dc.accent;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = t.highlight;
    ctx.fill();
    ctx.restore();
  }

  _drawDateWindow(x, y, size, day) {
    const { ctx } = this;
    const t = this.theme;
    const w = size * 1.18;
    const h = size * 0.88;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = t.light;
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3, 2.5);
    ctx.fill();
    ctx.fillStyle = '#0d0f14';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 1.5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4ebd9';
    ctx.font = `700 ${h * 0.70}px 'Montserrat', sans-serif`;
    ctx.fillText(String(day).padStart(2, '0'), 0, 0.5);
    ctx.restore();
  }

  _drawTourbillon(x, y, r) {
    const { ctx } = this;
    const t = this.theme;
    const now = new Date();
    const totalSec = now.getSeconds() + now.getMilliseconds() / 1000;
    const perfSec = performance.now() / 1000;
    const cageAngle = (totalSec / 60) * Math.PI * 2;
    const balanceSwing = Math.sin(perfSec * 4 * Math.PI * 2) * 2.1;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#07080b';
    ctx.fill();
    ctx.strokeStyle = t.highlight;
    ctx.lineWidth = r * 0.10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r * 0.94, 0, Math.PI * 2);
    ctx.clip();

    this._drawGear(x, y, r * 0.85, 32, 0, '#78622a', false);

    ctx.translate(x, y);
    ctx.rotate(cageAngle);

    ctx.save();
    ctx.rotate(balanceSwing);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60;
      const sa = f * Math.PI * 2 * 4.0;
      const sr = r * (0.12 + f * 0.34 * (1 + balanceSwing * 0.04));
      const sx = Math.cos(sa) * sr;
      const sy = Math.sin(sa) * sr;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = '#4fa8ff';
    ctx.lineWidth = 1.05;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5be53';
    ctx.lineWidth = r * 0.095;
    ctx.stroke();
    ctx.restore();

    for (let arm = 0; arm < 3; arm++) {
      ctx.save();
      ctx.rotate((arm / 3) * Math.PI * 2);
      ctx.fillStyle = '#d4dce6';
      ctx.fillRect(-r * 0.04, -r * 0.80, r * 0.08, r * 0.80);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#e5be53';
    ctx.fill();
    this._drawRubyJewel(0, 0, r * 0.11);
    ctx.restore();
  }

  /* ── Hands (0 rad = 12 o'clock, pointing -Y) ───────────────────── */
  _drawHands(cx, cy, R, customCx = null, customCy = null) {
    const ox = customCx !== null ? customCx : cx;
    const oy = customCy !== null ? customCy : cy;
    const now = new Date();
    const ms = now.getMilliseconds();
    const beatSubSec = Math.floor((now.getSeconds() * 1000 + ms) / 125) * 0.125;
    const min = now.getMinutes() + beatSubSec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    const TAU = Math.PI * 2;
    const dr = R * 0.80;

    this._drawMainHand(ox, oy, (hr / 12) * TAU, dr * 0.56, R * 0.062, R * 0.015, true);
    this._drawMainHand(ox, oy, (min / 60) * TAU, dr * 0.82, R * 0.052, R * 0.012, true);
    this._drawSecondHand(ox, oy, (beatSubSec / 60) * TAU, dr * 0.87);
    this._drawCenterPinion(ox, oy, R);
  }

  _drawMainHand(cx, cy, angle, length, baseW, tipW, hasLume) {
    const { ctx } = this;
    const t = this.theme;
    const style = this.config.handStyle;
    const tail = length * 0.20;

    const drawShapeHalf = (side) => {
      ctx.beginPath();
      ctx.moveTo(0, tail);
      if (style === 'feuille') {
        ctx.quadraticCurveTo(side * baseW * 1.15, -length * 0.35, 0, -length);
      } else if (style === 'sword') {
        ctx.lineTo(side * baseW * 0.55, tail * 0.2);
        ctx.lineTo(side * baseW * 0.72, -length * 0.72);
        ctx.lineTo(0, -length);
      } else {
        ctx.lineTo(side * baseW * 0.9, -length * 0.05);
        ctx.lineTo(side * tipW, -length * 0.94);
        ctx.lineTo(0, -length);
      }
      ctx.closePath();
    };

    ctx.save();
    ctx.translate(cx + 3.2, cy + 4.2);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    drawShapeHalf(-1); ctx.fill();
    drawShapeHalf(1); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    drawShapeHalf(-1);
    const lgL = ctx.createLinearGradient(-baseW, 0, 0, -length);
    lgL.addColorStop(0, t.highlight);
    lgL.addColorStop(0.5, '#ffffff');
    lgL.addColorStop(1, t.light);
    ctx.fillStyle = lgL;
    ctx.fill();

    drawShapeHalf(1);
    const lgR = ctx.createLinearGradient(0, 0, baseW, -length);
    lgR.addColorStop(0, t.mid);
    lgR.addColorStop(0.6, t.dark);
    lgR.addColorStop(1, t.deep);
    ctx.fillStyle = lgR;
    ctx.fill();

    if (hasLume) {
      const lw = baseW * 0.34;
      ctx.fillStyle = this.config.lumeOn ? this.config.lume : '#e6f2eb';
      ctx.beginPath();
      ctx.moveTo(-lw * 0.5, -length * 0.16);
      ctx.lineTo(-lw * 0.25, -length * 0.76);
      ctx.lineTo(lw * 0.25, -length * 0.76);
      ctx.lineTo(lw * 0.5, -length * 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSecondHand(cx, cy, angle, length) {
    const { ctx } = this;
    const t = this.theme;
    const tail = length * 0.28;

    ctx.save();
    ctx.translate(cx + 4, cy + 5.5);
    ctx.rotate(angle);
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, tail);
    ctx.lineTo(0, -length);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(-1.7, tail);
    ctx.lineTo(-0.55, -length);
    ctx.lineTo(0.55, -length);
    ctx.lineTo(1.7, tail);
    ctx.closePath();
    ctx.fillStyle = this.config.accentColor || '#e02430';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, tail * 0.72, length * 0.042, 0, Math.PI * 2);
    ctx.fillStyle = this.config.accentColor || '#e02430';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, tail * 0.72, length * 0.018, 0, Math.PI * 2);
    ctx.fillStyle = t.deep;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -length * 0.90);
    ctx.lineTo(-3.2, -length * 0.78);
    ctx.lineTo(3.2, -length * 0.78);
    ctx.closePath();
    ctx.fillStyle = this.config.lumeOn ? this.config.lume : '#edf7f0';
    ctx.fill();
    ctx.restore();
  }

  _drawCenterPinion(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const r = R * 0.068;

    const cg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.45, t.light);
    cg.addColorStop(1, t.deep);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#14171d';
    ctx.fill();
  }

  /* ── Domed Sapphire Crystal Reflections ────────────────────────── */
  _drawSapphireCrystal(cx, cy, R) {
    const { ctx } = this;
    const dr = R * 0.80;
    const lx = this._lightX;
    const ly = this._lightY;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.clip();

    const ar = ctx.createRadialGradient(cx, cy, dr * 0.86, cx, cy, dr);
    ar.addColorStop(0, 'rgba(56,189,248,0)');
    ar.addColorStop(0.7, 'rgba(56,189,248,0.06)');
    ar.addColorStop(1, 'rgba(139,92,246,0.16)');
    ctx.fillStyle = ar;
    ctx.fillRect(cx - dr, cy - dr, dr * 2, dr * 2);

    const sweepOffset = Math.sin(this._shimmer * 0.4) * 0.08;
    const gx = cx + (lx + sweepOffset) * dr * 0.65;
    const gy = cy + ly * dr * 0.65;

    const sheen = ctx.createLinearGradient(gx - dr * 0.85, gy - dr * 0.85, gx + dr * 0.35, gy + dr * 0.35);
    sheen.addColorStop(0.0, 'rgba(255,255,255,0.18)');
    sheen.addColorStop(0.32, 'rgba(255,255,255,0.05)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0)');
    sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - dr, cy - dr, dr * 2, dr * 2);

    ctx.beginPath();
    ctx.arc(cx, cy, dr * 0.96, -Math.PI * 0.82 + lx * 0.25, -Math.PI * 0.25 + lx * 0.25);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = dr * 0.025;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  /* ── Night Lume Layer ──────────────────────────────────────────── */
  _drawLumeGlowLayer(cx, cy, R) {
    const { ctx } = this;
    const dr = R * 0.80;
    const alpha = this._lumeAlpha;
    const lume = this.config.lume;

    ctx.save();
    ctx.globalAlpha = alpha * 0.72;
    ctx.fillStyle = 'rgba(2, 4, 8, 0.78)';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.shadowColor = lume;
    ctx.shadowBlur = 16;
    ctx.fillStyle = lume;

    const now = new Date();
    const beatSubSec = Math.floor((now.getSeconds() * 1000 + now.getMilliseconds()) / 125) * 0.125;
    const min = now.getMinutes() + beatSubSec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    const TAU = Math.PI * 2;

    [
      { angle: (hr / 12) * TAU, len: dr * 0.56, w: R * 0.022 },
      { angle: (min / 60) * TAU, len: dr * 0.82, w: R * 0.018 }
    ].forEach((hand) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(hand.angle);
      ctx.beginPath();
      ctx.moveTo(-hand.w * 0.5, -hand.len * 0.16);
      ctx.lineTo(-hand.w * 0.25, -hand.len * 0.76);
      ctx.lineTo(hand.w * 0.25, -hand.len * 0.76);
      ctx.lineTo(hand.w * 0.5, -hand.len * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  }

  /* ── Exhibition Caseback View ──────────────────────────────────── */
  _drawCasebackView(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const outerR = R * 0.99;
    const winR = R * 0.72;
    const nowSec = performance.now() / 1000;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    const ringGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    ringGrad.addColorStop(0, t.highlight);
    ringGrad.addColorStop(0.5, t.mid);
    ringGrad.addColorStop(1, t.deep);
    ctx.fillStyle = ringGrad;
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      this._drawHexScrew(cx + Math.cos(a) * R * 0.90, cy + Math.sin(a) * R * 0.90, R * 0.036, a);
    }

    this._drawCurvedText(cx, cy, R * 0.80, 'KRONOS GENÈVE • CALIBRE K-01 • 300M', -Math.PI * 0.85, -Math.PI * 0.15, R * 0.042, t.deep);
    this._drawCurvedText(cx, cy, R * 0.80, (this.config.engraving || 'KRONOS • NO. 089').toUpperCase(), Math.PI * 0.18, Math.PI * 0.82, R * 0.045, '#f0d888', true);

    ctx.beginPath();
    ctx.arc(cx, cy, winR, 0, Math.PI * 2);
    ctx.fillStyle = '#0c0e12';
    ctx.fill();
    ctx.strokeStyle = t.highlight;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, winR - 1, 0, Math.PI * 2);
    ctx.clip();

    const stripes = 14;
    for (let i = 0; i < stripes; i++) {
      const sx = cx - winR + (i * winR * 2) / stripes;
      const sw = (winR * 2) / stripes;
      const sg = ctx.createLinearGradient(sx, 0, sx + sw, 0);
      sg.addColorStop(0, '#1e222a');
      sg.addColorStop(0.5, '#353c48');
      sg.addColorStop(1, '#1a1e24');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, cy - winR, sw, winR * 2);
    }

    this._drawGear(cx - winR * 0.42, cy - winR * 0.25, winR * 0.34, 24, nowSec * 0.3, '#d4af37', true);
    this._drawGear(cx + winR * 0.42, cy - winR * 0.22, winR * 0.28, 20, -nowSec * 0.4, '#c8d0dc', true);
    this._drawTourbillon(cx, cy + winR * 0.45, winR * 0.28);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this._rotorAngle);
    ctx.beginPath();
    ctx.arc(0, 0, winR * 0.92, -Math.PI * 0.05, Math.PI * 1.05, false);
    ctx.arc(0, 0, winR * 0.68, Math.PI * 1.05, -Math.PI * 0.05, true);
    ctx.closePath();
    const rg = ctx.createLinearGradient(-winR, 0, winR, winR);
    rg.addColorStop(0, '#fff0b3');
    rg.addColorStop(0.45, '#d4af37');
    rg.addColorStop(1, '#7a5912');
    ctx.fillStyle = rg;
    ctx.fill();

    for (let a of [0.3, Math.PI / 2, Math.PI - 0.3]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * winR * 0.72, Math.sin(a) * winR * 0.72);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = winR * 0.075;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, winR * 0.19, 0, Math.PI * 2);
    ctx.fillStyle = '#d8e0ec';
    ctx.fill();
    this._drawRubyJewel(0, 0, winR * 0.08);
    ctx.restore();
    ctx.restore();

    this._drawSapphireCrystal(cx, cy, winR / 0.80);
    ctx.restore();
  }

  _drawCurvedText(cx, cy, r, text, startAngle, endAngle, fontSize, color, bottom = false) {
    const { ctx } = this;
    ctx.save();
    ctx.font = `700 ${fontSize}px 'Montserrat', sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = text.split('');
    const step = (endAngle - startAngle) / Math.max(1, chars.length - 1);
    chars.forEach((ch, idx) => {
      const a = bottom ? endAngle - idx * step : startAngle + idx * step;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.rotate(a + (bottom ? -Math.PI / 2 : Math.PI / 2));
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  }

  /* ── Winding Crown & Pushers ───────────────────────────────────── */
  _drawCrownAndPushers(cx, cy, R) {
    const { ctx } = this;
    const t = this.theme;
    const isBack = this.config.view === 'caseback';
    const xSign = isBack ? -1 : 1;

    [-0.46, 0.46].forEach((angOffset) => {
      const pa = isBack ? Math.PI - angOffset : angOffset;
      const px = cx + Math.cos(pa) * R * 1.03;
      const py = cy + Math.sin(pa) * R * 1.03;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pa);
      ctx.fillStyle = t.dark;
      ctx.fillRect(-R * 0.02, -R * 0.068, R * 0.055, R * 0.136);
      const pg = ctx.createLinearGradient(0, -R * 0.08, 0, R * 0.08);
      pg.addColorStop(0, t.highlight);
      pg.addColorStop(0.5, t.mid);
      pg.addColorStop(1, t.deep);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(R * 0.02, -R * 0.085, R * 0.08, R * 0.17, 2);
      ctx.fill();
      ctx.restore();
    });

    const crownX = cx + xSign * R * 1.015;
    const crownW = R * 0.125;
    const crownH = R * 0.27;

    ctx.save();
    ctx.translate(crownX, cy);
    if (isBack) ctx.scale(-1, 1);

    ctx.fillStyle = t.mid;
    ctx.beginPath();
    ctx.moveTo(-R * 0.04, -crownH * 0.72);
    ctx.lineTo(crownW * 0.45, -crownH * 0.56);
    ctx.lineTo(crownW * 0.45, crownH * 0.56);
    ctx.lineTo(-R * 0.04, crownH * 0.72);
    ctx.closePath();
    ctx.fill();

    const cg = ctx.createLinearGradient(0, -crownH / 2, 0, crownH / 2);
    cg.addColorStop(0.0, t.deep);
    cg.addColorStop(0.22, t.highlight);
    cg.addColorStop(0.52, t.mid);
    cg.addColorStop(0.85, t.dark);
    cg.addColorStop(1.0, t.deep);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(0, -crownH / 2, crownW, crownH, [0, 4, 4, 0]);
    ctx.fill();

    const flutes = 9;
    for (let i = 1; i < flutes; i++) {
      const fy = -crownH / 2 + (i / flutes) * crownH;
      ctx.beginPath();
      ctx.moveTo(1, fy);
      ctx.lineTo(crownW - 1.5, fy);
      ctx.strokeStyle = 'rgba(0,0,0,0.48)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ── Animation Loop ────────────────────────────────────────────── */
  _tick() {
    if (this._destroyed) return;
    this._shimmer += 0.015;
    this._lightX += (this._targetLightX - this._lightX) * 0.08;
    this._lightY += (this._targetLightY - this._lightY) * 0.08;

    const targetLume = this.config.lumeOn ? 1 : 0;
    this._lumeAlpha += (targetLume - this._lumeAlpha) * 0.12;

    const gravityPull = -Math.sin(this._rotorAngle - 0.8) * 0.008;
    this._rotorVel = (this._rotorVel + gravityPull) * 0.94;
    this._rotorAngle += this._rotorVel;

    this.draw();
    if (this._isVisible) {
      this._animFrame = requestAnimationFrame(this._tick);
    } else {
      this._animFrame = null;
    }
  }

  start() {
    if (this._destroyed) return;
    if (!this._animFrame && this._isVisible) {
      this._animFrame = requestAnimationFrame(this._tick);
    }
  }

  stop() {
    if (this._animFrame) {
      cancelAnimationFrame(this._animFrame);
      this._animFrame = null;
    }
  }

  destroy() {
    this._destroyed = true;
    this.stop();
    if (this._observer) this._observer.disconnect();
    if (this._onMouseMove) this.canvas.removeEventListener('mousemove', this._onMouseMove);
    if (this._onMouseLeave) this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
  }

  setComplication(key) { this.config.complication = key; }
  setMetal(key)        { this.config.metal = key; }
  setBezel(key)        { this.config.bezel = key; }
  setDial(key)         { this.config.dial = key; }
  setHandStyle(key)    { this.config.handStyle = key; }
  setStrap(key)        { this.config.strap = key; }
  setAccentColor(hex)  { this.config.accentColor = hex; }
  setLume(hex)         { this.config.lume = hex; }
  setLumeMode(v)       { this.config.lumeOn = Boolean(v); }
  setView(view)        { this.config.view = view === 'caseback' ? 'caseback' : 'front'; }
  setEngraving(txt)    { this.config.engraving = txt || 'KRONOS • NO. 089'; }
  setZoom(z, yOff = 0) { this.config.zoom = z; this.config.zoomY = yOff; }

  startChronograph() {
    if (!this.chrono.running) {
      this.chrono.running = true;
      this.chrono.startTime = performance.now() - this.chrono.elapsed;
    }
  }
  stopChronograph() {
    if (this.chrono.running) {
      this.chrono.running = false;
      this.chrono.elapsed = performance.now() - this.chrono.startTime;
    }
  }
  resetChronograph() {
    this.chrono.running = false;
    this.chrono.elapsed = 0;
  }
}

export default WatchRenderer;
