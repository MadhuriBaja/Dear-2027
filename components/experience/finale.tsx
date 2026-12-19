'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useExperience } from './experience-provider'
import { Fireworks, type FireworksHandle } from './fireworks'
import { Scene, SceneEyebrow } from './scene'

type Phase = 'idle' | 'counting' | 'celebrating'
const COUNT_FROM = 5
const COUNT_COLORS: Record<number, string> = {
  5: 'var(--sky)',
  4: 'var(--mint)',
  3: 'var(--sun)',
  2: 'var(--peach)',
  1: 'var(--coral)',
}

const GREETING_WORDS = [
  { word: 'Happy', color: 'var(--sun)' },
  { word: 'New', color: 'var(--mint)' },
  { word: 'Year', color: 'var(--sky)' },
]

const WISH =
  'Wishing you a year overflowing with happiness, love and laughter. Good health, beautiful memories, brand-new adventures, and countless reasons to smile.'

const FINALE_BG = [
  'radial-gradient(55% 35% at 15% 100%, color-mix(in oklab, var(--coral) 40%, transparent), transparent 70%)',
  'radial-gradient(50% 35% at 90% 95%, color-mix(in oklab, var(--orange) 30%, transparent), transparent 70%)',
  'radial-gradient(60% 40% at 80% 10%, color-mix(in oklab, var(--purple) 50%, transparent), transparent 70%)',
  'radial-gradient(40% 30% at 10% 15%, color-mix(in oklab, var(--turquoise) 25%, transparent), transparent 70%)',
  'linear-gradient(180deg, #23204f 0%, var(--plum) 40%, #3a1f5c 80%, #5a2c6e 100%)',
].join(', ')

export function Finale() {
  const { activeScene, setMusicMode, playPop, playTick, playFanfare, recipient } = useExperience()
  const [phase, setPhase] = useState<Phase>('idle')
  const [count, setCount] = useState(COUNT_FROM)
  const fireworks = useRef<FireworksHandle>(null)
  const lastPop = useRef(0)
  const name = recipient.trim()

  useEffect(() => {
    setMusicMode(phase !== 'idle' && activeScene === 'finale' ? 'party' : 'ambient')
  }, [phase, activeScene, setMusicMode])

  useEffect(() => {
    if (phase !== 'counting') return
    if (count === 0) {
      setPhase('celebrating')
      playFanfare()
      fireworks.current?.confetti()
      for (let i = 0; i < 8; i++) setTimeout(() => fireworks.current?.launch(), i * 120)
      setTimeout(() => fireworks.current?.confetti(), 1600)
      return
    }
    playTick(count)
    const id = setTimeout(() => setCount((c) => c - 1), 1600)
    return () => clearTimeout(id)
  }, [phase, count, playTick, playFanfare])

  const start = () => {
    setCount(COUNT_FROM)
    setPhase('counting')
  }

  const onBurst = () => {
    const now = performance.now()
    if (now - lastPop.current > 180) {
      lastPop.current = now
      playPop(0.6 + Math.random() * 0.4)
    }
  }

  const onStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase !== 'celebrating') return
    if ((e.target as HTMLElement).closest('button, a')) return
    const rect = e.currentTarget.getBoundingClientRect()
    fireworks.current?.burst(e.clientX - rect.left, e.clientY - rect.top)
  }

  return (
    <Scene id="finale" label="The Grand Celebration" background={FINALE_BG}>
      <div
        onClick={onStageClick}
        className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 py-28"
        style={{ cursor: phase === 'celebrating' ? 'crosshair' : undefined }}
      >
        <Fireworks ref={fireworks} auto={phase === 'celebrating'} onBurst={onBurst} />

        <div className="pointer-events-none relative z-10 flex w-full flex-col items-center text-center">
          <AnimatePresence mode="wait">
            {phase === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                exit={{ opacity: 0, scale: 1.2, filter: 'blur(12px)', transition: { duration: 0.6 } }}
                transition={{ duration: 1.2 }}
                className="flex flex-col items-center gap-10"
              >
                <SceneEyebrow index="05" title="The Grand Celebration" tone="text-sun" />
                <h2 className="max-w-4xl text-balance font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
                  Ready to welcome <span className="text-sun">2027</span>?
                </h2>
                <p className="max-w-md font-sans text-base leading-relaxed text-muted-foreground md:text-lg">
                  Turn the sound up, gather whoever is nearby, and count it in together.
                </p>
                <button
                  type="button"
                  onClick={start}
                  className="pointer-events-auto rounded-full bg-sun px-10 py-5 font-display text-lg font-bold uppercase tracking-[0.12em] text-ink shadow-[0_20px_50px_-15px_var(--sun)] transition-transform hover:scale-105 active:scale-95"
                >
                  Start the countdown
                </button>
              </motion.div>
            )}

            {phase === 'counting' && (
              <motion.div key="counting" className="relative flex h-[60vh] items-center justify-center" aria-live="assertive">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={count}
                    initial={{ opacity: 0, scale: 2.4, filter: 'blur(30px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.6, filter: 'blur(20px)' }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[50vw] font-extrabold leading-none tracking-tighter md:text-[32vw]"
                    style={{ color: COUNT_COLORS[count] ?? 'var(--cream)', textShadow: `0 0 80px ${COUNT_COLORS[count] ?? 'transparent'}` }}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            )}

            {phase === 'celebrating' && (
              <motion.div key="celebrating" className="flex w-full flex-col items-center gap-6 md:gap-8" aria-live="assertive">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="font-sans text-xs font-semibold uppercase tracking-[0.4em] text-cream/85 md:text-sm"
                >
                  {name ? `${name}, it’s finally here` : 'It’s finally here'}
                </motion.p>

                <h2 aria-label="Happy New Year 2027!" className="flex flex-col items-center gap-1">
                  <span aria-hidden className="flex flex-wrap justify-center gap-x-[0.3em] font-display text-[12vw] font-extrabold uppercase leading-none tracking-tight md:text-[8.5vw]">
                    {GREETING_WORDS.map(({ word, color }, w) => (
                      <span key={word} className="inline-flex" style={{ color }}>
                        {word.split('').map((letter, l) => (
                          <motion.span
                            key={l}
                            className="inline-block"
                            initial={{ opacity: 0, y: 60, rotate: -12, scale: 0.6 }}
                            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                            transition={{ delay: 0.15 + (w * 5 + l) * 0.045, type: 'spring', stiffness: 260, damping: 14 }}
                          >
                            {letter}
                          </motion.span>
                        ))}
                      </span>
                    ))}
                  </span>
                  <motion.span
                    aria-hidden
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: [0.4, 1.1, 1] }}
                    transition={{ delay: 0.8, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="neon-text font-display text-[24vw] font-extrabold leading-[0.95] tracking-[-0.05em] md:text-[15vw]"
                  >
                    2027!
                  </motion.span>
                </h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.8, duration: 1 }}
                  className="max-w-2xl text-balance font-display text-xl font-semibold leading-snug text-cream md:text-3xl"
                >
                  {WISH}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.6, duration: 0.8 }}
                  className="mt-2 flex flex-col items-center gap-5"
                >
                  <button
                    type="button"
                    onClick={() => fireworks.current?.confetti()}
                    className="pointer-events-auto rounded-full bg-cream px-7 py-3.5 font-sans text-xs font-bold uppercase tracking-[0.25em] text-ink transition-transform hover:scale-105 active:scale-95"
                  >
                    More confetti, obviously
                  </button>
                  <p className="font-sans text-xs uppercase tracking-[0.35em] text-cream/70">Tap anywhere to launch your own fireworks</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Scene>
  )
}
