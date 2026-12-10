import * as THREE from 'three'

export { INTRO_DURATION } from '@/motion/introTiming'

/** Positions Z des torii : une enfilade qui file vers le soleil. */
export const ARCH_Z = Array.from({ length: 13 }, (_, i) => -2 - i * 8)

/** Pose de repos : entre deux torii, le regard leve vers le soleil. */
export const REST_POS = new THREE.Vector3(0, 1.3, -13)
export const REST_LOOK = new THREE.Vector3(0, 1.85, -23)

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
 * Camera BASSE (a hauteur des corolles) qui avance en ondulant legerement,
 * comme un plan tourne a l'epaule dans les hautes herbes, puis se redresse
 * et leve le regard vers le soleil sur le dernier quart.
 */
export function introPose(t: number, pos: THREE.Vector3, look: THREE.Vector3): void {
  const p = clamp01(t)
  const e = easeInOutCubic(p)
  const settle = smoothstep(0.68, 1, p)
  const z = START_Z + (REST_POS.z - START_Z) * e
  const handheld = 1 - settle
  const x = Math.sin(p * Math.PI * 1.6) * 0.32 * handheld
  const y = 0.55 + (REST_POS.y - 0.55) * settle + Math.sin(p * 23) * 0.025 * handheld
  pos.set(x, y, z)
  look.set(x * 0.4, y + 0.12 + 0.43 * settle, z - 10)
}
