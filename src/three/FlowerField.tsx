import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useAppStore, type Tier } from '@/store/useAppStore'
import { ATLAS_CELLS, buildFlowerAtlas, CELL_ASPECT } from './atlas'
import { Castle } from './Castle'
import {
  ARCH_Z,
  CASTLE_KEEP_OUT,
  INTRO_DURATION,
  introPose,
  REST_LOOK,
  REST_POS,
  SUN_DIR_Y,
  SUN_Y,
  SUN_Z,
} from './introPath'

/**
 * CHAMP DE FLEURS — scene de l'intro ET fond du hero.
 *
 *   ciel (degrade noir -> rouge) + soleil retro raye
 *   sol sombre a grille rouge (touche retro-futuriste), noye dans le brouillard
 *   allee de torii qui mene a un chateau, devant le soleil
 *   champ de fleurs : sprites instancies, billboards cylindriques, vent en shader
 *   petales qui volent vers la camera
 *
 * Aucun eclairage : tout est en shaders "unlit", le brouillard fait la
 * profondeur. Un seul draw call par famille d'objets.
 */

const FOG_COLOR = new THREE.Color('#1c0307')
const FOG_DENSITY = 0.034

interface Budget {
  flowers: number
  petals: number
  atlasCell: number
  dpr: [number, number]
}

const BUDGET: Record<Exclude<Tier, 'none'>, Budget> = {
  high: { flowers: 1700, petals: 240, atlasCell: 256, dpr: [1, 1.75] },
  low: { flowers: 750, petals: 110, atlasCell: 160, dpr: [1, 1.25] },
}

/**
 * Uniforms partages, au niveau du module : une seule horloge pour toute la
 * scene (avancee par <Clock />), et la texture de l'atlas une fois chargee.
 * Une seule instance de la scene existe a la fois.
 */
const uTime = { value: 0 }
const uMap: { value: THREE.Texture | null } = { value: null }

function Clock() {
  useFrame((_, delta) => {
    uTime.value += delta
  })
  return null
}

/** Position du pointeur (-1..1), suivie sur window : le canvas est sous le texte. */
const pointer = { x: 0, y: 0 }

/** PRNG deterministe : le champ est le meme a chaque visite. */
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

const fogChunk = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  vec3 applyFog(vec3 col, float depth) {
    float f = 1.0 - exp(-uFogDensity * uFogDensity * depth * depth);
    return mix(col, uFogColor, clamp(f, 0.0, 1.0));
  }
`

function fogUniforms() {
  return { uFogColor: { value: FOG_COLOR }, uFogDensity: { value: FOG_DENSITY } }
}

// ---------------------------------------------------------------------------
// Ciel + soleil
// ---------------------------------------------------------------------------

function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color('#030001') },
          uHorizon: { value: new THREE.Color('#5a0612') },
          uGlow: { value: new THREE.Color('#ff2a3f') },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vDir = normalize(wp.xyz - cameraPosition);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          #define SUN_DIR_Y ${SUN_DIR_Y.toFixed(4)}
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow;
          varying vec3 vDir;
          void main() {
            float y = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(-0.02, 0.42, y));
            float sun = pow(max(dot(vDir, normalize(vec3(0.0, SUN_DIR_Y, -1.0))), 0.0), 18.0);
            col += uGlow * sun * 0.55;
            col = mix(col, uHorizon * 0.35, smoothstep(0.0, -0.2, y));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={material} renderOrder={-2}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  )
}

function Sun() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float d = length(p);
            // Disque : rouge vif en haut, carmin en bas.
            vec3 col = mix(vec3(0.45, 0.01, 0.04), vec3(1.0, 0.16, 0.24), smoothstep(-0.9, 0.7, p.y));
            float disc = smoothstep(0.62, 0.6, d);
            // Bandes horizontales retro : de plus en plus larges vers le bas.
            float band = 1.0;
            if (p.y < 0.1) {
              float k = smoothstep(0.1, -0.6, p.y);
              band = step(k * 0.55, fract(p.y * 9.0 + uTime * 0.12));
            }
            // Le halo s'eteint avant les bords du plan : sinon on devine un carre.
            float glow = exp(-d * 3.2) * 0.55 * smoothstep(1.0, 0.55, max(abs(p.x), abs(p.y)));
            vec3 outCol = col * disc * band + vec3(1.0, 0.1, 0.16) * glow;
            gl_FragColor = vec4(outCol, 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={material} position={[0, SUN_Y, SUN_Z]} renderOrder={-1}>
      <planeGeometry args={[150, 150]} />
    </mesh>
  )
}

// ---------------------------------------------------------------------------
// Sol a grille
// ---------------------------------------------------------------------------

function Ground() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { ...fogUniforms(), uLine: { value: new THREE.Color('#ff1f3a') } },
        vertexShader: /* glsl */ `
          varying vec3 vWorld; varying float vDepth;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vec4 mv = viewMatrix * wp;
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          ${fogChunk}
          uniform vec3 uLine;
          varying vec3 vWorld; varying float vDepth;
          void main() {
            vec2 g = abs(fract(vWorld.xz / 2.0 - 0.5) - 0.5) / fwidth(vWorld.xz / 2.0);
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            vec3 col = vec3(0.018, 0.004, 0.006) + uLine * line * 0.16;
            gl_FragColor = vec4(applyFog(col, vDepth), 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={material} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]}>
      <planeGeometry args={[400, 600]} />
    </mesh>
  )
}

