import { useEffect } from 'react'
import { PetalRain } from '@/components/flora/PetalRain'
import { IntroOverlay } from '@/components/intro/IntroOverlay'
import { Footer } from '@/components/layout/Footer'
import { Nav } from '@/components/layout/Nav'
import { ScrollProgressBar } from '@/components/layout/ScrollProgressBar'
import { SkipLink } from '@/components/layout/SkipLink'
import { ProjectPage } from '@/components/project/ProjectPage'
import { Activities } from '@/components/sections/Activities'
import { Contact } from '@/components/sections/Contact'
import { Education } from '@/components/sections/Education'
import { Experience } from '@/components/sections/Experience'
import { Faq } from '@/components/sections/Faq'
import { Hero } from '@/components/sections/Hero'
import { LanguagesInterests } from '@/components/sections/LanguagesInterests'
import { Profile } from '@/components/sections/Profile'
import { Projects } from '@/components/sections/Projects'
import { Skills } from '@/components/sections/Skills'
import { LangCrossfade } from '@/components/ui/LangCrossfade'
import { useCv } from '@/hooks/useCv'
import { useDeviceTierSync } from '@/hooks/useDeviceTier'
import { useReducedMotionSync } from '@/hooks/useReducedMotion'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { useScrollProgress, useSmoothScroll } from '@/motion/smoothScroll'
import { useScrollFx } from '@/motion/useScrollFx'
import { useAppStore } from '@/store/useAppStore'

export default function App() {
  useReducedMotionSync()
  useDeviceTierSync()
  useScrollSpy()
  useScrollProgress()

  const { lang } = useCv()
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const introDone = useAppStore((s) => s.introDone)
  const projectOpen = useAppStore((s) => s.projectId !== null)
  const syncProjectFromUrl = useAppStore((s) => s.syncProjectFromUrl)

  // Bouton Retour / Suivant du navigateur : la page projet suit l'URL.
  useEffect(() => {
    window.addEventListener('popstate', syncProjectFromUrl)
    return () => window.removeEventListener('popstate', syncProjectFromUrl)
  }, [syncProjectFromUrl])

  // Defilement fluide hors animations reduites, fige pendant l'intro.
  useSmoothScroll(!reducedMotion, !introDone)
  // Effets de scroll, reconstruits au changement de langue.
  useScrollFx(!reducedMotion, lang)

  return (
    <div className="grain">
      {/* Pendant qu'une page projet est ouverte, le site derriere est inerte :
          ni focus clavier, ni lecteur d'ecran, ni clic. */}
      <div inert={projectOpen}>
        <SkipLink />
        <ScrollProgressBar />
        <Nav />
        <PetalRain />

        {/* overflow-x CLIP (et non hidden) : coupe les fleurs decoratives qui
            depassent a droite sans creer de conteneur de scroll — la parallaxe
            verticale et l'epinglage GSAP (position fixed) restent intacts. */}
        <div className="relative z-10 overflow-x-clip">
          <LangCrossfade>
            <main>
              <Hero />
              <Profile />
              <Experience />
              <Projects />
              <Education />
              <Skills />
              <Activities />
              <LanguagesInterests />
              <Faq />
              <Contact />
            </main>
          </LangCrossfade>
          <Footer />
        </div>

        <IntroOverlay />
      </div>

      <ProjectPage />
    </div>
  )
}
