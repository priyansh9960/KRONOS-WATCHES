import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Collections from './pages/Collections';
import Studio from './pages/Studio';
import Heritage from './pages/Heritage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

/**
 * Root application layout and client-side routes for the four Atelier pages.
 */
export function App() {
  const { pathname } = useLocation();
  const hideFooter = pathname === '/configure';

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/configure" element={<Studio />} />
        <Route path="/heritage" element={<Heritage />} />

        {/* Legacy HTML path redirects */}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/collections.html" element={<Navigate to="/collections" replace />} />
        <Route path="/configure.html" element={<Navigate to="/configure" replace />} />
        <Route path="/about.html" element={<Navigate to="/heritage" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}

export default App;