// ---------------------------------------------------------------------------
// Torii
// ---------------------------------------------------------------------------

function Arches() {
  const red = useMemo(() => new THREE.MeshBasicMaterial({ color: '#4d0712' }), [])
  const black = useMemo(() => new THREE.MeshBasicMaterial({ color: '#0a0203' }), [])
  return (
    <group>
      {ARCH_Z.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh material={red} position={[-1.9, 2, 0]}>
            <boxGeometry args={[0.2, 4, 0.2]} />
          </mesh>
          <mesh material={red} position={[1.9, 2, 0]}>
            <boxGeometry args={[0.2, 4, 0.2]} />
          </mesh>
          {/* nuki : traverse basse */}
          <mesh material={red} position={[0, 3.35, 0]}>
            <boxGeometry args={[4.5, 0.15, 0.15]} />
          </mesh>
          {/* kasagi : linteau superieur, coiffe noire */}
          <mesh material={red} position={[0, 3.95, 0]}>
            <boxGeometry args={[5.3, 0.22, 0.3]} />
          </mesh>
          <mesh material={black} position={[0, 4.14, 0]}>
            <boxGeometry args={[5.7, 0.14, 0.34]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------------
// Champ de fleurs
// ---------------------------------------------------------------------------

function Flowers({ budget, onReady }: { budget: Budget; onReady: () => void }) {
  const [atlas, setAtlas] = useState<THREE.Texture | null>(null)
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    let alive = true
    let built: THREE.Texture | null = null
    buildFlowerAtlas(budget.atlasCell)
      .then((tex) => {
        built = tex
        if (!alive) return tex.dispose()
        tex.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
        setAtlas(tex)
      })
      .catch(() => {
        // Pas de sprites : la scene reste jouable (ciel, torii, petales).
        if (alive) onReady()
      })
    return () => {
      alive = false
      built?.dispose()
    }
  }, [budget.atlasCell, gl, onReady])

  const geometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(1, CELL_ASPECT, 1, 6)
    plane.translate(0, CELL_ASPECT / 2, 0)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = plane.index
    geo.setAttribute('position', plane.getAttribute('position'))
    geo.setAttribute('uv', plane.getAttribute('uv'))

    const r = rng(1987)
    const n = budget.flowers
    const offsets = new Float32Array(n * 3)
    const data = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      // Plus dense pres de la camera (la ou on traverse), plus large au loin.
      const z = 12 - Math.pow(r(), 1.45) * 150
      const half = 3.2 + Math.max(0, -z) * 0.42
      let x = (r() * 2 - 1) * half
      // Sentier etroit au centre : la camera frole les fleurs sans les traverser.
      if (Math.abs(x) < 0.3) x = Math.sign(x || 1) * (0.3 + r() * 0.25)
      // Clairiere autour de la pose de repos : une fleur trop proche de la
      // camera immobile deviendrait une tache floue geante sur le hero.
      const dz = z - REST_POS.z
      const near = Math.hypot(x, dz)
      if (near < 3.2 && dz < 1.5) x = Math.sign(x || 1) * Math.max(Math.abs(x), Math.sqrt(Math.max(0, 3.2 * 3.2 - dz * dz)))
      // Rien ne pousse dans l'emprise du chateau.
      if (z < CASTLE_KEEP_OUT.zMax && Math.abs(x) < CASTLE_KEEP_OUT.halfX)
        x = Math.sign(x || 1) * (CASTLE_KEEP_OUT.halfX + r() * 12)
      offsets.set([x, 0, z], i * 3)
      const scale = (0.4 + r() * 0.45) * (1 + Math.max(0, -z - 20) * 0.006)
      data.set([scale, Math.floor(r() * ATLAS_CELLS), r() * Math.PI * 2, 0], i * 4)
    }
    geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3))
    geo.setAttribute('aData', new THREE.InstancedBufferAttribute(data, 4))
    geo.instanceCount = n
    return geo
  }, [budget.flowers])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          ...fogUniforms(),
          uMap,
          uTime,
          uCells: { value: ATLAS_CELLS },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uCells;
          attribute vec3 aOffset; attribute vec4 aData;
          varying vec2 vUv; varying float vDepth; varying float vH;
          void main() {
            float s = aData.x;
            vec3 p = position * s;
            float h = position.y / ${CELL_ASPECT.toFixed(4)};
            // Vent : deux ondes qui traversent le champ, plus fortes en haut de tige.
            float wave = sin(uTime * 1.25 + aOffset.z * 0.32 + aData.z) * 0.13
                       + sin(uTime * 2.6 + aData.z * 1.7) * 0.04;
            p.x += wave * h * h * s;
            // Billboard cylindrique : face a la camera autour de l'axe Y.
            vec3 toCam = cameraPosition - aOffset; toCam.y = 0.0;
            toCam = normalize(toCam);
            vec3 right = vec3(toCam.z, 0.0, -toCam.x);
            vec3 wp = aOffset + right * p.x + vec3(0.0, p.y, 0.0);
            vec4 mv = viewMatrix * vec4(wp, 1.0);
            gl_Position = projectionMatrix * mv;
            vUv = vec2((uv.x + aData.y) / uCells, uv.y);
            vDepth = -mv.z;
            vH = h;
          }
        `,
        fragmentShader: /* glsl */ `
          ${fogChunk}
          uniform sampler2D uMap;
          varying vec2 vUv; varying float vDepth; varying float vH;
          void main() {
            vec4 c = texture2D(uMap, vUv);
            if (c.a < 0.45) discard;
            // Pied des tiges dans l'ombre, corolles eclairees par le contre-jour.
            vec3 col = c.rgb * mix(0.35, 1.15, smoothstep(0.1, 0.8, vH));
            gl_FragColor = vec4(applyFog(col, vDepth), 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )

  useEffect(() => {
    if (!atlas) return
    uMap.value = atlas
    onReady()
  }, [atlas, onReady])

  if (!atlas) return null
  return <mesh geometry={geometry} material={material} frustumCulled={false} />
}

