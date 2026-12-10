import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { CATEGORIES, NEEDS, SKILLS, type SkillId } from '@/data/competences'
import { useCv } from '@/hooks/useCv'
import { cn } from '@/lib/cn'
import { useAppStore } from '@/store/useAppStore'
import { sameSet } from './useSkillSelection'

/** Nombre qui defile jusqu'a sa nouvelle valeur. */
function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  const reducedMotion = useAppStore((s) => s.reducedMotion)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion) {
      shown.current = value
      el.textContent = String(value)
      return
    }
    const state = { n: shown.current }
    const tween = gsap.to(state, {
      n: value,
      duration: 0.8,
      ease: 'power3.out',
      onUpdate: () => {
        shown.current = Math.round(state.n)
        el.textContent = String(shown.current)
      },
    })
    return () => {
      tween.kill()
    }
  }, [value, reducedMotion])

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  )
}

interface SkillQueryProps {
  selected: readonly SkillId[]
  taskCount: number
  sourceCount: number
  onToggle: (id: SkillId) => void
  onNeed: (skills: readonly SkillId[]) => void
  onClear: () => void
  resultsId: string
}

/**
 * Panneau de la recherche : besoins types (un clic = une panoplie de
 * competences), competences retenues, et ce que la page a a montrer.
 */
export function SkillQuery({ selected, taskCount, sourceCount, onToggle, onNeed, onClear, resultsId }: SkillQueryProps) {
  const { lang, t } = useCv()
  const e = t.engine

  return (
    <aside className="card order-first self-start p-6 sm:p-9 lg:order-none">
      <p className="label text-scarlet">{e.needs}</p>
      <ul className="mt-4 space-y-1">
        {NEEDS.map((need) => {
          const on = sameSet(selected, need.skills)
          return (
            <li key={need.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onNeed(need.skills)}
                className={cn(
                  'group flex w-full items-center gap-3 border-l-2 py-2 pr-2 pl-3 text-left text-[15px] leading-snug font-bold transition-colors',
                  on ? 'border-scarlet bg-wine text-bone' : 'border-transparent text-text/85 hover:border-blood hover:text-bone',
                )}
              >
                <span aria-hidden="true" className={cn('size-1.5 shrink-0 rotate-45 transition-colors', on ? 'bg-scarlet' : 'bg-blood')} />
                <span className="flex-1">{need.label[lang]}</span>
                <span className="label text-[10px] text-dim">{need.skills.length}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-8 border-t border-line pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="label text-text/80">{e.selection}</p>
          {selected.length ? (
            <button type="button" onClick={onClear} className="label text-[10px] text-dim transition-colors hover:text-scarlet">
              {e.clear}
            </button>
          ) : null}
        </div>

        {selected.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {selected.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onToggle(id)}
                  aria-label={`${e.remove} ${SKILLS[id].label[lang]}`}
                  className="group flex items-center gap-2 border border-bordeaux bg-night/60 py-1.5 pr-2.5 pl-2 text-[13px] font-bold text-bone transition-colors hover:border-scarlet"
                >
                  <span aria-hidden="true" className="font-kanji text-[12px] text-scarlet">
                    {CATEGORIES[SKILLS[id].cat].kanji}
                  </span>
                  {SKILLS[id].label[lang]}
                  <span aria-hidden="true" className="text-dim transition-colors group-hover:text-scarlet">
                    ×
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-[15px] leading-relaxed text-dim">{e.empty}</p>
        )}

        {selected.length ? (
          <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
            <dl className="flex gap-8">
              <div className="flex flex-col-reverse gap-2">
                <dt className="label">{taskCount > 1 ? e.taskMany : e.taskOne}</dt>
                <dd className="font-display text-5xl leading-none text-blood">
                  <Counter value={taskCount} />
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-2">
                <dt className="label">{sourceCount > 1 ? e.sourceMany : e.sourceOne}</dt>
                <dd className="font-display text-5xl leading-none text-text">
                  <Counter value={sourceCount} />
                </dd>
              </div>
            </dl>
            <a href={`#${resultsId}`} className="label flex items-center gap-2 text-scarlet transition-colors hover:text-bone">
              {e.seeTasks}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        ) : null}
      </div>
    </aside>
  )
}
