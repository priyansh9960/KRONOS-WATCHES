import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import KRONOS_CATALOG from '../data/catalog';
import watchAudio from '../engines/audio';
import ViewModeSwitcher from '../components/ViewModeSwitcher';
import WatchCanvas2D from '../components/WatchCanvas2D';
import WatchViewer3D from '../components/WatchViewer3D';
import AllocationModal from '../components/AllocationModal';
import '../styles/configure.css';

const SIGNATURE_EDITIONS = [
  { id: 'astro-01', label: 'Astronomia', dot: '#1966b8' },
  { id: 'bugatti-11', label: 'Bugatti W16', dot: '#2563eb' },
  { id: 'epicx-21', label: 'Epic X', dot: '#e02430' },
  { id: 'cas-39', label: 'Casino Roulette', dot: '#b80c24' },
  { id: 'bill-31', label: 'Billionaire', dot: '#e4ebf2' },
  { id: 'roy-48', label: 'Royal Tourbillon', dot: '#d4956a' }
];

const COMPLICATION_OPTIONS = [
  { key: 'astronomia', name: 'Astronomia Carousel', sub: '4-Arm Celestial & Gem' },
  { key: 'bugatti', name: 'Bugatti W16 Engine', sub: 'Animated Pistons' },
  { key: 'epicx', name: 'Epic X Skeleton', sub: 'Architectural X-Bridge' },
  { key: 'casino', name: 'Casino Roulette', sub: '37-Pocket Wheel' },
  { key: 'billionaire', name: 'Billionaire Joaillerie', sub: 'Full Baguette Set' },
  { key: 'fivetime', name: 'Five Time Zone', sub: '5 World Clocks' },
  { key: 'tourbillon', name: 'Flying Tourbillon', sub: 'Calibre K-01 Classic' }
];

const METAL_KEYS = [
  'roseGold',
  'yellowGold',
  'titanium',
  'forgedCarbon',
  'blackDLC',
  'platinum',
  'sapphireClear',
  'emeraldSapphire'
];

const BEZEL_OPTIONS = [
  { key: 'octagonal', name: 'Royal Octagonal', sub: '8 Hex Bolts' },
  { key: 'smooth', name: 'Mirror Classic', sub: '+$600 USD' },
  { key: 'fluted', name: 'Fluted Geneva', sub: '+$1,800 USD' },
  { key: 'tachymeter', name: 'Ceramic Tachymeter', sub: '+$2,400 USD' },
  { key: 'baguetteDiamond', name: 'Baguette Diamond', sub: '+$48,000 USD' },
  { key: 'baguetteRainbow', name: 'Rainbow Baguette', sub: '+$62,000 USD' },
  { key: 'baguetteRuby', name: 'Baguette Ruby', sub: '+$54,000 USD' },
  { key: 'baguetteEmerald', name: 'Baguette Emerald', sub: '+$58,000 USD' }
];

const DIAL_OPTIONS = [
  { key: 'black', label: 'Obsidian', dot: '#16181d' },
  { key: 'aventurine', label: 'Aventurine', dot: '#0a1633' },
  { key: 'navy', label: 'Royal Navy', dot: '#132d52' },
  { key: 'emerald', label: 'Emerald', dot: '#0f3d28' },
  { key: 'crimson', label: 'Ruby Crimson', dot: '#5c0d1b' },
  { key: 'silver', label: 'Ice Silver', dot: '#d8dfe8' },
  { key: 'champagne', label: 'Champagne', dot: '#8a6b2e' },
  { key: 'skeleton', label: 'Skeleton', dot: 'linear-gradient(135deg,#252932,#d4af37)' }
];

const HAND_OPTIONS = [
  { key: 'dauphine', name: 'Dauphine', sub: 'Two-Facet' },
  { key: 'sword', name: 'Sport Sword', sub: '+$400 USD' },
  { key: 'feuille', name: 'Feuille Leaf', sub: '+$650 USD' }
];

