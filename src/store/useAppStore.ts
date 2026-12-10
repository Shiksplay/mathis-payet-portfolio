import { create } from 'zustand'
import { LANGS, type Lang } from '@/data/cv'

const LANG_KEY = 'mp.lang'
/**
 * Cle de session "intro deja vue". Nom historique conserve (ancienne sequence
 * de boot) : la procedure de capture headless pose `mp.boot = '1'` pour sauter
 * l'intro, elle reste valable.
 */
const INTRO_KEY = 'mp.boot'

/**
 * Niveau de capacite graphique :
 *  - 'high' : desktop avec WebGL -> champ de fleurs dense
 *  - 'low'  : mobile / machine modeste -> champ allege
 *  - 'none' : pas de WebGL ou animations reduites -> pas de 3D, pas d'intro
 */
export type Tier = 'high' | 'low' | 'none'

interface AppState {
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void

  /** Section visible (scrollspy) — pilote la nav. */
  activeSection: string
  setActiveSection: (id: string) => void

  reducedMotion: boolean
  setReducedMotion: (value: boolean) => void

  tier: Tier
  setTier: (tier: Tier) => void

  /** L'intro a-t-elle ete jouee (ou passee) pendant cette session ? */
  introDone: boolean
  /**
   * Instant (performance.now) ou l'intro a reellement demarre, une fois la
   * scene 3D prete. `null` tant qu'elle attend. La scene en derive sa
   * progression : overlay et camera partagent ainsi la meme horloge.
   */
  introStart: number | null
  startIntro: () => void
  finishIntro: () => void

  /** La scene 3D a fini de charger ses textures. */
  sceneReady: boolean
  setSceneReady: () => void
}

function isLang(value: string | null): value is Lang {
  return value !== null && (LANGS as readonly string[]).includes(value)
}

function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'fr'
  try {
    const stored = window.localStorage.getItem(LANG_KEY)
    if (isLang(stored)) return stored
  } catch {
    /* localStorage indisponible */
  }
  const nav = window.navigator.language?.toLowerCase() ?? ''
  return nav.startsWith('en') ? 'en' : 'fr'
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number
}

/**
 * Calcule le niveau graphique. Appele DES la creation du store (et non dans
 * un effet) : l'intro doit savoir au premier rendu si elle peut se jouer,
 * sinon on verrait un flash du hero avant l'overlay.
 */
export function detectTier(reducedMotion: boolean): Tier {
  if (typeof window === 'undefined') return 'none'
  if (reducedMotion || !hasWebGL()) return 'none'
  const nav = navigator as NavigatorWithHints
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.matchMedia('(max-width: 768px)').matches
  if (coarse || narrow) return 'low'
  if ((nav.hardwareConcurrency ?? 4) <= 4 || (nav.deviceMemory ?? 8) <= 4) return 'low'
  return 'high'
}

function detectIntroDone(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === '1'
  } catch {
    return false
  }
}

function persistLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang)
  } catch {
    /* ignore */
  }
}

function applyHtmlLang(lang: Lang): void {
  if (typeof document !== 'undefined') document.documentElement.lang = lang
}

const initialLang = detectInitialLang()
applyHtmlLang(initialLang)

const initialReduced = prefersReducedMotion()
const initialTier = detectTier(initialReduced)

export const useAppStore = create<AppState>()((set, get) => ({
  lang: initialLang,
  setLang: (lang) => {
    if (get().lang === lang) return
    persistLang(lang)
    applyHtmlLang(lang)
    set({ lang })
  },
  toggleLang: () => get().setLang(get().lang === 'fr' ? 'en' : 'fr'),

  activeSection: 'hero',
  setActiveSection: (id) => {
    if (get().activeSection !== id) set({ activeSection: id })
  },

  reducedMotion: initialReduced,
  setReducedMotion: (value) => set({ reducedMotion: value }),

  tier: initialTier,
  setTier: (tier) => set({ tier }),

  // Sans 3D, il n'y a pas de champ a traverser : l'intro est consideree vue.
  introDone: initialTier === 'none' || detectIntroDone(),
  introStart: null,
  startIntro: () => {
    if (get().introStart === null) set({ introStart: performance.now() })
  },
  finishIntro: () => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* ignore */
    }
    set({ introDone: true })
  },

  sceneReady: false,
  setSceneReady: () => set({ sceneReady: true }),
}))
