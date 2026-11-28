import React from 'react';

/**
 * Controlled toggle pill switching between 2D Macro Canvas and 3D 360° WebGL views.
 */
export function ViewModeSwitcher({ mode, onChange, className = '' }) {
  return (
    <div className={`view-mode-switch ${className}`.trim()} role="tablist" aria-label="Viewer Dimension">
      <button
        type="button"
        role="tab"
        aria-selected={mode === '2d'}
        className={`mode-switch-btn${mode === '2d' ? ' active' : ''}`}
        onClick={() => onChange('2d')}
      >
        2D Macro
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === '3d'}
        className={`mode-switch-btn${mode === '3d' ? ' active' : ''}`}
        onClick={() => onChange('3d')}
      >
        3D 360°
      </button>
    </div>
  );
}

export default ViewModeSwitcher;
