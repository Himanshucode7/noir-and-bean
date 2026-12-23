import { SignatureCoffee } from '@/features/coffee/SignatureCoffee'
import { Colophon } from '@/features/colophon/Colophon'
import { Cover } from '@/features/cover/Cover'
import { Craft } from '@/features/craft/Craft'
import { Experiences } from '@/features/experiences/Experiences'
import { Header } from '@/features/header/Header'
import { ShortcutBar } from '@/features/header/ShortcutBar'
import { Kitchen } from '@/features/kitchen/Kitchen'
import { MenuSection } from '@/features/menu/MenuSection'
import { Moments } from '@/features/moments/Moments'
import { Preface } from '@/features/preface/Preface'
import { ReserveVisit } from '@/features/reserve/Visit'
import { Space } from '@/features/space/Space'
import { Story } from '@/features/story/Story'
import { Motion } from '@/motion/Motion'

/** The house, in the order of the navigation: coffee, menu, story, space, experiences, visit. */
export function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Cover />
        <Preface />
        <SignatureCoffee />
        <Craft />
        <Kitchen />
        <MenuSection />
        <Story />
        <Space />
        <Experiences />
        <ReserveVisit />
        <Moments />
      </main>
      <Colophon />
      <ShortcutBar />
      <Motion />
    </>
  )
}
