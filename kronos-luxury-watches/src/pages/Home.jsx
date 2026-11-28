import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import KRONOS_CATALOG from '../data/catalog';
import watchAudio from '../engines/audio';
import { useScrollReveal } from '../hooks/useScrollReveal';
import ViewModeSwitcher from '../components/ViewModeSwitcher';
import WatchCanvas2D from '../components/WatchCanvas2D';
import WatchViewer3D from '../components/WatchViewer3D';
import '../styles/home.css';

const MARQUEE_ITEMS = [
  'ASTRONOMIA CELESTIAL',
  'BUGATTI CHIRON W16',
  'EPIC X SKELETON',
  'BILLIONAIRE BAGUETTE',
  'CASINO ROULETTE',
  'FIVE TIME ZONE',
  'CALIBRE K-01 TOURBILLON',
  '28,800 VPH SWISS MADE'
];

const FEATURED_IDS = ['astro-01', 'bugatti-11', 'bill-31'];

const TEASER_SWATCHES = [
  { metal: 'roseGold', color: 'linear-gradient(135deg, #f4cbb0, #a8643e)', title: '18K Rose Gold' },
  { metal: 'platinum', color: 'linear-gradient(135deg, #ffffff, #96a4b3)', title: 'Platinum 950' },
  { metal: 'sapphireClear', color: 'linear-gradient(135deg, #e0f2fe, #6ba3d6)', title: 'Sapphire Crystal' },
  { metal: 'emeraldSapphire', color: 'linear-gradient(135deg, #6ee7b7, #065f46)', title: 'Emerald Sapphire' },
  { metal: 'forgedCarbon', color: 'linear-gradient(135deg, #4b5563, #111827)', title: 'Forged Carbon' }
];

const PILLARS = [
  {
    num: '01',
    title: 'Haute Joaillerie',
    desc: 'Invisible-set baguette white diamonds, Colombian emeralds, and pigeon-blood rubies hand-cut across bezel and lugs.'
  },
  {
    num: '02',
    title: '28,800 vph Precision',
    desc: '60-second flying tourbillons, W16 sapphire engine blocks, and celestial carousels driven by authentic 4Hz balance wheels.'
  },
  {
    num: '03',
    title: 'Sapphire & Forged Carbon',
    desc: 'Machined monobloc synthetic corundum crystal cases and aerospace forged carbon composites milled to micron tolerances.'
  },
  {
    num: '04',
    title: 'Atelier Sur Mesure',
    desc: 'Commission bespoke combinations across metallurgy, dials, bezels, and hand-engraved exhibition casebacks in real time.'
  }
];

/**
 * Maison Home page featuring live Astronomia 2D/3D hero viewer, marquees,
 * signature icons grid, interactive metallurgy teaser, and Maison pillars.
 */
