'use client'

import { Dust } from './dust'

export function Backdrop() {
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-background" />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-30 opacity-80 mix-blend-screen">
        <Dust />
      </div>
    </>
  )
}