const STRAP_OPTIONS = [
  { key: 'leather', label: 'Cognac', dot: '#5c2c16' },
  { key: 'black', label: 'Noir', dot: '#15171c' },
  { key: 'blue', label: 'Navy', dot: '#132a52' },
  { key: 'green', label: 'Emerald', dot: '#0d3b25' },
  { key: 'red', label: 'Crimson', dot: '#630b1a' },
  { key: 'bracelet', label: 'Metal Link', dot: 'linear-gradient(135deg,#bcc6d2,#525b66)' },
  { key: 'rubber', label: 'FKM Sport', dot: '#1f2229' },
  { key: 'orange', label: 'Racing Orange', dot: '#d95114' }
];

const LUME_OPTIONS = [
  { hex: '#00f3c8', label: 'Electric Cyan' },
  { hex: '#39ff14', label: 'Swiss Emerald' },
  { hex: '#ffaa00', label: 'Vintage Amber' },
  { hex: '#e0f2fe', label: 'Glacier White' }
];

const CAM_PRESETS_3D = [
  { key: 'hero', label: '3/4 Hero' },
  { key: 'front', label: 'Front' },
  { key: 'profile', label: 'Profile' },
  { key: 'tourbillon', label: 'Tourbillon' },
  { key: 'caseback', label: 'Caseback' },
  { key: 'exploded', label: 'Exploded 3D' }
];

function formatElapsed(ms) {
  const totalSecs = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
  const secs = String(totalSecs % 60).padStart(2, '0');
  const hundredths = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
  return `${mins}:${secs}.${hundredths}`;
}

function resolveInitialConfig(presetId, metalOverride) {
  const preset = KRONOS_CATALOG.presets.find((p) => p.id === presetId) || KRONOS_CATALOG.presets[0];
  const validMetal = metalOverride && KRONOS_CATALOG.metals[metalOverride] ? metalOverride : preset.metal;
  return {
    activePresetId: preset.id,
    complication: preset.complication,
    metal: validMetal,
    bezel: preset.bezel,
    dial: preset.dial,
    handStyle: preset.handStyle,
    strap: preset.strap,
    accentColor: preset.accentColor,
    lume: preset.lume,
    lumeOn: false,
    view: 'front',
    zoomed: false,
    engraving: 'KRONOS • NO. 089'
  };
}

/**
 * Bespoke Timepiece Studio configurator page synchronizing 2D Photorealistic
 * Canvas and Three.js WebGL 360° 3D viewers across all complications and finishes.
 */
