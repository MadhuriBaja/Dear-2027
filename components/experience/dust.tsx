'use client'

import { useEffect, useRef } from 'react'

type Mote = { x: number; y: number; z: number; r: number; vx: number; vy: number; tw: number }

export function Dust() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let raf = 0
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const count = Math.round(Math.min(110, (w * h) / 14000))
    const motes: Mote[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.9 + 0.1,
      r: Math.random() * 1.3 + 0.2,
      vx: (Math.random() - 0.5) * 0.08,
      vy: -Math.random() * 0.12 - 0.02,
      tw: Math.random() * Math.PI * 2,
    }))

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / w - 0.5) * 2
      pointer.ty = (e.clientY / h - 0.5) * 2
    }

    const draw = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        if (!reduced) {
          m.x += m.vx
          m.y += m.vy * m.z
          m.tw += 0.02
        }
        if (m.y < -10) m.y = h + 10
        if (m.x < -10) m.x = w + 10
        if (m.x > w + 10) m.x = -10
        const px = m.x - pointer.x * 24 * m.z
        const py = m.y - pointer.y * 24 * m.z
        const alpha = (0.25 + Math.sin(m.tw) * 0.2) * m.z
        ctx.beginPath()
        ctx.arc(px, py, m.r * (0.6 + m.z), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(244, 239, 230, ${alpha})`
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
}
