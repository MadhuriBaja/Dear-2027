'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Scene, SceneEyebrow } from './scene'
import { DodgeQuestion } from './dodge-question'

const AWARDS = [
  { category: 'Most Tabs Open, Zero Tabs Read', citation: '147 tabs. All of them very important.' },
  { category: 'Excellence in “Just One More Episode”', citation: 'Season finale at 2:14am. Zero regrets.' },
  { category: 'Best Voice Note Over Four Minutes', citation: 'A podcast, honestly. The fans loved it.' },
]

const ROAST_BG = [
  'radial-gradient(45% 35% at 92% 18%, color-mix(in oklab, var(--cream) 55%, transparent), transparent 70%)',
  'radial-gradient(40% 30% at 5% 70%, color-mix(in oklab, var(--orange) 35%, transparent), transparent 70%)',
  'linear-gradient(180deg, #ff8a73 0%, var(--peach) 10%, #ffc85a 32%, var(--sun) 55%, var(--sun) 82%, #ffc86b 100%)',
].join(', ')

export function RoastRoom() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <Scene id="roast" label="The Roast Room" tone="light" background={ROAST_BG} className="px-5 py-28 md:px-16 md:py-40">
      <div className="mx-auto flex max-w-6xl flex-col gap-16 md:gap-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6"
        >
          <SceneEyebrow index="02" title="The Roast Room" />
          <h2 className="max-w-4xl text-balance font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
            A tiny toast to 2026.
            <span className="block text-highlight">Lovingly roasted.</span>
          </h2>
          <p className="max-w-md font-sans text-base leading-relaxed text-muted-foreground md:text-lg">
            Three awards, one question, and then we never speak of it again.
          </p>
        </motion.div>

        <ol className="flex flex-col border-t border-border">
          {AWARDS.map((award, i) => {
            const isOpen = open === i
            return (
              <motion.li
                key={award.category}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ delay: i * 0.08, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="border-b border-border"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  onMouseEnter={() => setOpen(i)}
                  className="group flex w-full flex-col gap-3 py-6 text-left md:flex-row md:items-center md:justify-between md:py-8"
                >
                  <span
                    className={cn(
                      'font-display text-2xl font-semibold leading-tight tracking-tight transition-all duration-500 md:text-4xl',
                      isOpen ? 'translate-x-2 text-foreground' : 'text-foreground/60 group-hover:text-foreground/85',
                    )}
                  >
                    {award.category}
                  </span>
                  <span className="flex min-h-7 items-center md:justify-end">
                    <AnimatePresence mode="wait" initial={false}>
                      {isOpen ? (
                        <motion.span
                          key="winner"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: 0.35 }}
                          className="flex flex-col gap-1 md:items-end"
                        >
                          <span className="font-sans text-xs font-bold uppercase tracking-[0.35em] text-highlight">Winner: You</span>
                          <span className="font-sans text-sm text-foreground/80">{award.citation}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="envelope"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="font-sans text-xs uppercase tracking-[0.35em] text-muted-foreground"
                        >
                          Open envelope
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </button>
              </motion.li>
            )
          })}
        </ol>

        <DodgeQuestion />
      </div>
    </Scene>
  )
}
