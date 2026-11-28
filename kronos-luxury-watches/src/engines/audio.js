/**
 * Kronos Horology Audio Engine
 * High-fidelity procedural mechanical watch sounds synthesized via Web Audio API.
 * Features:
 * - 4Hz (28,800 vph) mechanical escapement tick-tock
 * - Ratchet winding sound on crown/bezel interaction
 * - Metallic resonance chime on actions and button hovers
 */

export class WatchAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true; // start muted by default for luxury web standards
    this.tickInterval = null;
    this.volume = 0.25;
    this.tickCount = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.startTicking();
      this.playChime(660, 0.15); // gentle activation chime
    } else {
      this.stopTicking();
    }
    return !this.isMuted;
  }

  startTicking() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    // Authentic high-beat 28,800 vph escapement: 8 beats per second (125ms)
    this.tickInterval = setInterval(() => {
      if (!this.isMuted) {
        this.playEscapementTick();
      }
    }, 125);
  }

  stopTicking() {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  // Realistic mechanical escapement click with two alternating subtle impulses (Tick vs Tock)
  playEscapementTick() {
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    this.tickCount++;
    const isAlt = this.tickCount % 2 === 0;

    // High transient metal click
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isAlt ? 3800 : 4200, t);
    filter.Q.setValueAtTime(12, t);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAlt ? 1800 : 2100, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.025);

    gain.gain.setValueAtTime(this.volume * 0.45, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.035);

    // Subtle resonance of jewel impulse
    const oscJewel = this.ctx.createOscillator();
    const gainJewel = this.ctx.createGain();
    oscJewel.type = 'sine';
    oscJewel.frequency.setValueAtTime(isAlt ? 5200 : 5600, t + 0.004);
    gainJewel.gain.setValueAtTime(this.volume * 0.12, t + 0.004);
    gainJewel.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    oscJewel.connect(gainJewel);
    gainJewel.connect(this.ctx.destination);

    oscJewel.start(t + 0.004);
    oscJewel.stop(t + 0.04);
  }

  // Ratchet winding click (e.g. when turning watch crown or changing colors)
  playWindingClick() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, t);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800 + Math.random() * 400, t);

    gain.gain.setValueAtTime(this.volume * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.02);
  }

  // Elegant luxury harmonic chime for UI actions
  playChime(freq = 520, duration = 0.4) {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.5, t); // perfect fifth overtone

    gain.gain.setValueAtTime(this.volume * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration);
    osc2.stop(t + duration);
  }

  // Shutter / Exploded view hydraulic dispersion sound
  playExplodeSound(isExpanding) {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    osc.type = 'triangle';

    if (isExpanding) {
      filter.frequency.setValueAtTime(300, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + 0.35);
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.35);
    } else {
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(300, t + 0.35);
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.35);
    }

    gain.gain.setValueAtTime(this.volume * 0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.4);
  }
}

export const watchAudio = new WatchAudioEngine();
if (typeof window !== 'undefined') {
  window.watchAudio = watchAudio;
}
export default watchAudio;