export function Studio() {
  const [searchParams] = useSearchParams();
  const presetParam = searchParams.get('preset');
  const metalParam = searchParams.get('metal');

  const [config, setConfig] = useState(() => resolveInitialConfig(presetParam, metalParam));
  const [mode, setMode] = useState('2d');
  const [hasActivated3D, setHasActivated3D] = useState(false);
  const [camPreset3D, setCamPreset3D] = useState('hero');
  const [isFlipping, setIsFlipping] = useState(false);
  const [allocationOpen, setAllocationOpen] = useState(false);

  const [chronoRunning, setChronoRunning] = useState(false);
  const [chronoDisplay, setChronoDisplay] = useState('00:00.00');
  const chronoStartRef = useRef(0);
  const chronoElapsedRef = useRef(0);

  const watch2DRef = useRef(null);
  const watch3DRef = useRef(null);

  useEffect(() => {
    if (!presetParam && !metalParam) return;
    setConfig((prev) => ({
      ...resolveInitialConfig(presetParam, metalParam),
      engraving: prev.engraving
    }));
  }, [presetParam, metalParam]);

  useEffect(() => {
    if (!chronoRunning) return undefined;
    const id = setInterval(() => {
      setChronoDisplay(formatElapsed(performance.now() - chronoStartRef.current));
    }, 40);
    return () => clearInterval(id);
  }, [chronoRunning]);

  const updateField = (key, value, soundFn = () => watchAudio.playWindingClick()) => {
    setConfig((prev) => ({ ...prev, [key]: value, activePresetId: null }));
    soundFn();
  };

  const loadPreset = (presetId) => {
    const p = KRONOS_CATALOG.presets.find((item) => item.id === presetId);
    if (!p) return;
    setConfig((prev) => ({
      ...prev,
      activePresetId: p.id,
      complication: p.complication,
      metal: p.metal,
      bezel: p.bezel,
      dial: p.dial,
      handStyle: p.handStyle,
      strap: p.strap,
      accentColor: p.accentColor,
      lume: p.lume
    }));
    watchAudio.playWindingClick();
  };

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    if (nextMode === '3d') {
      setHasActivated3D(true);
      setMode('3d');
      const targetPreset =
        config.view === 'caseback'
          ? 'caseback'
          : config.zoomed
            ? 'tourbillon'
            : camPreset3D === 'exploded'
              ? 'exploded'
              : 'hero';
      setCamPreset3D(targetPreset);
      requestAnimationFrame(() => watch3DRef.current?.resize());
    } else {
      setMode('2d');
    }
    watchAudio.playChime(nextMode === '3d' ? 680 : 540, 0.22);
  };

  const handleWebGLFallback = () => {
    alert('WebGL 3D is not available on this device; showing 2D Macro view.');
    setMode('2d');
  };

  const handleFlipView = () => {
    const nextView = config.view === 'front' ? 'caseback' : 'front';
    watchAudio.playExplodeSound(nextView === 'caseback');
    if (mode === '3d') {
      setConfig((prev) => ({ ...prev, view: nextView }));
      setCamPreset3D(nextView === 'caseback' ? 'caseback' : 'hero');
    } else {
      setIsFlipping(true);
      setTimeout(() => {
        setConfig((prev) => ({ ...prev, view: nextView }));
        setIsFlipping(false);
      }, 280);
    }
  };

  const handleMacroZoom = () => {
    const nextZoomed = !config.zoomed;
    setConfig((prev) => ({ ...prev, zoomed: nextZoomed }));
    if (hasActivated3D) {
      setCamPreset3D(nextZoomed ? 'tourbillon' : 'hero');
    }
    watchAudio.playChime(580, 0.2);
  };

  const handleToggleLume = () => {
    setConfig((prev) => ({ ...prev, lumeOn: !prev.lumeOn }));
    watchAudio.playChime(780, 0.25);
  };

  const handleCamPresetClick = (preset) => {
    setCamPreset3D(preset);
    if (preset === 'caseback') {
      setConfig((prev) => ({ ...prev, view: 'caseback' }));
    } else if (preset === 'front' || preset === 'hero') {
      setConfig((prev) => ({ ...prev, view: 'front' }));
    }
    watch3DRef.current?.setCameraPreset(preset);
    watchAudio.playChime(580, 0.2);
  };

  const handleChronoToggle = () => {
    if (!chronoRunning) {
      chronoStartRef.current = performance.now() - chronoElapsedRef.current;
      watch2DRef.current?.startChronograph();
      watch3DRef.current?.startChronograph();
      setChronoRunning(true);
    } else {
      chronoElapsedRef.current = performance.now() - chronoStartRef.current;
      watch2DRef.current?.stopChronograph();
      watch3DRef.current?.stopChronograph();
      setChronoRunning(false);
    }
    watchAudio.playWindingClick();
  };

  const handleChronoReset = () => {
    chronoElapsedRef.current = 0;
    watch2DRef.current?.resetChronograph();
    watch3DRef.current?.resetChronograph();
    setChronoRunning(false);
    setChronoDisplay('00:00.00');
    watchAudio.playWindingClick();
  };

  const totalPrice = KRONOS_CATALOG.formatPrice(KRONOS_CATALOG.calculatePrice(config));
  const compLabel = KRONOS_CATALOG.complications[config.complication]?.label || '';
  const metalLabel = KRONOS_CATALOG.metals[config.metal]?.label || '';
  const metalShort = KRONOS_CATALOG.metals[config.metal]?.short || '';
  const bezelLabel = KRONOS_CATALOG.bezels[config.bezel]?.label || '';
  const bezelShort = KRONOS_CATALOG.bezels[config.bezel]?.short || '';
  const dialLabel = KRONOS_CATALOG.dials[config.dial]?.label || '';
  const handLabel = KRONOS_CATALOG.handStyles[config.handStyle]?.label || '';
  const strapLabel = KRONOS_CATALOG.straps[config.strap]?.label || '';

  return (
    <>
      <main className="studio-layout">
        {/* LEFT STICKY VIEWER STAGE */}
        <section className={`studio-stage${config.lumeOn ? ' night-active' : ''}`} id="studio-stage">
          <div className="stage-header-bar">
            <div>
              <span id="stage-ref-badge" className="stage-ref-badge">
                {compLabel.toUpperCase()} · {metalShort.toUpperCase()}
              </span>
              <div
                id="stage-mode-hint"
                style={{
                  fontSize: '0.60rem',
                  color: 'var(--muted)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  marginTop: '0.2rem'
                }}
              >
                {mode === '3d'
                  ? 'Drag to Rotate 360° · 28,800 vph Live 3D'
                  : 'Live 28,800 vph Escapement · Macro View'}
              </div>
            </div>

            <ViewModeSwitcher mode={mode} onChange={handleModeChange} />
          </div>

          {/* 2D Photorealistic View */}
          <div className={`watch-flip-wrapper${mode === '3d' ? ' hidden' : ''}`} id="watch-flip-wrapper">
            <div className={`watch-flip-inner${isFlipping ? ' flipping' : ''}`} id="watch-flip-inner">
              <WatchCanvas2D
                ref={watch2DRef}
                id="studio-watch-canvas"
                size={540}
                paused={mode === '3d'}
                complication={config.complication}
                metal={config.metal}
                bezel={config.bezel}
                dial={config.dial}
                handStyle={config.handStyle}
                strap={config.strap}
                accentColor={config.accentColor}
                lume={config.lume}
                lumeOn={config.lumeOn}
                view={config.view}
                zoom={config.zoomed ? 1.85 : 1.0}
                zoomY={config.zoomed ? 0.34 : 0.0}
                engraving={config.engraving}
              />
            </div>
          </div>

          {/* 3D Interactive Orbit View */}
          {hasActivated3D && (
            <div className={`studio-3d-wrapper${mode !== '3d' ? ' hidden' : ''}`} id="studio-3d-wrapper">
              <WatchViewer3D
                ref={watch3DRef}
                paused={mode !== '3d'}
                complication={config.complication}
                metal={config.metal}
                bezel={config.bezel}
                dial={config.dial}
                handStyle={config.handStyle}
                strap={config.strap}
                accentColor={config.accentColor}
                lume={config.lume}
                lumeOn={config.lumeOn}
                engraving={config.engraving}
                cameraPreset={camPreset3D}
                onWebGLError={handleWebGLFallback}
                onWebGLLost={handleWebGLFallback}
              />
            </div>
          )}

          {/* 3D Camera Presets Bar */}
          {mode === '3d' && (
            <div id="stage-3d-presets" className="stage-3d-presets">
              {CAM_PRESETS_3D.map((cp) => (
                <button
                  key={cp.key}
                  type="button"
                  className={`preset-3d-btn${camPreset3D === cp.key ? ' active' : ''}`}
                  onClick={() => handleCamPresetClick(cp.key)}
                >
                  {cp.label}
                </button>
              ))}
              <button
                type="button"
                className="preset-3d-btn"
                id="btn-3d-zoom-in"
                title="Zoom In"
                onClick={() => watch3DRef.current?.zoomBy(-1.1)}
              >
                +
              </button>
              <button
                type="button"
                className="preset-3d-btn"
                id="btn-3d-zoom-out"
                title="Zoom Out"
                onClick={() => watch3DRef.current?.zoomBy(1.1)}
              >
                −
              </button>
            </div>
          )}

          <div className="stage-toolbar">
            <button
              id="btn-flip-view"
              type="button"
              className={`tool-btn${config.view === 'caseback' ? ' active' : ''}`}
              onClick={handleFlipView}
            >
              {config.view === 'caseback' ? 'View Front Dial' : 'Caseback Rotor'}
            </button>
            <button
              id="btn-macro-zoom"
              type="button"
              className={`tool-btn${config.zoomed ? ' active' : ''}`}
              onClick={handleMacroZoom}
            >
              Tourbillon Macro
            </button>
            <button
              id="btn-night-lume"
              type="button"
              className={`tool-btn${config.lumeOn ? ' active' : ''}`}
              onClick={handleToggleLume}
            >
              Night Lume
            </button>
          </div>
        </section>

        {/* RIGHT CONFIGURATION PANEL */}
        <section className="studio-controls">
          <div className="studio-title-block">
            <span className="section-tag" style={{ marginBottom: '0.4rem' }}>
              Atelier Sur Mesure
            </span>
            <h1>Bespoke Timepiece Studio</h1>
            <p>Load an iconic Jacob & Co.-inspired complication or customize every material in 2D Macro & 3D 360°.</p>
          </div>

          {/* Quick Base Reference */}
          <div className="control-block">
            <div className="control-label">
              <span>Signature Editions</span>
              <Link to="/collections" style={{ color: 'var(--gold)', fontSize: '0.62rem' }}>
                Browse All 50 →
              </Link>
            </div>
            <div className="swatch-list">
              {SIGNATURE_EDITIONS.map((ed) => (
                <button
                  key={ed.id}
                  type="button"
                  className={`swatch-pill${config.activePresetId === ed.id ? ' active' : ''}`}
                  onClick={() => loadPreset(ed.id)}
                >
                  <span className="swatch-dot" style={{ background: ed.dot }} />
                  {ed.label}
                </button>
              ))}
            </div>
          </div>

          {/* 01. Horological Complication */}
          <div className="control-block">
            <div className="control-label">
              <span>01 · Horological Complication</span>
              <span className="control-selected-name" id="label-complication">
                {compLabel}
              </span>
            </div>
            <div className="option-grid">
              {COMPLICATION_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`opt-btn${config.complication === opt.key ? ' active' : ''}`}
                  onClick={() => updateField('complication', opt.key)}
                >
                  <span className="opt-name">{opt.name}</span>
                  <span className="opt-sub">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 02. Case Metallurgy */}
          <div className="control-block">
            <div className="control-label">
              <span>02 · Case Metallurgy & Sapphire</span>
              <span className="control-selected-name" id="label-metal">
                {metalLabel}
              </span>
            </div>
            <div className="option-grid">
              {METAL_KEYS.map((key) => {
                const m = KRONOS_CATALOG.metals[key];
                const sub = m.price > 0 ? `+$${m.price.toLocaleString('en-US')} USD` : 'Included';
                return (
                  <button
                    key={key}
                    type="button"
                    className={`opt-btn${config.metal === key ? ' active' : ''}`}
                    onClick={() => updateField('metal', key)}
                  >
                    <span className="opt-name">{m.short}</span>
                    <span className="opt-sub">{sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 03. Bezel & Baguette Gems */}
          <div className="control-block">
            <div className="control-label">
              <span>03 · Bezel & Baguette Gems</span>
              <span className="control-selected-name" id="label-bezel">
                {bezelLabel}
              </span>
            </div>
            <div className="option-grid">
              {BEZEL_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`opt-btn${config.bezel === opt.key ? ' active' : ''}`}
                  onClick={() => updateField('bezel', opt.key)}
                >
                  <span className="opt-name">{opt.name}</span>
                  <span className="opt-sub">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 04. Dial Finish */}
          <div className="control-block">
            <div className="control-label">
              <span>04 · Dial Finish</span>
              <span className="control-selected-name" id="label-dial">
                {dialLabel}
              </span>
            </div>
            <div className="swatch-list">
              {DIAL_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`swatch-pill${config.dial === opt.key ? ' active' : ''}`}
                  onClick={() => updateField('dial', opt.key)}
                >
                  <span className="swatch-dot" style={{ background: opt.dot }} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 05. Hand Silhouette */}
          <div className="control-block">
            <div className="control-label">
              <span>05 · Hand Silhouette</span>
              <span className="control-selected-name" id="label-hand">
                {handLabel}
              </span>
            </div>
            <div className="option-grid option-grid-3">
              {HAND_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`opt-btn${config.handStyle === opt.key ? ' active' : ''}`}
                  onClick={() => updateField('handStyle', opt.key)}
                >
                  <span className="opt-name">{opt.name}</span>
                  <span className="opt-sub">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 06. Strap & Bracelet */}
          <div className="control-block">
            <div className="control-label">
              <span>06 · Strap & Bracelet</span>
              <span className="control-selected-name" id="label-strap">
                {strapLabel}
              </span>
            </div>
            <div className="swatch-list">
              {STRAP_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`swatch-pill${config.strap === opt.key ? ' active' : ''}`}
                  onClick={() => updateField('strap', opt.key)}
                >
                  <span className="swatch-dot" style={{ background: opt.dot }} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 07. Super-LumiNova */}
          <div className="control-block">
            <div className="control-label">
              <span>07 · Super-LumiNova Phosphor</span>
            </div>
            <div className="swatch-list">
              {LUME_OPTIONS.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  className={`swatch-pill${config.lume === opt.hex ? ' active' : ''}`}
                  onClick={() => updateField('lume', opt.hex, () => watchAudio.playChime(660, 0.2))}
                >
                  <span className="swatch-dot" style={{ background: opt.hex }} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chronograph Stop-Watch */}
          <div className="chrono-panel">
            <div>
              <span className="price-label">Live Chronograph Complication</span>
              <div id="chrono-display" className="chrono-readout">
                {chronoDisplay}
              </div>
            </div>
            <div className="chrono-actions">
              <button
                id="chrono-start"
                type="button"
                className={`btn-sm btn-sm-outline${chronoRunning ? ' active' : ''}`}
                style={chronoRunning ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={handleChronoToggle}
              >
                {chronoRunning ? 'PAUSE' : 'START'}
              </button>
              <button id="chrono-reset" type="button" className="btn-sm btn-sm-outline" onClick={handleChronoReset}>
                RESET
              </button>
            </div>
          </div>

          {/* 08. Engraving */}
          <div className="control-block">
            <label className="control-label" htmlFor="engraving-input">
              <span>08 · Caseback Engraving (Preview in Caseback View)</span>
            </label>
            <input
              type="text"
              id="engraving-input"
              className="form-input"
              maxLength={24}
              value={config.engraving}
              onChange={(e) => setConfig((prev) => ({ ...prev, engraving: e.target.value.toUpperCase() }))}
              placeholder="Enter custom inscription..."
            />
            <div style={{ fontSize: '0.7rem', color: 'var(--gold)', marginTop: '0.45rem', letterSpacing: '0.12em' }}>
              ENGRAVING PREVIEW: <span id="engraving-preview">{config.engraving || 'KRONOS • NO. 089'}</span>
            </div>
          </div>

          <div className="studio-summary">
            <div>
              <span className="price-label">Bespoke Atelier Estimate</span>
              <div id="studio-price-display" className="price-amount">
                {totalPrice}
              </div>
            </div>
            <button
              id="btn-open-allocation"
              type="button"
              className="btn-gold"
              onClick={() => setAllocationOpen(true)}
            >
              Request Allocation
            </button>
          </div>
        </section>
      </main>

      <AllocationModal
        isOpen={allocationOpen}
        price={totalPrice}
        specSummary={`${compLabel} · ${metalLabel} · ${bezelShort}`}
        onClose={() => setAllocationOpen(false)}
      />
    </>
  );
}

export default Studio;
