import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Shared Kronos Atelier footer with SPA route links.
 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <span className="footer-logo">KRONOS</span>
        <span className="footer-sub">HAUTE HORLOGERIE GENÈVE</span>
      </div>
      <div className="footer-links">
        <Link to="/">Maison</Link>
        <Link to="/collections">Collections</Link>
        <Link to="/configure">Atelier</Link>
        <Link to="/heritage">Heritage</Link>
      </div>
      <div className="footer-copy">
        © 2026 Kronos Atelier SA, Place du Lac, Genève. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
