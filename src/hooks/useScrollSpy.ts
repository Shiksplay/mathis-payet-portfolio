import { useEffect } from 'react'
import { SECTION_IDS } from '@/data/sections'
import { useAppStore } from '@/store/useAppStore'

/**
 * Section active = celle qui contient la ligne mediane de l'ecran.
 *
 * Calcul direct (getBoundingClientRect, une fois par frame au plus) plutot
 * qu'un IntersectionObserver : avec une section tres haute — la galerie
 * epinglee fait plusieurs ecrans — le ratio d'intersection ne franchit
 * jamais les seuils, l'observer ne se redeclenche pas et la nav restait
 * bloquee sur la section precedente.
 */
export function useScrollSpy(): void {
  const setActiveSection = useAppStore((s) => s.setActiveSection)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const mid = window.innerHeight / 2
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom > mid) {
          setActiveSection(id)
          return
        }
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [setActiveSection])
}
