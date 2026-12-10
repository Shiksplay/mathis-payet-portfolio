import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { CUT_L, CUT_R, katana } from '@/motion/katanaState'

/**
 * KATANA 3D du final de l'intro — modele entierement procedural.
 *
 * Repere : l'axe du sabre est X (pointe vers +X), le tranchant (ha) vers -Y.
 * L'embouchure du fourreau (koiguchi) est a x = 0.
 *
 * COURBURE (sori) : toutes les pieces sont cintrees selon y += x^2 / 2R, soit
 * l'approximation d'un cercle de rayon R centre en (0, R). Le sabre se
 * rengaine donc en TOURNANT autour de ce centre (et non en translation) : la
 * lame suit exactement la courbe du fourreau, sans jamais le traverser.
 *
 * Materiaux physiques eclaires par un environnement studio (reflets du metal
 * et de la laque) + une lumiere rouge rasante qui rappelle le soleil du champ.
 *
 * PREPARATION : tout construire et compiler d'un bloc gelait l'intro ~0,5 s
 * (shaders ~350 ms, geometries ~160 ms, environnement ~60 ms). La scene est
 * donc montee des l'attente de l'intro, rendu a l'arret, et preparee par
 * tranches (voir `prepareKatanaParts` et `Warmup`) ; elle ne tourne qu'au final.
 */

const R = 210
const bend = (x: number) => (x * x) / (2 * R)

/** Cintre une geometrie deja placee dans le repere du sabre. */
function bendGeometry<T extends THREE.BufferGeometry>(geo: T): T {
  const p = geo.attributes.position
  if (!p) return geo
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + bend(p.getX(i)))
  p.needsUpdate = true
  geo.computeBoundingSphere()
  return geo
}

/** Cylindre couche le long de X, de x0 a x1, section elliptique (rz/ry). */
function barrel(x0: number, x1: number, r0: number, r1: number, flat = 0.78, seg = 32, rows = 24) {
  const geo = new THREE.CylinderGeometry(r1, r0, x1 - x0, seg, rows)
  geo.rotateZ(-Math.PI / 2) // +Y -> +X : le "haut" (r1) part vers x1
  geo.scale(1, 1, flat)
  geo.translate((x0 + x1) / 2, 0, 0)
  return bendGeometry(geo)
}

// ---------------------------------------------------------------------------
// Texture du tressage (tsuka-ito) : soie rouge croisee sur peau de raie ivoire
// ---------------------------------------------------------------------------

function itoTexture(): THREE.CanvasTexture {
  const s = 256
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const g = c.getContext('2d')
  if (!g) throw new Error('Canvas 2D indisponible')
  g.fillStyle = '#b9a798'
  g.fillRect(0, 0, s, s)
  // Nodules de la peau de raie (samegawa).
  for (let i = 0; i < 900; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
    const y = (Math.sin(i * 78.233) * 12345.678) % 1
    g.fillStyle = i % 3 ? 'rgba(236,222,210,.5)' : 'rgba(70,40,35,.3)'
    g.beginPath()
    g.arc(Math.abs(x) * s, Math.abs(y) * s, 1.2 + (i % 4) * 0.5, 0, Math.PI * 2)
    g.fill()
  }
  // Bandes croisees : bord sombre, corps rouge, reflet de soie.
  const bands = (width: number, color: string) => {
    g.strokeStyle = color
    g.lineWidth = width
    g.lineCap = 'butt'
    for (const k of [-1, 0, 1]) {
      g.beginPath()
      g.moveTo(k * s, 0)
      g.lineTo(k * s + s, s)
      g.moveTo(k * s + s, 0)
      g.lineTo(k * s, s)
      g.stroke()
    }
  }
  bands(100, '#1e0306')
  bands(86, '#8e0b22')
  bands(26, '#a8102a')
  bands(6, 'rgba(255,110,128,.35)')
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 9)
  tex.anisotropy = 8
  return tex
}

function glowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const g = c.getContext('2d')
  if (!g) throw new Error('Canvas 2D indisponible')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.2, 'rgba(255,190,198,.9)')
  grd.addColorStop(0.5, 'rgba(255,48,71,.35)')
  grd.addColorStop(1, 'rgba(255,48,71,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Environnement de "studio photo" sombre : un fond noir et quelques bandes
 * lumineuses (blanche au-dessus, rouges en contre-jour). La laque et l'acier
 * ne refletent que ces bandes : de vrais reflets de produit, pas un gris uniforme.
 */
function studioEnvironment(gl: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#040102', side: THREE.BackSide })))
  const panel = (w: number, h: number, color: string, power: number, pos: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    mesh.position.set(...pos)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
  }
  panel(22, 1.4, '#ffffff', 7, [0, 10, 5])
  panel(16, 0.9, '#ff2a3f', 6, [0, -7, 7])
  panel(2.5, 10, '#ffd9dc', 3, [-12, 2, 4])
  panel(14, 2.5, '#ff3047', 4, [7, 4, -11])
  panel(6, 1, '#ffffff', 4, [10, -2, 6])
  const pmrem = new THREE.PMREMGenerator(gl)
  const tex = pmrem.fromScene(scene, 0.015).texture
  pmrem.dispose()
  return tex
}

// ---------------------------------------------------------------------------
// Modele
// ---------------------------------------------------------------------------

const BLADE_L = 7
const BLADE_T = 0.05
const BEVEL = 0.012

type Part = { geo: THREE.BufferGeometry; mat: THREE.Material }
type KatanaParts = { sword: Part[]; saya: Part[] }

/**
 * Rend la main au navigateur entre deux tranches de preparation : une image
 * du champ de fleurs peut passer entre deux pieces du sabre.
 */
function idle(): Promise<void> {
  return new Promise((resolve) => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: 120 })
    else setTimeout(resolve, 16)
  })
}

let partsPromise: Promise<KatanaParts> | null = null

/** Construit le modele une seule fois, piece par piece (voir `buildParts`). */
function prepareKatanaParts(): Promise<KatanaParts> {
  partsPromise ??= buildParts()
  return partsPromise
}

