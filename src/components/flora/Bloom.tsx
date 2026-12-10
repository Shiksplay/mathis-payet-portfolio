import type { CSSProperties } from 'react'
import { floraSrc, type FlowerKind } from '@/flora/photos'
import { cn } from '@/lib/cn'

interface BloomProps {
  kind: FlowerKind
  /** Index de la photo dans `FLORA_PHOTOS[kind]` (boucle si trop grand). */
  variant?: number
  /** Miroir horizontal : varie les compositions avec la meme photo. */
  flip?: boolean
  className?: string
  style?: CSSProperties
  /** Vitesse de parallaxe (voir `useScrollFx`), negatif = sens inverse. */
  parallax?: number
  /** Rotation totale (degres) appliquee pendant la traversee de la section. */
  spin?: number
  /** Eclot au scroll (scale + rotation). */
  bloom?: boolean
  /** Charger tout de suite (fleur visible au premier ecran). */
  eager?: boolean
}

/**
 * Fleur decorative. Purement ornementale -> alt vide + aria-hidden.
 */
export function Bloom({ kind, variant = 0, flip, className, style, parallax, spin, bloom, eager }: BloomProps) {
  return (
    <img
      src={floraSrc(kind, variant)}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      className={cn('pointer-events-none select-none', flip && '-scale-x-100', className)}
      style={style}
      data-parallax={parallax}
      data-spin={spin}
      data-bloom={bloom ? '' : undefined}
    />
  )
}
