/**
 * Kronos Horology Main Coordinator
 * Manages scrollytelling transitions, annotation hotspots, VIP acquisition suite,
 * live world clock, and luxury micro-interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ensure Three.js is loaded
  if (typeof THREE === 'undefined') {
    console.error('Three.js is not loaded.');
    return;
  }

  // 1. Initialize Scene & Configurator
  const sceneManager = new WatchSceneManager('watch-canvas-container');
  const configurator = new WatchConfigurator(sceneManager);

  window.kronosApp = {
    sceneManager,
    configurator
  };

  // 2. World Time Header Display (Geneva Horology Standard Time)
  const clockEl = document.getElementById('geneva-clock');
  function updateWorldClock() {
    if (!clockEl) return;
    const now = new Date();
    // Format in Geneva CET/CEST format
    const timeStr = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    clockEl.textContent = `GENÈVE: ${timeStr} CET`;
  }
  updateWorldClock();
  setInterval(updateWorldClock, 1000);

  // 3. Scrollytelling Section Triggers
  const sections = document.querySelectorAll('section[data-scene-mode]');
  const observerOptions = {
    threshold: 0.4
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const mode = entry.target.getAttribute('data-scene-mode');
        if (mode) {
          sceneManager.setCameraPreset(mode);

          // Update active navigation item
          const targetId = entry.target.id;
          document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${targetId}`);
          });
        }
      }
    });
  }, observerOptions);

  sections.forEach(sec => sectionObserver.observe(sec));

  // 4. Hotspot Annotation Pins
  const hotspots = document.querySelectorAll('.hotspot-pin');
  hotspots.forEach(pin => {
    pin.addEventListener('click', (e) => {
      const targetPart = pin.getAttribute('data-focus');
      const infoBox = document.getElementById('hotspot-details-box');

      const details = {
        tourbillon: {
          title: '60-Second Flying Tourbillon',
          desc: 'Defies gravitational pull with a 3-armed grade 5 titanium cage rotating at precisely 1 RPM. Features 33 synthetic ruby jewel bearings.',
          preset: 'movement'
        },
        bezel: {
          title: 'Octagonal Bezel & Hex Screws',
          desc: 'Hand-finished brushed facets paired with 8 functional mirror-polished titanium screws countersunk flush into the case.',
          preset: 'hero'
        },
        crystal: {
          title: 'Anti-Reflective Sapphire Dome',
          desc: 'Scratch-resistant synthetic corundum crystal with dual-sided anti-reflective multi-coating delivering 99.4% optical clarity.',
          preset: 'profile'
        },
        rotor: {
          title: '22K Gold Oscillating Rotor',
          desc: 'Weighted tungsten perimeter with hand-engraved Côtes de Genève stripes, capturing kinetic energy from daily wrist movement.',
          preset: 'caseback'
        }
      };

      if (details[targetPart]) {
        sceneManager.setCameraPreset(details[targetPart].preset);
        if (infoBox) {
          infoBox.querySelector('.hotspot-title').textContent = details[targetPart].title;
          infoBox.querySelector('.hotspot-desc').textContent = details[targetPart].desc;
          infoBox.classList.add('visible');
        }
        if (window.watchAudio) window.watchAudio.playChime(720, 0.25);
      }
    });
  });

  const closeHotspotBtn = document.getElementById('close-hotspot-btn');
  if (closeHotspotBtn) {
    closeHotspotBtn.addEventListener('click', () => {
      document.getElementById('hotspot-details-box').classList.remove('visible');
    });
  }

  // 5. VIP Acquisition & Bespoke Reservation Modal
  const modal = document.getElementById('vip-order-modal');
  const openModalBtns = document.querySelectorAll('.btn-reserve-watch');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const reserveForm = document.getElementById('vip-reservation-form');
  const reservationSuccess = document.getElementById('reservation-success');

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modal) {
        modal.classList.add('open');
        // Generate random bespoke allocation serial
        const serialNo = `KRN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
        const serialDisplay = document.getElementById('modal-serial-number');
        if (serialDisplay) serialDisplay.textContent = serialNo;

        if (window.watchAudio) window.watchAudio.playChime(660, 0.3);
      }
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.remove('open');
      if (reservationSuccess) reservationSuccess.classList.add('hidden');
      if (reserveForm) reserveForm.classList.remove('hidden');
    });
  }

  if (reserveForm) {
    reserveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      reserveForm.classList.add('hidden');
      if (reservationSuccess) {
        reservationSuccess.classList.remove('hidden');
      }

      if (window.watchAudio) {
        window.watchAudio.playChime(880, 0.6);
      }

      // Celebrate with confetti if available
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#d4af37', '#ffffff', '#e5a388', '#00f3ff']
        });
      }
    });
  }

  // 6. Smooth Scroll on Navigation Links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        targetElem.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
});