async function buildParts(): Promise<KatanaParts> {
  const m = {
    blade: new THREE.MeshPhysicalMaterial({
      // "Katana rouge" : metal laque rouge, pas acier nu — sinon, dans un
      // studio sombre, la lame ne refleterait que du noir.
      color: '#e8203a',
      metalness: 0.72,
      roughness: 0.14,
      emissive: '#5a0712',
      emissiveIntensity: 0.85,
      clearcoat: 0.6,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    }),
    hamon: new THREE.MeshBasicMaterial({ color: '#ffe3e6', transparent: true, opacity: 0.9, toneMapped: false }),
    groove: new THREE.MeshStandardMaterial({ color: '#2a050c', metalness: 1, roughness: 0.3 }),
    habaki: new THREE.MeshPhysicalMaterial({ color: '#f2e1d4', metalness: 1, roughness: 0.22, envMapIntensity: 1.4 }),
    iron: new THREE.MeshStandardMaterial({ color: '#160607', metalness: 0.85, roughness: 0.4, envMapIntensity: 1.1 }),
    redMetal: new THREE.MeshPhysicalMaterial({ color: '#b5122b', metalness: 0.9, roughness: 0.26, clearcoat: 0.7, envMapIntensity: 1.3 }),
    lacquer: new THREE.MeshPhysicalMaterial({
      color: '#0d0305',
      metalness: 0,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.3,
    }),
    cord: new THREE.MeshStandardMaterial({ color: '#9c0c25', roughness: 0.8 }),
    ito: new THREE.MeshStandardMaterial({ map: itoTexture(), roughness: 0.82, metalness: 0 }),
  }
  await idle()

  // --- Lame : profil extrude, kissaki, chanfreins ---------------------
  const yoko = BLADE_L - 0.55
  // Profil echantillonne finement : le cintrage agit sommet par sommet, un
  // segment droit de 6 unites resterait droit.
  const shape = new THREE.Shape()
  const N = 48
  shape.moveTo(-0.02, -0.165)
  for (let i = 1; i <= N; i++) {
    const x = -0.02 + ((yoko + 0.02) * i) / N
    shape.lineTo(x, -0.165 + (0.037 * Math.max(0, x)) / yoko)
  }
  shape.quadraticCurveTo(BLADE_L - 0.05, -0.1, BLADE_L, 0.075)
  shape.lineTo(yoko, 0.128)
  for (let i = N - 1; i >= 0; i--) {
    const x = -0.02 + ((yoko + 0.02) * i) / N
    shape.lineTo(x, 0.165 - (0.037 * Math.max(0, x)) / yoko)
  }
  shape.closePath()
  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: BLADE_T,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 24,
    steps: 1,
  })
  bladeGeo.translate(0, 0, -BLADE_T / 2)
  // Subdivision implicite insuffisante pour cintrer : on densifie via la courbe en x.
  bendGeometry(bladeGeo)
  const face = BLADE_T / 2 + BEVEL + 0.0025
  await idle()

  // Hamon : ligne de trempe ondulee, sur les deux faces, pres du tranchant.
  const hamonGeos = [-1, 1].map((side) => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 140; i++) {
      const x = 0.15 + (i / 140) * (yoko - 0.05)
      const edge = -0.165 + (0.037 * x) / yoko
      const y = edge + 0.075 + 0.016 * Math.sin(x * 7.5) + 0.008 * Math.sin(x * 19 + 1.3)
      pts.push(new THREE.Vector3(x, y + bend(x), side * face))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0055, 5, false)
  })
  // Hi : gorge sombre le long du dos de la lame.
  const grooveGeos = [-1, 1].map((side) => {
    const g = new THREE.BoxGeometry(BLADE_L - 1.8, 0.026, 0.004, 80, 1, 1)
    g.translate(0.4 + (BLADE_L - 1.8) / 2, 0.075, side * face)
    return bendGeometry(g)
  })
  await idle()

  // --- Monture du sabre -----------------------------------------------
  const habakiGeo = bendGeometry(new THREE.BoxGeometry(0.34, 0.37, 0.12).translate(0.1, 0, 0))

  const tsubaShape = new THREE.Shape()
  tsubaShape.absarc(0, 0, 0.52, 0, Math.PI * 2, false)
  const slot = new THREE.Path()
  slot.absellipse(0, 0, 0.055, 0.17, 0, Math.PI * 2, false, 0)
  tsubaShape.holes.push(slot)
  // Sukashi : cinq petales d'hibiscus ajoures, rappel des fleurs du site.
  for (let k = 0; k < 5; k++) {
    const a = Math.PI / 2 + (k * Math.PI * 2) / 5
    const petal = new THREE.Path()
    petal.absellipse(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.12, 0.055, 0, Math.PI * 2, false, a)
    tsubaShape.holes.push(petal)
  }
  const tsubaGeo = new THREE.ExtrudeGeometry(tsubaShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 48,
  })
  tsubaGeo.rotateY(Math.PI / 2)
  tsubaGeo.translate(-0.08, 0, 0)
  const tsubaRim = bendGeometry(new THREE.TorusGeometry(0.522, 0.022, 10, 96).rotateY(Math.PI / 2).translate(-0.05, 0, 0))
  await idle()

  const fuchiGeo = barrel(-0.24, -0.09, 0.2, 0.205, 0.8)
  const tsukaGeo = barrel(-2.72, -0.24, 0.182, 0.196, 0.8, 32, 40)
  const kashiraGeo = barrel(-2.9, -2.72, 0.19, 0.188, 0.8)
  const kashiraCap = bendGeometry(new THREE.SphereGeometry(0.19, 24, 12).scale(0.45, 1, 0.8).translate(-2.9, 0, 0))
  await idle()

  // --- Fourreau (saya) -------------------------------------------------
  const sayaGeo = barrel(0, 7.3, 0.232, 0.2, 0.7, 40, 60)
  const koiguchiGeo = barrel(-0.005, 0.13, 0.242, 0.24, 0.72)
  const bandGeos = [2.3, 4.9].map((x) => barrel(x, x + 0.07, 0.232 - (x / 7.3) * 0.032 + 0.008, 0.232 - ((x + 0.07) / 7.3) * 0.032 + 0.008, 0.71))
  const kojiriGeo = barrel(7.18, 7.42, 0.206, 0.2, 0.71)
  const kojiriCap = bendGeometry(new THREE.SphereGeometry(0.2, 24, 12).scale(0.5, 1, 0.71).translate(7.42, 0, 0))
  const kurikataGeo = bendGeometry(new THREE.BoxGeometry(0.22, 0.09, 0.12).translate(0.95, 0.235, 0))
  await idle()

  // Sageo : cordon enroule autour du fourreau puis pendant en boucle.
  const cordPts: THREE.Vector3[] = []
  for (let i = 0; i <= 60; i++) {
    const tt = i / 60
    const x = 1.05 + tt * 0.5
    const a = tt * Math.PI * 6
    cordPts.push(new THREE.Vector3(x, Math.cos(a) * 0.245, Math.sin(a) * 0.18))
  }
  cordPts.push(new THREE.Vector3(1.75, -0.36, 0.14), new THREE.Vector3(2.4, -0.86, 0.2), new THREE.Vector3(3.3, -0.8, 0.12), new THREE.Vector3(3.85, -0.36, 0.03))
  cordPts.forEach((p) => (p.y += bend(p.x)))
  const cordGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 260, 0.038, 10, false)
  sparksRes()

  return {
    sword: [
      { geo: bladeGeo, mat: m.blade },
      ...hamonGeos.map((geo) => ({ geo, mat: m.hamon })),
      ...grooveGeos.map((geo) => ({ geo, mat: m.groove })),
      { geo: habakiGeo, mat: m.habaki },
      { geo: tsubaGeo, mat: m.iron },
      { geo: tsubaRim, mat: m.redMetal },
      { geo: fuchiGeo, mat: m.iron },
      { geo: tsukaGeo, mat: m.ito },
      { geo: kashiraGeo, mat: m.iron },
      { geo: kashiraCap, mat: m.redMetal },
    ],
    saya: [
      { geo: sayaGeo, mat: m.lacquer },
      { geo: koiguchiGeo, mat: m.redMetal },
      ...bandGeos.map((geo) => ({ geo, mat: m.redMetal })),
      { geo: kojiriGeo, mat: m.redMetal },
      { geo: kojiriCap, mat: m.redMetal },
      { geo: kurikataGeo, mat: m.iron },
      { geo: cordGeo, mat: m.cord },
    ],
  }
}

