import { gsap } from 'gsap'
import { useId, useLayoutEffect, useMemo, useRef, type KeyboardEvent } from 'react'
import { Enso } from '@/components/ui/Ink'
import { CATEGORIES, CATEGORY_ORDER, SKILLS, TASK_COUNT, skillsOf, type CategoryId, type SkillId } from '@/data/competences'
import { useCv } from '@/hooks/useCv'
import { cn } from '@/lib/cn'
import { useAppStore } from '@/store/useAppStore'
import { plural } from './sources'

/**
 * ARBRE DE COMPETENCES — le selecteur du moteur.
 *
 * Inspire des arbres de maitrise des jeux d'action japonais : une branche par
 * categorie, un tronc d'encre qui pousse vers des noeuds en losange numerotes
 * en kanji, le tout dans un enso. Chaque noeud est un interrupteur : il ajoute
 * ou retire la competence de la recherche, quelle que soit la branche.
 */

const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const DIAMOND = 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)'

const VB_W = 600
const VB_H = 520
const ROOT = { x: 300, y: 470 }

interface NodePos {
  x: number
  y: number
  px: number
  py: number
}

/** Repartit n noeuds en rangees (du bas vers le haut) et relie chacun au plus proche de la rangee inferieure. */
function layoutTree(n: number): NodePos[] {
  const rows = n <= 4 ? 2 : 3
  const sizes: number[] = []
  let left = n
  for (let r = 0; r < rows; r++) {
    const s = Math.ceil(left / (rows - r))
    sizes.push(s)
    left -= s
  }
  const ys = rows === 3 ? [355, 235, 112] : [330, 165]
  const out: NodePos[] = []
  let prev: { x: number; y: number }[] = [ROOT]
  sizes.forEach((k, r) => {
    const span = k === 1 ? 0 : Math.min(440, 175 * (k - 1))
    const shift = k < 3 ? (r % 2 ? 34 : -34) : 0
    const row: { x: number; y: number }[] = []
    for (let j = 0; j < k; j++) {
      const x = 300 - span / 2 + (k === 1 ? 0 : (j * span) / (k - 1)) + shift
      const y = (ys[r] ?? 120) + (j % 2 ? -14 : 8)
      const parent = prev.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best), prev[0] ?? ROOT)
      out.push({ x, y, px: parent.x, py: parent.y })
      row.push({ x, y })
    }
    prev = row
  })
  return out
}

function branchPath(n: NodePos): string {
  const mid = (n.py - n.y) * 0.55
  return `M${n.px} ${n.py} C${n.px} ${n.py - mid} ${n.x} ${n.y + mid} ${n.x} ${n.y}`
}

interface SkillTreeProps {
  selected: readonly SkillId[]
  onToggle: (id: SkillId) => void
  branch: CategoryId
  onBranch: (cat: CategoryId) => void
}

