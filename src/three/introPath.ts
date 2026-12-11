import * as THREE from 'three'
import { INTRO_DURATION } from '@/motion/introTiming'

export { INTRO_DURATION }

/** Positions Z des torii : une allee qui mene a l'escalier du chateau. */
export const ARCH_Z = Array.from({ length: 9 }, (_, i) => -2 - i * 8)

/**
 * Chateau : centre de sa terrasse en Z, et emprise au sol (z < zMax,
 * |x| < halfX) que le champ de fleurs doit laisser libre.
 */
export const CASTLE_KEEP_OUT = { z: -100, zMax: -72, halfX: 34 }

/**
 * Soleil : assez haut pour faire un halo derriere le donjon. SUN_DIR_Y est la
 * pente de sa direction vue de la pose de repos, reprise par le ciel et par
 * la perspective aerienne du chateau.
 */
export const SUN_Y = 50
export const SUN_Z = -260
export const SUN_DIR_Y = 0.19

/** Pose de repos : entre deux torii, le regard leve vers le chateau et le soleil. */
export const REST_POS = new THREE.Vector3(0, 1.3, -13)
export const REST_LOOK = new THREE.Vector3(0, 1.85, -23)

/**
 * Le chateau sort de la brume entre ces deux instants (en secondes), pendant
 * que la camera passe sous le premier torii et s'eleve.
 */
export const REVEAL_START = 4.4
export const REVEAL_END = 7.4

const START_Z = 9

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

function smoothstep(a: number, b: number, v: number): number {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Pose de camera pendant l'intro, pour une progression t dans [0, 1].
 *
 * 1. Camera BASSE (a hauteur des corolles) qui avance en ondulant, comme un
 *    plan tourne a l'epaule dans les hautes herbes ; le chateau est noye
 *    dans la brume.
 * 2. Elle passe sous le premier torii (t ~ 0,5) et s'eleve : le regard monte
 *    vers le donjon qui emerge de la brume, du sommet vers la base.
 * 3. Elle redescend doucement sur la pose de repos du hero.
 */
export function introPose(t: number, pos: THREE.Vector3, look: THREE.Vector3): void {
  const p = clamp01(t)
  const e = easeInOutCubic(p)
  const settle = smoothstep(0.4, 0.82, p)
  // Grue : monte au-dessus de la pose de repos puis s'y pose.
  const crane = Math.sin(Math.PI * smoothstep(0.42, 1, p))
  const z = START_Z + (REST_POS.z - START_Z) * e
  const handheld = 1 - settle
  const x = Math.sin(p * Math.PI * 1.6) * 0.32 * handheld
  const y = 0.55 + (REST_POS.y - 0.55) * settle + crane * 0.45 + Math.sin(p * 29) * 0.025 * handheld
  pos.set(x, y, z)
  look.set(x * 0.4, y + 0.12 + (REST_LOOK.y - REST_POS.y - 0.12) * settle + crane * 0.9, z - 10)
}
