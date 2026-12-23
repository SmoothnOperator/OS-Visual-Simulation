// Web Audio API Synthesizer - 100% Programmatic Zero-Asset Sound Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  init() {
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch((err) => {
          console.warn('AudioContext resume failed:', err);
        });
      }
    } catch (err) {
      console.warn('AudioContext initialization failed:', err);
    }
  }

  _withOscillator(label, type, startFreq, peakGain, duration, configureFreq) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (configureFreq) configureFreq(osc.frequency, now);

      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + duration);
    } catch (err) {
      console.warn(`Audio playback failed (${label}):`, err);
    }
  }

  toggle() {
    this.init();
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playClockTick() {
    this._withOscillator('playClockTick', 'sine', 1200, 0.06, 0.03, (freq, now) => {
      freq.exponentialRampToValueAtTime(300, now + 0.03);
    });
  }

  playDmaByteTransfer() {
    this._withOscillator('playDmaByteTransfer', 'triangle', 440, 0.08, 0.06, (freq, now) => {
      freq.exponentialRampToValueAtTime(880, now + 0.06);
    });
  }

  playContentionSpark() {
    this._withOscillator('playContentionSpark', 'sawtooth', 180, 0.12, 0.08, (freq, now) => {
      freq.linearRampToValueAtTime(60, now + 0.08);
    });
  }

  playThermalAlert() {
    this._withOscillator('playThermalAlert', 'square', 880, 0.09, 0.16, (freq, now) => {
      freq.setValueAtTime(660, now + 0.08);
    });
  }

  playClick() {
    this._withOscillator('playClick', 'sine', 1800, 0.05, 0.015, (freq, now) => {
      freq.exponentialRampToValueAtTime(200, now + 0.015);
    });
  }

  playCacheHit() {
    this._withOscillator('playCacheHit', 'sine', 1400, 0.08, 0.08, (freq, now) => {
      freq.exponentialRampToValueAtTime(2800, now + 0.08);
    });
  }

  playCacheMiss() {
    this._withOscillator('playCacheMiss', 'sawtooth', 220, 0.09, 0.12, (freq, now) => {
      freq.exponentialRampToValueAtTime(90, now + 0.12);
    });
  }

  playDramStrobe() {
    this._withOscillator('playDramStrobe', 'triangle', 320, 0.1, 0.15, (freq, now) => {
      freq.linearRampToValueAtTime(640, now + 0.05);
      freq.linearRampToValueAtTime(160, now + 0.15);
    });
  }
}

export const soundFx = new SoundEngine();
