import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

/** Instance Lenis courante (null sous animations reduites). */
export function getLenis(): Lenis | null {
  return instance
}

/**
 * Defilement fluide facon landonorris.com : Lenis interpole la position de
 * scroll, GSAP en est l'unique horloge (une seule boucle rAF pour tout le
 * site), et chaque pas de Lenis notifie ScrollTrigger.
 *
 * `locked` fige la page (pendant l'intro).
 */
export function useSmoothScroll(enabled: boolean, locked: boolean): void {
  useEffect(() => {
    if (!enabled) return
    const lenis = new Lenis({
      lerp: 0.09,
      // Lenis intercepte les liens d'ancre (#profil...) et les anime lui-meme.
      anchors: true,
      autoRaf: false,
    })
    instance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      instance = null
    }
  }, [enabled])

  useEffect(() => {
    if (!instance) return
    if (locked) instance.stop()
    else instance.start()
  }, [locked, enabled])

  // Sans Lenis (animations reduites), on fige quand meme la page pendant une
  // eventuelle intro, via overflow.
  useEffect(() => {
    if (enabled || !locked) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = ''
    }
  }, [enabled, locked])
}

/**
 * Publie la progression de scroll (0..1) dans `--scroll-progress` sur <html>.
 * Une seule ecriture par frame, quel que soit le nombre d'evenements.
 */
export function useScrollProgress(): void {
  useEffect(() => {
    let frame = 0
    const write = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(write)
    }
    write()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
}
