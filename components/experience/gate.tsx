'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion'
import { useExperience } from './experience-provider'

const HOLD_MS = 1300
const RING = 2 * Math.PI * 46

function useCountdownTo2027() {
  const [remaining, setRemaining] = useState<string | null>(null)
  useEffect(() => {
    const target = new Date(2027, 0, 1).getTime()
    const update = () => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setRemaining('It is already 2027 where you are')
        return
      }
      const d = Math.floor(diff / 86_400_000)
      const h = Math.floor((diff / 3_600_000) % 24)
      const m = Math.floor((diff / 60_000) % 60)
      const s = Math.floor((diff / 1000) % 60)
      const pad = (n: number) => String(n).padStart(2, '0')
      setRemaining(`${d}d ${pad(h)}:${pad(m)}:${pad(s)} until midnight`)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])
  return remaining
}

export function Gate() {
  const { entered, enter, recipient } = useExperience()
  const progress = useMotionValue(0)
  const dashOffset = useTransform(progress, (p) => RING * (1 - p))
  const labelOpacity = useTransform(progress, [0, 0.15], [1, 0.35])
  const holding = useRef(false)
  const [isHolding, setIsHolding] = useState(false)
  const remaining = useCountdownTo2027()

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !entered)
    return () => document.documentElement.classList.remove('locked')
  }, [entered])

  useEffect(() => {
    if (entered) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = now - last
      last = now
      const p = progress.get()
      const next = holding.current ? Math.min(1, p + dt / HOLD_MS) : Math.max(0, p - dt / 500)
      progress.set(next)
      if (next >= 1) {
        holding.current = false
        enter()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [entered, enter, progress])

  const press = (on: boolean) => {
    holding.current = on
    setIsHolding(on)
  }

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          key="gate"
          role="dialog"
          aria-modal="true"
          aria-label="Enter The 2027 Experience"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-background px-6 py-10"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(80% 45% at 50% 110%, color-mix(in oklab, var(--coral) 70%, transparent), transparent 70%), radial-gradient(45% 30% at 50% 100%, color-mix(in oklab, var(--sun) 55%, transparent), transparent 70%), radial-gradient(60% 50% at 15% 10%, color-mix(in oklab, var(--purple) 45%, transparent), transparent 70%), radial-gradient(50% 40% at 90% 30%, color-mix(in oklab, var(--turquoise) 22%, transparent), transparent 70%), var(--plum)',
            }}
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 1.2 }}
            className="relative font-sans text-xs uppercase tracking-[0.4em] text-muted-foreground tabular-nums"
          >
            {remaining ?? '\u00a0'}
          </motion.p>

          <div className="relative flex flex-col items-center gap-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-4"
            >
              {recipient && (
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.4em] text-sun">For {recipient}</span>
              )}
              <h1 className="max-w-3xl text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
                Something is waiting on the other side of midnight.
              </h1>
            </motion.div>

            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: isHolding ? 0.94 : 1 }}
              transition={{ delay: isHolding ? 0 : 1.1, duration: 0.5 }}
              onPointerDown={(e) => {
                press(true)
                try {
                  e.currentTarget.setPointerCapture(e.pointerId)
                } catch {}
              }}
              onPointerUp={() => press(false)}
              onPointerCancel={() => press(false)}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault()
                  press(true)
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') press(false)
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="group relative flex size-36 touch-none select-none items-center justify-center rounded-full bg-cream/10 backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun"
              aria-label="Press and hold to enter"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r="46" fill="none" stroke="var(--border)" strokeWidth="1" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="var(--sun)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={RING}
                  style={{ strokeDashoffset: dashOffset }}
                />
              </svg>
              <motion.span
                style={{ opacity: labelOpacity }}
                className="font-sans text-[11px] uppercase leading-relaxed tracking-[0.3em] text-foreground"
              >
                Hold
                <br />
                to open
              </motion.span>
            </motion.button>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6, duration: 1 }}
            className="relative font-sans text-xs tracking-[0.2em] text-muted-foreground"
          >
            Sound will play. Headphones recommended.
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
