'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExperience } from './experience-provider'
import { Scene, SceneEyebrow } from './scene'

type Mood = {
  name: string
  color: string
  glow: string
  forecast: string
  messages: string[]
}

const MOODS: Mood[] = [
  {
    name: 'Unbothered',
    color: '#8fd3ff',
    glow: '#c7b6ff',
    forecast: 'Calm skies all year, with a 94% chance of naps.',
    messages: [
      'Your peace has a guest list, and the good people are all on it.',
      'Something small will go wrong. You will shrug and order dessert.',
      'Deep breaths, long walks, and a phone on silent. Bliss.',
    ],
  },
  {
    name: 'Main Character',
    color: '#ff8f7a',
    glow: '#ffd447',
    forecast: 'Golden-hour lighting, with a high of 31 compliments.',
    messages: [
      'The soundtrack starts when you walk in. Act accordingly.',
      'This is the year the plot gets really, really good.',
      'Someone will call you “a lot.” They mean “a legend.”',
    ],
  },
  {
    name: 'Soft Life',
    color: '#c7b6ff',
    glow: '#ffb38a',
    forecast: 'Long breakfasts, fresh flowers, and zero emails after 6pm.',
    messages: [
      'Rest is not a reward. It is the whole plan.',
      'Fresh sheets, good light, and nobody asking for a quick call.',
      'You will take the scenic route and arrive exactly on time.',
    ],
  },
  {
    name: 'Chaotic Good',
    color: '#8ee6c0',
    glow: '#ffd447',
    forecast: 'Unpredictable, with a strong chance of a great story.',
    messages: [
      'You will say yes to the odd invitation. It becomes the best night of the year.',
      'Plans are suggestions. Snacks are mandatory.',
      'Your group chat will need a recap. You will be the recap.',
    ],
  },
  {
    name: 'Ambitious',
    color: '#ffb347',
    glow: '#ff6f61',
    forecast: 'Rising momentum, with sudden bursts of “I actually did it.”',
    messages: [
      'That idea in your notes app is about to become real.',
      'You are not behind. You were loading. Now, launch.',
      'Small steps, big smiles, wonderful results.',
    ],
  },
]

const DEFAULT_MOOD = { color: '#8ee6c0', glow: '#8fd3ff' }

const vibesBackground = (color: string, glow: string) =>
  `radial-gradient(55% 45% at 85% 30%, ${glow}99, ${glow}00 70%), radial-gradient(50% 40% at 5% 75%, #fff7ec66, #fff7ec00 70%), linear-gradient(180deg, #ffc86b 0%, ${color} 14%, ${color} 84%, #0d4650 100%)`

export function VibesRoom() {
  const { playChime } = useExperience()
  const [active, setActive] = useState<number | null>(null)
  const [variant, setVariant] = useState(0)
  const mood = active !== null ? MOODS[active] : null
  const message = mood ? mood.messages[variant % mood.messages.length] : null

  const choose = (i: number) => {
    setVariant(i === active ? variant + 1 : Math.floor(Math.random() * 3))
    setActive(i)
    playChime()
  }

  return (
    <Scene id="vibes" label="The Good Vibes Room" tone="light" className="overflow-hidden px-5 pb-48 pt-28 md:px-16 md:pb-56 md:pt-40">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        initial={false}
        animate={{ background: vibesBackground(mood?.color ?? DEFAULT_MOOD.color, mood?.glow ?? DEFAULT_MOOD.glow) }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />

      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6"
        >
          <SceneEyebrow index="03" title="The Good Vibes Room" tone="text-foreground" />
          <h2 className="max-w-4xl text-balance font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
            Pick your{' '}
            <span className="bg-[linear-gradient(transparent_58%,var(--cream)_58%,var(--cream)_92%,transparent_92%)] px-1">2027</span>{' '}
            energy.
          </h2>
        </motion.div>

        <div role="radiogroup" aria-label="Your mood for 2027" className="flex flex-wrap gap-x-8 gap-y-2 md:gap-x-12">
          {MOODS.map((m, i) => {
            const selected = active === i
            return (
              <button
                key={m.name}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => choose(i)}
                className={cn(
                  'font-display text-4xl font-extrabold uppercase leading-none tracking-normal transition-all duration-500 md:text-7xl',
                  selected ? 'scale-[1.02] text-foreground' : 'text-outline hover:text-foreground/25',
                  active !== null && !selected && 'opacity-60 hover:opacity-100',
                )}
              >
                {m.name}
              </button>
            )
          })}
        </div>

        <div className="min-h-64 md:min-h-72" aria-live="polite">
          <AnimatePresence mode="wait">
            {mood && message ? (
              <motion.div key={`${mood.name}-${variant}`} className="flex max-w-4xl flex-col gap-8" exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}>
                <p className="font-display text-3xl font-semibold leading-[1.15] tracking-tight text-balance md:text-5xl">
                  {message.split(' ').map((word, i) => (
                    <motion.span
                      key={i}
                      className="mr-[0.25em] inline-block"
                      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ delay: i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {word}
                    </motion.span>
                  ))}
                </p>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="flex flex-col gap-6 border-l-2 border-foreground/30 pl-5 md:flex-row md:items-end md:justify-between md:gap-10"
                >
                  <p className="max-w-md font-sans text-sm leading-relaxed text-foreground/80 md:text-base">
                    <span className="mr-2 font-bold uppercase tracking-[0.25em] text-foreground">Forecast</span>
                    {mood.forecast}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVariant((v) => v + 1)}
                    className="self-start rounded-full bg-ink px-5 py-3 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-cream transition-transform hover:scale-105 active:scale-95 md:self-auto"
                  >
                    Another one
                  </button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-sans text-sm uppercase tracking-[0.3em] text-muted-foreground"
              >
                Choose one. The year is listening.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Scene>
  )
}
