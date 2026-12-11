import { ArrowLeft, ArrowRight, ArrowDown } from 'lucide-react'
import { type CSSProperties, Fragment, useEffect, useRef } from 'react'
import { LangSwitch } from '@/components/layout/Nav'
import { BrushStroke, InkRule } from '@/components/ui/Ink'
import { SKILLS, TASKS } from '@/data/competences'
import type { Project, SourceId } from '@/data/cv'
import { GLOSSARY, PROJECT_PAGES, PROJECT_TERMS } from '@/data/projectPages'
import { useCv } from '@/hooks/useCv'
import { cn } from '@/lib/cn'
import { useOpenProject } from '@/hooks/useOpenProject'
import { getLenis } from '@/motion/smoothScroll'
import { projectPath, useAppStore } from '@/store/useAppStore'
import { BRUSH_MASK } from './brushMask'
import { HangingCord, InkMountains, ScrollRod, ScrollRoller, Seal } from './ScrollParts'
import { useUnroll } from './useUnroll'

/**
 * Page projet, a sa propre adresse (/projets/<id>).
 *
 * Elle se pose PAR-DESSUS le site plutot que de le remplacer : la scene 3D,
 * les effets de scroll et la position de lecture restent intacts, et fermer
 * la page ramene exactement ou l'on etait. Le reste du site est rendu inerte
 * pendant ce temps (voir App.tsx).
 *
 * Ordre de lecture : en bref (sans jargon) -> ce que j'ai fait -> PRISE DE
 * RECUL, mise en avant -> lexique -> projet precedent / suivant.
 *
 * Mise en scene : la page est un rouleau suspendu (kakemono) en papier
 * washi, qui se deroule a l'ouverture ; le projet est ensuite peint a
 * l'encre dessus (voir `useUnroll`).
 */
export function ProjectPage() {
  const projectId = useAppStore((s) => s.projectId)
  const lastId = useRef<SourceId | null>(null)

  // A la fermeture, le focus revient sur le lien qui avait ouvert la page.
  useEffect(() => {
    if (projectId) {
      lastId.current = projectId
      return
    }
    const id = lastId.current
    if (!id) return
    lastId.current = null
    document.querySelector<HTMLElement>(`[data-project-link="${id}"]`)?.focus({ preventScroll: true })
  }, [projectId])

  if (!projectId) return null
  return <ProjectPageView key={projectId} id={projectId} />
}

