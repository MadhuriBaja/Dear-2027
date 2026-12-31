
export type MusicMode = 'ambient' | 'party'

class AudioEngine {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private fxBus!: GainNode
  private delay!: DelayNode
  private noiseBuffer!: AudioBuffer

  private ambientTrack: HTMLAudioElement | null = null
  private partyTrack: HTMLAudioElement | null = null
  private ambientSource: MediaElementAudioSourceNode | null = null
  private partySource: MediaElementAudioSourceNode | null = null
  private ambientGain!: GainNode
  private partyGain!: GainNode

  private muted = false
  mode: MusicMode = 'ambient'

  get started() {
    return this.ctx !== null
  }

  start() {
    if (this.ctx) {
      void this.ctx.resume()
      void this.playCurrentTrack()
      return
    }

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext

    const ctx = new Ctor()
    this.ctx = ctx

    this.master = ctx.createGain()
    this.master.gain.value = 0
    this.master.connect(ctx.destination)

    this.fxBus = ctx.createGain()
    this.fxBus.gain.value = 0.5
    this.fxBus.connect(this.master)

    this.delay = ctx.createDelay(2)
    this.delay.delayTime.value = 0.42

    const feedback = ctx.createGain()
    feedback.gain.value = 0.25

    this.delay.connect(feedback).connect(this.delay)
    this.delay.connect(this.master)

    this.ambientGain = ctx.createGain()
    this.ambientGain.gain.value = this.mode === 'ambient' ? 1 : 0
    this.ambientGain.connect(this.master)

    this.partyGain = ctx.createGain()
    this.partyGain.gain.value = this.mode === 'party' ? 1 : 0
    this.partyGain.connect(this.master)

    const length = ctx.sampleRate
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = this.noiseBuffer.getChannelData(0)

    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1
    }

    this.ambientTrack = new Audio('/audio/ambient.mp3')
    this.partyTrack = new Audio('/audio/celebration.mp3')

    this.ambientTrack.loop = true
    this.partyTrack.loop = true
    this.ambientTrack.preload = 'auto'
    this.partyTrack.preload = 'auto'

    this.ambientSource = ctx.createMediaElementSource(this.ambientTrack)
    this.partySource = ctx.createMediaElementSource(this.partyTrack)

    this.ambientSource.connect(this.ambientGain)
    this.partySource.connect(this.partyGain)

    this.master.gain.setValueAtTime(0, ctx.currentTime)
    this.master.gain.linearRampToValueAtTime(
      this.muted ? 0 : 0.85,
      ctx.currentTime + 1
    )

    void this.playCurrentTrack()
  }

  private async playCurrentTrack() {
    if (!this.ctx) return

    try {
      if (this.mode === 'ambient') {
        if (this.partyTrack) this.partyTrack.pause()
        await this.ambientTrack?.play()
      } else {
        if (this.ambientTrack) this.ambientTrack.pause()
        await this.partyTrack?.play()
      }
    } catch (error) {
      console.error('Background music could not start:', error)
    }
  }

  setMode(mode: MusicMode) {
    if (this.mode === mode) return

    this.mode = mode

    if (!this.ctx) return

    const t = this.ctx.currentTime
    const fade = 4

    this.ambientGain.gain.cancelScheduledValues(t)
    this.partyGain.gain.cancelScheduledValues(t)

    this.ambientGain.gain.setValueAtTime(
      this.ambientGain.gain.value,
      t
    )

    this.partyGain.gain.setValueAtTime(
      this.partyGain.gain.value,
      t
    )

    if (mode === 'party') {
      this.partyGain.gain.linearRampToValueAtTime(1, t + fade)
      this.ambientGain.gain.linearRampToValueAtTime(0, t + fade)
      void this.partyTrack?.play()
    } else {
      this.ambientGain.gain.linearRampToValueAtTime(1, t + fade)
      this.partyGain.gain.linearRampToValueAtTime(0, t + fade)
      void this.ambientTrack?.play()
    }

    window.setTimeout(() => {
      if (this.mode === 'party') {
        this.ambientTrack?.pause()
      } else {
        this.partyTrack?.pause()
      }
    }, fade * 1000 + 150)
  }

  setMuted(muted: boolean) {
    this.muted = muted

    if (!this.ctx) return

    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setValueAtTime(this.master.gain.value, t)
    this.master.gain.linearRampToValueAtTime(
      muted ? 0 : 0.85,
      t + 0.6
    )
  }

  private noise(
    t: number,
    duration: number,
    type: BiquadFilterType,
    freq: number,
    level: number,
    bus: AudioNode
  ) {
    if (!this.ctx) return

    const src = this.ctx.createBufferSource()
    src.buffer = this.noiseBuffer

    const filter = this.ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(level, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)

    src.connect(filter).connect(gain).connect(bus)
    src.start(t)
    src.stop(t + duration + 0.05)
  }

  private bell(freq: number, t: number, level: number, bus: AudioNode) {
    if (!this.ctx) return

    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4)

    osc.connect(gain)
    gain.connect(bus)
    gain.connect(this.delay)

    osc.start(t)
    osc.stop(t + 2.5)
  }

  pop(intensity = 1) {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime
    this.noise(t, 0.5 * intensity, 'lowpass', 600, 0.6 * intensity, this.fxBus)

    for (let i = 0; i < 6; i++) {
      this.noise(
        t + 0.15 + Math.random() * 0.5,
        0.03,
        'highpass',
        5000,
        0.12,
        this.fxBus
      )
    }
  }

  tick(remaining: number) {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime
    const notes = [81, 79, 76, 74, 72]
    const note = notes[Math.max(0, Math.min(4, remaining - 1))]

    this.bell(440 * Math.pow(2, (note - 69) / 12), t, 0.1, this.fxBus)
    this.bell(440 * Math.pow(2, (note - 81) / 12), t, 0.06, this.fxBus)
  }

  fanfare() {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime

    ;[60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => {
      this.bell(440 * Math.pow(2, (n - 69) / 12), t + i * 0.07, 0.09, this.fxBus)
    })

    ;[72, 76, 79].forEach((n) => {
      this.bell(440 * Math.pow(2, (n - 69) / 12), t + 0.7, 0.07, this.fxBus)
    })

    this.noise(t, 1.4, 'highpass', 6000, 0.18, this.fxBus)
  }

  chime() {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime

    ;[76, 83, 88].forEach((n, i) => {
      this.bell(440 * Math.pow(2, (n - 69) / 12), t + i * 0.08, 0.07, this.fxBus)
    })
  }

  dispose() {
    this.ambientTrack?.pause()
    this.partyTrack?.pause()

    this.ambientTrack = null
    this.partyTrack = null
    this.ambientSource = null
    this.partySource = null

    void this.ctx?.close()
    this.ctx = null
  }
}

let engine: AudioEngine | null = null

export function getAudioEngine() {
  if (!engine) engine = new AudioEngine()
  return engine
}
