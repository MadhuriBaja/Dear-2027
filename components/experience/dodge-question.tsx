'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useExperience } from './experience-provider'

const GIVE_UP_AFTER = 7
const DODGE_LINES = [
  'Let me think about it',
  'Hmm, one sec',
  'Making a pros list',
  'Asking my group chat',
  'Consulting my horoscope',
  'Sleeping on it',
  'Okay, almost ready',
]

export function DodgeQuestion() {
  const { playChime } = useExperience()
  const arenaRef = useRef<HTMLDivElement>(null)
  const dodgeRef = useRef<HTMLButtonElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dodges, setDodges] = useState(0)
  const [answered, setAnswered] = useState(false)
  const gaveUp = dodges >= GIVE_UP_AFTER

  const dodge = (pointerX?: number, pointerY?: number) => {
    if (gaveUp) return
    const arena = arenaRef.current?.getBoundingClientRect()
    const el = dodgeRef.current
    if (!arena || !el) return

    const btn = { width: el.offsetWidth, height: el.offsetHeight }
    const homeLeft = arena.left + el.offsetLeft
    const homeTop = arena.top + el.offsetTop
    const px = pointerX ?? homeLeft + offset.x + btn.width / 2
    const py = pointerY ?? homeTop + offset.y + btn.height / 2

    let best = { x: 0, y: 0, d: -1 }
    for (let i = 0; i < 12; i++) {
      const left = arena.left + Math.random() * Math.max(0, arena.width - btn.width)
      const top = arena.top + Math.random() * Math.max(0, arena.height - btn.height)
      const d = Math.hypot(left + btn.width / 2 - px, top + btn.height / 2 - py)
      if (d > best.d) best = { x: left - homeLeft, y: top - homeTop, d }
    }
    setOffset({ x: best.x, y: best.y })
    setDodges((n) => n + 1)
  }

  const sayYes = () => {
    setAnswered(true)
    playChime()
  }

  return (
    <div className="relative flex flex-col items-center gap-10 pt-10 text-center md:pt-20">
      <p className="font-sans text-xs uppercase tracking-[0.35em] text-muted-foreground">One question. Be honest.</p>
      <h3 className="max-w-4xl text-balance font-display text-4xl font-bold leading-[1] tracking-tight md:text-7xl">
        Are you going to stop overthinking in 2027?
      </h3>

      <AnimatePresence mode="wait">
        {answered ? (
          <motion.div
            key="answer"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-3"
          >
            <p className="font-display text-3xl font-bold text-highlight md:text-5xl">Wonderful. It&apos;s official.</p>
            <p className="max-w-md text-balance font-sans text-base leading-relaxed text-foreground/80">
              {dodges > 0
                ? `${dodges} tiny hesitations, then a yes. That counts. 2027 is an overthinking-free zone now.`
                : 'Not a single hesitation. 2027 is already going beautifully.'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="buttons"
            ref={arenaRef}
            exit={{ opacity: 0, y: 20 }}
            className="relative flex h-56 w-full max-w-2xl items-start justify-center gap-4 md:h-64"
          >
            <button
              type="button"
              onClick={sayYes}
              className="rounded-full bg-ink px-10 py-4 font-display text-lg font-bold tracking-tight text-sun transition-transform hover:scale-105 active:scale-95"
            >
              Yes
            </button>
            <motion.button
              ref={dodgeRef}
              type="button"
              animate={{ x: offset.x, y: offset.y, rotate: gaveUp ? 0 : (dodges % 2 === 0 ? -1 : 1) * Math.min(dodges * 2, 8) }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && dodge(e.clientX, e.clientY)}
              onPointerDown={(e) => {
                if (gaveUp) return
                e.preventDefault()
                dodge(e.clientX, e.clientY)
              }}
              onClick={() => gaveUp && sayYes()}
              onFocus={() => dodges > 0 && !gaveUp && dodge()}
              className="touch-manipulation whitespace-nowrap rounded-full border-2 border-ink/40 bg-cream/40 px-6 py-4 font-sans text-sm font-semibold uppercase tracking-[0.2em] text-ink backdrop-blur-sm"
            >
              {gaveUp ? 'Okay, yes!' : DODGE_LINES[dodges % DODGE_LINES.length]}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {!answered && dodges > 2 && (
        <p className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground" aria-live="polite">
          {gaveUp ? 'Even the button believes in you now.' : `Hesitations so far · ${dodges}`}
        </p>
      )}
    </div>
  )
}
