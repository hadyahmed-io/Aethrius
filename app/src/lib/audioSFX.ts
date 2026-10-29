// ══════════════════════════════════════════════════════════════

// AETHERIUS SOUND EFFECTS ENGINE

// ══════════════════════════════════════════════════════════════

// Hybrid audio system: cinematic UI effects are synthesized via

// the Web Audio API, while bird companion calls use real MP3

// audio assets for authentic, natural playback.

// ══════════════════════════════════════════════════════════════



class AudioSFXManager {

  private static getContext(): AudioContext | null {

    if (localStorage.getItem('aetherius-sound') !== 'true') return null

    try {

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext

      const ctx = new AudioContextClass()

      if (ctx.state === 'suspended') {

        ctx.resume()

      }

      return ctx

    } catch (e) {

      console.warn("Web Audio API not supported or blocked", e)

      return null

    }

  }



  /**

   * Cinematic Portal Warp Riser / Whoosh Sound

   * Perfect for Entering 3D Scenes / Transitioning into World Portals

   */

  static playPortalWarp() {

    const ctx = this.getContext()

    if (!ctx) return



    const dest = ctx.destination

    const now = ctx.currentTime

    const duration = 2.2



    // --- Sub Bass Riser ---

    const subOsc = ctx.createOscillator()

    const subGain = ctx.createGain()

    subOsc.type = 'triangle'

    subOsc.frequency.setValueAtTime(40, now)

    subOsc.frequency.exponentialRampToValueAtTime(160, now + duration)



    subGain.gain.setValueAtTime(0, now)

    subGain.gain.linearRampToValueAtTime(0.35, now + 0.3)

    subGain.gain.exponentialRampToValueAtTime(0.01, now + duration)



    // --- Noise Sweep (Cinematic Whoosh) ---

    const bufferSize = ctx.sampleRate * duration

    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)

    const data = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {

      data[i] = Math.random() * 2 - 1

    }



    const noiseSource = ctx.createBufferSource()

    noiseSource.buffer = buffer



    const filter = ctx.createBiquadFilter()

    filter.type = 'bandpass'

    filter.Q.value = 3.5

    filter.frequency.setValueAtTime(80, now)

    filter.frequency.exponentialRampToValueAtTime(2400, now + duration * 0.75)



    const noiseGain = ctx.createGain()

    noiseGain.gain.setValueAtTime(0, now)

    noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.4)

    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration)



    // Connections

    subOsc.connect(subGain)

    subGain.connect(dest)



    noiseSource.connect(filter)

    filter.connect(noiseGain)

    noiseGain.connect(dest)



    // Playback

    subOsc.start(now)

    subOsc.stop(now + duration)

    noiseSource.start(now)

    noiseSource.stop(now + duration)

  }



  /**

   * Celestial Realm Transition Chimes

   * Played when opening world lore, libraries, or starting new stories

   */

  static playRealmTransition() {

    const ctx = this.getContext()

    if (!ctx) return



    const dest = ctx.destination

    const now = ctx.currentTime



    // Mystical chord arpeggio (C# Min9: C#, G#, D#, E, B)

    const pitches = [138.59, 207.65, 311.13, 329.63, 493.88, 622.25]

    pitches.forEach((freq, index) => {

      const osc = ctx.createOscillator()

      const gain = ctx.createGain()

      const delay = index * 0.08



      osc.type = 'sine'

      osc.frequency.setValueAtTime(freq, now + delay)

      

      // Vibrato LFO for fantasy feel

      const vibrato = ctx.createOscillator()

      const vibratoGain = ctx.createGain()

      vibrato.frequency.value = 5.5

      vibratoGain.gain.value = 3.5

      vibrato.connect(vibratoGain)

      vibratoGain.connect(osc.frequency)



      gain.gain.setValueAtTime(0, now + delay)

      gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.04)

      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.8)



      // Connection

      osc.connect(gain)

      gain.connect(dest)



      vibrato.start(now + delay)

      vibrato.stop(now + delay + 1.8)

      osc.start(now + delay)

      osc.stop(now + delay + 1.8)

    })

  }



  /**

   * Subtle Celestial Hover Tonal Chime

   * Perfect for 3D orb hovers and menu items

   */

  static playMysticHover() {

    const ctx = this.getContext()

    if (!ctx) return



    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    

    osc.type = 'sine'

    const pitch = 880 + Math.random() * 440 // Celestial chime range

    osc.frequency.setValueAtTime(pitch, now)

    

    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.04, now + 0.02)

    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)



    osc.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 0.35)

  }



  /**

   * Celestial Selection Chime

   */

  static playSelect() {

    const ctx = this.getContext()

    if (!ctx) return



    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    

    osc.type = 'sine'

    osc.frequency.setValueAtTime(523.25, now) // C5

    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15)

    

    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.08, now + 0.02)

    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)



    osc.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 0.25)

  }



  /**

   * Companion Awakening Celestial Chime Sweep

   * Triggered upon completion of the Celestial Ritual

   */

  static playRitualAwaken() {

    const ctx = this.getContext()

    if (!ctx) return



    const dest = ctx.destination

    const now = ctx.currentTime



    // 1. Chime Cascade

    const chords = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]

    chords.forEach((freq, idx) => {

      const osc = ctx.createOscillator()

      const gain = ctx.createGain()

      const timeOffset = idx * 0.1



      osc.type = 'triangle'

      osc.frequency.setValueAtTime(freq, now + timeOffset)



      gain.gain.setValueAtTime(0, now + timeOffset)

      gain.gain.linearRampToValueAtTime(0.08, now + timeOffset + 0.04)

      gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 2.0)



      const filter = ctx.createBiquadFilter()

      filter.type = 'lowpass'

      filter.frequency.setValueAtTime(2200, now + timeOffset)



      osc.connect(filter)

      filter.connect(gain)

      gain.connect(dest)



      osc.start(now + timeOffset)

      osc.stop(now + timeOffset + 2.0)

    })



    // 2. Swelling low rumble

    const sweepOsc = ctx.createOscillator()

    const sweepGain = ctx.createGain()

    sweepOsc.type = 'sine'

    sweepOsc.frequency.setValueAtTime(110, now)

    sweepOsc.frequency.exponentialRampToValueAtTime(440, now + 1.2)



    sweepGain.gain.setValueAtTime(0, now)

    sweepGain.gain.linearRampToValueAtTime(0.18, now + 0.4)

    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5)



    sweepOsc.connect(sweepGain)

    sweepGain.connect(dest)



    sweepOsc.start(now)

    sweepOsc.stop(now + 2.5)

  }



  // Array to keep track of active oscillators for stopping

  private static activeOscillators: OscillatorNode[] = []



  static stopAll() {

    this.activeOscillators.forEach(osc => {

      try { osc.stop() } catch (e) {}

    })

    this.activeOscillators = []

  }



  /**

   * Raven Call – Deep, echoing bass tone

   */

  static playRavenCall() {

    const ctx = this.getContext()

    if (!ctx) return

    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    osc.type = 'sawtooth'

    osc.frequency.setValueAtTime(55, now) // Very low A

    osc.frequency.exponentialRampToValueAtTime(30, now + 1.5)



    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.3, now + 0.1)

    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0)



    const filter = ctx.createBiquadFilter()

    filter.type = 'lowpass'

    filter.frequency.setValueAtTime(300, now)

    filter.frequency.linearRampToValueAtTime(50, now + 1.5)



    osc.connect(filter)

    filter.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 2.0)

    this.activeOscillators.push(osc)

  }



  /**

   * Falcon Cry – Piercing majestic screech

   */

  static playFalconCry() {

    const ctx = this.getContext()

    if (!ctx) return

    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    osc.type = 'triangle'

    osc.frequency.setValueAtTime(1200, now)

    osc.frequency.exponentialRampToValueAtTime(600, now + 1.2)



    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.25, now + 0.05)

    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5)



    osc.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 1.5)

    this.activeOscillators.push(osc)

  }



  /**

   * Owl Call – Deep, resonant, hollow hoot

   */

  static playOwlCall() {

    const ctx = this.getContext()

    if (!ctx) return

    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    osc.type = 'sine'

    osc.frequency.setValueAtTime(220, now)

    osc.frequency.linearRampToValueAtTime(180, now + 0.2)



    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.4, now + 0.1)

    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0)



    osc.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 1.0)

    this.activeOscillators.push(osc)

  }



  /**

   * Phoenix Song – Warm, rising, lush harmonic chord swell

   */

  static playPhoenixSong() {

    const ctx = this.getContext()

    if (!ctx) return

    const dest = ctx.destination

    const now = ctx.currentTime



    const pitches = [220, 277.18, 329.63, 440]

    pitches.forEach((freq) => {

      const osc = ctx.createOscillator()

      const gain = ctx.createGain()

      osc.type = 'triangle'

      osc.frequency.setValueAtTime(freq, now)

      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 1.8)



      gain.gain.setValueAtTime(0, now)

      gain.gain.linearRampToValueAtTime(0.12, now + 0.3)

      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0)



      osc.connect(gain)

      gain.connect(dest)



      osc.start(now)

      osc.stop(now + 2.0)

      this.activeOscillators.push(osc)

    })

  }



  /**

   * Swallow Chirp – Quick majestic trill

   */

  static playSwallowChirp() {

    const ctx = this.getContext()

    if (!ctx) return

    const dest = ctx.destination

    const now = ctx.currentTime



    const osc = ctx.createOscillator()

    const gain = ctx.createGain()

    osc.type = 'sine'

    osc.frequency.setValueAtTime(2500, now)

    osc.frequency.exponentialRampToValueAtTime(1500, now + 0.3)



    gain.gain.setValueAtTime(0, now)

    gain.gain.linearRampToValueAtTime(0.15, now + 0.02)

    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)



    osc.connect(gain)

    gain.connect(dest)



    osc.start(now)

    osc.stop(now + 0.5)

    this.activeOscillators.push(osc)

  }


  static playRunicClick() {
    this.playSelect()
  }

  static playChime() {
    this.playRitualAwaken()
  }
}



export default AudioSFXManager

