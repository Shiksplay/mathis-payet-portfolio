import type { CSSProperties } from 'react'
import { useAppStore } from '@/store/useAppStore'

/** Petales pre-calcules (deterministes) : pas de Math.random au rendu. */
const PETALS = Array.from({ length: 14 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
    return x - Math.floor(x)
  }
  return {
    left: `${Math.round(r(1) * 100)}%`,
    size: 8 + r(2) * 10,
    duration: `${11 + r(3) * 10}s`,
    delay: `${-r(4) * 20}s`,
    drift: `${-10 - r(5) * 25}vw`,
    opacity: 0.35 + r(6) * 0.5,
    bright: r(7) > 0.6,
    mobile: i % 2 === 0,
  }
})

/**
 * Pluie de petales sur toute la page, en CSS pur (transform + opacity : le
 * compositeur s'en charge, zero JS par frame). Affichee apres l'intro et
 * jamais sous animations reduites. Un petale sur deux seulement sur mobile.
 */
export function PetalRain() {
  const introDone = useAppStore((s) => s.introDone)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  if (!introDone || reducedMotion) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className={`absolute -top-8 block animate-petal ${p.mobile ? '' : 'max-sm:hidden'}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size * 0.62,
              borderRadius: '80% 0 80% 0',
              background: p.bright
                ? 'linear-gradient(135deg, #ff5a6b, #b80f29)'
                : 'linear-gradient(135deg, #cf1430, #4f0814)',
              '--petal-duration': p.duration,
              '--petal-drift': p.drift,
              '--petal-opacity': p.opacity,
              animationDelay: p.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
