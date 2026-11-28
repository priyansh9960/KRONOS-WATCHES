import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import WatchRenderer from '../engines/WatchRenderer';

/**
 * React wrapper for the imperative 2D Photorealistic Canvas WatchRenderer.
 * Manages lifecycle, property synchronization, pause/resume state, and exposes
 * chronograph imperative handles.
 */
const WatchCanvas2D = forwardRef(function WatchCanvas2D(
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
    view = 'front',
    engraving = 'KRONOS • NO. 089',
    zoom = 1.0,
    zoomY = 0.0,
    size = 480,
    interactive = true,
    paused = false,
    id,
    className = '',
    style,
    onClick
  },
  ref
) {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      startChronograph: () => rendererRef.current?.startChronograph(),
      stopChronograph: () => rendererRef.current?.stopChronograph(),
      resetChronograph: () => rendererRef.current?.resetChronograph(),
      getChrono: () => rendererRef.current?.chrono || { running: false, startTime: 0, elapsed: 0 },
      start: () => rendererRef.current?.start(),
      stop: () => rendererRef.current?.stop()
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const renderer = new WatchRenderer(canvas, {
      size,
      complication,
      metal,
      bezel,
      dial,
      handStyle,
      strap,
      accentColor,
      lume,
      lumeOn,
      view,
      engraving,
      zoom,
      zoomY,
      interactive
    });
    rendererRef.current = renderer;

    if (paused) {
      renderer.stop();
    }

    return () => {
      renderer.destroy();
      if (rendererRef.current === renderer) {
        rendererRef.current = null;
      }
    };
  }, [size, interactive]);

  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    r.setComplication(complication);
    r.setMetal(metal);
    r.setBezel(bezel);
    r.setDial(dial);
    r.setHandStyle(handStyle);
    r.setStrap(strap);
    r.setAccentColor(accentColor);
    r.setLume(lume);
    r.setLumeMode(lumeOn);
    r.setView(view);
    r.setEngraving(engraving);
    r.setZoom(zoom, zoomY);
    if (paused) {
      r.draw();
    }
  }, [
    complication,
    metal,
    bezel,
    dial,
    handStyle,
    strap,
    accentColor,
    lume,
    lumeOn,
    view,
    engraving,
    zoom,
    zoomY,
    paused
  ]);

  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    if (paused) {
      r.stop();
    } else {
      r.start();
    }
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      id={id}
      width={size}
      height={size}
      className={className}
      style={style}
      onClick={onClick}
    />
  );
});

export default WatchCanvas2D;
