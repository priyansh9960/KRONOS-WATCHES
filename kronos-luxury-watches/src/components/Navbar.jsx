import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { watchAudio } from '../engines/audio';

function formatGenevaTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Europe/Zurich',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

/**
 * Persistent top navigation bar with live Geneva CET clock, acoustic
 * escapement toggle, route-aware links, and mobile menu drawer.
 */
export function Navbar() {
  const { pathname } = useLocation();
  const [genevaTime, setGenevaTime] = useState(formatGenevaTime);
  const [soundActive, setSoundActive] = useState(() => !watchAudio.isMuted);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setGenevaTime(formatGenevaTime());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleSoundToggle = () => {
    const active = watchAudio.toggleMute();
    setSoundActive(active);
  };

  const isConfigurePage = pathname === '/configure';

  return (
    <header className="nav">
      <Link to="/" className="nav-brand">
        <svg className="nav-logo" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14" stroke="#d4af37" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="8" stroke="#d4af37" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="16" y1="4" x2="16" y2="11" stroke="#d4af37" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="16" y1="16" x2="21" y2="20" stroke="#d4af37" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="nav-name">KRONOS</span>
      </Link>

      <nav className={`nav-links${menuOpen ? ' open' : ''}`}>
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Maison
        </NavLink>
        <NavLink to="/collections" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Collections (50)
        </NavLink>
        <NavLink to="/configure" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Atelier
        </NavLink>
        <NavLink to="/heritage" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Heritage
        </NavLink>
      </nav>

      <div className="nav-right">
        <span id="geneva-clock" className="geneva-clock-pill">
          GENÈVE · {genevaTime}
        </span>
        <button
          id="nav-sound-toggle"
          type="button"
          className={`nav-sound-btn${soundActive ? ' active' : ''}`}
          aria-pressed={soundActive}
          title="Toggle 4Hz Mechanical Tick"
          onClick={handleSoundToggle}
        >
          <span>♪</span>{' '}
          <span className="sound-label">{soundActive ? '4Hz ON' : 'Sound'}</span>
        </button>
        <Link to={isConfigurePage ? '/collections' : '/configure'} className="nav-cta">
          {isConfigurePage ? 'View 50 Watches' : 'Bespoke Studio'}
        </Link>
        <button
          type="button"
          className="nav-mobile-btn"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          ☰
        </button>
      </div>
    </header>
  );
}

export default Navbar;
