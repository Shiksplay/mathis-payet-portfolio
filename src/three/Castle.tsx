import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { useAppStore } from '@/store/useAppStore'
import { CASTLE_KEEP_OUT, REVEAL_END, REVEAL_START, SUN_DIR_Y } from './introPath'

/**
 * CHATEAU — au bout de l'enfilade de torii, devant le soleil.
 *
 * Construit en code, d'un seul tenant : une geometrie, un materiau, un draw
 * call. Chaque triangle porte un identifiant de matiere (pierre, bois noir,
 * enduit, tuiles, or, fenetre) que le shader habille de motifs procéduraux.
 *
 *   terrasse basse en pierre, escalier, porte, murs d'enceinte, deux tourelles
 *   soubassement haut (ishigaki, pente incurvee "musha-gaeshi")
 *   donjon de cinq niveaux, petit donjon annexe, tour de guet
 *
 * Pendant l'intro, il sort de la brume du haut vers le bas (`uMist`).
 */

const CZ = CASTLE_KEEP_OUT.z

const M = { stone: 0, wood: 1, plaster: 2, roof: 3, gold: 4, window: 5, beam: 6 } as const

type V3 = [number, number, number]

class Builder {
  pos: number[] = []
  nor: number[] = []
  mat: number[] = []
  /** Rotation autour de l'axe Y appliquee aux points ajoutes (pignons lateraux). */
  rot: { a: number; cx: number; cz: number } | null = null

  private xf(p: V3): V3 {
    if (!this.rot) return p
    const { a, cx, cz } = this.rot
    const x = p[0] - cx
    const z = p[2] - cz
    return [cx + x * Math.cos(a) + z * Math.sin(a), p[1], cz - x * Math.sin(a) + z * Math.cos(a)]
  }

  tri(a0: V3, b0: V3, c0: V3, m: number) {
    const a = this.xf(a0)
    const b = this.xf(b0)
    const c = this.xf(c0)
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const l = Math.hypot(nx, ny, nz)
    if (l < 1e-9) return
    nx /= l
    ny /= l
    nz /= l
    for (const p of [a, b, c]) {
      this.pos.push(p[0], p[1], p[2])
      this.nor.push(nx, ny, nz)
      this.mat.push(m)
    }
  }

  quad(a: V3, b: V3, c: V3, d: V3, m: number) {
    this.tri(a, b, c, m)
    this.tri(a, c, d, m)
  }

  /** Relie deux contours fermes de meme longueur. */
  loft(r0: V3[], r1: V3[], m: number) {
    for (let i = 0; i < r0.length; i++) {
      const j = (i + 1) % r0.length
      this.quad(r0[i]!, r0[j]!, r1[j]!, r1[i]!, m)
    }
  }

  cap(r: V3[], m: number) {
    const c: V3 = [0, 0, 0]
    for (const p of r) {
      c[0] += p[0] / r.length
      c[1] += p[1] / r.length
      c[2] += p[2] / r.length
    }
    for (let i = 0; i < r.length; i++) this.tri(c, r[i]!, r[(i + 1) % r.length]!, m)
  }

  box(cx: number, y0: number, cz: number, hx: number, h: number, hz: number, m: number) {
    const top = rect(cx, cz, hx, hz, y0 + h)
    this.loft(rect(cx, cz, hx, hz, y0), top, m)
    this.cap(top, m)
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3))
    g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.mat, 1))
    g.computeBoundingSphere()
    return g
  }
}

/** Contour rectangulaire, chaque cote coupe en n segments, coins releves de `lift`. */
function rect(cx: number, cz: number, hx: number, hz: number, y: number, n = 1, lift = 0): V3[] {
  const corners: [number, number][] = [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ]
  const pts: V3[] = []
  for (let s = 0; s < 4; s++) {
    const [x0, z0] = corners[s]!
    const [x1, z1] = corners[(s + 1) % 4]!
    for (let i = 0; i < n; i++) {
      const u = i / n
      const w = Math.abs(u * 2 - 1)
      pts.push([cx + x0 + (x1 - x0) * u, y + lift * w ** 4, cz + z0 + (z1 - z0) * u])
    }
  }
  return pts
}

