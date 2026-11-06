// ══════════════════════════════════════════════════════════════
// AETHERIUS — PROCEDURAL WEB AUDIO SOUNDSCAPE ENGINE
// 100% Deterministic Local Synthesis — Zero External Audio Files
// ══════════════════════════════════════════════════════════════

export type SoundscapeType = 'ancient_library' | 'midnight_rain' | 'cosmic_void' | 'silent_parchment'

export interface SoundscapePreset {
  id: SoundscapeType
  name: string
  subtitle: string
  icon: string
  description: string
}

export const SOUNDSCAPE_PRESETS: SoundscapePreset[] = [
  {
    id: 'ancient_library',
    name: 'Ancient Library',
    subtitle: 'Warm Hearth & Stone Echoes',
    icon: 'Flame',
    description: 'Subtle low-frequency resonance and soothing hearth embers behind ancient oak shelves.',
  },
  {
    id: 'midnight_rain',
    name: 'Midnight Rain',
    subtitle: 'Gentle Nocturnal Precipitation',
    icon: 'CloudRain',
    description: 'Soft rhythmic rain falling against stained-glass cathedral archways.',
  },
  {
    id: 'cosmic_void',
    name: 'Cosmic Void',
    subtitle: 'Celestial Harmonic Drift',
    icon: 'Sparkles',
    description: 'Deep resonant overtone drone attuned to the infinite silence of the stars.',
  },
  {
    id: 'silent_parchment',
    name: 'Silent Parchment',
    subtitle: 'Pure Serene Silence',
    icon: 'VolumeX',
    description: 'Complete muted stillness for undistracted contemplation.',
  },
]

