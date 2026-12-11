import { create } from 'zustand'
import { cv, LANGS, type Lang, type SourceId } from '@/data/cv'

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

  /** Page projet ouverte (/projets/<id>), ou null sur la page principale. */
  projectId: SourceId | null
  /** Ouvre une page projet et ajoute une entree a l'historique. */
  openProject: (id: SourceId) => void
  /** Revient a la page principale, a l'endroit ou on l'avait quittee. */
  closeProject: () => void
  /** Resynchronise l'etat sur l'URL (bouton Retour du navigateur). */
  syncProjectFromUrl: () => void
}

const PROJECT_PATH = /^\/projets\/([\w-]+)\/?$/
const PROJECT_IDS = new Set<string>(cv.fr.projects.map((p) => p.id))

export function projectPath(id: SourceId): string {
  return `/projets/${id}`
}

/** Projet designe par l'URL courante, s'il existe. */
function projectFromUrl(): SourceId | null {
  if (typeof window === 'undefined') return null
  const id = PROJECT_PATH.exec(window.location.pathname)?.[1]
  return id && PROJECT_IDS.has(id) ? (id as SourceId) : null
}

/**
 * Vrai quand la page projet a ete ouverte DEPUIS le site (une entree a ete
 * ajoutee a l'historique) : fermer revient alors en arriere. Arrive
 * directement sur /projets/<id>, fermer remplace l'URL par la racine.
 */
let pushedFromSite = false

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

const initialProject = projectFromUrl()
// Une adresse /projets/<inconnu> retombe sur la page principale.
if (typeof window !== 'undefined' && !initialProject && window.location.pathname !== '/') {
  window.history.replaceState(null, '', '/' + window.location.search + window.location.hash)
}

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
  // Arrive directement sur une page projet (lien partage) : pas d'intro, le
  // lecteur est venu pour ce projet.
  introDone: initialTier === 'none' || initialProject !== null || detectIntroDone(),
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

  projectId: initialProject,
  openProject: (id) => {
    if (get().projectId === id) return
    if (get().projectId === null) pushedFromSite = true
    // `depth` compte les pages projet empilees depuis le site : fermer
    // remonte d'autant, meme apres "projet suivant" plusieurs fois.
    const depth = ((window.history.state as { depth?: number } | null)?.depth ?? 0) + 1
    window.history.pushState({ project: id, depth: pushedFromSite ? depth : 0 }, '', projectPath(id))
    set({ projectId: id })
  },
  closeProject: () => {
    if (get().projectId === null) return
    if (pushedFromSite) {
      // Revient avant la premiere page projet ouverte : popstate fera le reste.
      const depth = (window.history.state as { depth?: number } | null)?.depth
      window.history.go(depth ? -depth : -1)
      return
    }
    window.history.replaceState(null, '', '/')
    set({ projectId: null })
  },
  syncProjectFromUrl: () => {
    const id = projectFromUrl()
    if (id === null) pushedFromSite = false
    if (get().projectId !== id) set({ projectId: id })
  },
}))