function lerpRing(a: V3[], b: V3[], k: number, dy: number): V3[] {
  return a.map((p, i) => {
    const q = b[i]!
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + dy, p[2] + (q[2] - p[2]) * k]
  })
}

/** Soubassement en pierre : flanc evase en bas, presque vertical en haut. */
function ishigaki(B: Builder, cx: number, cz: number, y0: number, h: number, top: [number, number], flare: number) {
  let prev: V3[] | null = null
  const steps = 7
  for (let i = 0; i <= steps; i++) {
    const s = i / steps
    const k = (1 - s) ** 2 * flare
    const ring = rect(cx, cz, top[0] + k, top[1] + k, y0 + h * s)
    if (prev) B.loft(prev, ring, M.stone)
    prev = ring
  }
  if (prev) B.cap(prev, M.stone)
}

/** Petit hash deterministe pour allumer une fenetre sur deux, a peu pres. */
function lit(x: number, y: number, z: number): boolean {
  const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453
  return v - Math.floor(v) < 0.5
}

function windows(B: Builder, cx: number, cz: number, hx: number, hz: number, y: number, hh: number) {
  const faces: { len: number; at: (u: number) => V3; n: [number, number] }[] = [
    { len: hx * 2, at: (u) => [cx - hx + u, y, cz + hz], n: [0, 1] },
    { len: hx * 2, at: (u) => [cx - hx + u, y, cz - hz], n: [0, -1] },
    { len: hz * 2, at: (u) => [cx + hx, y, cz - hz + u], n: [1, 0] },
    { len: hz * 2, at: (u) => [cx - hx, y, cz - hz + u], n: [-1, 0] },
  ]
  for (const f of faces) {
    const count = Math.max(1, Math.floor(f.len / 1.5))
    const step = f.len / count
    for (let k = 0; k < count; k++) {
      const c = f.at(step * (k + 0.5))
      const off = 0.04
      const px = c[0] + f.n[0] * off
      const pz = c[2] + f.n[1] * off
      const tx = f.n[1] !== 0 ? 0.3 : 0
      const tz = f.n[0] !== 0 ? 0.3 : 0
      const m = lit(px, y, pz) ? M.window : M.beam
      B.quad(
        [px - tx, y - hh, pz - tz],
        [px + tx, y - hh, pz + tz],
        [px + tx, y + hh, pz + tz],
        [px - tx, y + hh, pz - tz],
        m,
      )
    }
  }
}

/** Pignon triangulaire (chidori-hafu) qui sort d'un pan de toit, face +Z. */
function gable(B: Builder, cx: number, yb: number, zf: number, hw: number, h: number, depth: number) {
  B.tri([cx - hw, yb, zf], [cx + hw, yb, zf], [cx, yb + h, zf], M.plaster)
  const o = 0.4
  const lo = yb - 0.15
  const hi = yb + h + 0.14
  B.quad([cx - hw - o, lo, zf + o], [cx, hi, zf + o], [cx, hi, zf - depth], [cx - hw - o, lo, zf - depth], M.roof)
  B.quad([cx + hw + o, lo, zf + o], [cx, hi, zf + o], [cx, hi, zf - depth], [cx + hw + o, lo, zf - depth], M.roof)
  B.box(cx, yb + h * 0.42, zf + 0.05, 0.22, h * 0.32, 0.05, M.gold)
}

interface Level {
  hx: number
  hz: number
  h: number
  /** Debord du toit. */
  ov: number
  /** Hauteur du pan de toit. */
  rise: number
  gables?: 'front' | 'all'
}

