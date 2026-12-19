'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useExperience } from './experience-provider'

const LINES = [
  'Hi. It’s you, from the very end of 2027.',
  'I can’t tell you everything. Spoilers.',
  'But this year was full. Big laughs, new places, and a few days so good we still talk about them.',
  'Keep the friends who make you laugh until you cry. They were the best part.',
  'Oh, and wear the nice outfit. The occasion is now.',
]

export function FutureLetter() {
  const { playChime, recipient } = useExperience()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-8">
      <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">A letter arrived from next year.</h3>

      <div className="relative" style={{ perspective: 1200 }}>
        <AnimatePresence mode="wait" initial={false}>
          {!open ? (
            <motion.button
              key="envelope"
              type="button"
              onClick={() => {
                setOpen(true)
                playChime()
              }}
              exit={{ rotateX: -70, opacity: 0, y: 30, transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
              whileHover={{ y: -6, rotate: -1 }}
              className="group relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-lg bg-peach shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)]"
              aria-label="Break the seal and read the letter"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-1/2 origin-top"
                style={{ background: 'linear-gradient(to bottom right, transparent 49.5%, rgb(34 21 61 / 0.18) 50%, transparent 50.5%), linear-gradient(to bottom left, transparent 49.5%, rgb(34 21 61 / 0.18) 50%, transparent 50.5%)' }}
              />
              <span className="relative flex size-16 items-center justify-center rounded-full bg-coral-deep font-display text-lg font-extrabold text-cream shadow-[0_0_0_6px_color-mix(in_oklab,var(--coral)_35%,transparent)] transition-transform duration-500 group-hover:scale-110">
                27
              </span>
              <span className="absolute bottom-5 font-sans text-[10px] font-semibold uppercase tracking-[0.35em] text-ink/75">
                Break the seal
              </span>
            </motion.button>
          ) : (
            <motion.article
              key="letter"
              initial={{ opacity: 0, y: 60, rotateX: 25 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-4 rounded-lg bg-cream p-6 text-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] md:p-8"
            >
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.35em] text-coral-deep">December 31, 2027 · 23:58</p>
              <p className="font-display text-xl font-bold">Dear {recipient || 'you'},</p>
              {LINES.map((line, i) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.35, duration: 0.6 }}
                  className="font-sans text-sm leading-relaxed md:text-base"
                >
                  {line}
                </motion.p>
              ))}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + LINES.length * 0.35 }}
                className="font-display text-lg font-bold italic"
              >
                — Future you
              </motion.p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="self-start font-sans text-[10px] font-bold uppercase tracking-[0.3em] underline underline-offset-4"
              >
                Seal it again
              </button>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