// ---------------------------------------------------------------------------
// Etincelles
// ---------------------------------------------------------------------------

const SPARKS = 56

/**
 * Ressources des etincelles, au niveau du module : leur opacite est animee a
 * chaque frame, et une seule scene katana existe a la fois.
 */
type SparkRes = ReturnType<typeof makeSparks>
let sparkRes: SparkRes | null = null
function sparksRes(): SparkRes {
  sparkRes ??= makeSparks()
  return sparkRes
}

function makeSparks() {
  {
    const dirs = Array.from({ length: SPARKS }, (_, i) => {
      const a = (i / SPARKS) * Math.PI * 2 + Math.sin(i * 7.1) * 0.4
      const sp = 0.8 + ((Math.sin(i * 3.7) + 1) / 2) * 1.6
      return new THREE.Vector3(Math.cos(a) * sp * 0.6 - 0.3, Math.sin(a) * sp, (Math.cos(i * 1.9) * sp) / 2)
    })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3))
    const glow = glowTexture()
    const mat = new THREE.PointsMaterial({
      size: 0.16,
      map: glow,
      color: '#ffd0d6',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const flash = new THREE.SpriteMaterial({ map: glow, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    return { dirs, geo, mat, flash }
  }
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

/** Proportions stylisees : longueur un peu reduite, sections epaissies. */
const SX = 0.84
const SYZ = 1.22

const center = new THREE.Vector2()
const target = new THREE.Vector3()

function KatanaRig({ parts }: { parts: KatanaParts }) {
  const root = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const pivot = useRef<THREE.Group>(null)
  const glintLight = useRef<THREE.PointLight>(null)
  const flashLight = useRef<THREE.PointLight>(null)
  const flashSprite = useRef<THREE.Sprite>(null)
  const smooth = useRef({ x: 0, y: 0, d: 0, ready: false })
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)

  useFrame((_, delta) => {
    if (!root.current || !inner.current || !pivot.current) return
    const k = katana
    const sparks = sparksRes()
    // Le sabre s'aligne sur la diagonale de la coupe de l'overlay.
    const angle = Math.atan2(((CUT_L - CUT_R) / 100) * size.height, size.width)
    root.current.rotation.z = angle
    inner.current.rotation.set(k.turn, -0.12, 0)
    // Rengainage = rotation autour du centre de courbure.
    pivot.current.rotation.z = -k.draw / R

    // Cadrage : le sabre (tire ou non) reste centre et occupe l'ecran.
    const left = (-2.95 - k.draw) * SX
    const right = 7.55 * SX
    const len = right - left
    const cx = (left + right) / 2
    center.set(cx * Math.cos(angle), cx * Math.sin(angle) + k.lift * 0.9)
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const aspect = size.width / Math.max(size.height, 1)
    const fitW = (len * Math.cos(angle) * 1.13) / (2 * tan * aspect)
    const fitH = ((len * Math.sin(angle) + 1.1 * SYZ) * 1.1) / (2 * tan)
    const dist = Math.max(fitW, fitH) * (1 + k.lift * 0.35)

    const s = smooth.current
    const a = s.ready ? 1 - Math.exp(-delta * 7) : 1
    s.x += (center.x - s.x) * a
    s.y += (center.y - s.y) * a
    s.d += (dist - s.d) * a
    s.ready = true
    const jitter = k.shake * 0.06
    camera.position.set(s.x + (Math.random() - 0.5) * jitter, s.y + (Math.random() - 0.5) * jitter, s.d)
    target.set(s.x, s.y, 0)
    camera.lookAt(target)

    // Reflet qui remonte la lame pendant le glissement.
    if (glintLight.current) {
      glintLight.current.position.set(BLADE_L - k.glint * BLADE_L, 0.5, 0.9)
      glintLight.current.intensity = Math.sin(Math.PI * Math.min(1, Math.max(0, k.glint))) * 9
    }

    // Etincelles et eclair au "clac".
    const active = k.spark >= 0 && k.spark < 1
    const p = Math.max(0, k.spark)
    if (flashSprite.current) {
      flashSprite.current.visible = active
      const sc = 0.5 + p * 2.6
      flashSprite.current.scale.set(sc, sc, 1)
      sparks.flash.opacity = active ? (1 - p) * (1 - p) : 0
    }
    if (flashLight.current) flashLight.current.intensity = active ? (1 - p) * 14 : 0
    sparks.mat.opacity = active ? 1 - p : 0
    if (active) {
      const pos = sparks.geo.attributes.position
      if (pos) {
        sparks.dirs.forEach((d, i) => {
          pos.setXYZ(i, d.x * p * 2, d.y * p * 2 - 1.6 * p * p, d.z * p * 2)
        })
        pos.needsUpdate = true
      }
    }
  })

  return (
    <group ref={root}>
      <group ref={inner} scale={[SX, SYZ, SYZ]}>
        {/* Sabre : enfant d'un pivot place au centre de courbure. */}
        <group ref={pivot} position={[0, R, 0]}>
          <group position={[0, -R, 0]}>
            {parts.sword.map((p, i) => (
              <mesh key={i} geometry={p.geo} material={p.mat} />
            ))}
            <pointLight ref={glintLight} color="#ffffff" distance={3.2} decay={2} intensity={0} />
          </group>
        </group>
        {parts.saya.map((p, i) => (
          <mesh key={i} geometry={p.geo} material={p.mat} />
        ))}
        {/* Etincelle a l'embouchure du fourreau */}
        <group position={[0, 0, 0.2]}>
          <points geometry={sparksRes().geo} material={sparksRes().mat} />
          <sprite ref={flashSprite} material={sparksRes().flash} visible={false} />
          <pointLight ref={flashLight} color="#ff6a7a" distance={5} decay={2} intensity={0} />
        </group>
      </group>
    </group>
  )
}

/**
 * Prepare le premier rendu sans rien afficher (frameloop "never") :
 *   1. l'environnement studio (PMREM) ;
 *   2. les shaders, compiles en parallele par le pilote
 *      (`compileAsync` + KHR_parallel_shader_compile) au lieu de bloquer le
 *      fil principal au premier rendu ;
 *   3. un rendu a blanc, qui envoie tampons et textures au GPU et pose le
 *      cadrage. Le premier vrai rendu du final ne coute plus qu'une image ;
 *   4. un second rendu, objets caches compris (l'eclair du "clac") : le pilote
 *      (ANGLE) ne finalise un shader qu'a son premier dessin, ce qui coutait
 *      ~30 ms pile au moment de l'impact.
 * L'ordre compte : la cle des shaders depend de l'environnement et des lumieres.
 */
function Warmup() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const advance = useThree((s) => s.advance)

  useEffect(() => {
    let alive = true
    void (async () => {
      await idle()
      if (!alive) return
      scene.environment ??= studioEnvironment(gl)
      await idle()
      if (!alive) return
      await gl.compileAsync(scene, camera)
      await idle()
      if (!alive) return
      advance(0, false)
      await idle()
      if (!alive) return
      const hidden: THREE.Object3D[] = []
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o)
          o.visible = true
        }
      })
      gl.render(scene, camera)
      for (const o of hidden) o.visible = false
    })()
    return () => {
      alive = false
    }
  }, [gl, scene, camera, advance])

  return null
}

/**
 * `live` : la boucle de rendu ne tourne que pendant le final. Avant, la scene
 * se prepare a l'arret (voir `Warmup`).
 */
export default function KatanaScene({ live }: { live: boolean }) {
  const [parts, setParts] = useState<KatanaParts | null>(null)

  useEffect(() => {
    let alive = true
    void prepareKatanaParts().then((p) => {
      if (alive) setParts(p)
    })
    return () => {
      alive = false
    }
  }, [])

  return (
    <Canvas
      frameloop={live ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: 28, near: 0.1, far: 200, position: [0, 0, 30] }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <hemisphereLight args={['#ff6b7a', '#120204', 0.35]} />
      {/* Cle : lumiere chaude venue d'en haut a droite. */}
      <directionalLight position={[6, 8, 10]} intensity={1.6} color="#ffe2e4" />
      {/* Contre-jour rouge rasant : le soleil du champ, derriere le sabre. */}
      <directionalLight position={[-8, 3, -6]} intensity={4.5} color="#ff2a3f" />
      <directionalLight position={[0, -6, 4]} intensity={0.8} color="#ff4a5c" />
      {parts ? (
        <>
          <KatanaRig parts={parts} />
          <Warmup />
        </>
      ) : null}
    </Canvas>
  )
}