/** Tour a niveaux decroissants (donjon, tourelles), coiffee d'un toit en croupe. */
function tower(B: Builder, cx: number, y0: number, cz: number, levels: Level[]): number {
  const N = 6
  let y = y0
  for (let i = 0; i < levels.length; i++) {
    const L = levels[i]!
    const next = levels[i + 1]
    const yE = y + L.h
    // Murs : bois noir en bas, enduit blanc en haut. Le toit du niveau
    // inferieur cache le pied du mur : la limite est placee assez haut pour
    // qu'on voie encore le bois.
    const split = y + L.h * 0.6
    B.loft(rect(cx, cz, L.hx, L.hz, y), rect(cx, cz, L.hx, L.hz, split), M.wood)
    B.loft(rect(cx, cz, L.hx, L.hz, split), rect(cx, cz, L.hx, L.hz, yE), M.plaster)
    windows(B, cx, cz, L.hx, L.hz, y + L.h * 0.8, Math.min(0.3, L.h * 0.1))

    // Toit : sous-face, bandeau, pan incurve, coins releves.
    const lift = L.ov * 0.8
    const wall = rect(cx, cz, L.hx, L.hz, yE - 0.1, N)
    const eaveLo = rect(cx, cz, L.hx + L.ov, L.hz + L.ov, yE - 0.18, N, lift)
    const eaveHi = rect(cx, cz, L.hx + L.ov, L.hz + L.ov, yE + 0.06, N, lift)
    const top = next
      ? rect(cx, cz, next.hx + 0.12, next.hz + 0.12, yE + L.rise, N)
      : rect(cx, cz, L.hx * 0.58, 0.06, yE + L.rise, N)
    const mid = lerpRing(eaveHi, top, 0.5, -L.rise * 0.16)
    B.loft(wall, eaveLo, M.beam)
    B.loft(eaveLo, eaveHi, M.beam)
    B.loft(eaveHi, mid, M.roof)
    B.loft(mid, top, M.roof)

    if (L.gables) {
      const hw = L.hx * 0.42
      gable(B, cx, yE + 0.3, cz + L.hz + L.ov * 0.55, hw, L.rise * 1.05, L.ov + 1.4)
      if (L.gables === 'all') {
        const hs = L.hz * 0.48
        for (const a of [Math.PI / 2, -Math.PI / 2]) {
          B.rot = { a, cx, cz }
          gable(B, cx, yE + 0.3, cz + L.hx + L.ov * 0.55, hs, L.rise * 1.0, L.ov + 1.4)
          B.rot = null
        }
      }
    }

    if (!next) {
      const yr = yE + L.rise
      const half = L.hx * 0.58
      B.box(cx, yr - 0.12, cz, half + 0.25, 0.36, 0.2, M.roof)
      // Shachihoko : les deux poissons dores aux bouts du faitage.
      for (const s of [-1, 1]) {
        B.box(cx + s * (half + 0.1), yr + 0.15, cz, 0.16, 0.55, 0.12, M.gold)
        B.box(cx + s * (half - 0.08), yr + 0.62, cz, 0.12, 0.28, 0.1, M.gold)
      }
      return yr
    }
    y = yE + L.rise - 0.35
  }
  return y
}

