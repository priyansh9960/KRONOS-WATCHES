import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import KRONOS_CATALOG from '../data/catalog';
import watchAudio from '../engines/audio';
import ViewModeSwitcher from './ViewModeSwitcher';
import WatchCanvas2D from './WatchCanvas2D';
import WatchViewer3D from './WatchViewer3D';

/**
 * Modal for inspecting any catalog timepiece in live 2D Macro or 360° 3D,
 * with Caseback Rotor, Night Lume, and Exploded 3D layer controls.
 */
export function QuickViewModal({ isOpen, item, initialMode = '2d', onClose }) {
  const [mode, setMode] = useState(initialMode);
  const [isBack, setIsBack] = useState(false);
  const [lumeOn, setLumeOn] = useState(false);
  const [exploded, setExploded] = useState(false);

  useEffect(() => {
    if (!isOpen || !item) return;
    setMode(initialMode);
    setIsBack(false);
    setLumeOn(false);
    setExploded(false);
    watchAudio.playChime(700, 0.25);
  }, [isOpen, item, initialMode]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const cameraPreset = exploded ? 'exploded' : isBack ? 'caseback' : 'hero';
  const formattedPrice = KRONOS_CATALOG.formatPrice(KRONOS_CATALOG.calculatePrice(item));

  const handleWebGLFallback = () => {
    alert('WebGL is unavailable on this browser; showing 2D Macro view.');
    setMode('2d');
  };

  const handleToggleBack = () => {
    setExploded(false);
    setIsBack((prev) => !prev);
  };

  return (
    <div
      id="quick-view-modal"
      className="modal-overlay open"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card qv-card">
        <button id="qv-close" type="button" className="modal-close" aria-label="Close" onClick={onClose}>
          ✕
        </button>

        <div className="qv-stage">
          <ViewModeSwitcher mode={mode} onChange={setMode} />

          {mode === '2d' ? (
            <WatchCanvas2D
              id="qv-canvas"
              size={380}
              complication={item.complication}
              metal={item.metal}
              bezel={item.bezel}
              dial={item.dial}
              handStyle={item.handStyle}
              strap={item.strap}
              accentColor={item.accentColor}
              lume={item.lume}
              lumeOn={lumeOn}
              view={isBack ? 'caseback' : 'front'}
            />
          ) : (
            <div style={{ width: '380px', maxWidth: '100%', height: '380px' }}>
              <WatchViewer3D
                complication={item.complication}
                metal={item.metal}
                bezel={item.bezel}
                dial={item.dial}
                handStyle={item.handStyle}
                strap={item.strap}
                accentColor={item.accentColor}
                lume={item.lume}
                lumeOn={lumeOn}
                cameraPreset={cameraPreset}
                onWebGLError={handleWebGLFallback}
                onWebGLLost={handleWebGLFallback}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
            <button
              id="qv-toggle-back"
              type="button"
              className={`btn-sm btn-sm-outline${isBack ? ' active' : ''}`}
              style={isBack ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={handleToggleBack}
            >
              {isBack ? 'Front Dial' : 'Caseback View'}
            </button>
            <button
              id="qv-toggle-lume"
              type="button"
              className={`btn-sm btn-sm-outline${lumeOn ? ' active' : ''}`}
              style={lumeOn ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={() => setLumeOn((prev) => !prev)}
            >
              Night Lume
            </button>
            {mode === '3d' && (
              <button
                id="qv-toggle-exploded"
                type="button"
                className={`btn-sm btn-sm-outline${exploded ? ' active' : ''}`}
                style={exploded ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => setExploded((prev) => !prev)}
              >
                Exploded 3D
              </button>
            )}
          </div>
        </div>

        <div>
          <span id="qv-cat" className="section-tag" style={{ marginBottom: '0.4rem' }}>
            {item.categoryLabel}
          </span>
          <h2 id="qv-title" className="section-title" style={{ fontSize: '1.85rem', marginBottom: '0.4rem' }}>
            {item.name}
          </h2>
          <p id="qv-ref" style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: 'var(--gold)', marginBottom: '1rem' }}>
            {item.ref}
          </p>
          <p id="qv-desc" style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.75 }}>
            {item.desc}
          </p>

          <div className="qv-specs-list">
            <div className="qv-spec-item">
              <span>Case Diameter</span>
              <strong id="qv-diam">{item.diameter}</strong>
            </div>
            <div className="qv-spec-item">
              <span>Profile Thickness</span>
              <strong id="qv-thick">{item.thickness}</strong>
            </div>
            <div className="qv-spec-item">
              <span>Power Reserve</span>
              <strong id="qv-res">{item.reserve}</strong>
            </div>
            <div className="qv-spec-item">
              <span>Water Resistance</span>
              <strong id="qv-water">{item.water}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <span className="price-label">Atelier Price</span>
              <div id="qv-price" className="price-amount" style={{ fontSize: '1.4rem' }}>
                {formattedPrice}
              </div>
            </div>
            <Link to={`/configure?preset=${item.id}`} className="btn-gold" onClick={onClose}>
              Customize →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickViewModal;
