'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExperience } from './experience-provider'

const FORTUNES = [
  { title: 'The Open Door', line: 'A last-minute invitation leads somewhere wonderful. Go.' },
  { title: 'The Long Lunch', line: 'A conversation in spring changes the shape of your year.' },
  { title: 'The Return', line: 'Something you gave up on comes back, and this time you are ready.' },
  { title: 'The Small Win', line: 'You will finish the thing. Then you will tell everyone. Correctly.' },
  { title: 'The New Room', line: 'A place you have never been will feel like home by October.' },
  { title: 'The Loud Laugh', line: 'You will laugh so hard in public that strangers join in.' },
  { title: 'The Golden Hour', line: 'A photo from this year becomes your favourite one ever.' },
  { title: 'The Signal', line: 'The answer you keep waiting for is already in your notes app.' },
]

const GLYPHS = ['I', 'II', 'III']
const CARD_BACKS = [
  'linear-gradient(150deg, var(--sun), var(--orange))',
  'linear-gradient(150deg, var(--mint), var(--turquoise))',
  'linear-gradient(150deg, var(--lavender), var(--coral))',
]

function draw(): typeof FORTUNES {
  return [...FORTUNES].sort(() => Math.random() - 0.5).slice(0, 3)
}

export function FortuneDeck() {
  const { playChime } = useExperience()
  const [hand, setHand] = useState(() => FORTUNES.slice(0, 3))
  const [picked, setPicked] = useState<number | null>(null)
  const [round, setRound] = useState(0)

  const reshuffle = () => {
    setPicked(null)
    setTimeout(() => {
      setHand(draw())
      setRound((r) => r + 1)
    }, 500)
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">Pick one. Don&apos;t overthink it.</h3>
        {picked !== null && (
          <button
            type="button"
            onClick={reshuffle}
            className="shrink-0 font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground underline decoration-border underline-offset-8 transition-colors hover:text-foreground"
          >
            Shuffle
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-5" style={{ perspective: 1400 }}>
        {hand.map((fortune, i) => {
          const isPicked = picked === i
          const dimmed = picked !== null && !isPicked
          return (
            <motion.button
              key={`${round}-${i}`}
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setPicked(i)
                playChime()
              }}
              aria-label={isPicked ? `${fortune.title}: ${fortune.line}` : `Card ${GLYPHS[i]}, face down`}
              initial={{ opacity: 0, y: 40, rotate: (i - 1) * 6 }}
              animate={{
                opacity: dimmed ? 0.25 : 1,
                y: isPicked ? -12 : 0,
                rotate: isPicked ? 0 : (i - 1) * 3,
                rotateY: isPicked ? 180 : 0,
                scale: isPicked ? 1.04 : 1,
              }}
              whileHover={picked === null ? { y: -14, rotate: 0 } : undefined}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: picked === null ? i * 0.08 : 0 }}
              className="relative aspect-[2/3] w-full disabled:cursor-default"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <span
                className="absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-lg p-3 text-ink md:p-5"
                style={{ backfaceVisibility: 'hidden', background: CARD_BACKS[i] }}
              >
                <span aria-hidden className="absolute inset-2 rounded-md border border-ink/20" />
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-ink/70">2027</span>
                <span className="font-display text-3xl font-bold md:text-5xl">{GLYPHS[i]}</span>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-ink/70">Fortune</span>
              </span>
              <span
                aria-hidden
                className="absolute inset-0 flex flex-col justify-between gap-3 rounded-lg bg-cream p-3 text-left text-ink md:p-5"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <span className="font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-coral-deep md:text-[10px]">{fortune.title}</span>
                <span className="font-display text-xs font-semibold leading-snug md:text-lg">{fortune.line}</span>
              </span>
            </motion.button>
          )
        })}
      </div>
      <p className={cn('font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground transition-opacity', picked !== null && 'opacity-0')}>
        The cards were shuffled the moment you arrived.
      </p>
    </div>
  )
}