// ---------------------------------------------------------------------------
// Petales au vent
// ---------------------------------------------------------------------------

function Petals({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(1, 1)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = plane.index
    geo.setAttribute('position', plane.getAttribute('position'))
    geo.setAttribute('uv', plane.getAttribute('uv'))
    const r = rng(42)
    const seeds = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) seeds.set([r(), r(), r(), r()], i * 4)
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4))
    geo.instanceCount = count
    return geo
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { ...fogUniforms(), uTime, uBox: { value: new THREE.Vector3(14, 5, 26) } },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform vec3 uBox;
          attribute vec4 aSeed;
          varying vec2 vUv; varying float vDepth; varying float vTone;
          void main() {
            vec3 base = aSeed.xyz * uBox;
            // Le vent pousse les petales vers la camera (+z), un peu a gauche.
            vec3 vel = vec3(-0.7 - aSeed.w * 0.5, -0.22 - aSeed.w * 0.15, 2.4 + aSeed.w * 1.6);
            vec3 pos = base + vel * uTime;
            vec3 origin = cameraPosition - vec3(uBox.x * 0.5, 0.6, uBox.z * 0.8);
            pos = mod(pos - origin, uBox) + origin;
            float a = uTime * (1.5 + aSeed.w * 2.5) + aSeed.x * 6.2831;
            vec4 mv = viewMatrix * vec4(pos, 1.0);
            // Retournement : la largeur du petale pulse comme s'il tournoyait.
            vec2 q = position.xy * vec2(0.07 * (0.35 + 0.65 * abs(cos(a * 1.3))), 0.045);
            float c = cos(a), s = sin(a);
            mv.xy += vec2(c * q.x - s * q.y, s * q.x + c * q.y) * (0.8 + aSeed.y * 0.6);
            gl_Position = projectionMatrix * mv;
            vUv = uv; vDepth = -mv.z; vTone = aSeed.z;
          }
        `,
        fragmentShader: /* glsl */ `
          ${fogChunk}
          varying vec2 vUv; varying float vDepth; varying float vTone;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            // Petale en goutte : plus large a une extremite.
            p.x *= 1.0 + p.y * 0.35;
            float d = length(p);
            float alpha = smoothstep(1.0, 0.82, d);
            if (alpha < 0.01) discard;
            vec3 col = mix(vec3(0.62, 0.02, 0.09), vec3(1.0, 0.22, 0.3), vTone) * mix(0.6, 1.0, 1.0 - d);
            gl_FragColor = vec4(applyFog(col, vDepth), alpha * 0.92);
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />
}

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------

