/**
 * Photos de fleurs detourees (voir `public/flora/` et `data/credits.ts`).
 * Derives de photos Wikimedia Commons : detourage par la couleur, puis
 * etalonnage vers le carmin pour coller a la palette.
 */
export const FLORA_PHOTOS = {
  peony: ['peony-a', 'peony-b', 'peony-c'],
  hibiscus: ['hibiscus-a'],
  amaryllis: ['amaryllis-a', 'amaryllis-b', 'amaryllis-c', 'amaryllis-d'],
} as const

export type FlowerKind = keyof typeof FLORA_PHOTOS

export function floraSrc(kind: FlowerKind, variant = 0): string {
  const list = FLORA_PHOTOS[kind]
  return `/flora/${list[variant % list.length]}.webp`
}
