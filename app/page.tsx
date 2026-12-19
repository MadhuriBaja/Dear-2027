import { ExperienceProvider } from '@/components/experience/experience-provider'
import { Backdrop } from '@/components/experience/backdrop'
import { Gate } from '@/components/experience/gate'
import { Hud } from '@/components/experience/hud'
import { Opening } from '@/components/experience/opening'
import { RoastRoom } from '@/components/experience/roast-room'
import { VibesRoom } from '@/components/experience/vibes-room'
import { SurpriseRoom } from '@/components/experience/surprise-room'
import { Finale } from '@/components/experience/finale'
import { Gift } from '@/components/experience/gift'

export default function Page() {
  return (
    <ExperienceProvider>
      <Backdrop />
      <div aria-hidden className="grain" />
      <Gate />
      <Hud />
      <main>
        <Opening />
        <RoastRoom />
        <VibesRoom />
        <SurpriseRoom />
        <Finale />
        <Gift />
      </main>
    </ExperienceProvider>
  )
}
