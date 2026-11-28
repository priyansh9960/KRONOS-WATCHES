import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import KRONOS_CATALOG from '../data/catalog';
import watchAudio from '../engines/audio';
import WatchCanvas2D from '../components/WatchCanvas2D';
import QuickViewModal from '../components/QuickViewModal';
import '../styles/collections.css';

const FILTER_OPTIONS = [
  { key: 'all', label: 'All 50' },
  { key: 'astronomia', label: 'Astronomia (10)' },
  { key: 'bugatti', label: 'Bugatti Chiron (10)' },
  { key: 'epicx', label: 'Epic X (10)' },
  { key: 'billionaire', label: 'Billionaire (8)' },
  { key: 'casino', label: 'Casino Roulette (4)' },
  { key: 'fivetime', label: 'Five Time Zone (4)' },
  { key: 'tourbillon', label: 'Royal Tourbillon (4)' }
];

/**
 * 50-Piece Haute Horlogerie Catalog page with complication filtering,
 * search, live 2D watch canvases, and 2D/3D Quick View modal.
 */
export function Collections() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickView, setQuickView] = useState({ isOpen: false, item: null, mode: '2d' });

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KRONOS_CATALOG.presets.filter((p) => {
      const matchCat = activeFilter === 'all' || p.category === activeFilter;
      if (!matchCat) return false;
      if (!q) return true;

      const metalLabel = KRONOS_CATALOG.metals[p.metal]?.label.toLowerCase() || '';
      const bezelLabel = KRONOS_CATALOG.bezels[p.bezel]?.label.toLowerCase() || '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.metal.toLowerCase().includes(q) ||
        p.bezel.toLowerCase().includes(q) ||
        metalLabel.includes(q) ||
        bezelLabel.includes(q)
      );
    });
  }, [activeFilter, searchQuery]);

  const handleFilterClick = (key) => {
    setActiveFilter(key);
    watchAudio.playChime(600, 0.2);
  };

  const openInspect = (item, mode) => {
    setQuickView({ isOpen: true, item, mode });
  };

  return (
    <>
      <section className="collections-hero">
        <span className="section-tag">High Complication & Haute Joaillerie Catalogue</span>
        <h1 className="section-title">50 Iconic Editions</h1>
        <p className="collections-sub">
          Explore 50 live-ticking timepieces across Astronomia Celestial Carousels, Bugatti W16 Engines, Epic X
          Skeletons, Billionaire Baguettes, and Working Casino Roulette Wheels — inspect any piece in 2D Macro or
          interactive 360° 3D.
        </p>

        <div style={{ maxWidth: '440px', margin: '0 auto 1.6rem' }}>
          <input
            id="catalog-search"
            type="search"
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 50 watches (e.g., Astronomia, Chiron, Baguette, Sapphire...)"
          />
        </div>

        <div className="filter-bar" id="filter-bar">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              className={`filter-btn${activeFilter === opt.key ? ' active' : ''}`}
              onClick={() => handleFilterClick(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div
          id="catalog-count"
          style={{
            marginTop: '1rem',
            fontSize: '0.68rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--gold)'
          }}
        >
          Showing {filteredItems.length} of {KRONOS_CATALOG.presets.length} Timepieces
        </div>
      </section>

      <main className="catalog-section">
        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--muted)' }}>
            <p style={{ marginBottom: '1.2rem', fontSize: '0.95rem' }}>
              No timepieces match &ldquo;{searchQuery}&rdquo; in this category.
            </p>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
            >
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid" id="catalog-grid">
            {filteredItems.map((item) => (
              <article key={item.id} className="watch-card" id={item.id}>
                <div className="watch-card-stage">
                  <WatchCanvas2D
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
                <div className="watch-card-meta">
                  <span className="watch-card-cat">
                    {item.ref} · {item.categoryLabel}
                  </span>
                  <h3 className="watch-card-title">{item.name}</h3>
                  <p className="watch-card-spec">
                    {KRONOS_CATALOG.metals[item.metal]?.short} · {KRONOS_CATALOG.bezels[item.bezel]?.short}
                  </p>
                  <div className="watch-card-bottom">
                    <span className="watch-card-price">
                      {KRONOS_CATALOG.formatPrice(KRONOS_CATALOG.calculatePrice(item))}
                    </span>
                    <div className="watch-card-actions">
                      <button
                        type="button"
                        className="btn-sm btn-sm-outline"
                        onClick={() => openInspect(item, '2d')}
                      >
                        2D
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-sm-outline"
                        onClick={() => openInspect(item, '3d')}
                      >
                        3D
                      </button>
                      <Link to={`/configure?preset=${item.id}`} className="btn-sm btn-sm-gold">
                        Studio
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <QuickViewModal
        isOpen={quickView.isOpen}
        item={quickView.item}
        initialMode={quickView.mode}
        onClose={() => setQuickView((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export default Collections;