export function Home() {
  useScrollReveal('home');

  const [heroMode, setHeroMode] = useState('2d');
  const [teaserMetal, setTeaserMetal] = useState('roseGold');

  const heroWatch = KRONOS_CATALOG.presets[0];
  const featuredWatches = FEATURED_IDS
    .map((id) => KRONOS_CATALOG.presets.find((p) => p.id === id))
    .filter(Boolean);

  const handleHeroModeChange = (nextMode) => {
    setHeroMode(nextMode);
    watchAudio.playChime(nextMode === '3d' ? 680 : 540, 0.22);
  };

  const handleWebGLFallback = () => {
    alert('WebGL 3D is unavailable on this browser; showing 2D Macro view.');
    setHeroMode('2d');
  };

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">Haute Horlogerie Genève · 50 Limited Editions</span>
          <h1 className="hero-title">
            Sculpting <em>Time</em> Into Eternal Art
          </h1>
          <p className="hero-desc">
            Born on Place du Lac in 1887, Kronos Atelier fuses high complications, celestial carousels, and
            baguette joaillerie into living mechanical sculptures. Inspect every creation in macro 2D or interactive 360° 3D.
          </p>

          <div className="hero-actions">
            <Link to="/collections" className="btn-gold">
              Explore 50 Editions
            </Link>
            <Link to="/configure" className="btn-ghost">
              Enter Bespoke Studio
            </Link>
          </div>

          <div className="hero-specs">
            <div className="spec">
              <span className="spec-val">28,800 vph</span>
              <span className="spec-key">4Hz Escapement</span>
            </div>
            <div className="spec-div" />
            <div className="spec">
              <span className="spec-val">50 Models</span>
              <span className="spec-key">7 Complications</span>
            </div>
            <div className="spec-div" />
            <div className="spec">
              <span className="spec-val">72 Hrs</span>
              <span className="spec-key">Power Reserve</span>
            </div>
          </div>
        </div>

        <div className="hero-bg">
          <div className="hero-bg-gradient" />
          <div className="hero-watch-stage">
            {heroMode === '2d' ? (
              <WatchCanvas2D
                className="hero-watch-canvas"
                size={480}
                complication={heroWatch.complication}
                metal={heroWatch.metal}
                bezel={heroWatch.bezel}
                dial={heroWatch.dial}
                handStyle={heroWatch.handStyle}
                strap={heroWatch.strap}
                accentColor={heroWatch.accentColor}
                lume={heroWatch.lume}
              />
            ) : (
              <div className="hero-3d-box">
                <WatchViewer3D
                  complication={heroWatch.complication}
                  metal={heroWatch.metal}
                  bezel={heroWatch.bezel}
                  dial={heroWatch.dial}
                  handStyle={heroWatch.handStyle}
                  strap={heroWatch.strap}
                  accentColor={heroWatch.accentColor}
                  lume={heroWatch.lume}
                  cameraPreset="hero"
                  onWebGLError={handleWebGLFallback}
                  onWebGLLost={handleWebGLFallback}
                />
              </div>
            )}

            <div className="hero-stage-controls">
              <ViewModeSwitcher mode={heroMode} onChange={handleHeroModeChange} />
              <span className="hero-stage-caption">
                {heroMode === '3d'
                  ? 'Drag to Orbit 360° · Astronomia Celestial 3D'
                  : 'Astronomia Celestial · Live Macro Render'}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-scroll-hint">
          <div className="scroll-line" />
          <span>Scroll To Discover</span>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <React.Fragment key={idx}>
              <span>{item}</span>
              <span className="dot">◆</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* FEATURED COLLECTIONS */}
      <section className="featured" data-reveal>
        <div className="featured-header">
          <span className="section-tag">Signature Architectures</span>
          <h2 className="section-title">Icons of High Complexity</h2>
        </div>

        <div className="featured-grid">
          {featuredWatches.map((item) => (
            <Link key={item.id} to={`/configure?preset=${item.id}`} className="feat-card">
              <div className="feat-watch-wrap">
                <WatchCanvas2D
                  className="feat-canvas"
                  size={300}
                  interactive={false}
                  complication={item.complication}
                  metal={item.metal}
                  bezel={item.bezel}
                  dial={item.dial}
                  handStyle={item.handStyle}
                  strap={item.strap}
                  accentColor={item.accentColor}
                  lume={item.lume}
                />
              </div>
              <div className="feat-info">
                <span className="feat-tag">
                  {item.ref} · {item.categoryLabel}
                </span>
                <h3 className="feat-name">{item.name}</h3>
                <p className="feat-ref">
                  {KRONOS_CATALOG.metals[item.metal]?.short} · {KRONOS_CATALOG.bezels[item.bezel]?.short}
                </p>
                <div className="feat-price">
                  {KRONOS_CATALOG.formatPrice(KRONOS_CATALOG.calculatePrice(item))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CONFIGURATOR TEASER */}
      <section className="config-teaser" data-reveal>
        <div>
          <span className="section-tag">Atelier Sur Mesure</span>
          <h2 className="section-title">Commission Your Own Calibre</h2>
          <p className="config-teaser-desc">
            Select from 8 case metals — including monobloc Clear Sapphire and Emerald Sapphire — pair with baguette
            diamond or rainbow bezels, and engrave your personal serial on the exhibition caseback.
          </p>

          <div className="teaser-controls" style={{ marginBottom: '2rem' }}>
            {TEASER_SWATCHES.map((sw) => (
              <button
                key={sw.metal}
                type="button"
                className={`teaser-swatch${teaserMetal === sw.metal ? ' active' : ''}`}
                style={{ background: sw.color }}
                title={sw.title}
                aria-label={sw.title}
                onClick={() => {
                  setTeaserMetal(sw.metal);
                  watchAudio.playWindingClick();
                }}
              />
            ))}
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--gold)', marginLeft: '0.5rem', textTransform: 'uppercase' }}>
              {KRONOS_CATALOG.metals[teaserMetal]?.short}
            </span>
          </div>

          <Link to={`/configure?preset=roy-48&metal=${teaserMetal}`} className="btn-gold">
            Open Bespoke Studio →
          </Link>
        </div>

        <div className="config-teaser-preview">
          <WatchCanvas2D
            size={360}
            complication="tourbillon"
            metal={teaserMetal}
            bezel="octagonal"
            dial="skeleton"
            handStyle="dauphine"
            strap="leather"
            accentColor="#d4af37"
          />
          <span className="hero-stage-caption">
            Interactive Case Metallurgy · Move Cursor To Inspect Light Reflections
          </span>
        </div>
      </section>

      {/* PILLARS */}
      <section className="pillars" data-reveal>
        <div className="pillars-grid">
          {PILLARS.map((pillar) => (
            <div key={pillar.num} className="pillar">
              <div className="pillar-num">{pillar.num}</div>
              <h3 className="pillar-title">{pillar.title}</h3>
              <p className="pillar-desc">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
