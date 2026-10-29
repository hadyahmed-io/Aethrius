/**
 * AudioSFXManager — Manages sound effects for the companion experience.
 * Uses the Web Audio API to synthesize bird calls and ambient sounds.
 */

export type SoundEffectName =
  | 'ravenCall'
  | 'falconCall'
  | 'owlCall'
  | 'phoenixCall'
  | 'swallowCall'
  | 'arrivalSwoosh'
  | 'bondSeal'
  | 'ambientWind';

class AudioSFXManagerClass {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted = false;
  private volume = 0.7;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.audioContext.destination);
      } catch {
        console.warn('Web Audio API not supported');
        return null;
      }
    }
    // Resume if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  private getMasterGain(): GainNode | null {
    this.getContext();
    return this.masterGain;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.audioContext!.currentTime, 0.1);
    }
  }

  mute() { this.isMuted = true; }
  unmute() { this.isMuted = false; }

  // ========================================================================
  // Sound Synthesis Helpers
  // ========================================================================

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.3,
    when?: number
  ): void {
    const ctx = this.getContext();
    const master = this.getMasterGain();
    if (!ctx || !master || this.isMuted) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, when ?? ctx.currentTime);

    gain.gain.setValueAtTime(volume, when ?? ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, (when ?? ctx.currentTime) + duration);

    osc.connect(gain);
    gain.connect(master);

    osc.start(when ?? ctx.currentTime);
    osc.stop((when ?? ctx.currentTime) + duration);
  }

  private playNoise(
    duration: number,
    volume = 0.2,
    when?: number
  ): void {
    const ctx = this.getContext();
    const master = this.getMasterGain();
    if (!ctx || !master || this.isMuted) return;

    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;

    gain.gain.setValueAtTime(volume, when ?? ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, (when ?? ctx.currentTime) + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    source.start(when ?? ctx.currentTime);
  }

  // ========================================================================
  // Species-Specific Calls (mapped to species)
  // ========================================================================

  /**
   * Cosmic Raven — Deep, resonant croak with echo
   */
  playRavenCall(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Deep croak with descending pitch
    this.playTone(280, 0.3, 'sawtooth', 0.2, now);
    this.playTone(220, 0.4, 'sawtooth', 0.15, now + 0.1);
    this.playTone(180, 0.5, 'triangle', 0.1, now + 0.2);

    // Echo
    this.playTone(260, 0.25, 'sawtooth', 0.08, now + 0.5);
    this.playTone(200, 0.3, 'triangle', 0.06, now + 0.6);

    // Low noise burst
    this.playNoise(0.2, 0.05, now);
  }

  /**
   * Star Falcon — Sharp, piercing cry
   */
  playFalconCall(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Sharp ascending cry
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1200, now);
    osc1.frequency.exponentialRampToValueAtTime(2800, now + 0.15);
    osc1.frequency.exponentialRampToValueAtTime(2000, now + 0.4);

    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(gain1);
    gain1.connect(this.getMasterGain()!);
    osc1.start(now);
    osc1.stop(now + 0.5);

    // Second part of the cry
    setTimeout(() => {
      this.playTone(2400, 0.3, 'sine', 0.1);
    }, 150);
  }

  /**
   * Ethereal Owl — Soft, mystical hoot
   */
  playOwlCall(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Deep hoot
    this.playTone(500, 0.4, 'sine', 0.15, now);
    this.playTone(400, 0.5, 'sine', 0.12, now + 0.15);

    // Second hoot (slightly different)
    this.playTone(520, 0.35, 'sine', 0.1, now + 0.8);
    this.playTone(420, 0.45, 'sine', 0.08, now + 0.95);
  }

  /**
   * Ember Phoenix — Fiery, rising cry with crackle
   */
  playPhoenixCall(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Rising trill
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.6);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    osc.connect(gain);
    gain.connect(this.getMasterGain()!);
    osc.start(now);
    osc.stop(now + 0.8);

    // Crackle
    for (let i = 0; i < 8; i++) {
      this.playNoise(0.05, 0.03, now + i * 0.08);
    }
  }

  /**
   * Cosmic Swallow — Light, chirping twitter
   */
  playSwallowCall(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Rapid chirps
    for (let i = 0; i < 4; i++) {
      this.playTone(3000 + i * 200, 0.08, 'sine', 0.08, now + i * 0.12);
      this.playTone(3500 + i * 150, 0.06, 'sine', 0.06, now + i * 0.12 + 0.05);
    }

    // Trill
    this.playTone(4000, 0.2, 'triangle', 0.05, now + 0.6);
  }

  // ========================================================================
  // Effect Sounds
  // ========================================================================

  /**
   * Arrival swoosh — wind rush as bird flies in
   */
  playArrivalSwoosh(): void {
    const ctx = this.getContext();
    const master = this.getMasterGain();
    if (!ctx || !master || this.isMuted) return;
    const now = ctx.currentTime;

    // Wind noise with rising pitch
    const bufferSize = ctx.sampleRate * 1.0;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * (1 - t * 0.5);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(0.5, now);
    source.playbackRate.exponentialRampToValueAtTime(1.2, now + 1.0);

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(3000, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(1000, now + 1.0);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    source.start(now);
  }

  /**
   * Bond seal — chime sound when bond is formed
   */
  playBondSeal(): void {
    const ctx = this.getContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Ethereal chime
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.8, 'sine', 0.06, now + i * 0.15);
      this.playTone(freq * 1.5, 0.6, 'sine', 0.04, now + i * 0.15 + 0.05);
    });
  }

  /**
   * Play the appropriate species call based on companion species
   */
  playSpeciesCall(species: string): void {
    switch (species) {
      case 'COSMIC_RAVEN':
        this.playRavenCall();
        break;
      case 'STAR_FALCON':
        this.playFalconCall();
        break;
      case 'ETHEREAL_OWL':
        this.playOwlCall();
        break;
      case 'EMBER_PHOENIX':
        this.playPhoenixCall();
        break;
      case 'COSMIC_SWALLOW':
        this.playSwallowCall();
        break;
    }
  }
}

// Singleton instance
export const AudioSFXManager = new AudioSFXManagerClass();