export function SkillTree({ selected, onToggle, branch, onBranch }: SkillTreeProps) {
  const { lang, t } = useCv()
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const baseId = useId()
  const treeRef = useRef<HTMLDivElement>(null)

  const skills = useMemo(() => skillsOf(branch), [branch])
  const nodes = useMemo(() => layoutTree(skills.length), [skills.length])
  const kanji = CATEGORIES[branch].kanji
  const active = CATEGORY_ORDER.indexOf(branch)

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = CATEGORY_ORDER.length
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + n) % n
    const cat = CATEGORY_ORDER[next]
    if (!cat) return
    onBranch(cat)
    document.getElementById(`${baseId}-tab-${next}`)?.focus()
  }

  // La branche "pousse" a chaque changement : rameaux traces, noeuds qui eclosent.
  useLayoutEffect(() => {
    if (reducedMotion || !treeRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-branch]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', stagger: 0.06 })
      gsap.fromTo(
        '[data-node-gem]',
        { scale: 0, rotate: -90, autoAlpha: 0 },
        { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.06, delay: 0.25 },
      )
      gsap.fromTo('[data-node-label]', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.4 })
      gsap.fromTo('[data-root]', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power3.out' })
      gsap.fromTo('[data-tree-kanji]', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out' })
    }, treeRef)
    return () => ctx.revert()
  }, [branch, reducedMotion])

  return (
    <div>
      {/* Onglets de branches : stele de kanji + nom + nombre de competences retenues. */}
      <div role="tablist" aria-label={t.engine.branches} className="grid grid-cols-2 gap-1 sm:flex sm:flex-wrap sm:gap-x-1 sm:gap-y-2">
        {CATEGORY_ORDER.map((cat, i) => {
          const isActive = cat === branch
          const picked = selected.filter((id) => SKILLS[id].cat === cat).length
          return (
            <button
              key={cat}
              id={`${baseId}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onBranch(cat)}
              onKeyDown={onTabKey}
              className={cn(
                'group relative flex items-center gap-2.5 px-2 py-2 text-left transition-colors sm:gap-3 sm:px-3 sm:py-3',
                isActive ? 'text-bone' : 'text-dim hover:text-text',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-8 shrink-0 place-items-center font-kanji text-base font-extrabold transition-colors sm:size-9 sm:text-lg',
                  isActive ? 'bg-blood text-bone' : 'bg-wine text-dim group-hover:text-text',
                )}
                style={{ clipPath: DIAMOND }}
              >
                {CATEGORIES[cat].kanji}
              </span>
              <span className="max-w-[10rem] text-[12px] leading-tight font-bold sm:text-[13px]">{CATEGORIES[cat].label[lang]}</span>
              {picked ? (
                <span className="grid min-w-5 place-items-center bg-scarlet px-1 text-[11px] leading-5 font-bold text-night tabular-nums">
                  {picked}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-3 bottom-0 h-[2px] origin-left bg-blood transition-transform duration-500',
                  isActive ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </button>
          )
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        ref={treeRef}
        className="relative mt-6 aspect-[3/4] sm:mt-8 w-full sm:aspect-[6/5]"
      >
        <Enso seed={active + 3} className="absolute inset-[4%] text-bordeaux/30" />
        <span
          data-tree-kanji
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center font-kanji text-[clamp(10rem,30vw,20rem)] font-extrabold text-wine/80 select-none"
        >
          {kanji}
        </span>

        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          {nodes.map((n, i) => {
            const on = selected.includes(skills[i] as SkillId)
            return (
              <g key={`${branch}-${i}`}>
                <path data-branch d={branchPath(n)} pathLength={1} strokeDasharray="1" fill="none" stroke="var(--color-bordeaux)" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity=".7" />
                <path
                  data-branch
                  d={branchPath(n)}
                  pathLength={1}
                  strokeDasharray="1"
                  fill="none"
                  stroke={on ? 'var(--color-scarlet)' : 'var(--color-bone)'}
                  strokeOpacity={on ? 0.95 : 0.35}
                  strokeWidth={on ? 2.2 : 1.4}
                  vectorEffect="non-scaling-stroke"
                  className="transition-[stroke,stroke-opacity,stroke-width] duration-500"
                />
              </g>
            )
          })}
        </svg>

        {/* Racine */}
        <div
          data-root
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(ROOT.x / VB_W) * 100}%`, top: `${(ROOT.y / VB_H) * 100}%` }}
        >
          <span
            aria-hidden="true"
            className="grid size-14 place-items-center bg-blood font-kanji text-2xl font-extrabold text-bone shadow-[0_0_30px_rgba(209,20,47,.55)]"
            style={{ clipPath: DIAMOND }}
          >
            {kanji}
          </span>
        </div>

        {/* Noeuds : interrupteurs de la recherche */}
        {nodes.map((n, i) => {
          const id = skills[i]
          if (!id) return null
          const on = selected.includes(id)
          const count = TASK_COUNT[id]
          return (
            <button
              key={`${branch}-${id}`}
              type="button"
              aria-pressed={on}
              aria-label={`${SKILLS[id].label[lang]}, ${plural(count, t.engine.taskOne, t.engine.taskMany)}`}
              onClick={() => onToggle(id)}
              className="group absolute flex w-[5.8rem] -translate-x-1/2 -translate-y-[1.2rem] flex-col items-center gap-1.5 sm:w-[9rem]"
              style={{ left: `${(n.x / VB_W) * 100}%`, top: `${(n.y / VB_H) * 100}%` }}
            >
              {/* Losange a bordure : un losange clair, un losange sombre par-dessus. */}
              <span
                data-node-gem
                aria-hidden="true"
                className={cn(
                  'relative grid size-10 place-items-center transition-transform duration-300 sm:size-12',
                  on ? 'scale-110 drop-shadow-[0_0_14px_rgba(255,48,71,.75)]' : 'group-hover:scale-105',
                )}
              >
                <span className={cn('absolute inset-0 transition-colors', on ? 'bg-scarlet' : 'bg-bone/55')} style={{ clipPath: DIAMOND }} />
                <span
                  className={cn(
                    'absolute inset-[3px] grid place-items-center font-kanji text-base font-extrabold transition-colors sm:text-lg',
                    on ? 'bg-blood text-bone' : 'bg-night text-bone/85 group-hover:bg-bordeaux',
                  )}
                  style={{ clipPath: DIAMOND }}
                >
                  {NUMERALS[i] ?? i + 1}
                </span>
              </span>
              <span
                data-node-label
                className={cn(
                  'text-center text-[11px] leading-tight font-bold transition-colors sm:text-[13px]',
                  on ? 'text-bone' : 'text-text/80 group-hover:text-bone',
                )}
              >
                {SKILLS[id].label[lang]}
                <span className={cn('ml-1 align-super text-[9px] tabular-nums sm:text-[10px]', on ? 'text-scarlet' : 'text-dim')}>
                  {count}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-dim">{t.engine.hint}</p>
    </div>
  )
}