export class ProceduralSoundscapeEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private currentMode: SoundscapeType = 'silent_parchment'
  private activeNodes: { stop?: () => void; disconnect?: () => void }[] = []
  private volume: number = 0.4
  private isMuted: boolean = false

  constructor() {
    const savedVol = localStorage.getItem('aetherius-reader-volume')
    if (savedVol !== null) {
      const parsed = parseFloat(savedVol)
      if (!isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed))
    }
    const savedMode = localStorage.getItem('aetherius-reader-soundscape') as SoundscapeType | null
    if (savedMode && SOUNDSCAPE_PRESETS.some((p) => p.id === savedMode)) {
      this.currentMode = savedMode
    }
  }

  private initContext() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    this.ctx = new AudioCtx()
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume * 0.35, this.ctx.currentTime)
    this.masterGain.connect(this.ctx.destination)
  }

  public getMode(): SoundscapeType {
    return this.currentMode
  }

  public getVolume(): number {
    return this.volume
  }

  public isSoundActive(): boolean {
    return !this.isMuted && this.currentMode !== 'silent_parchment'
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol))
    localStorage.setItem('aetherius-reader-volume', this.volume.toString())
    if (this.ctx && this.masterGain && !this.isMuted && this.currentMode !== 'silent_parchment') {
      const target = this.volume * 0.35
      this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.1)
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted
    if (!this.ctx) {
      if (!muted && this.currentMode !== 'silent_parchment') {
        this.setMode(this.currentMode)
      }
      return
    }
    if (this.ctx.state === 'suspended' && !muted) {
      this.ctx.resume()
    }
    const target = muted || this.currentMode === 'silent_parchment' ? 0 : this.volume * 0.35
    this.masterGain?.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.5)
  }

  public setMode(mode: SoundscapeType) {
    this.currentMode = mode
    localStorage.setItem('aetherius-reader-soundscape', mode)

    if (mode === 'silent_parchment') {
      this.stopCurrentSynthesis(1.0)
      return
    }

    this.initContext()
    if (!this.ctx || !this.masterGain) return
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }

    this.stopCurrentSynthesis(0.8)

    setTimeout(() => {
      if (this.currentMode !== mode || !this.ctx || !this.masterGain) return

      switch (mode) {
        case 'ancient_library':
          this.buildAncientLibrary()
          break
        case 'midnight_rain':
          this.buildMidnightRain()
          break
        case 'cosmic_void':
          this.buildCosmicVoid()
          break
      }

      const target = this.isMuted ? 0 : this.volume * 0.35
      this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 1.2)
    }, 900)
  }

  private stopCurrentSynthesis(fadeSec: number = 0.6) {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.linearRampToValueAtTime(0, now + fadeSec)

    const nodesToClean = [...this.activeNodes]
    this.activeNodes = []

    setTimeout(() => {
      nodesToClean.forEach((node) => {
        try {
          node.stop?.()
          node.disconnect?.()
        } catch {}
      })
    }, fadeSec * 1000 + 100)
  }

  // ─── SOUNDSCAPE 1: ANCIENT LIBRARY (Warm Hearth & Stone Echoes) ───
  private buildAncientLibrary() {
    if (!this.ctx || !this.masterGain) return
    const ctx = this.ctx

    // Warm Low Drone
    const osc1 = ctx.createOscillator()
    osc1.type = 'triangle'
    osc1.frequency.value = 55.0 // A1

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.value = 82.41 // E2

    const lowFilter = ctx.createBiquadFilter()
    lowFilter.type = 'lowpass'
    lowFilter.frequency.value = 160
    lowFilter.Q.value = 1.8

    const droneGain = ctx.createGain()
    droneGain.gain.value = 0.35

    osc1.connect(lowFilter)
    osc2.connect(lowFilter)
    lowFilter.connect(droneGain)
    droneGain.connect(this.masterGain)

    osc1.start()
    osc2.start()

    // Hearth Embers / Crackle Generator
    const bufferSize = ctx.sampleRate * 2
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    let lastOut = 0.0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      output[i] = (lastOut + 0.02 * white) / 1.02 // Brown noise
      lastOut = output[i]
      if (Math.random() < 0.003) {
        output[i] += (Math.random() - 0.5) * 1.5 // subtle crackle pops
      }
    }

    const crackleSource = ctx.createBufferSource()
    crackleSource.buffer = noiseBuffer
    crackleSource.loop = true

    const crackleFilter = ctx.createBiquadFilter()
    crackleFilter.type = 'bandpass'
    crackleFilter.frequency.value = 850
    crackleFilter.Q.value = 2.0

    const crackleGain = ctx.createGain()
    crackleGain.gain.value = 0.12

    crackleSource.connect(crackleFilter)
    crackleFilter.connect(crackleGain)
    crackleGain.connect(this.masterGain)

    crackleSource.start()

    this.activeNodes.push(
      { stop: () => osc1.stop(), disconnect: () => osc1.disconnect() },
      { stop: () => osc2.stop(), disconnect: () => osc2.disconnect() },
      { stop: () => crackleSource.stop(), disconnect: () => crackleSource.disconnect() },
      { disconnect: () => lowFilter.disconnect() },
      { disconnect: () => crackleFilter.disconnect() }
    )
  }

  // ─── SOUNDSCAPE 2: MIDNIGHT RAIN (Soft Precipitation) ──────────────
  private buildMidnightRain() {
    if (!this.ctx || !this.masterGain) return
    const ctx = this.ctx

    const bufferSize = ctx.sampleRate * 3
    const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)
    const left = noiseBuffer.getChannelData(0)
    const right = noiseBuffer.getChannelData(1)

    // Pink noise filter simulation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      left[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04
      b6 = white * 0.115926
      right[i] = left[i] * (0.85 + Math.random() * 0.3)
    }

    const rainSource = ctx.createBufferSource()
    rainSource.buffer = noiseBuffer
    rainSource.loop = true

    const rainFilter = ctx.createBiquadFilter()
    rainFilter.type = 'lowpass'
    rainFilter.frequency.value = 1100
    rainFilter.Q.value = 1.2

    // Gentle LFO swell
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.18
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 180

    lfo.connect(lfoGain)
    lfoGain.connect(rainFilter.frequency)

    const rainGain = ctx.createGain()
    rainGain.gain.value = 0.38

    rainSource.connect(rainFilter)
    rainFilter.connect(rainGain)
    rainGain.connect(this.masterGain)

    rainSource.start()
    lfo.start()

    this.activeNodes.push(
      { stop: () => rainSource.stop(), disconnect: () => rainSource.disconnect() },
      { stop: () => lfo.stop(), disconnect: () => lfo.disconnect() },
      { disconnect: () => rainFilter.disconnect() }
    )
  }

  // ─── SOUNDSCAPE 3: COSMIC VOID (Celestial Resonant Drone) ──────────
  private buildCosmicVoid() {
    if (!this.ctx || !this.masterGain) return
    const ctx = this.ctx

    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.value = 43.65 // F1

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.value = 65.41 // C2

    const osc3 = ctx.createOscillator()
    osc3.type = 'triangle'
    osc3.frequency.value = 130.81 // C3

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 320
    filter.Q.value = 3.0

    // Ultra slow astral sweep
    const sweepLfo = ctx.createOscillator()
    sweepLfo.frequency.value = 0.05
    const sweepGain = ctx.createGain()
    sweepGain.gain.value = 120
    sweepLfo.connect(sweepGain)
    sweepGain.connect(filter.frequency)

    const voidGain = ctx.createGain()
    voidGain.gain.value = 0.36

    osc1.connect(filter)
    osc2.connect(filter)
    osc3.connect(filter)
    filter.connect(voidGain)
    voidGain.connect(this.masterGain)

    osc1.start()
    osc2.start()
    osc3.start()
    sweepLfo.start()

    this.activeNodes.push(
      { stop: () => osc1.stop(), disconnect: () => osc1.disconnect() },
      { stop: () => osc2.stop(), disconnect: () => osc2.disconnect() },
      { stop: () => osc3.stop(), disconnect: () => osc3.disconnect() },
      { stop: () => sweepLfo.stop(), disconnect: () => sweepLfo.disconnect() },
      { disconnect: () => filter.disconnect() }
    )
  }

  public destroy() {
    this.stopCurrentSynthesis(0.3)
    setTimeout(() => {
      try {
        this.ctx?.close()
      } catch {}
      this.ctx = null
    }, 400)
  }
}
