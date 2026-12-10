import { gsap } from 'gsap'
import { ArrowDownRight, Download, MapPin } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { StaticGarden } from '@/components/flora/StaticGarden'
import { useCv } from '@/hooks/useCv'
import { useAppStore } from '@/store/useAppStore'

const FlowerField = lazy(() => import('@/three/FlowerField'))

/**
 * Fond du hero : le champ de fleurs 3D (le meme que celui de l'intro), ou sa
 * version figee. Le canvas cesse de rendre des que le hero sort de l'ecran.
 */
function FieldBackdrop() {
  const tier = useAppStore((s) => s.tier)
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setActive(entry?.isIntersecting ?? true))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} data-hero-scene className="absolute inset-0">
      {tier === 'none' ? (
        <StaticGarden />
      ) : (
        <Suspense fallback={<div className="absolute inset-0 bg-night" />}>
          <FlowerField tier={tier} active={active} />
        </Suspense>
      )}
    </div>
  )
}

/** Lettres individuelles, chacune dans son masque, pour l'entree en cascade. */
function Letters({ word }: { word: string }) {
  return (
    <>
      {[...word].map((ch, i) => (
        <span key={i} className="-mx-[0.12em] inline-block overflow-hidden px-[0.12em] pb-[0.08em] align-bottom">
          <span data-hero-char className="inline-block">
            {ch}
          </span>
        </span>
      ))}
    </>
  )
}

export function Hero() {
  const { c, t } = useCv()
  const introDone = useAppStore((s) => s.introDone)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const scope = useRef<HTMLElement>(null)

  const [first, ...rest] = c.name.split(' ')
  const last = rest.join(' ')

  // Entree du hero : cachee pendant l'intro, jouee des qu'elle se termine
  // (ou au chargement si l'intro a deja ete vue).
  useLayoutEffect(() => {
    if (reducedMotion || !scope.current) return
    const ctx = gsap.context(() => {
      if (!introDone) {
        gsap.set('[data-hero-char]', { yPercent: 115 })
        gsap.set('[data-hero-in]', { autoAlpha: 0, y: 24 })
        return
      }
      gsap.fromTo(
        '[data-hero-char]',
        { yPercent: 115 },
        { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: 0.05, delay: 0.15 },
      )
      gsap.fromTo(
        '[data-hero-in]',
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.55 },
      )
    }, scope)
    // Pas de revert au demontage de l'etat "cache" -> "joue" : on laisse
    // les valeurs finales en place.
    return () => ctx.kill()
  }, [introDone, reducedMotion])

  return (
    <section ref={scope} id="hero" aria-labelledby="hero-title" className="relative h-svh min-h-[620px] overflow-hidden">
      <FieldBackdrop />

      {/* Voiles de lisibilite : vignette + fondu bas vers le noir de la page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_35%,rgba(7,3,4,.85)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%] bg-gradient-to-t from-night via-night/80 to-transparent sm:h-[62%] sm:via-night/75"
      />
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0 opacity-25" />

      <div className="relative z-10 mx-auto flex h-full max-w-[96rem] flex-col px-5 pt-24 pb-6 sm:px-10 sm:pt-28 sm:pb-10">
        <div className="mt-auto flex flex-col gap-8 lg:gap-4">
          {/* Accroche + actions : au-dessus du nom, a droite, sur grand ecran. */}
          <div data-hero-fade className="order-2 max-w-md lg:order-1 lg:self-end">
            <p data-hero-in className="label text-scarlet">
              {c.title}
            </p>
            <p data-hero-in className="mt-4 font-serif text-2xl leading-snug font-bold text-text sm:text-[1.9rem]">
              {c.tagline}
            </p>
            <div data-hero-in className="mt-7 flex flex-wrap gap-3">
              <a href="/cv/CV_Mathis_Payet.pdf" download="CV_Mathis_Payet.pdf" className="btn-blade">
                <Download className="size-4" aria-hidden="true" />
                {t.hero.downloadCv}
              </a>
              <a href="#contact" className="btn-line">
                {t.hero.contactMe}
              </a>
            </div>
          </div>

          <h1
            id="hero-title"
            className="relative order-1 font-display before:pointer-events-none before:absolute before:-inset-x-[8%] before:-inset-y-[18%] before:-z-10 before:bg-[radial-gradient(closest-side,rgba(7,3,4,.72),transparent)] before:content-[''] sm:before:bg-[radial-gradient(closest-side,rgba(7,3,4,.45),transparent)] text-[clamp(4.6rem,17.5vw,19rem)] leading-[0.82] font-medium tracking-[-0.045em] lg:order-2"
          >
            <span className="sr-only">{c.name}</span>
            <span aria-hidden="true" data-hero-left className="chroma block text-blood">
              <Letters word={first ?? ''} />
            </span>
            <span aria-hidden="true" data-hero-right className="chroma block pl-[9vw] text-text">
              <Letters word={last} />
            </span>
          </h1>
        </div>

        <div
          data-hero-fade
          className="mt-6 flex items-center justify-between gap-6 border-t border-line/80 pt-4 sm:mt-8"
        >
          <span data-hero-in className="label inline-flex items-center gap-2">
            <MapPin className="size-3.5 text-scarlet" aria-hidden="true" />
            {c.location}
          </span>
          <span data-hero-in className="label inline-flex items-center gap-2 max-sm:hidden">
            {t.hero.scrollHint}
            <ArrowDownRight className="size-3.5 text-scarlet" aria-hidden="true" />
          </span>
        </div>
      </div>

      <span
        aria-hidden="true"
        data-hero-in
        className="kanji absolute top-28 right-10 z-10 hidden text-xl text-bone/50 sm:block"
      >
        牡丹の野
      </span>
    </section>
  )
}
