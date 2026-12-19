
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useExperience } from './experience-provider'
import { Scene, SceneEyebrow } from './scene'

const WISHES = [
  'May it be gentle when you need gentle,',
  'loud when you need loud,',
  'and full of people who make you laugh.',
]

const GIFT_BG = [
  'radial-gradient(60% 30% at 50% 0%, color-mix(in oklab, var(--sun) 55%, transparent), transparent 70%)',
  'radial-gradient(40% 30% at 100% 60%, color-mix(in oklab, var(--mint) 35%, transparent), transparent 70%)',
  'radial-gradient(40% 30% at 0% 80%, color-mix(in oklab, var(--lavender) 40%, transparent), transparent 70%)',
  'linear-gradient(180deg, #5a2c6e 0%, var(--coral) 6%, var(--peach) 14%, var(--champagne) 30%, #fcecd2 60%, var(--cream) 100%)',
].join(', ')

export function Gift() {
  const { playChime } = useExperience()
  const [status, setStatus] = useState<'idle' | 'copied' | 'shared'>('idle')

  const share = async () => {
    const link = window.location.origin + window.location.pathname

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'The 2027 Experience',
          text: 'Something special is waiting for you. Experience the magic of 2027!',
          url: link,
        })
        setStatus('shared')
      } else {
        await navigator.clipboard.writeText(link)
        setStatus('copied')
      }
      playChime()
    } catch {
      try {
        await navigator.clipboard.writeText(link)
        setStatus('copied')
      } catch {
        setStatus('idle')
      }
    }

    setTimeout(() => setStatus('idle'), 2600)
  }

  return (
    <Scene
      id="gift"
      label="A Little Something For You"
      tone="light"
      background={GIFT_BG}
      className="flex flex-col px-5 pb-16 pt-36 md:px-16 md:pt-48"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-14 text-center">
        <SceneEyebrow index="06" title="A Little Something For You" />

        <div className="flex flex-col items-center gap-6">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="font-display text-2xl font-bold italic text-highlight md:text-3xl"
          >
            For you,
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-balance font-display text-4xl font-bold leading-[1] tracking-tight md:text-7xl"
          >
            may 2027 be the year you stop waiting for the right time.
          </motion.h2>

          <div className="flex flex-col gap-1 pt-2">
            {WISHES.map((wish, i) => (
              <motion.p
                key={wish}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 + i * 0.4, duration: 1 }}
                className="font-sans text-base leading-relaxed text-muted-foreground md:text-lg"
              >
                {wish}
              </motion.p>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 1 }}
          className="flex w-full max-w-2xl flex-col items-center gap-6 border-t border-border pt-10"
        >
          <p className="font-sans text-xs uppercase tracking-[0.35em] text-muted-foreground">
            Pass it on
          </p>

          <div className="flex w-full flex-col items-center gap-5 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => void share()}
              className="w-full rounded-full bg-ink px-10 py-4 font-display text-base font-bold uppercase tracking-[0.15em] text-sun transition-transform hover:scale-[1.03] active:scale-95 sm:w-auto"
            >
              {status === 'copied'
                ? 'Link copied'
                : status === 'shared'
                  ? 'Sent into 2027'
                  : 'Share the experience'}
            </button>

            <a
              href="#opening"
              className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground underline decoration-border underline-offset-8 transition-colors hover:text-foreground"
            >
              Start again
            </a>
          </div>

          <p className="sr-only" aria-live="polite">
            {status === 'copied' ? 'Link copied to clipboard' : status === 'shared' ? 'Shared' : ''}
          </p>
        </motion.div>
      </div>

      <footer className="mx-auto mt-24 flex w-full max-w-6xl justify-center font-sans text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
        <span>Happy New Year 2027</span>
      </footer>
    </Scene>
  )
}
