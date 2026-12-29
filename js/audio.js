/**
 * Goblin Market — Procedural Web Audio Synthesizer (No External Files)
 * Exposes `FantasyAudio` class for SFX and mute state management.
 */
class FantasyAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.masterVolume = 0.4;
  }

  /** Lazily create or resume the AudioContext on first user interaction. */
  ensureContext() {
    if (this.muted) return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  /** Toggle mute on/off and return the new muted state. */
  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /** Explicitly set mute state. */
  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, now, 0.02);
    }
  }

  isMuted() {
    return this.muted;
  }

  /** Helper: play a single shaped tone. */
  _playTone(freq, startTime, duration, type = "sine", peak = 0.25, endFreq = null) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** Helper: create a white-noise buffer for filtered rumbles/rustles. */
  _createNoiseBuffer(duration) {
    const ctx = this.ctx;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Sparkling coin arpeggio for a successful trade. */
  tradeSuccess() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [587.33, 783.99, 1046.5, 1318.51]; // D5 G5 C6 E6
    notes.forEach((freq, i) => {
      this._playTone(freq, t + i * 0.06, 0.28, "triangle", 0.24);
      this._playTone(freq * 2, t + i * 0.06, 0.18, "sine", 0.08);
    });
  }

  /** Short descending dissonant buzz for a failed trade. */
  tradeFailure() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this._playTone(220, t, 0.18, "sawtooth", 0.18, 175);
    this._playTone(207.65, t + 0.12, 0.28, "sawtooth", 0.16, 130);
  }

  /** Light crystalline pluck with a soft airy rustle for leaf pickup. */
  leafPickup() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    this._playTone(880, t, 0.16, "sine", 0.18, 1174.66);
    this._playTone(1318.51, t + 0.05, 0.22, "triangle", 0.14);

    // Subtle wind rustle
    const noise = ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(0.12);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2400, t);
    filter.Q.value = 1.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  /** Pulsing mystical warning chime before a barrier shifts. */
  shiftingBarrierWarning() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.19;
      this._playTone(523.25, start, 0.14, "sine", 0.18, 493.88);
      this._playTone(740.0, start, 0.14, "triangle", 0.1, 698.46); // subtle tritone tension
    }
  }

  /** Deep stone-grinding rumble for shifting market geometry. */
  geometryShiftRumble() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const duration = 0.85;

    // Sub-bass swell
    this._playTone(68, t, duration, "sawtooth", 0.2, 42);
    this._playTone(92, t, duration * 0.9, "triangle", 0.16, 54);

    // Low-pass filtered noise burst
    const noise = ctx.createBufferSource();
    noise.buffer = this._createNoiseBuffer(duration);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(240, t);
    filter.frequency.exponentialRampToValueAtTime(95, t + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.32, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
  }

  /** Uplifting fantasy fanfare for clearing a level. */
  levelVictoryFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const melody = [
      { f: 523.25, d: 0.14, dt: 0.0 },   // C5
      { f: 659.25, d: 0.14, dt: 0.12 },  // E5
      { f: 783.99, d: 0.14, dt: 0.24 },  // G5
      { f: 1046.5, d: 0.55, dt: 0.36 },  // C6
    ];
    melody.forEach(({ f, d, dt }) => {
      this._playTone(f, t + dt, d, "triangle", 0.26);
      this._playTone(f * 0.5, t + dt, d, "sine", 0.12);
    });
    // Final shimmer chord
    this._playTone(1318.51, t + 0.36, 0.55, "sine", 0.12);
    this._playTone(1567.98, t + 0.4, 0.55, "sine", 0.1);
  }

  /** Somber descending bell chime for a loss. */
  loseChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [392.0, 349.23, 311.13, 261.63]; // G4 F4 Eb4 C4
    notes.forEach((freq, i) => {
      this._playTone(freq, t + i * 0.16, 0.45, "sine", 0.22);
      this._playTone(freq * 1.5, t + i * 0.16, 0.28, "triangle", 0.06);
    });
  }
}

window.FantasyAudio = FantasyAudio;
