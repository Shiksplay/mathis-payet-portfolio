import { gsap } from 'gsap'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bloom } from '@/components/flora/Bloom'
import { useCv } from '@/hooks/useCv'
import { INTRO_DURATION } from '@/motion/introTiming'
import { CUT_L, CUT_R, katana, resetKatana } from '@/motion/katanaState'
import { useAppStore } from '@/store/useAppStore'

/** Scene 3D du katana : chunk a part, montee des l'attente de l'intro. */
const KatanaScene = lazy(() => import('@/three/KatanaScene'))
/** Le final (katana + coupe) occupe les dernieres secondes de l'intro. */
const FINALE = 2.9

/**
 * INTRO — "on entre dans le champ de fleurs", puis un rengainage.
 *
 * La camera est pilotee par la scene 3D (meme horloge : `introStart`). Cet
 * overlay porte la mise en scene par-dessus :
 *   1. rideau noir qui se leve, bandes cinema, trois legendes ;
 *   2. un voile tombe, un katana rouge en 3D (`three/KatanaScene.tsx`)
 *      apparait a demi tire et glisse dans son fourreau — lentement, puis
 *      d'un coup sec ("clac", etincelles) ;
 *   3. une coupe se trace sur la diagonale du sabre et les deux moities du
 *      voile s'ecartent : le site s'ouvre.
 *
 * Passable a tout moment : bouton, clic, touche, molette ou glissement.
 * Garde-fou : si la scene n'est pas prete en 6 s, on passe directement au site.
 */
