import { useMemo } from 'react'
import { cn } from '@/lib/cn'

/**
 * ORNEMENTS A L'ENCRE — traits de pinceau generes (deterministes) en SVG.
 * Remplacent les bordures, bulles et cadres "generiques" : un filet de
 * separation devient un coup de pinceau, un cadre devient un enso.
 */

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

const f = (n: number) => n.toFixed(1)

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Contour d'un trait horizontal : epais a l'attaque, effile en fin de course. */
function strokePath(seed: number, w: number, h: number, thick: number): string {
  const r = rng(seed)
  const top: string[] = []
  const bottom: string[] = []
  const steps = 60
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * w
    const k = smooth(0, w * 0.06, x) * (1 - 0.88 * smooth(w * 0.7, w, x))
    const t = thick * k * (0.9 + r() * 0.2)
    const wob = Math.sin(i * 0.35 + seed) * h * 0.04
    top.push(`${f(x)} ${f(h / 2 - t / 2 + wob + (r() - 0.5) * 2)}`)
    bottom.push(`${f(x)} ${f(h / 2 + t / 2 + wob + (r() - 0.5) * 3)}`)
  }
  return `M${top.join('L')}L${bottom.reverse().join('L')}Z`
}

/** Stries "brosse seche" dans la queue du trait. */
function dryStreaks(seed: number, w: number, h: number, thick: number): string {
  const r = rng(seed + 7)
  let d = ''
  for (let i = 0; i < 7; i++) {
    const y = h / 2 + (r() - 0.5) * thick * 0.7
    const x0 = w * (0.35 + r() * 0.35)
    const x1 = Math.min(w, x0 + w * (0.15 + r() * 0.3))
    d += `M${f(x0)} ${f(y)}L${f(x1)} ${f(y + (r() - 0.5) * 3)}`
  }
  return d
}

/** Grand coup de pinceau horizontal (transitions "brush"). */
export function BrushStroke({ seed = 3, className, color = 'var(--color-blood)' }: { seed?: number; className?: string; color?: string }) {
  const d = useMemo(() => strokePath(seed, 1000, 160, 130), [seed])
  const streaks = useMemo(() => dryStreaks(seed, 1000, 160, 130), [seed])
  const clipId = `brush-${seed}`
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 160" preserveAspectRatio="none" className={className}>
      <defs>
        <clipPath id={clipId}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color} />
      <path d={streaks} clipPath={`url(#${clipId})`} stroke="var(--color-night)" strokeOpacity=".55" strokeWidth="2.2" fill="none" />
    </svg>
  )
}

/** Filet de separation : un trait de pinceau fin, effile aux deux bouts. */
export function InkRule({ seed = 1, className }: { seed?: number; className?: string }) {
  const d = useMemo(() => {
    const r = rng(seed)
    const w = 1000
    const h = 10
    const top: string[] = []
    const bottom: string[] = []
    for (let i = 0; i <= 50; i++) {
      const x = (i / 50) * w
      const k = smooth(0, 80, x) * (1 - smooth(w * 0.55, w, x) * 0.92)
      const t = 5 * k * (0.8 + r() * 0.4)
      top.push(`${f(x)} ${f(h / 2 - t / 2)}`)
      bottom.push(`${f(x)} ${f(h / 2 + t / 2)}`)
    }
    return `M${top.join('L')}L${bottom.reverse().join('L')}Z`
  }, [seed])
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 10" preserveAspectRatio="none" className={cn('block h-[6px] w-full', className)}>
      <path d={d} fill="var(--color-bordeaux)" />
    </svg>
  )
}

/**
 * Enso : cercle trace d'un seul geste au pinceau, laisse ouvert.
 * Sert de "cadre" a l'arbre de competences.
 */
export function Enso({ seed = 5, className }: { seed?: number; className?: string }) {
  const d = useMemo(() => {
    const r = rng(seed)
    const R = 200
    const start = -Math.PI * 0.42
    const span = Math.PI * 1.86
    const outer: string[] = []
    const inner: string[] = []
    const steps = 120
    for (let i = 0; i <= steps; i++) {
      const p = i / steps
      const a = start + span * p
      const w = 30 * smooth(0, 0.08, p) * (1 - 0.85 * smooth(0.7, 1, p)) * (0.85 + r() * 0.3)
      const rr = R + Math.sin(p * 9 + seed) * 3
      outer.push(`${f(250 + Math.cos(a) * (rr + w / 2))} ${f(250 + Math.sin(a) * (rr + w / 2))}`)
      inner.push(`${f(250 + Math.cos(a) * (rr - w / 2))} ${f(250 + Math.sin(a) * (rr - w / 2))}`)
    }
    return `M${outer.join('L')}L${inner.reverse().join('L')}Z`
  }, [seed])
  return (
    <svg aria-hidden="true" viewBox="0 0 500 500" className={className}>
      <path d={d} fill="currentColor" />
    </svg>
  )
}
