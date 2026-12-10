/**
 * Etat du katana de l'intro, partage entre la timeline GSAP de l'overlay (qui
 * l'anime) et la scene 3D `three/KatanaScene.tsx` (qui le lit a chaque frame).
 * GSAP reste ainsi la seule horloge de la mise en scene.
 *
 * Module VOLONTAIREMENT sans dependance (pas de three) : il vit dans le bundle
 * principal avec l'overlay.
 */

/** Diagonale de la coupe, en % de l'ecran : (0, CUT_L) -> (100, CUT_R). */
export const CUT_L = 62
export const CUT_R = 38

/** Longueur de lame tiree hors du fourreau au debut du final (unites scene). */
export const DRAW_MAX = 5.2

export const katana = {
  /** Longueur de lame hors du fourreau : DRAW_MAX = tire, 0 = rengaine. */
  draw: DRAW_MAX,
  /** Rotation autour de l'axe du sabre (fait courir les reflets sur la lame). */
  turn: -0.55,
  /** Reflet qui remonte la lame, 0 -> 1. */
  glint: 0,
  /** Etincelle du "clac" : < 0 inactive, puis 0 -> 1. */
  spark: -1,
  /** Secousse a l'impact, 1 -> 0. */
  shake: 0,
  /** Sortie : le sabre s'eleve et recule, 0 -> 1. */
  lift: 0,
}

export function resetKatana(): void {
  Object.assign(katana, { draw: DRAW_MAX, turn: -0.55, glint: 0, spark: -1, shake: 0, lift: 0 })
}
