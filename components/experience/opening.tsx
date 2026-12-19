'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useExperience } from './experience-provider'
import { Scene } from './scene'

const OPENING_BG = [
  'radial-gradient(70% 40% at 50% 100%, color-mix(in oklab, var(--sun) 70%, transparent), transparent 70%)',
  'radial-gradient(50% 45% at 8% 25%, color-mix(in oklab, var(--turquoise) 30%, transparent), transparent 70%)',
  'radial-gradient(45% 40% at 95% 20%, color-mix(in oklab, var(--lavender) 35%, transparent), transparent 70%)',
  'linear-gradient(180deg, var(--plum) 0%, #4b2a7a 38%, #b44f8a 72%, var(--coral) 92%, #ff8a73 100%)',
].join(', ')

const SPARKLES = [
  { className: 'left-[12%] top-[22%] size-3', color: 'bg-sun', delay: '0s' },
  { className: 'right-[14%] top-[30%] size-2', color: 'bg-mint', delay: '1.2s' },
  { className: 'left-[20%] bottom-[24%] size-2', color: 'bg-sky', delay: '2.1s' },
  { className: 'right-[22%] bottom-[30%] size-3', color: 'bg-peach', delay: '0.6s' },
  { className: 'left-[48%] top-[16%] size-1.5', color: 'bg-lavender', delay: '1.7s' },
]

const DIGITS = ['2', '0', '2', '7']
const DEPTH = [1.2, 0.6, 0.9, 1.6]

function Digit({ char, index, px, py, entered }: { char: string; index: number; px: MotionValue<number>; py: MotionValue<number>; entered: boolean }) {
  const x = useTransform(px, (v) => v * 28 * DEPTH[index])
  const y = useTransform(py, (v) => v * 18 * DEPTH[index])
  return (
    <motion.span style={{ x, y }} className="inline-block">
      <motion.span
        className="sheen inline-block"
        style={{ animationDelay: `${index * 0.25}s` }}
        initial={{ y: '110%', opacity: 0, filter: 'blur(20px)' }}
        animate={entered ? { y: '0%', opacity: 1, filter: 'blur(0px)' } : {}}
        transition={{ delay: 0.9 + index * 0.14, duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {char}
      </motion.span>
    </motion.span>
  )
}

export function Opening() {
  const { entered } = useExperience()
  const ref = useRef<HTMLDivElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const px = useSpring(rawX, { stiffness: 50, damping: 20 })
  const py = useSpring(rawY, { stiffness: 50, damping: 20 })

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.35])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const lineY = useTransform(scrollYProgress, [0, 1], [0, -120])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2)
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [rawX, rawY])

  return (
    <Scene id="opening" label="The Opening" className="overflow-hidden" background={OPENING_BG}>
      <div ref={ref} className="relative flex min-h-svh flex-col items-center justify-center px-4">
        {SPARKLES.map((s, i) => (
          <motion.span
            key={i}
            aria-hidden
            initial={{ opacity: 0, scale: 0 }}
            animate={entered ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 2.6 + i * 0.15, type: 'spring', stiffness: 200 }}
            className={`pointer-events-none absolute ${s.className}`}
          >
            <span className={`float block size-full rounded-[2px] ${s.color}`} style={{ animationDelay: s.delay }} />
          </motion.span>
        ))}

        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.2em' }}
          animate={entered ? { opacity: 1, letterSpacing: '0.6em' } : {}}
          transition={{ delay: 0.6, duration: 2, ease: 'easeOut' }}
          className="mb-4 font-sans text-[10px] font-semibold uppercase text-sun md:text-xs"
        >
          Welcome to
        </motion.p>

        <motion.h2
          style={{ scale, opacity }}
          className="flex select-none overflow-hidden font-display text-[22vw] font-extrabold leading-[0.95] tracking-[-0.06em] md:text-[21vw]"
          aria-label="2027"
        >
          {DIGITS.map((char, i) => (
            <Digit key={i} char={char} index={i} px={px} py={py} entered={entered} />
          ))}
        </motion.h2>

        <motion.div style={{ y: lineY }} className="mt-6 flex flex-col items-center gap-2 text-center">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 2, duration: 1.2 }}
            className="font-display text-xl font-semibold tracking-tight text-balance md:text-3xl"
          >
            365 brand-new days. Let&apos;s make them good ones.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={entered ? { opacity: 1 } : {}}
            transition={{ delay: 2.4, duration: 1.2 }}
            className="font-sans text-sm text-cream/85 md:text-base"
          >
            Six rooms of small joys. One of them is all about you.
          </motion.p>
        </motion.div>

        <motion.a
          href="#roast"
          initial={{ opacity: 0 }}
          animate={entered ? { opacity: 1 } : {}}
          transition={{ delay: 3, duration: 1 }}
          className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 font-sans text-[10px] uppercase font-semibold tracking-[0.4em] text-ink transition-opacity hover:opacity-70"
        >
          Enter the rooms
          <span aria-hidden className="relative block h-12 w-px overflow-hidden bg-ink/25">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-ink"
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </motion.a>
      </div>
    </Scene>
  )
}
