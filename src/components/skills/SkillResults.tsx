import { gsap } from 'gsap'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { CATEGORIES, SKILLS, TASKS, tasksFor, type SkillId, type Task } from '@/data/competences'
import type { SourceId } from '@/data/cv'
import { useCv } from '@/hooks/useCv'
import { useOpenProject } from '@/hooks/useOpenProject'
import { cn } from '@/lib/cn'
import { useAppStore } from '@/store/useAppStore'
import { plural, type SourceInfo } from './sources'

const DIAMOND = 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)'
/** Revele une carte comme un trait d'encre tire de gauche a droite. */
const HIDDEN = { clipPath: 'inset(0 100% 0 0)', autoAlpha: 0, x: -12 }
const SHOWN = { clipPath: 'inset(0 0% 0 0)', autoAlpha: 1, x: 0 }

function TaskCard({ task, source, selected }: { task: Task; source: SourceInfo | undefined; selected: readonly SkillId[] }) {
  const { lang } = useCv()
  const open = useOpenProject()
  // Une realisation de type projet ouvre sa page ; les autres restent des ancres.
  const isProject = source?.href.startsWith('/projets/')
  return (
    <div data-task className="relative flex h-full flex-1 flex-col border border-line bg-wine/55 p-5 sm:p-6">
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-[2px] bg-blood" />
      <p className="label flex flex-wrap justify-between gap-x-4 gap-y-1 text-[10px]">
        <span className="text-scarlet">{source?.kind}</span>
        {source?.period ? <span>{source.period}</span> : null}
      </p>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-text">{task.text[lang]}</p>
      {source ? (
        <a href={source.href} onClick={isProject ? open(source.id) : undefined} className="mt-3 font-serif text-[14px] leading-snug font-bold text-text/70 transition-colors hover:text-scarlet">
          {source.title}
        </a>
      ) : null}
      <ul className="dotlist label mt-4 text-[10px]">
        {task.skills.map((id) => (
          <li key={id} className={selected.includes(id) ? 'text-scarlet' : 'text-dim'}>
            {SKILLS[id].label[lang]}
          </li>
        ))}
      </ul>
    </div>
  )
}

interface SkillResultsProps {
  id: string
  selected: readonly SkillId[]
  sources: Map<SourceId, SourceInfo>
  /** Taches et realisations distinctes couvertes par la selection. */
  totals: { tasks: number; sources: number }
}

/**
 * VUE PAR COMPETENCE (et non par projet, comme le demande la consigne) : un
 * bloc par competence retenue, avec toutes les taches qui l'ont mise en
 * oeuvre, d'ou qu'elles viennent. Quand plusieurs competences sont retenues,
 * les taches qui en reunissent le plus passent devant.
 */
