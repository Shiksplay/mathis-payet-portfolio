import { useEffect, useRef } from 'react'
import { detectTier, useAppStore } from '@/store/useAppStore'

/**
 * Le niveau graphique est calcule a la creation du store. Ce hook ne fait que
 * le recalculer si la preference "animations reduites" change en cours de
 * visite (reglage systeme bascule pendant que la page est ouverte).
 */
export function useDeviceTierSync(): void {
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const setTier = useAppStore((s) => s.setTier)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setTier(detectTier(reducedMotion))
  }, [reducedMotion, setTier])
}
