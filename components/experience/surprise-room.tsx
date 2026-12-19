'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExperience } from './experience-provider'
import { Scene, SceneEyebrow } from './scene'
import { FortuneDeck } from './fortune-deck'
import { FutureLetter } from './future-letter'

const SECRETS = [
  { text: 'your laugh is contagious', className: 'left-[6%] top-[14%] -rotate-3 text-sun' },
  { text: 'say yes to the trip', className: 'right-[8%] top-[24%] rotate-2 text-mint' },
  { text: 'someone smiles when they see your name', className: 'left-[30%] top-[5%] text-peach' },
  { text: 'a new favourite song is coming', className: 'left-[8%] bottom-[30%] rotate-1 text-sky' },
  { text: 'someone is proud of you', className: 'right-[6%] bottom-[14%] -rotate-2 text-lavender' },
  { text: 'the best day of 2027 is not far', className: 'left-[34%] bottom-[5%] rotate-[1.5deg] text-coral' },
]

const SURPRISE_BG = [
  'radial-gradient(50% 35% at 90% 10%, color-mix(in oklab, var(--turquoise) 45%, transparent), transparent 70%)',
  'radial-gradient(45% 35% at 0% 60%, color-mix(in oklab, var(--mint) 18%, transparent), transparent 70%)',
  'radial-gradient(60% 30% at 50% 100%, color-mix(in oklab, var(--purple) 45%, transparent), transparent 70%)',
  'linear-gradient(180deg, var(--lagoon) 0%, #0b3b4c 45%, #1d2b55 85%, #23204f 100%)',
].join(', ')

export function SurpriseRoom() {
  const { playChime } = useExperience()
  const sectionRef = useRef<HTMLDivElement>(null)
  const secretRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [found, setFound] = useState<boolean[]>(() => SECRETS.map(() => false))
  const foundCount = found.filter(Boolean).length
  const allFound = foundCount === SECRETS.length

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const section = sectionRef.current
    if (!section) return
    const rect = section.getBoundingClientRect()
    section.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    section.style.setProperty('--my', `${e.clientY - rect.top}px`)

    secretRefs.current.forEach((el, i) => {
      if (!el || found[i]) return
      const r = el.getBoundingClientRect()
      const near = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < Math.max(90, r.width / 2)
      if (near) {
        setFound((prev) => {
          if (prev[i]) return prev
          const next = [...prev]
          next[i] = true
          return next
        })
        playChime()
      }
    })
  }

  return (
    <Scene id="surprise" label="The Surprise Room" background={SURPRISE_BG}>
      <div
        ref={sectionRef}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        className="relative overflow-hidden px-5 py-28 md:px-16 md:py-40"
        style={{ '--mx': '50%', '--my': '-400px' } as React.CSSProperties}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(280px circle at var(--mx) var(--my), color-mix(in oklab, var(--sun) 16%, transparent), transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            maskImage: 'radial-gradient(170px circle at var(--mx) var(--my), black 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(170px circle at var(--mx) var(--my), black 30%, transparent 100%)',
          }}
        >
          {SECRETS.map((secret, i) => (
            <span
              key={secret.text}
              ref={(el) => {
                secretRefs.current[i] = el
              }}
              className={cn('absolute max-w-[14rem] font-display text-lg font-semibold italic leading-tight tracking-tight md:max-w-none md:text-2xl', secret.className)}
            >
              {secret.text}
            </span>
          ))}
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col gap-16 md:gap-24">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          >
            <div className="flex flex-col gap-6">
              <SceneEyebrow index="04" title="The Surprise Room" />
              <h2 className="max-w-3xl text-balance font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
                Move slowly.
                <span className="block text-mint">Little joys are hiding.</span>
              </h2>
              <p className="max-w-md font-sans text-base leading-relaxed text-muted-foreground">
                Wander with your cursor, or tap around on a phone. Six kind notes are waiting in the dark.
              </p>
            </div>
            <div className="flex flex-col gap-2 md:items-end" aria-live="polite">
              <div className="flex gap-1.5" aria-hidden>
                {found.map((f, i) => (
                  <span key={i} className={cn('h-1 w-6 rounded-full transition-colors duration-700', f ? 'bg-sun' : 'bg-border')} />
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={allFound ? 'all' : foundCount}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-xs font-sans text-xs uppercase leading-relaxed tracking-[0.25em] text-muted-foreground md:text-right"
                >
                  {allFound
                    ? 'All six found. Curiosity looks good on you.'
                    : `${foundCount} of ${SECRETS.length} secrets found`}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="grid gap-20 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <FortuneDeck />
            </div>
            <div className="lg:col-span-5">
              <FutureLetter />
            </div>
          </div>
        </div>
      </div>
    </Scene>
  )
}
