export type MusicMode = 'ambient' | 'party'

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

const AMBIENT_CHORDS = [
  [48, 55, 59, 64, 71], // Cmaj9-ish
  [45, 52, 57, 60, 67], // Am9
  [41, 48, 55, 57, 64], // Fmaj9
  [43, 50, 55, 59, 62], // G6
]
const SPARKLE_SCALE = [72, 74, 76, 79, 81, 84, 86, 88]

const PARTY_BASS = [36, 36, 43, 41]
const PARTY_ARP = [
  [60, 64, 67, 72],
  [57, 60, 64, 69],
  [55, 59, 62, 67],
  [53, 57, 60, 65],
]

class AudioEngine {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private ambientBus!: GainNode
  private partyBus!: GainNode
  private fxBus!: GainNode
  private delay!: DelayNode
  private noiseBuffer!: AudioBuffer
  private padVoices: { osc: OscillatorNode[]; gain: GainNode }[] = []
  private chordIndex = 0
  private ambientTimer: ReturnType<typeof setInterval> | null = null
  private sparkleTimer: ReturnType<typeof setTimeout> | null = null
  private partyTimer: ReturnType<typeof setInterval> | null = null
  private nextStepTime = 0
  private step = 0
  private muted = false
  mode: MusicMode = 'ambient'

  get started() {
    return this.ctx !== null
  }

  start() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctor()
    this.ctx = ctx

    this.master = ctx.createGain()
    this.master.gain.value = 0
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    this.master.connect(comp).connect(ctx.destination)

    this.delay = ctx.createDelay(2)
    this.delay.delayTime.value = 0.42
    const feedback = ctx.createGain()
    feedback.gain.value = 0.38
    const delayFilter = ctx.createBiquadFilter()
    delayFilter.type = 'lowpass'
    delayFilter.frequency.value = 2400
    this.delay.connect(delayFilter).connect(feedback).connect(this.delay)
    delayFilter.connect(this.master)

    this.ambientBus = ctx.createGain()
    this.ambientBus.gain.value = 1
    this.ambientBus.connect(this.master)

    this.partyBus = ctx.createGain()
    this.partyBus.gain.value = 0
    this.partyBus.connect(this.master)

    this.fxBus = ctx.createGain()
    this.fxBus.gain.value = 0.5
    this.fxBus.connect(this.master)

    const length = ctx.sampleRate
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = this.noiseBuffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1

    this.buildPad()
    this.ambientTimer = setInterval(() => this.nextChord(), 7000)
    this.scheduleSparkle()

