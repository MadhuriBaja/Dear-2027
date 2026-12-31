
'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getAudioEngine, type MusicMode } from '@/lib/audio-engine'

export type SceneId = 'opening' | 'roast' | 'vibes' | 'surprise' | 'finale' | 'gift'

type ExperienceState = {
  entered: boolean
  enter: () => void
  musicOn: boolean
  toggleMusic: () => void
  setMusicMode: (mode: MusicMode) => void
  activeScene: SceneId
  setActiveScene: (scene: SceneId) => void
  playPop: (intensity?: number) => void
  playChime: () => void
  playTick: (remaining: number) => void
  playFanfare: () => void
  recipient: string
  setRecipient: (name: string) => void
  sender: string
  setSender: (name: string) => void
}

const ExperienceContext = createContext<ExperienceState | null>(null)

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [entered, setEntered] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [activeScene, setActiveScene] = useState<SceneId>('opening')
  const [recipient, setRecipient] = useState('')
  const [sender, setSender] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setRecipient((params.get('to') ?? '').slice(0, 40))
    setSender((params.get('from') ?? '').slice(0, 40))
  }, [])

  // Select the correct music whenever the active room changes.
  useEffect(() => {
    const mode: MusicMode =
      activeScene === 'finale' || activeScene === 'gift'
        ? 'party'
        : 'ambient'

    getAudioEngine().setMode(mode)
  }, [activeScene])

  const enter = useCallback(() => {
    setEntered(true)
    const audio = getAudioEngine()
    audio.start()
    audio.setMuted(false)
    setMusicOn(true)
  }, [])

  const toggleMusic = useCallback(() => {
    const audio = getAudioEngine()

    setMusicOn((on) => {
      const next = !on

      if (next) {
        audio.start()
      }

      audio.setMuted(!next)
      return next
    })
  }, [])

  const setMusicMode = useCallback((mode: MusicMode) => {
    getAudioEngine().setMode(mode)
  }, [])

  const playPop = useCallback((intensity?: number) => getAudioEngine().pop(intensity), [])
  const playChime = useCallback(() => getAudioEngine().chime(), [])
  const playTick = useCallback((remaining: number) => getAudioEngine().tick(remaining), [])
  const playFanfare = useCallback(() => getAudioEngine().fanfare(), [])

  const value = useMemo(
    () => ({
      entered,
      enter,
      musicOn,
      toggleMusic,
      setMusicMode,
      activeScene,
      setActiveScene,
      playPop,
      playChime,
      playTick,
      playFanfare,
      recipient,
      setRecipient,
      sender,
      setSender,
    }),
    [
      entered,
      enter,
      musicOn,
      toggleMusic,
      setMusicMode,
      activeScene,
      playPop,
      playChime,
      playTick,
      playFanfare,
      recipient,
      sender,
    ],
  )

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  )
}

export function useExperience() {
  const ctx = useContext(ExperienceContext)

  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider')
  }

  return ctx
}
