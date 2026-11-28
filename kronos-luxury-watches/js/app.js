/**
 * KRONOS ATELIER — Shared UI Coordinator
 * Handles Geneva CET clock, scroll-reveal observer, and acoustic controls.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Live Geneva Clock Pill
  const clockEl = document.getElementById('geneva-clock');
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const formatted = now.toLocaleTimeString('en-GB', {
      timeZone: 'Europe/Zurich',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    clockEl.textContent = `GENÈVE · ${formatted}`;
  }
  if (clockEl) {
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 2. Scroll Reveal Observer
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('revealed'));
  }

  // 3. Global Acoustics Toggle in Nav (if present)
  const navSoundBtn = document.getElementById('nav-sound-toggle');
  if (navSoundBtn && window.watchAudio) {
    navSoundBtn.addEventListener('click', () => {
      const active = window.watchAudio.toggleMute();
      navSoundBtn.classList.toggle('active', active);
      navSoundBtn.setAttribute('aria-pressed', String(active));
      const label = navSoundBtn.querySelector('.sound-label');
      if (label) label.textContent = active ? '4Hz ON' : 'Sound';
    });
  }
});
