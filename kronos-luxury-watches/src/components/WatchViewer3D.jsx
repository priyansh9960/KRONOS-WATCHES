import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Watch3DViewer from '../engines/Watch3DViewer';

/**
 * React wrapper for the Three.js WebGL Watch3DViewer.
 * Isolates Three.js DOM mutations inside an empty host div sibling to avoid
 * React reconciliation conflicts, and exposes camera/chronograph controls.
 */
const WatchViewer3D = forwardRef(function WatchViewer3D(
  {
    complication = 'tourbillon',
    metal = 'roseGold',
    bezel = 'octagonal',
    dial = 'black',
    handStyle = 'dauphine',
    strap = 'leather',
    accentColor = '#d4af37',
    lume = '#00f3c8',
    lumeOn = false,
    engraving = 'KRONOS • NO. 089',
    cameraPreset = 'hero',
    paused = false,
    className = '',
    style,
    loadingLabel = 'Preparing 3D Calibre...',
    onWebGLLost,
    onWebGLError
  },
  ref
) {
  const hostRef = useRef(null);
  const viewerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);

  useImperativeHandle(
    ref,
    () => ({
      setCameraPreset: (preset) => viewerRef.current?.setCameraPreset(preset),
      setView: (nextView) => viewerRef.current?.setView(nextView),
      zoomBy: (delta) => viewerRef.current?.zoomBy(delta),
      startChronograph: () => viewerRef.current?.startChronograph(),
      stopChronograph: () => viewerRef.current?.stopChronograph(),
      resetChronograph: () => viewerRef.current?.resetChronograph(),
      resize: () => viewerRef.current?.resize()
    }),
    []
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    setIsLoading(true);
    let viewer = null;
    let cancelled = false;
    let loadTimer = null;

    const handleWebGLLost = () => {
      onWebGLLost?.();
    };
    host.addEventListener('kronos:webgllost', handleWebGLLost);

    try {
      viewer = new Watch3DViewer(host, {
        complication,
        metal,
        bezel,
        dial,
        handStyle,
        strap,
        accentColor,
        lume,
        lumeOn,
        engraving
      });
      viewerRef.current = viewer;

      if (cameraPreset && cameraPreset !== 'hero') {
        viewer.setCameraPreset(cameraPreset);
      }

      loadTimer = setTimeout(() => {
        if (!cancelled) setIsLoading(false);
      }, 180);
    } catch (err) {
      setIsLoading(false);
      onWebGLError?.(err);
    }

    let resizeObserver = null;
    if ('ResizeObserver' in window && viewer) {
      resizeObserver = new ResizeObserver(() => {
        viewer.resize();
      });
      resizeObserver.observe(host);
    }

    return () => {
      cancelled = true;
      if (loadTimer) clearTimeout(loadTimer);
      if (resizeObserver) resizeObserver.disconnect();
      host.removeEventListener('kronos:webgllost', handleWebGLLost);
      if (viewer) {
        viewer.dispose();
        if (viewerRef.current === viewer) {
          viewerRef.current = null;
        }
      }
    };
  }, []);

  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;
    v.setComplication(complication);
    v.setMetal(metal);
    v.setBezel(bezel);
    v.setDial(dial);
    v.setHandStyle(handStyle);
    v.setStrap(strap);
    v.setAccentColor(accentColor);
    v.setLume(lume);
    v.setLumeMode(lumeOn);
    v.setEngraving(engraving);
  }, [complication, metal, bezel, dial, handStyle, strap, accentColor, lume, lumeOn, engraving]);

  useEffect(() => {
    const v = viewerRef.current;
    if (!v || !cameraPreset) return;
    v.setCameraPreset(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    const v = viewerRef.current;
    if (!v) return;
    if (paused) {
      v.stop();
    } else if (!v._animFrame) {
      v._animate();
    }
  }, [paused]);

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      <div ref={hostRef} className="stage-3d-host" />
      {isLoading && (
        <div className="loading-3d-badge">
          <div className="loading-spinner" />
          <span>{loadingLabel}</span>
        </div>
      )}
    </div>
  );
});

export default WatchViewer3D;