function ProjectPageView({ id }: { id: SourceId }) {
  const { lang, c, t } = useCv()
  const closeProject = useAppStore((s) => s.closeProject)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const open = useOpenProject()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const reflexiveRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const paperRef = useRef<HTMLDivElement>(null)
  const rollerRef = useRef<HTMLDivElement>(null)
  useUnroll(
    { dialog: dialogRef, stage: stageRef, window: windowRef, paper: paperRef, roller: rollerRef },
    !reducedMotion,
  )

  const position = c.projects.findIndex((p) => p.id === id)
  const project = c.projects[position]
  const prev: Project | undefined = c.projects[position - 1]
  const next: Project | undefined = c.projects[position + 1]
  const page = PROJECT_PAGES[lang][id]
  const tasks = TASKS.filter((task) => task.source === id)
  const terms = (PROJECT_TERMS[id] ?? []).map((term) => GLOSSARY[lang][term])
  const p = t.projectPage

  // Le site derriere ne doit plus defiler, et la page prend le titre du projet.
  useEffect(() => {
    const lenis = getLenis()
    lenis?.stop()
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const previousTitle = document.title
    if (project) document.title = `${project.title} — Mathis Payet`
    titleRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeProject()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      root.style.overflow = previousOverflow
      document.title = previousTitle
      lenis?.start()
    }
  }, [project, closeProject])

  if (!project) return null
  const seed = Number(project.index) || 1

  // Prise de recul : on ne numerote que les etapes renseignees.
  const steps = [
    { key: 'challenge', label: p.challenge, text: page?.challenge, wide: true },
    { key: 'learned', label: p.learned, text: project.reflection, quote: true, wide: true },
    { key: 'differently', label: p.differently, text: page?.differently },
    { key: 'next', label: p.next, text: page?.next },
  ].filter((step): step is { key: string; label: string; text: string; quote?: boolean; wide?: boolean } => Boolean(step.text))

  const jumpToReflexive = () =>
    reflexiveRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.dialog} : ${project.title}`}
      data-lenis-prevent
      className="fixed inset-0 z-[60] overflow-x-hidden overflow-y-auto overscroll-contain bg-night bg-[radial-gradient(70%_50%_at_50%_0%,rgb(209_20_47/0.16),transparent)]"
    >
      <div
        ref={stageRef}
        className="relative mx-auto mt-12 mb-16 w-[min(84rem,calc(100%-2rem))] sm:mt-16 sm:w-[min(84rem,calc(100%-5rem))]"
      >
        <HangingCord />
        <ScrollRod />
        {/* Fenetre du deroule : elle descend pendant que le papier remonte
            d'autant, si bien qu'il parait immobile et se devoile. */}
        <div ref={windowRef}>
          <div ref={paperRef} className="washi scroll-mount relative px-2.5 pt-[30px] sm:px-5">
            <div className="washi-paper relative overflow-x-clip" style={{ '--brush-mask': BRUSH_MASK } as CSSProperties}>
              <header className="sticky top-0 z-10 border-b border-line/70 bg-night/95">
                <div className="mx-auto flex max-w-[96rem] items-center justify-between gap-4 px-5 py-3 sm:px-10">
                  <button
                    type="button"
                    onClick={closeProject}
                    className="label group inline-flex items-center gap-3 py-2 text-text transition-colors hover:text-bone"
                  >
                    <ArrowLeft className="size-4 text-blood transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                    {p.back}
                  </button>
                  <p className="label hidden text-dim sm:block" aria-hidden="true">
                    {project.index} / {String(c.projects.length).padStart(2, '0')}
                  </p>
                  <LangSwitch />
                </div>
              </header>

              <article className="relative mx-auto max-w-[96rem] px-5 pb-24 sm:px-10">
                {/* --- En-tete ------------------------------------------------- */}
                <div className="relative pt-14 pb-12 sm:pt-20 sm:pb-16">
                  <div className="pointer-events-none absolute top-2 -right-4 w-[min(62vw,40rem)] sm:top-6 sm:right-0">
                    <div data-ink-mountains className="opacity-90 will-change-[opacity,filter,transform]">
                      <InkMountains seed={seed} className="block w-full" />
                    </div>
                    {/* Sceau de l'artiste, au pied du lavis. */}
                    <Seal className="absolute right-[8%] -bottom-6 size-[4.25rem] -rotate-[5deg] max-sm:hidden" />
                  </div>
                  <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="relative inline-block">
                      <span data-ink-wash className="ink-wipe absolute -inset-x-8 -inset-y-3 block opacity-[0.16]">
                        <BrushStroke seed={seed + 40} color="var(--color-ink)" className="size-full" />
                      </span>
                      <span data-ink-index className="relative font-display text-6xl leading-none text-blood sm:text-7xl">
                        {project.index}
                      </span>
                    </span>
                    {project.period ? <p data-ink-bleed className="label">{project.period}</p> : null}
                    {project.status === 'ongoing' ? (
                      <p data-ink-bleed className="label flex items-center gap-2 text-scarlet">
                        <span aria-hidden="true" className="size-1.5 rotate-45 bg-scarlet" />
                        {t.projects.ongoing}
                      </p>
                    ) : null}
                  </div>
                  <h1
                    ref={titleRef}
                    tabIndex={-1}
                    className="relative mt-8 max-w-[22ch] font-display text-[clamp(2.2rem,5.4vw,5.2rem)] leading-[1.02] tracking-[-0.015em] text-text outline-none"
                  >
                    {/* Un masque par mot : le titre est peint mot a mot. Le
                        debord vertical garde les accents et les jambages. */}
                    {project.title.split(' ').map((word, i, words) => (
                      <Fragment key={i}>
                        {i > 0 ? ' ' : null}
                        <span data-ink-word className="ink-wipe -my-[0.14em] inline-block py-[0.14em]">
                          {word}
                          {i === words.length - 1 ? <span className="text-blood">.</span> : null}
                        </span>
                      </Fragment>
                    ))}
                  </h1>
                  {project.context ? (
                    <p data-ink-bleed className="relative mt-6 max-w-3xl text-[16px] leading-relaxed text-dim">
                      {project.context}
                    </p>
                  ) : null}
                  <div data-ink-bleed className="relative mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                    <ul className="dotlist label text-text/80">
                      {project.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                    {steps.length ? (
                      <button type="button" onClick={jumpToReflexive} className="label inline-flex items-center gap-2 text-scarlet transition-colors hover:text-bone">
                        {p.jumpToReflexive}
                        <ArrowDown className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                  {/* Sur mobile, le lavis est trop petit : le sceau se pose en bas de l'en-tete. */}
                  <Seal className="absolute right-1 bottom-9 size-12 -rotate-[5deg] sm:hidden" />
                </div>
                <div data-ink-rest>
                  <InkRule seed={Number(project.index) + 30} />

                  {/* --- En bref : pour un lecteur non technique ------------------- */}
                  {page ? (
                    <section aria-labelledby="pp-brief" className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
                      <div>
                        <h2 id="pp-brief" className="label text-scarlet">
                          {p.inBrief}
                        </h2>
                        <p className="mt-5 font-serif text-[clamp(1.3rem,2.1vw,1.85rem)] leading-[1.45] font-bold text-bone">{page.plain}</p>
                      </div>
                      <div className="lg:border-l lg:border-line lg:pl-12">
                        <h2 className="label text-scarlet">{p.stakes}</h2>
                        <p className="mt-5 text-[17px] leading-relaxed text-text/90">{page.stakes}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* --- Ce que j'ai fait, resultat, outils ------------------------ */}
                  <section aria-labelledby="pp-did" className="grid gap-12 border-t border-line py-16 sm:py-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
                    <div>
                      <h2 id="pp-did" className="label text-scarlet">
                        {p.did}
                      </h2>
                      {tasks.length ? (
                        <ol className="mt-6 space-y-5">
                          {tasks.map((task, i) => (
                            <li key={task.text.fr} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
                              <span className="label pt-1 text-blood">{String(i + 1).padStart(2, '0')}</span>
                              <div>
                                <p className="text-[16px] leading-relaxed text-text">{task.text[lang]}</p>
                                <p className="mt-1.5 text-[12px] tracking-[0.08em] text-dim uppercase">
                                  {task.skills.map((s) => SKILLS[s].label[lang]).join(' · ')}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="mt-6 text-[16px] leading-relaxed text-text">{project.desc}</p>
                      )}
                    </div>
                    <div className="space-y-10 lg:border-l lg:border-line lg:pl-12">
                      {project.outcome ? (
                        <div>
                          <h2 className="label text-scarlet">{t.projects.outcome}</h2>
                          <p className="mt-5 text-[16px] leading-relaxed text-text/90">{project.outcome}</p>
                        </div>
                      ) : null}
                      {project.skills?.length ? (
                        <div>
                          <h2 className="label text-scarlet">{p.tools}</h2>
                          <ul className="mt-5 space-y-2 text-[14px] leading-snug text-dim">
                            {project.skills.map((skill) => (
                              <li key={skill} className="flex gap-2.5">
                                <span aria-hidden="true" className="mt-[0.5em] size-1 shrink-0 rotate-45 bg-blood" />
                                {skill}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </section>

                  {/* --- Prise de recul : le coeur de la page ---------------------- */}
                  {steps.length ? (
                    <section
                      ref={reflexiveRef}
                      aria-labelledby="pp-reflexive"
                      className="card relative -mx-5 scroll-mt-20 px-5 py-16 sm:mx-0 sm:px-12 sm:py-20"
                    >
                      <div className="flex items-start justify-between gap-6">
                        <div>
                          <h2 id="pp-reflexive" className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-text">
                            {p.reflexive}
                            <span className="text-blood">.</span>
                          </h2>
                          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-dim">{p.reflexiveLead}</p>
                        </div>
                        <span aria-hidden="true" className="kanji shrink-0 text-2xl text-bone/55 sm:text-3xl">
                          省
                        </span>
                      </div>

                      <ol className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2">
                        {steps.map((step, i) => (
                          <li key={step.key} className={step.wide ? 'md:col-span-2' : undefined}>
                            <p className="label flex items-center gap-4 text-scarlet">
                              <span>{String(i + 1).padStart(2, '0')}</span>
                              <span aria-hidden="true" className="h-px w-8 bg-blood" />
                              <span>{step.label}</span>
                            </p>
                            {step.quote ? (
                              <blockquote className="mt-5 border-l-2 border-blood pl-6">
                                <p className="font-serif text-[clamp(1.2rem,2.4vw,2.1rem)] leading-[1.35] font-bold text-bone">{step.text}</p>
                              </blockquote>
                            ) : (
                              <p className={cn('mt-4 text-[17px] leading-relaxed text-text', step.wide && 'max-w-4xl')}>{step.text}</p>
                            )}
                          </li>
                        ))}
                      </ol>
                    </section>
                  ) : null}

                  {/* --- Lexique --------------------------------------------------- */}
                  {terms.length ? (
                    <section aria-labelledby="pp-glossary" className="py-16 sm:py-20">
                      <h2 id="pp-glossary" className="label text-scarlet">
                        {p.glossary}
                      </h2>
                      <p className="mt-3 text-[15px] text-dim">{p.glossaryLead}</p>
                      <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                        {terms.map((term) => (
                          <div key={term.term} className="border-t border-line pt-5">
                            <dt className="font-display text-[1.45rem] leading-tight text-text">{term.term}</dt>
                            <dd className="mt-2 text-[15px] leading-relaxed text-dim">{term.def}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}

                  {/* --- Projet precedent / suivant -------------------------------- */}
                  <nav aria-label={p.dialog} className="grid gap-px border-y border-line bg-line sm:grid-cols-2">
                    {[
                      { target: prev, label: p.prev, icon: <ArrowLeft className="size-4" aria-hidden="true" />, align: '' },
                      { target: next, label: p.nextProject, icon: <ArrowRight className="size-4" aria-hidden="true" />, align: 'sm:text-right' },
                    ].map(({ target, label, icon, align }) =>
                      target ? (
                        <a
                          key={label}
                          href={projectPath(target.id)}
                          onClick={open(target.id)}
                          className={`group block bg-night px-1 py-8 transition-colors hover:bg-wine sm:px-8 ${align}`}
                        >
                          <span className={`label inline-flex items-center gap-2 text-scarlet ${align ? 'sm:flex-row-reverse' : ''}`}>
                            {icon}
                            {label}
                          </span>
                          <span className="mt-3 block font-display text-[clamp(1.2rem,1.8vw,1.6rem)] leading-snug text-text transition-colors group-hover:text-bone">
                            {target.index} — {target.title}
                          </span>
                        </a>
                      ) : (
                        <span key={label} aria-hidden="true" className="hidden bg-night sm:block" />
                      ),
                    )}
                  </nav>
                </div>
              </article>
            </div>
            <ScrollRoller className="-mx-2.5 mt-6 -mb-3.5 sm:-mx-5" />
          </div>
        </div>
        {/* Rouleau qui se deroule : suit le bord du papier. */}
        <div ref={rollerRef} className="pointer-events-none invisible absolute inset-x-0 top-0 z-20">
          <ScrollRoller />
        </div>
      </div>
    </div>
  )
}
