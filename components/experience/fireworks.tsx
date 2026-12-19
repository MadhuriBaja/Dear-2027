'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const PALETTE = ['#ff6f61', '#ffb38a', '#ffd447', '#ff9a3c', '#8ee6c0', '#8fd3ff', '#2ec4b6', '#c7b6ff', '#fff7ec']

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
type Rocket = { x: number; y: number; vx: number; vy: number; ty: number; color: string }
type Confetto = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; life: number }

export type FireworksHandle = {
  burst: (x: number, y: number) => void
  launch: () => void
  confetti: () => void
}

type Props = {
  auto: boolean
  onBurst?: () => void
}

export const Fireworks = forwardRef<FireworksHandle, Props>(function Fireworks({ auto, onBurst }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const state = useRef({ sparks: [] as Spark[], rockets: [] as Rocket[], confetti: [] as Confetto[], w: 0, h: 0 })
  const autoRef = useRef(auto)
  const onBurstRef = useRef(onBurst)
  autoRef.current = auto
  onBurstRef.current = onBurst

  const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)]

  const explode = (x: number, y: number, color = pick()) => {
    const s = state.current
    const count = 90 + Math.floor(Math.random() * 60)
    const secondary = Math.random() > 0.5 ? pick() : color
    const ring = Math.random() > 0.6
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count
      const speed = ring ? 4.2 : Math.random() * 5 + 1
      s.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        max: 60 + Math.random() * 40,
        color: i % 3 === 0 ? secondary : color,
        size: Math.random() * 1.6 + 0.8,
      })
    }
    if (s.sparks.length > 2600) s.sparks.splice(0, s.sparks.length - 2600)
    onBurstRef.current?.()
  }

  const launch = (tx?: number, ty?: number) => {
    const s = state.current
    const x = tx ?? s.w * (0.15 + Math.random() * 0.7)
    const target = ty ?? s.h * (0.15 + Math.random() * 0.35)
    s.rockets.push({ x: x + (Math.random() - 0.5) * 80, y: s.h + 10, vx: (Math.random() - 0.5) * 1.2, vy: -(Math.sqrt(2 * 0.12 * (s.h - target)) || 12), ty: target, color: pick() })
  }

  const confetti = () => {
    const s = state.current
    for (let i = 0; i < 220; i++) {
      const fromLeft = i % 2 === 0
      s.confetti.push({
        x: fromLeft ? -10 : s.w + 10,
        y: s.h * (0.5 + Math.random() * 0.4),
        vx: (fromLeft ? 1 : -1) * (Math.random() * 9 + 4),
        vy: -(Math.random() * 12 + 6),
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        w: Math.random() * 8 + 5,
        h: Math.random() * 4 + 3,
        color: pick(),
        life: 0,
      })
    }
  }

  useImperativeHandle(ref, () => ({ burst: (x, y) => launch(x, y), launch: () => launch(), confetti }))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const s = state.current
    let raf = 0
    let visible = false
    let frame = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      s.w = rect.width
      s.h = rect.height
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
    })
    observer.observe(canvas)

    const tick = () => {
      if (!visible) {
        raf = 0
        return
      }
      frame++
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, s.w, s.h)
      ctx.globalCompositeOperation = 'lighter'

      if (autoRef.current && frame % 28 === 0) launch()

      for (let i = s.rockets.length - 1; i >= 0; i--) {
        const r = s.rockets[i]
        r.x += r.vx
        r.y += r.vy
        r.vy += 0.12
        ctx.fillStyle = r.color
        ctx.fillRect(r.x - 1, r.y, 2, 6)
        if (r.vy >= 0 || r.y <= r.ty) {
          explode(r.x, r.y, r.color)
          s.rockets.splice(i, 1)
        }
      }

      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const p = s.sparks[i]
        p.vx *= 0.965
        p.vy = p.vy * 0.965 + 0.05
        p.x += p.vx
        p.y += p.vy
        p.life++
        const a = 1 - p.life / p.max
        if (a <= 0) {
          s.sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = a
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (0.5 + a), 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'
      for (let i = s.confetti.length - 1; i >= 0; i--) {
        const c = s.confetti[i]
        c.vx *= 0.985
        c.vy = c.vy * 0.985 + 0.22
        c.x += c.vx + Math.sin(c.life * 0.08) * 0.6
        c.y += c.vy
        c.rot += c.vr
        c.life++
        if (c.y > s.h + 20 || c.life > 420) {
          s.confetti.splice(i, 1)
          continue
        }
        ctx.globalAlpha = 1
        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.rotate(c.rot)
        ctx.scale(1, Math.cos(c.life * 0.15))
        ctx.fillStyle = c.color
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h)
        ctx.restore()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', resize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
})
