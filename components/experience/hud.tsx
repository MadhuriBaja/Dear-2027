'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExperience, type SceneId } from './experience-provider'

export const SCENE_NAV: { id: SceneId; label: string }[] = [
  { id: 'opening', label: 'The Opening' },
  { id: 'roast', label: 'The Roast Room' },
  { id: 'vibes', label: 'The Good Vibes Room' },
  { id: 'surprise', label: 'The Surprise Room' },
  { id: 'finale', label: 'The Grand Celebration' },
  { id: 'gift', label: 'A Little Something' },
]

const ROOM_DOTS: Record<SceneId, string> = {
  opening: 'var(--coral)',
  roast: 'var(--sun)',
  vibes: 'var(--mint)',
  surprise: 'var(--turquoise)',
  finale: 'var(--lavender)',
  gift: 'var(--peach)',
}

export function Hud() {
  const { entered, activeScene, musicOn, toggleMusic } = useExperience()
  const activeIndex = SCENE_NAV.findIndex((s) => s.id === activeScene)
  const active = SCENE_NAV[activeIndex]

  return (
    <AnimatePresence>
      {entered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="pointer-events-none fixed inset-0 z-40"
        >
          <header className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-4 py-4 md:px-10 md:py-5">
            <a
              href="#opening"
              className="pointer-events-auto rounded-full bg-ink/45 px-4 py-2 font-display text-sm font-bold tracking-tight text-cream backdrop-blur-md"
            >
              The <span className="text-sun">2027</span> Experience
            </a>
            <div
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink/45 px-4 py-2 font-sans text-xs uppercase tracking-[0.3em] text-cream/75 backdrop-blur-md"
              aria-live="polite"
            >
              <span className="tabular-nums text-cream">{String(activeIndex + 1).padStart(2, '0')}</span>
              <span aria-hidden className="hidden h-px w-6 bg-cream/30 sm:block" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35 }}
                  className="hidden sm:inline"
                >
                  {active.label}
                </motion.span>
              </AnimatePresence>
            </div>
          </header>

          <nav
            aria-label="Rooms"
            className="pointer-events-auto absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full bg-ink/45 px-2 py-3 backdrop-blur-md md:flex"
          >
            {SCENE_NAV.map((scene) => (
              <a
                key={scene.id}
                href={`#${scene.id}`}
                aria-label={scene.label}
                aria-current={scene.id === activeScene ? 'true' : undefined}
                className="group relative flex size-6 items-center justify-center"
              >
                <span className="pointer-events-none absolute right-9 whitespace-nowrap rounded-full bg-ink/80 px-3 py-1 font-sans text-[11px] uppercase tracking-[0.2em] text-cream opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {scene.label}
                </span>
                <span
                  className={cn(
                    'block rounded-full transition-all duration-500',
                    scene.id === activeScene ? 'size-2.5' : 'size-1.5 bg-cream/45 group-hover:bg-cream',
                  )}
                  style={scene.id === activeScene ? { background: ROOM_DOTS[scene.id] } : undefined}
                />
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicOn}
            className="pointer-events-auto absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-ink/55 px-4 py-2.5 font-sans text-xs uppercase tracking-[0.25em] text-cream backdrop-blur-md transition-colors hover:bg-ink/75 md:bottom-8 md:left-10"
          >
            <span aria-hidden className="flex h-3.5 items-end gap-[3px]">
              {[0, 1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  className="block w-[2px] rounded-full bg-sun"
                  animate={musicOn ? { height: ['30%', '100%', '45%', '80%', '30%'] } : { height: '20%' }}
                  transition={musicOn ? { duration: 1.1, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' } : { duration: 0.3 }}
                />
              ))}
            </span>
            {musicOn ? 'Sound on' : 'Sound off'}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