function buildCastle(): THREE.BufferGeometry {
  const B = new Builder()

  // --- Terrasse basse, escalier, porte, enceinte, tourelles ----------------
  const T = 3.5
  const lowTop: [number, number] = [30, 20]
  ishigaki(B, 0, CZ, 0, T, lowTop, 1.4)
  const front = CZ + lowTop[1]
  for (let i = 0; i < 10; i++) {
    const d = 5.6 - i * 0.55
    B.box(0, 0, front + d / 2 - 0.4, 2.6, (i + 1) * (T / 10), d / 2 + 0.4, M.stone)
  }
  tower(B, 0, T, front - 1.6, [{ hx: 3.6, hz: 1.7, h: 2.8, ov: 0.9, rise: 1.5 }])
  for (const s of [-1, 1]) {
    B.box(s * 13.6, T, front - 0.7, 9.6, 1.5, 0.18, M.plaster)
    B.box(s * 13.6, T + 1.5, front - 0.7, 9.9, 0.22, 0.42, M.roof)
    tower(B, s * 25.5, T, front - 4, [
      { hx: 3, hz: 3, h: 2.7, ov: 0.9, rise: 1.0 },
      { hx: 2.1, hz: 2.1, h: 2.2, ov: 0.8, rise: 1.5 },
    ])
  }

  // --- Soubassement haut et donjons ----------------------------------------
  const bz = CZ - 2
  const H = 7
  ishigaki(B, 0, bz, T, H, [20, 11], 3)
  const top = T + H
  tower(B, 0, top, bz - 0.5, [
    { hx: 9.5, hz: 7.5, h: 3.8, ov: 1.3, rise: 1.6 },
    { hx: 8.2, hz: 6.4, h: 3.3, ov: 1.2, rise: 1.5, gables: 'front' },
    { hx: 6.9, hz: 5.3, h: 3.0, ov: 1.1, rise: 1.4 },
    { hx: 5.6, hz: 4.3, h: 2.8, ov: 1.0, rise: 1.3, gables: 'all' },
    { hx: 4.4, hz: 3.4, h: 2.8, ov: 1.1, rise: 2.4 },
  ])
  tower(B, -14.6, top, bz - 2, [
    { hx: 3.6, hz: 3.6, h: 3.0, ov: 1.0, rise: 1.2 },
    { hx: 2.9, hz: 2.9, h: 2.6, ov: 0.9, rise: 1.1 },
    { hx: 2.2, hz: 2.2, h: 2.4, ov: 0.9, rise: 1.8 },
  ])
  tower(B, 15, top, bz + 3.5, [
    { hx: 3.2, hz: 3, h: 2.8, ov: 0.9, rise: 1.1 },
    { hx: 2.3, hz: 2.2, h: 2.4, ov: 0.8, rise: 1.6 },
  ])
  // Muret du soubassement haut, de part et d'autre du donjon.
  for (const s of [-1, 1]) {
    B.box(s * 14.5, top, bz + 10.6, 4.8, 1.2, 0.16, M.plaster)
    B.box(s * 14.5, top + 1.2, bz + 10.6, 5, 0.2, 0.38, M.roof)
  }

  return B.geometry()
}

const castleFog = /* glsl */ `
  uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow;
  // Meme formule que le ciel : le chateau se fond dans ce qu'il y a derriere lui.
  vec3 skyColor(vec3 dir) {
    vec3 col = mix(uHorizon, uTop, smoothstep(-0.02, 0.42, dir.y));
    float sun = pow(max(dot(dir, normalize(vec3(0.0, ${SUN_DIR_Y.toFixed(4)}, -1.0))), 0.0), 18.0);
    return col + uGlow * sun * 0.55;
  }
`

/** Intro en cours : progression en secondes ; sinon null. */
function introSeconds(): number | null {
  const { introDone, introStart } = useAppStore.getState()
  if (introDone) return null
  return introStart === null ? 0 : (performance.now() - introStart) / 1000
}

/** Brume de l'intro : 1 = chateau invisible, 0 = degage. Une seule scene a la fois. */
const uMist = { value: 1 }