    this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.85, ctx.currentTime + 3)
  }

  private buildPad() {
    const ctx = this.ctx!
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 900
    filter.Q.value = 0.6
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.07
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 450
    lfo.connect(lfoGain).connect(filter.frequency)
    lfo.start()
    filter.connect(this.ambientBus)

    AMBIENT_CHORDS[0].forEach((note) => {
      const gain = ctx.createGain()
      gain.gain.value = 0.035
      gain.connect(filter)
      const osc = [-6, 6].map((detune) => {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = midiToHz(note)
        o.detune.value = detune
        o.connect(gain)
        o.start()
        return o
      })
      this.padVoices.push({ osc, gain })
    })
  }

  private nextChord() {
    if (!this.ctx) return
    this.chordIndex = (this.chordIndex + 1) % AMBIENT_CHORDS.length
    const chord = AMBIENT_CHORDS[this.chordIndex]
    const t = this.ctx.currentTime
    this.padVoices.forEach((voice, i) => {
      voice.osc.forEach((o) => {
        o.frequency.cancelScheduledValues(t)
        o.frequency.setValueAtTime(o.frequency.value, t)
        o.frequency.exponentialRampToValueAtTime(midiToHz(chord[i]), t + 2.5)
      })
    })
  }

  private scheduleSparkle() {
    this.sparkleTimer = setTimeout(
      () => {
        if (this.ctx && this.mode === 'ambient') {
          const note = SPARKLE_SCALE[Math.floor(Math.random() * SPARKLE_SCALE.length)]
          this.bell(midiToHz(note), this.ctx.currentTime, 0.05, this.ambientBus)
        }
        this.scheduleSparkle()
      },
      900 + Math.random() * 2200,
    )
  }

  private bell(freq: number, t: number, level: number, bus: AudioNode) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4)
    o.connect(g)
    g.connect(bus)
    g.connect(this.delay)
    o.start(t)
    o.stop(t + 2.5)
  }

  private noise(t: number, duration: number, type: BiquadFilterType, freq: number, level: number, bus: AudioNode) {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(level, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.connect(f).connect(g).connect(bus)
    src.start(t)
    src.stop(t + duration + 0.05)
  }

  private kick(t: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(150, t)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12)
    g.gain.setValueAtTime(0.9, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
    o.connect(g).connect(this.partyBus)
    o.start(t)
    o.stop(t + 0.4)
  }

  private pluck(freq: number, t: number, type: OscillatorType, level: number, decay: number, cutoff: number, toDelay = false) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = freq
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(cutoff, t)
    f.frequency.exponentialRampToValueAtTime(200, t + decay)
    const g = ctx.createGain()
    g.gain.setValueAtTime(level, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    o.connect(f).connect(g).connect(this.partyBus)
    if (toDelay) g.connect(this.delay)
    o.start(t)
    o.stop(t + decay + 0.05)
  }

  private schedulePartyStep(t: number) {
    const s = this.step % 16
    const bar = Math.floor(this.step / 16) % 4
    if (s % 4 === 0) this.kick(t)
    if (s % 4 === 2) this.noise(t, 0.06, 'highpass', 8000, 0.25, this.partyBus)
    if (s === 4 || s === 12) this.noise(t, 0.18, 'bandpass', 1500, 0.5, this.partyBus)
    if (s % 4 === 2) this.pluck(midiToHz(PARTY_BASS[bar]), t, 'sawtooth', 0.28, 0.22, 900)
    const arp = PARTY_ARP[bar]
    if (s % 2 === 0) this.pluck(midiToHz(arp[(s / 2) % 4] + 12), t, 'square', 0.06, 0.18, 4000, true)
    if (s === 0 || s === 6 || s === 10) this.bell(midiToHz(arp[(s / 2) % 4] + 24), t, 0.035, this.partyBus)
    this.step++
  }

  private startParty() {
    if (!this.ctx || this.partyTimer) return
    const stepDur = 60 / 124 / 4
    this.nextStepTime = this.ctx.currentTime + 0.1
    this.step = 0
    this.partyTimer = setInterval(() => {
      if (!this.ctx) return
      while (this.nextStepTime < this.ctx.currentTime + 0.12) {
        this.schedulePartyStep(this.nextStepTime)
        this.nextStepTime += stepDur
      }
    }, 25)
  }

  private stopParty() {
    if (this.partyTimer) clearInterval(this.partyTimer)
    this.partyTimer = null
  }

  setMode(mode: MusicMode) {
    this.mode = mode
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const fade = mode === 'party' ? 4 : 3
    this.ambientBus.gain.cancelScheduledValues(t)
    this.partyBus.gain.cancelScheduledValues(t)
    this.ambientBus.gain.setValueAtTime(this.ambientBus.gain.value, t)
    this.partyBus.gain.setValueAtTime(this.partyBus.gain.value, t)
    if (mode === 'party') {
      this.startParty()
      this.ambientBus.gain.linearRampToValueAtTime(0.15, t + fade)
      this.partyBus.gain.linearRampToValueAtTime(0.8, t + fade)
    } else {
      this.ambientBus.gain.linearRampToValueAtTime(1, t + fade)
      this.partyBus.gain.linearRampToValueAtTime(0, t + fade)
      setTimeout(() => {
        if (this.mode === 'ambient') this.stopParty()
      }, fade * 1000 + 200)
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(this.master.gain.value, t)
    this.master.gain.linearRampToValueAtTime(muted ? 0 : 0.85, t + 0.6)
  }

  /** Short firework pop + crackle. */
  pop(intensity = 1) {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    this.noise(t, 0.5 * intensity, 'lowpass', 600, 0.6 * intensity, this.fxBus)
    for (let i = 0; i < 6; i++) {
      this.noise(t + 0.15 + Math.random() * 0.5, 0.03, 'highpass', 5000, 0.12, this.fxBus)
    }
  }

  /** Rising bell for each countdown number (5 → 1). */
  tick(remaining: number) {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    const note = [81, 79, 76, 74, 72][Math.max(0, Math.min(4, remaining - 1))]
    this.bell(midiToHz(note), t, 0.1, this.fxBus)
    this.bell(midiToHz(note - 12), t, 0.06, this.fxBus)
  }

  /** Bright arpeggio and shimmer for the stroke of midnight. */
  fanfare() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    ;[60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => this.bell(midiToHz(n), t + i * 0.07, 0.09, this.fxBus))
    ;[72, 76, 79].forEach((n) => this.bell(midiToHz(n), t + 0.7, 0.07, this.fxBus))
    this.noise(t, 1.4, 'highpass', 6000, 0.18, this.fxBus)
  }

  chime() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    ;[76, 83, 88].forEach((n, i) => this.bell(midiToHz(n), t + i * 0.08, 0.07, this.fxBus))
  }

  dispose() {
    if (this.ambientTimer) clearInterval(this.ambientTimer)
    if (this.sparkleTimer) clearTimeout(this.sparkleTimer)
    this.stopParty()
    void this.ctx?.close()
    this.ctx = null
  }
}

let engine: AudioEngine | null = null

export function getAudioEngine() {
  if (!engine) engine = new AudioEngine()
  return engine
}
