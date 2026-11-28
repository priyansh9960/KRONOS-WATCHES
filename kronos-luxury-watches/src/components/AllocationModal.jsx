import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import watchAudio from '../engines/audio';

function generateSerial() {
  return `KRN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
}

/**
 * Private commission allocation reservation modal with confetti confirmation.
 */
export function AllocationModal({ isOpen, price, specSummary, onClose }) {
  const [serial, setSerial] = useState(generateSerial);
  const [submitted, setSubmitted] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', city: '' });

  useEffect(() => {
    if (!isOpen) return undefined;
    setSerial(generateSerial());
    setSubmitted(false);
    watchAudio.playChime(660, 0.3);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    watchAudio.playChime(880, 0.5);
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#d4af37', '#f0e4c0', '#ffffff']
    });
  };

  return (
    <div
      id="allocation-modal"
      className="modal-overlay open"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button id="close-allocation-modal" type="button" className="modal-close" aria-label="Close" onClick={onClose}>
          ✕
        </button>

        {!submitted ? (
          <form id="allocation-form" onSubmit={handleSubmit}>
            <span className="section-tag" style={{ marginBottom: '0.35rem' }}>
              Atelier Privé Genève
            </span>
            <h2 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '0.4rem' }}>
              Reserve Your Allocation
            </h2>
            <p style={{ fontSize: '0.76rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
              Allocation Serial:{' '}
              <strong id="modal-serial" style={{ color: 'var(--gold)' }}>
                {serial}
              </strong>
              <br />
              <span id="modal-spec-summary">{specSummary}</span>
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="client-name">
                Full Name / Patron Title
              </label>
              <input
                id="client-name"
                type="text"
                className="form-input"
                placeholder="Monsieur / Madame..."
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="client-email">
                Confidential Email
              </label>
              <input
                id="client-email"
                type="email"
                className="form-input"
                placeholder="patron@domain.com"
                value={formState.email}
                onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="client-city">
                Private Salon or Courier Destination
              </label>
              <input
                id="client-city"
                type="text"
                className="form-input"
                placeholder="Geneva, Zurich, London, New York, Tokyo..."
                value={formState.city}
                onChange={(e) => setFormState((prev) => ({ ...prev, city: e.target.value }))}
                required
              />
            </div>
            <div
              style={{
                margin: '1.25rem 0',
                padding: '1rem',
                background: 'rgba(212,175,55,0.06)',
                border: '1px dashed var(--border)'
              }}
            >
              <span className="price-label">Commission Total</span>
              <div id="modal-price-display" className="price-amount" style={{ fontSize: '1.35rem' }}>
                {price}
              </div>
              <p style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                Includes armored delivery, Geneva Seal certificate & 10-year service warranty.
              </p>
            </div>
            <button type="submit" className="btn-gold" style={{ width: '100%' }}>
              Confirm Bespoke Dossier
            </button>
          </form>
        ) : (
          <div id="allocation-success" style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{ fontSize: '2.4rem', color: 'var(--gold)', marginBottom: '0.75rem' }}>✦</div>
            <h2 className="section-title" style={{ fontSize: '1.75rem' }}>
              Allocation Registered
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.75, marginBottom: '1.6rem' }}>
              Your bespoke dossier (<strong>{serial}</strong>) has been transmitted to our Master Horologists at Place du Lac, Genève.
            </p>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Return to Studio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllocationModal;
