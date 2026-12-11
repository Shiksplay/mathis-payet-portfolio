import { useMemo } from 'react'
import { cn } from '@/lib/cn'

/**
 * PIECES DU ROULEAU SUSPENDU (kakemono) de la page projet : cordon, baguette
 * du haut, rouleau lesté du bas, lavis de montagnes a l'encre et sceau rouge.
 * Tout est en CSS et SVG statiques ; l'animation vit dans `useUnroll`.
 */

/** Cordon de suspension, au-dessus de la baguette. */
export function HangingCord() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-[22%] -top-9 h-10 w-[56%]"
    >
      <path d="M0 40 L200 3 L400 40" fill="none" stroke="#b08a4a" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <circle cx="200" cy="3" r="2.5" fill="#d9b46a" />
    </svg>
  )
}

/** Baguette du haut (hasso) : bois laque, depasse un peu de chaque cote. */
export function ScrollRod() {
  return <div aria-hidden="true" className="scroll-rod absolute inset-x-[-10px] top-0 z-10 h-3 sm:inset-x-[-14px]" />
}

/** Rouleau du bas (jiku) : soie enroulee et deux embouts laques. */
export function ScrollRoller({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('scroll-roller relative h-7', className)}>
      <div className="scroll-roller-body absolute inset-y-0 left-4 right-4 sm:left-5 sm:right-5" />
      <div className="scroll-roller-knob absolute -inset-y-[3px] left-[-10px] w-[26px] sm:left-[-14px] sm:w-8" />
      <div className="scroll-roller-knob absolute -inset-y-[3px] right-[-10px] w-[26px] sm:right-[-14px] sm:w-8" />
    </div>
  )
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Ligne de crete : somme de sinus, pics plus marques au centre de la chaine. */
function ridge(seed: number, base: number, amp: number, x0: number, x1: number): string {
  const r = rng(seed)
  const ph = [r() * 6, r() * 6, r() * 6]
  const pts: string[] = []
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const x = x0 + (x1 - x0) * u
    const env = Math.sin(Math.PI * u) ** 0.8
    const h =
      Math.sin(u * 7 + ph[0]!) * 0.45 + Math.sin(u * 13 + ph[1]!) * 0.22 + Math.sin(u * 29 + ph[2]!) * 0.08 + 0.55
    pts.push(`${x.toFixed(1)} ${(base - amp * env * h).toFixed(1)}`)
  }
  return `M${x0} 300 L${pts.join(' L')} L${x1} 300 Z`
}

/**
 * Lavis de montagnes (sansui) : trois plans d'encre de plus en plus dilues,
 * qui se perdent dans la brume vers le bas, et un soleil vermillon. Les bords
 * sont mouilles par un deplacement de bruit, comme l'encre qui fuse dans le
 * papier.
 */
export function InkMountains({ seed, className }: { seed: number; className?: string }) {
  const layers = useMemo(
    () => [
      { d: ridge(seed + 1, 190, 120, 40, 600), o: 0.16 },
      { d: ridge(seed + 2, 235, 150, -20, 470), o: 0.3 },
      { d: ridge(seed + 3, 285, 130, 180, 620), o: 0.55 },
    ],
    [seed],
  )
  const id = `mt-${seed}`
  return (
    <svg aria-hidden="true" viewBox="0 0 600 300" className={className}>
      <defs>
        <filter id={`${id}-wet`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="9" />
          <feGaussianBlur stdDeviation="0.9" />
        </filter>
        {layers.map((l, i) => (
          <linearGradient key={i} id={`${id}-g${i}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0.25" stopColor="var(--color-ink)" stopOpacity={l.o} />
            <stop offset="0.85" stopColor="var(--color-ink)" stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <circle cx="455" cy="70" r="34" fill="var(--color-blood)" opacity="0.82" filter={`url(#${id}-wet)`} />
      <g filter={`url(#${id}-wet)`}>
        {layers.map((l, i) => (
          <path key={i} d={l.d} fill={`url(#${id}-g${i})`} />
        ))}
      </g>
    </svg>
  )
}

/** Sceau (hanko) vermillon, tamponne a la fin de la peinture. */
export function Seal({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" data-ink-seal className={cn('seal grid place-items-center', className)}>
      <span className="kanji text-[1.35rem] leading-none sm:text-[1.6rem]">作品</span>
    </div>
  )
}