export function SkillResults({ id, selected, sources, totals }: SkillResultsProps) {
  const { lang, t } = useCv()
  const e = t.engine
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const root = useRef<HTMLDivElement>(null)
  const shownBlocks = useRef<Set<SkillId>>(new Set())
  const shownBest = useRef('')

  const best = useMemo(() => {
    if (selected.length < 2) return []
    return TASKS.map((task, order) => ({ task, order, score: task.skills.filter((s) => selected.includes(s)).length }))
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .slice(0, 3)
  }, [selected])
  const bestKey = best.map((b) => b.order).join(',')

  // Seuls les blocs qui viennent d'apparaitre s'animent : ajouter une
  // competence ne rejoue pas les autres.
  useLayoutEffect(() => {
    const el = root.current
    const current = new Set(selected)
    const fresh = selected.filter((s) => !shownBlocks.current.has(s))
    const bestChanged = bestKey !== shownBest.current
    shownBlocks.current = current
    shownBest.current = bestKey
    if (reducedMotion || !el) return

    const ctx = gsap.context(() => {
      fresh.forEach((skill) => {
        const block = el.querySelector(`[data-skill-block="${skill}"]`)
        if (!block) return
        const tl = gsap.timeline()
        tl.fromTo(block.querySelectorAll('[data-block-head]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' })
          .fromTo(block.querySelectorAll('[data-block-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, '<0.1')
          .fromTo(block.querySelectorAll('[data-task]'), HIDDEN, { ...SHOWN, duration: 0.65, ease: 'power3.out', stagger: 0.07 }, '<0.15')
      })
      if (bestChanged && bestKey) {
        gsap.fromTo(el.querySelectorAll('[data-best] [data-task]'), HIDDEN, { ...SHOWN, duration: 0.7, ease: 'power3.out', stagger: 0.1 })
        gsap.fromTo(el.querySelectorAll('[data-best-score]'), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(2.2)', stagger: 0.1, delay: 0.2 })
      }
    }, el)
    // Revert au nettoyage : une animation interrompue par un nouveau clic
    // rend ses cartes a leur etat naturel (visibles) au lieu de les laisser
    // a moitie revelees.
    return () => ctx.revert()
  }, [selected, bestKey, reducedMotion])

  const status = selected.length
    ? `${plural(totals.tasks, e.taskOne, e.taskMany)}, ${plural(totals.sources, e.sourceOne, e.sourceMany)} — ${plural(selected.length, e.skillOne, e.skillMany)}`
    : ''

  return (
    <div id={id} ref={root} className="scroll-mt-24">
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      {selected.length ? (
        <>
          <div className="mt-20 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
            <h3 className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-none text-text">
              {e.results}
              <span className="text-blood">.</span>
            </h3>
            <p className="label">{status}</p>
          </div>

          {best.length ? (
            <section data-best aria-labelledby={`${id}-best`} className="border-b border-line py-10">
              <h4 id={`${id}-best`} className="label text-scarlet">
                {e.bestMatches}
              </h4>
              <p className="mt-2 text-[14px] text-dim">{e.bestMatchesHint}</p>
              <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {best.map(({ task, score, order }) => (
                  <li key={order} className="flex flex-col">
                    <p data-best-score className="mb-3 flex items-baseline gap-2">
                      <span className="font-display text-4xl leading-none text-blood tabular-nums">
                        {score}/{selected.length}
                      </span>
                      <span className="label text-[10px]">{e.ofYourSkills}</span>
                    </p>
                    <TaskCard task={task} source={sources.get(task.source)} selected={selected} />
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {selected.map((skill) => {
            const tasks = tasksFor(skill)
            const srcCount = new Set(tasks.map((task) => task.source)).size
            const cat = CATEGORIES[SKILLS[skill].cat]
            return (
              <section
                key={skill}
                data-skill-block={skill}
                aria-labelledby={`${id}-${skill}`}
                className="grid gap-6 border-b border-line py-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12"
              >
                <header className="self-start lg:sticky lg:top-28">
                  <div data-block-head className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="grid size-12 shrink-0 place-items-center bg-blood font-kanji text-xl font-extrabold text-bone"
                      style={{ clipPath: DIAMOND }}
                    >
                      {cat.kanji}
                    </span>
                    <div>
                      <p className="label text-[10px] text-scarlet">{cat.label[lang]}</p>
                      <h4 id={`${id}-${skill}`} className="mt-1 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.1] text-text">
                        {SKILLS[skill].label[lang]}
                      </h4>
                    </div>
                  </div>
                  <p data-block-head className="label mt-4">
                    {plural(tasks.length, e.taskOne, e.taskMany)} · {plural(srcCount, e.sourceOne, e.sourceMany)}
                  </p>
                  <span data-block-rule aria-hidden="true" className="mt-5 block h-[2px] w-16 origin-left bg-blood" />
                </header>

                <ol className={cn('grid gap-3', tasks.length > 1 && 'sm:grid-cols-2')}>
                  {tasks.map((task) => (
                    <li key={task.text.fr}>
                      <TaskCard task={task} source={sources.get(task.source)} selected={selected} />
                    </li>
                  ))}
                </ol>
              </section>
            )
          })}
        </>
      ) : null}
    </div>
  )
}
