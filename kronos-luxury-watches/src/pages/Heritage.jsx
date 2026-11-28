import React, { useState } from 'react';
import watchAudio from '../engines/audio';
import { useScrollReveal } from '../hooks/useScrollReveal';
import WatchCanvas2D from '../components/WatchCanvas2D';
import '../styles/about.css';

const CALIBRE_HOTSPOTS = [
  {
    id: 'tourbillon',
    idx: '01',
    viewMode: 'tourbillon',
    title: '60-Second Flying Tourbillon',
    desc: 'Titanium 3-arm carriage completing one full revolution every 60 seconds, oscillating at 28,800 vibrations/hour (4 Hz) with a blued Breguet hairspring.'
  },
  {
    id: 'skeleton',
    idx: '02',
    viewMode: 'skeleton',
    title: 'Twin Barrels & Golden Gear Train',
    desc: 'Series-coupled mainspring barrels deliver constant torque across 72 hours, driving circular-perlage bridges and 33 synthetic ruby jewel bearings.'
  },
  {
    id: 'caseback',
    idx: '03',
    viewMode: 'caseback',
    title: '22K Gold Oscillating Rotor',
    desc: 'Openworked solid gold weight mounted on ceramic ball bearings over Côtes de Genève striped bridges, capturing kinetic energy from wrist motion.'
  },
  {
    id: 'bezel',
    idx: '04',
    viewMode: 'skeleton',
    title: 'Anglage & Satin Brushing',
    desc: 'Hand-beveled 45-degree specular chamfers paired with directional satin-brushed flanks and anti-reflective domed sapphire crystal.'
  }
];

const MILESTONES = [
  {
    year: '1887',
    title: 'The Geneva Workshop',
    desc: 'Master horologist Henri Kronos opens his precision escapement atelier at Place du Lac, dedicating his craft to pocket chronometers.'
  },
  {
    year: '1924',
    title: 'Observatory Prize',
    desc: 'Awarded First Class Chronometer Honors at the Geneva Observatory trials for temperature-compensated hairspring engineering.'
  },
  {
    year: '1972',
    title: 'Octagonal Architecture',
    desc: 'Introduction of the signature 8-bolt octagonal bezel and integrated bracelet silhouette — merging sport resilience with haute dress refinement.'
  },
  {
    year: '2026',
    title: 'Calibre K-01 Tourbillon',
    desc: 'Launch of the Bespoke Atelier platform allowing patrons to commission custom metallurgy, dials, and hand-engraved exhibition backs.'
  }
];

/**
 * Heritage & Movement Anatomy page featuring an interactive Calibre K-01
 * mechanical inspector and the Kronos Maison chronicle timeline.
 */
export function Heritage() {
  useScrollReveal('heritage');

  const [calView, setCalView] = useState('skeleton');
  const [activeHotspot, setActiveHotspot] = useState('tourbillon');

  const selectView = (nextView, hotspotId) => {
    setCalView(nextView);
    if (hotspotId) {
      setActiveHotspot(hotspotId);
    }
    watchAudio.playChime(620, 0.2);
  };

  return (
    <main>
      {/* HERITAGE HERO */}
      <section className="about-hero">
        <span className="section-tag">Maison Fondée en 1887 · Genève</span>
        <h1 className="section-title">The Architecture of Eternity</h1>
        <p className="about-lead">
          For nearly fourteen decades on the banks of Lake Geneva, Kronos Atelier has pursued one singular obsession:
          mechanical precision sculpted into enduring wearable art. Each Calibre K-01 comprises 188 hand-finished
          components requiring more than 320 hours of master assembly.
        </p>
      </section>

      {/* INTERACTIVE CALIBRE K-01 INSPECTOR */}
      <section className="calibre-showcase" data-reveal>
        <div className="calibre-stage">
          <WatchCanvas2D
            id="calibre-canvas"
            size={460}
            metal="roseGold"
            bezel="octagonal"
            dial="skeleton"
            handStyle="dauphine"
            strap="leather"
            view={calView === 'caseback' ? 'caseback' : 'front'}
            zoom={calView === 'tourbillon' ? 1.85 : 1.0}
            zoomY={calView === 'tourbillon' ? 0.34 : 0}
          />
          <div className="calibre-stage-btns">
            <button
              type="button"
              className={`btn-sm btn-sm-outline${calView === 'skeleton' ? ' active' : ''}`}
              style={calView === 'skeleton' ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={() => selectView('skeleton', 'skeleton')}
            >
              Openworked Dial
            </button>
            <button
              type="button"
              className={`btn-sm btn-sm-outline${calView === 'tourbillon' ? ' active' : ''}`}
              style={calView === 'tourbillon' ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={() => selectView('tourbillon', 'tourbillon')}
            >
              Tourbillon Macro
            </button>
            <button
              type="button"
              className={`btn-sm btn-sm-outline${calView === 'caseback' ? ' active' : ''}`}
              style={calView === 'caseback' ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
              onClick={() => selectView('caseback', 'caseback')}
            >
              22K Gold Rotor
            </button>
          </div>
        </div>

        <div>
          <span className="section-tag">Calibre K-01 Anatomy</span>
          <h2 className="section-title" style={{ fontSize: '2.3rem' }}>
            188 Parts In Harmonic Motion
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.8 }}>
            Click any complication below to inspect its living mechanical behavior in the viewport:
          </p>

          <div className="hotspot-list">
            {CALIBRE_HOTSPOTS.map((hs) => (
              <div
                key={hs.id}
                role="button"
                tabIndex={0}
                className={`hotspot-item${activeHotspot === hs.id ? ' active' : ''}`}
                onClick={() => selectView(hs.viewMode, hs.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectView(hs.viewMode, hs.id);
                  }
                }}
              >
                <span className="hotspot-idx">{hs.idx}</span>
                <div>
                  <h4>{hs.title}</h4>
                  <p>{hs.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MAISON TIMELINE */}
      <section className="timeline-section" data-reveal>
        <div style={{ textAlign: 'center', maxWidth: '620px', margin: '0 auto' }}>
          <span className="section-tag">Chronicle</span>
          <h2 className="section-title">Milestones in Horology</h2>
        </div>

        <div className="timeline-grid">
          {MILESTONES.map((m) => (
            <div key={m.year} className="timeline-card">
              <div className="timeline-year">{m.year}</div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Heritage;