const tmpPos = new THREE.Vector3()
const tmpLook = new THREE.Vector3()
const curLook = new THREE.Vector3().copy(REST_LOOK)

function CameraRig() {
  const camera = useThree((s) => s.camera)
  // En portrait (mobile), le nom du hero tombe au centre de l'ecran, pile sur
  // le soleil : on baisse le regard pour remonter le soleil au-dessus du texte
  // et placer le champ, sombre, derriere lui.
  const portrait = useThree((s) => s.size.width < s.size.height)
  const initialized = useRef(false)

  useFrame((_, delta) => {
    const { introDone, introStart } = useAppStore.getState()
    const now = performance.now()

    if (!introDone) {
      // Intro : la camera suit exactement la trajectoire (t = 0 en attente).
      const t = introStart === null ? 0 : (now - introStart) / 1000 / INTRO_DURATION
      introPose(t, tmpPos, tmpLook)
      camera.position.copy(tmpPos)
      curLook.copy(tmpLook)
      camera.lookAt(curLook)
      initialized.current = true
      return
    }

    // Repos : respiration lente + parallaxe du pointeur + elevation au scroll.
    const time = now / 1000
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5)
    tmpPos.set(
      REST_POS.x + pointer.x * 0.35,
      REST_POS.y + Math.sin(time * 0.4) * 0.05 + pointer.y * 0.12 + scroll * 2.4,
      REST_POS.z + Math.sin(time * 0.23) * 0.25,
    )
    tmpLook.set(
      REST_LOOK.x + pointer.x * 0.6,
      REST_LOOK.y + pointer.y * 0.25 - scroll * 1.6 - (portrait ? 0.5 : 0),
      REST_LOOK.z,
    )

    if (!initialized.current) {
      camera.position.copy(tmpPos)
      curLook.copy(tmpLook)
      initialized.current = true
    } else {
      // Amorti : apres un "Passer", la camera rejoint le repos en douceur.
      const k = 1 - Math.exp(-delta * 2.2)
      camera.position.lerp(tmpPos, k)
      curLook.lerp(tmpLook, k)
    }
    camera.lookAt(curLook)
  })

  return null
}

// ---------------------------------------------------------------------------
// Canvas
// ---------------------------------------------------------------------------

export default function FlowerField({ tier, active }: { tier: Exclude<Tier, 'none'>; active: boolean }) {
  const budget = BUDGET[tier]
  const setSceneReady = useAppStore((s) => s.setSceneReady)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={budget.dpr}
      camera={{ fov: 52, near: 0.05, far: 900, position: [0, 0.55, 9] }}
      gl={{ antialias: tier === 'high', powerPreference: 'high-performance', alpha: false }}
      onCreated={({ gl }) => gl.setClearColor('#070304')}
      aria-hidden="true"
    >
      <fogExp2 attach="fog" args={[FOG_COLOR, FOG_DENSITY]} />
      <Sky />
      <Sun />
      <Ground />
      <Arches />
      <Castle uTime={uTime} />
      <Flowers budget={budget} onReady={setSceneReady} />
      <Petals count={budget.petals} />
      <CameraRig />
      <Clock />
    </Canvas>
  )
}
