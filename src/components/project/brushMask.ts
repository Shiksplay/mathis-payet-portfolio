/**
 * Masque "coup de pinceau" pour peindre un element de gauche a droite.
 *
 * Image SVG trois fois plus large que l'element (`mask-size: 300% 100%`) :
 * opaque a gauche, bord irregulier avec des stries de brosse seche, puis
 * transparente. Faire glisser `mask-position` de 93 % (rien de visible) a
 * 10 % (tout est peint) — variable `--wipe`, voir `.ink-wipe` dans
 * index.css — fait passer ce bord sur l'element, comme un pinceau.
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

function build(): string {
  const r = rng(11)
  const pts: string[] = []
  const rows = 24
  for (let i = 0; i <= rows; i++) {
    const y = (i / rows) * 100
    // Bord du trait, legerement irregulier ; une rangee sur quatre deborde
    // (poils de la brosse qui filent plus loin).
    const streak = i % 4 === 1 ? 6 + r() * 14 : 0
    pts.push(`${(150 + r() * 6 + streak).toFixed(1)} ${y.toFixed(1)}`)
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 100' preserveAspectRatio='none'>` +
    `<defs><linearGradient id='g' x1='0' x2='300' gradientUnits='userSpaceOnUse'>` +
    `<stop offset='0.4' stop-color='#000'/><stop offset='0.56' stop-color='#000' stop-opacity='0.55'/>` +
    `<stop offset='0.62' stop-color='#000' stop-opacity='0'/></linearGradient></defs>` +
    `<path fill='url(#g)' d='M0 0 L${pts.join(' L')} L0 100 Z'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

export const BRUSH_MASK = build()
