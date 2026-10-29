import ParticleCanvas from '../components/ParticleCanvas'
import Hero from '../sections/Hero'
import Philosophy from '../sections/Philosophy'
import Genres from '../sections/Genres'
import Showcase from '../sections/Showcase'
import Worlds from '../sections/Worlds'
import AIVision from '../sections/AIVision'
import Oracle from '../sections/Oracle'
import HallOfLegends from '../sections/HallOfLegends'
import Footer from '../sections/Footer'
import { useLenis } from '../hooks/useLenis'

export default function HomePage() {
  useLenis()

  return (
    <>
      <ParticleCanvas />

      <main className="relative z-[1]">
        <Hero />
        <Philosophy />
        <Genres />
        <Showcase />
        <Worlds />
        <AIVision />
        <Oracle />
        <HallOfLegends />
        <Footer />
      </main>
    </>
  )
}