export function IntroOverlay() {
  const introDone = useAppStore((s) => s.introDone)
  const sceneReady = useAppStore((s) => s.sceneReady)
  const introStart = useAppStore((s) => s.introStart)
  const startIntro = useAppStore((s) => s.startIntro)
  const finishIntro = useAppStore((s) => s.finishIntro)
  const { t } = useCv()
  const root = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(!introDone)
  // Le canvas du katana est monte des le rideau noir, rendu a l'arret : il s'y
  // prepare (geometries, shaders...) sans rien geler. Le creer juste avant le
  // final bloquait le champ de fleurs ~0,5 s. Sa boucle ne tourne qu'au final.
  const [katanaLive, setKatanaLive] = useState(false)

  useEffect(() => {
    if (!introDone && sceneReady) startIntro()
  }, [introDone, sceneReady, startIntro])

  useEffect(() => {
    if (introDone || sceneReady) return
    const id = window.setTimeout(finishIntro, 6000)
    return () => window.clearTimeout(id)
  }, [introDone, sceneReady, finishIntro])

  useEffect(() => {
    if (introDone) return
    const skip = () => finishIntro()
    const events = ['keydown', 'wheel', 'touchmove', 'pointerdown'] as const
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, skip))
  }, [introDone, finishIntro])

  const lineCount = t.intro.lines.length
  useLayoutEffect(() => {
    if (introStart === null || useAppStore.getState().introDone) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.to('[data-intro-wait]', { autoAlpha: 0, duration: 0.3 }, 0)
      tl.to('[data-intro-curtain]', { autoAlpha: 0, duration: 1.6, ease: 'power2.inOut' }, 0.1)
      for (let i = 0; i < lineCount; i++) {
        const sel = `[data-intro-line="${i}"]`
        const at = 1.1 + i * 1.45
        tl.fromTo(
          sel,
          { autoAlpha: 0, y: 16, filter: 'blur(10px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.75, ease: 'power3.out' },
          at,
        ).to(sel, { autoAlpha: 0, y: -12, filter: 'blur(8px)', duration: 0.5, ease: 'power2.in' }, at + 1)
      }
      tl.fromTo('[data-intro-kanji]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 0.8)

      // --- Final : rengainage ------------------------------------------
      // La timeline anime l'objet `katana`, que la scene 3D lit a chaque frame.
      const K = INTRO_DURATION - FINALE
      resetKatana()
      tl.call(() => setKatanaLive(true), [], Math.max(0, K - 0.15))
      tl.to('[data-intro-veil]', { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, K)
      tl.fromTo('[data-katana]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, K)
      tl.fromTo(katana, { turn: -0.55 }, { turn: 0.16, duration: 2.1, ease: 'power2.inOut' }, K)
      tl.fromTo(katana, { draw: 5.2 }, { draw: 1.3, duration: 1.25, ease: 'power2.inOut' }, K + 0.1)
      tl.fromTo(katana, { glint: 0 }, { glint: 1, duration: 1.15, ease: 'power1.inOut' }, K + 0.2)
      // Le coup sec : la tsuba vient frapper l'embouchure du fourreau.
      // `immediateRender: false` : par defaut, un fromTo pose ses valeurs de
      // depart des la creation de la timeline. L'eclair (spark 0 = actif) et
      // la secousse tourneraient alors pendant toute la glissade.
      tl.to(katana, { draw: 0, duration: 0.2, ease: 'expo.in' }, K + 1.42)
      tl.fromTo(katana, { spark: 0 }, { spark: 1, duration: 0.65, ease: 'power1.out', immediateRender: false }, K + 1.62)
      tl.fromTo(katana, { shake: 1 }, { shake: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, K + 1.62)
      tl.to('[data-intro-skip], [data-intro-kanji]', { autoAlpha: 0, duration: 0.3 }, K + 1.62)

      // La coupe, puis le voile s'ouvre en deux.
      tl.to('[data-intro-cut]', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.24, ease: 'power3.in' }, K + 1.88)
      tl.to('[data-intro-veil="a"]', { yPercent: -80, xPercent: -5, duration: 1, ease: 'expo.out' }, K + 2.14)
      tl.to('[data-intro-veil="b"]', { yPercent: 80, xPercent: 5, duration: 1, ease: 'expo.out' }, K + 2.14)
      tl.to(katana, { lift: 1, duration: 0.55, ease: 'power2.in' }, K + 2.14)
      tl.to('[data-katana]', { autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, K + 2.2)
      tl.to('[data-intro-cut]', { autoAlpha: 0, duration: 0.45 }, K + 2.3)
      tl.to('[data-intro-bar="top"]', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, K + 2.1)
      tl.to('[data-intro-bar="bottom"]', { yPercent: 100, duration: 0.9, ease: 'expo.inOut' }, K + 2.1)
      tl.call(finishIntro, [], INTRO_DURATION)
    }, root)
    return () => ctx.revert()
  }, [introStart, lineCount, finishIntro])

  useEffect(() => {
    if (!introDone || !mounted || !root.current) return
    const tween = gsap.to(root.current, {
      autoAlpha: 0,
      duration: 0.6,
      ease: 'power2.out',
      onComplete: () => setMounted(false),
    })
    return () => {
      tween.kill()
    }
  }, [introDone, mounted])

  if (!mounted) return null

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" role="presentation">
      <div data-intro-curtain className="absolute inset-0 bg-night" />

      <div data-intro-wait className="absolute inset-0 grid place-items-center">
        <Bloom kind="peony" eager className="w-20 animate-pulse-soft" />
      </div>

      <div aria-hidden="true" className="scanlines absolute inset-0 opacity-40" />

      {/* Voile du final, en deux moities decoupees sur la diagonale. */}
      <div
        data-intro-veil="a"
        className="invisible absolute inset-0 bg-night/70"
        style={{ clipPath: `polygon(0 0, 100% 0, 100% ${CUT_R}%, 0 ${CUT_L}%)` }}
      />
      <div
        data-intro-veil="b"
        className="invisible absolute inset-0 bg-night/70"
        style={{ clipPath: `polygon(0 ${CUT_L}%, 100% ${CUT_R}%, 100% 100%, 0 100%)` }}
      />
      {/* Revelee de gauche a droite par clip-path (un stroke-dasharray ne se
          combine pas avec vector-effect: non-scaling-stroke). */}
      <svg
        data-intro-cut
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full [clip-path:inset(0_100%_0_0)]"
        aria-hidden="true"
      >
        <line
          x1="0"
          y1={CUT_L}
          x2="100"
          y2={CUT_R}
          stroke="#ffd5d9"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          style={{ filter: 'drop-shadow(0 0 6px #ff3047) drop-shadow(0 0 14px #d1142f)' }}
        />
      </svg>

      {/* Katana 3D, au-dessus du voile (sinon le voile l'assombrirait). */}
      <div data-katana className="pointer-events-none invisible absolute inset-0">
        {/* Halo rouge derriere la lame : detache le sabre du voile sombre. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `radial-gradient(60% 18% at 50% 50%, rgba(209,20,47,.42), rgba(209,20,47,.12) 55%, transparent 75%)`,
            transform: `rotate(${-Math.atan2(CUT_L - CUT_R, 100 * 1.6) * (180 / Math.PI)}deg)`,
          }}
        />
        <Suspense fallback={null}>
          <KatanaScene live={katanaLive} />
        </Suspense>
      </div>

      <div data-intro-bar="top" className="absolute inset-x-0 top-0 h-[11vh] bg-black" />
      <div data-intro-bar="bottom" className="absolute inset-x-0 bottom-0 h-[11vh] bg-black" />

      <div className="absolute inset-x-0 bottom-[calc(11vh+2.5rem)] px-6 text-center">
        <div className="relative mx-auto h-16 max-w-3xl">
          {t.intro.lines.map((line, i) => (
            <p
              key={line}
              data-intro-line={i}
              className="invisible absolute inset-x-0 top-0 font-serif text-2xl font-bold text-text sm:text-4xl"
            >
              {line}
            </p>
          ))}
        </div>
      </div>

      <span
        data-intro-kanji
        aria-hidden="true"
        className="kanji invisible absolute top-[calc(11vh+2rem)] left-6 text-xl text-bone/70 sm:left-10 sm:text-2xl"
      >
        花畑へ
      </span>

      <button
        type="button"
        data-intro-skip
        onClick={finishIntro}
        className="btn-line absolute right-5 bottom-[2vh] z-10 sm:right-10"
      >
        {t.intro.skip}
      </button>
    </div>
  )
}
