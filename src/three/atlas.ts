import * as THREE from 'three'
import { floraSrc, type FlowerKind } from '@/flora/photos'

/**
 * Cellules de l'atlas du champ : chaque sprite associe une PHOTO de fleur
 * detouree (la meme que dans le HTML) a une tige et deux feuilles dessinees
 * en ombre chinoise. `stem: false` pour une photo qui porte deja sa tige.
 */
const CELLS: { kind: FlowerKind; variant: number; flip?: boolean; stem?: boolean }[] = [
  { kind: 'peony', variant: 0 },
  { kind: 'peony', variant: 1, flip: true },
  { kind: 'peony', variant: 2 },
  { kind: 'hibiscus', variant: 0 },
  { kind: 'hibiscus', variant: 0, flip: true },
  { kind: 'amaryllis', variant: 0 },
  { kind: 'amaryllis', variant: 1 },
  { kind: 'amaryllis', variant: 2, flip: true },
  { kind: 'amaryllis', variant: 3, stem: false },
]

export const ATLAS_CELLS = CELLS.length
/** Rapport hauteur / largeur d'un sprite. */
export const CELL_ASPECT = 1.9

function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  return img.decode().then(() => img)
}

function drawStem(ctx: CanvasRenderingContext2D, x: number, w: number, h: number, headBottom: number, seed: number) {
  const sway = Math.sin(seed * 12.9898) * w * 0.12
  ctx.strokeStyle = '#1a0508'
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(2, w * 0.035)
  ctx.beginPath()
  ctx.moveTo(x + w / 2, headBottom - w * 0.1)
  ctx.quadraticCurveTo(x + w / 2 + sway, (headBottom + h) / 2, x + w / 2 + sway * 0.4, h)
  ctx.stroke()
  ctx.fillStyle = '#0d0406'
  for (const side of [-1, 1]) {
    const ly = headBottom + (h - headBottom) * (0.35 + 0.2 * (side + 1))
    ctx.save()
    ctx.translate(x + w / 2 + sway * 0.5, ly)
    ctx.rotate(side * 0.9)
    ctx.beginPath()
    ctx.ellipse(side * w * 0.16, 0, w * 0.2, w * 0.045, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

/**
 * Rasterise les sprites dans une seule texture horizontale (un seul echange
 * de texture pour tout le champ).
 */
export async function buildFlowerAtlas(cellWidth: number): Promise<THREE.CanvasTexture> {
  const cellHeight = Math.round(cellWidth * CELL_ASPECT)
  const canvas = document.createElement('canvas')
  canvas.width = cellWidth * CELLS.length
  canvas.height = cellHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D indisponible')

  const images = await Promise.all(CELLS.map((cell) => loadImage(floraSrc(cell.kind, cell.variant))))

  images.forEach((img, i) => {
    const cell = CELLS[i]
    if (!cell) return
    const x = i * cellWidth
    const ratio = img.naturalHeight / img.naturalWidth
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, 0, cellWidth, cellHeight)
    ctx.clip()
    if (cell.stem === false) {
      // Photo complete (fleur + tige) : ajustee a la hauteur de la cellule.
      const h = cellHeight
      const w = Math.min(cellWidth, h / ratio)
      const dx = x + (cellWidth - w) / 2
      if (cell.flip) {
        ctx.translate(dx * 2 + w, 0)
        ctx.scale(-1, 1)
      }
      ctx.drawImage(img, dx, 0, w, Math.min(h, w * ratio))
    } else {
      const w = cellWidth * 0.96
      const h = Math.min(w * ratio, cellHeight * 0.55)
      const dw = h / ratio
      const dx = x + (cellWidth - dw) / 2
      drawStem(ctx, x, cellWidth, cellHeight, h, i + 1)
      if (cell.flip) {
        ctx.translate(dx * 2 + dw, 0)
        ctx.scale(-1, 1)
      }
      ctx.drawImage(img, dx, cellHeight * 0.01, dw, h)
    }
    ctx.restore()
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}