export function Castle({ uTime }: { uTime: { value: number } }) {
  const geometry = useMemo(() => buildCastle(), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: {
          uTime,
          uMist,
          uDensity: { value: 0.0075 },
          uTop: { value: new THREE.Color('#030001') },
          uHorizon: { value: new THREE.Color('#5a0612') },
          uGlow: { value: new THREE.Color('#ff2a3f') },
        },
        vertexShader: /* glsl */ `
          attribute float aMat;
          varying vec3 vWorld; varying vec3 vN; varying float vMat; varying float vDepth;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vN = normalize(mat3(modelMatrix) * normal);
            vMat = aMat;
            vec4 mv = viewMatrix * wp;
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          ${castleFog}
          uniform float uTime; uniform float uMist; uniform float uDensity;
          varying vec3 vWorld; varying vec3 vN; varying float vMat; varying float vDepth;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
          }

          void main() {
            vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 V = normalize(cameraPosition - vWorld);

            // Brume de l'intro : le sommet emerge d'abord, la base en dernier.
            float edge = vWorld.y / 34.0 + noise(vWorld.xz * 0.12 + vec2(uTime * 0.15, vWorld.y * 0.18)) * 0.35;
            float thr = uMist * 1.65 - 0.28;
            float show = smoothstep(thr, thr + 0.12, edge);
            if (show < 0.004) discard;

            // Coordonnees de la face, pour les motifs.
            vec2 q = abs(n.x) > abs(n.z) ? vWorld.zy : vWorld.xy;
            if (abs(n.y) > 0.75) q = vWorld.xz;
            int m = int(vMat + 0.5);
            vec3 base;
            vec3 emis = vec3(0.0);
            // Attenue les motifs fins quand ils deviennent plus petits qu'un pixel.
            float aa = 1.0 - smoothstep(0.25, 0.7, max(fwidth(q.x), fwidth(q.y)) * 2.0);

            if (m == 0) {
              // Pierre : assises decalees, blocs de teintes inegales.
              vec2 b = q / vec2(1.25, 0.6);
              float row = floor(b.y);
              b.x += mod(row, 2.0) * 0.5 + hash(vec2(row, 7.0)) * 0.4;
              vec2 cell = floor(b); vec2 f = fract(b);
              float joint = smoothstep(0.0, 0.08, f.x) * smoothstep(1.0, 0.92, f.x)
                          * smoothstep(0.0, 0.12, f.y) * smoothstep(1.0, 0.88, f.y);
              float v = 0.7 + 0.45 * hash(cell);
              base = vec3(0.3, 0.27, 0.25) * mix(1.0, v * mix(0.3, 1.0, joint), aa);
            } else if (m == 1) {
              // Bois noir : planches a clin horizontales, montants verticaux.
              float clin = smoothstep(0.0, 0.25, fract(q.y / 0.32));
              float post = step(0.9, fract(q.x / 1.4));
              base = vec3(0.075, 0.05, 0.048) * mix(1.0, mix(0.6, 1.0, clin) * (1.0 - post * 0.35), aa);
            } else if (m == 2) {
              base = vec3(0.72, 0.7, 0.68);
            } else if (m == 3) {
              // Tuiles : rangs qui descendent la pente.
              float t = abs(n.x) > abs(n.z) ? vWorld.z : vWorld.x;
              float ridge = smoothstep(0.0, 0.5, abs(fract(t / 0.3) - 0.5) * 2.0);
              base = vec3(0.12, 0.13, 0.16) * mix(1.0, mix(0.55, 1.15, ridge), aa);
            } else if (m == 4) {
              base = vec3(0.95, 0.68, 0.26);
              emis = base * 0.25;
            } else if (m == 5) {
              // Fenetres eclairees, qui vacillent un peu.
              float fl = 0.85 + 0.15 * sin(uTime * (2.0 + hash(vWorld.xz) * 3.0) + hash(vWorld.zx) * 6.28);
              base = vec3(0.0);
              emis = vec3(1.0, 0.55, 0.22) * 2.4 * fl;
            } else {
              base = vec3(0.1, 0.045, 0.04);
            }

            // Eclairage : lumiere froide de face, contre-jour rouge du soleil.
            vec3 Lf = normalize(vec3(-0.45, 0.6, 0.65));
            vec3 Ls = normalize(vec3(0.0, 0.3, -1.0));
            float hemi = 0.2 + 0.2 * n.y;
            float diff = max(dot(n, Lf), 0.0);
            float back = pow(max(dot(n, Ls), 0.0), 1.5);
            float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0);
            vec3 light = vec3(0.42, 0.38, 0.46) * hemi
                       + vec3(0.85, 0.72, 0.7) * diff * 0.6
                       + vec3(1.0, 0.18, 0.22) * (back * 1.4 + rim * 0.6);
            vec3 col = base * light + emis;

            // Perspective aerienne vers la couleur du ciel, assombrie.
            float d = vDepth * uDensity;
            float fog = 1.0 - exp(-d * d);
            vec3 sky = skyColor(-V);
            col = mix(col, sky * 0.42, fog);
            // Bord de la brume : voile clair, eclaire par le soleil.
            col = mix(sky * 1.1 + vec3(0.08, 0.02, 0.03), col, show);

            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [uTime],
  )

  useFrame((_, delta) => {
    const s = introSeconds()
    const u = uMist
    if (s !== null) {
      const k = Math.min(1, Math.max(0, (s - REVEAL_START) / (REVEAL_END - REVEAL_START)))
      u.value = 1 - k * k * (3 - 2 * k)
    } else {
      // Intro passee : la brume se dissipe vite.
      u.value = Math.max(0, u.value - delta * 1.2)
    }
  })

  return <mesh geometry={geometry} material={material} />
}
