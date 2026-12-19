'use client'

import { useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useExperience, type SceneId } from './experience-provider'

type SceneProps = {
  id: SceneId
  label: string
  tone?: 'light' | 'dark'
  background?: string
  className?: string
  children: React.ReactNode
}

export function Scene({ id, label, tone = 'dark', background, className, children }: SceneProps) {
  const ref = useRef<HTMLElement>(null)
  const crossingCenter = useInView(ref, { margin: '-50% 0px -50% 0px' })
  const { setActiveScene } = useExperience()

  useEffect(() => {
    if (crossingCenter) setActiveScene(id)
  }, [crossingCenter, id, setActiveScene])

  return (
    <section
      id={id}
      ref={ref}
      aria-label={label}
      className={cn('relative isolate min-h-svh w-full', tone === 'light' ? 'room-light' : 'room-dark', className)}
      style={background ? { background } : undefined}
    >
      {children}
    </section>
  )
}

export function SceneEyebrow({ index, title, tone = 'text-highlight' }: { index: string; title: string; tone?: string }) {
  return (
    <div className="flex items-center gap-4 font-sans text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
      <span className={tone}>{index}</span>
      <span aria-hidden className="h-px w-12 bg-border" />
      <span>{title}</span>
    </div>
  )
}
