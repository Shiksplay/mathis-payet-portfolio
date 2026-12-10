import { Bloom } from '@/components/flora/Bloom'
import type { Project } from '@/data/cv'
import { useCv } from '@/hooks/useCv'
import type { UiStrings } from '@/data/ui'
import { cn } from '@/lib/cn'

const CARD_FLOWERS = ['peony', 'hibiscus', 'amaryllis'] as const

function ProjectCard({ project, labels, i }: { project: Project; labels: UiStrings['projects']; i: number }) {
  const detailed = Boolean(project.skills?.length || project.outcome || project.reflection)

  return (
    <article
      className={cn(
        'card relative overflow-hidden p-6 sm:p-10 hs:shrink-0 hs:p-8',
        detailed ? 'hs:w-[min(76vw,64rem)]' : 'hs:w-[min(52vw,40rem)]',
      )}
    >
      <Bloom
        kind={CARD_FLOWERS[i % 3] ?? 'peony'}
        variant={i}
        className="absolute -right-14 -bottom-16 w-64 opacity-30"
      />

      <div className={cn('relative grid gap-10', detailed && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]')}>
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-display text-4xl leading-none text-blood">{project.index}</span>
            {project.period ? <p className="label">{project.period}</p> : null}
            {project.status === 'ongoing' ? (
              <p className="label flex items-center gap-2 text-scarlet"><span aria-hidden="true" className="size-1.5 rotate-45 bg-scarlet" />{labels.ongoing}</p>
            ) : null}
          </div>
          <h3 className="mt-6 font-display text-[clamp(1.6rem,2.3vw,2.3rem)] leading-[1.12] text-text">
            {project.title}
          </h3>
          {project.context ? <p className="mt-4 text-sm leading-relaxed text-dim">{project.context}</p> : null}
          <p className="mt-4 text-[15px] leading-relaxed text-text/90">{project.desc}</p>
          <ul className="dotlist label mt-6 text-text/80">
            {project.tags.map((tag) => (
              <li key={tag}>
                {tag}
              </li>
            ))}
          </ul>
        </div>

        {detailed ? (
          <div className="space-y-5 lg:border-l lg:border-line lg:pl-10">
            {project.skills?.length ? (
              <div>
                <h4 className="label text-scarlet">{labels.skills}</h4>
                <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-[13px] leading-snug text-text/90 sm:grid-cols-2">
                  {project.skills.map((skill) => (
                    <li key={skill} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[0.5em] size-1 shrink-0 rotate-45 bg-blood" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {project.outcome ? (
              <div>
                <h4 className="label text-scarlet">{labels.outcome}</h4>
                <p className="mt-3 text-sm leading-relaxed text-text/90">{project.outcome}</p>
              </div>
            ) : null}
            {project.reflection ? (
              <blockquote className="border-l-2 border-blood pl-4">
                <h4 className="label text-scarlet">{labels.reflection}</h4>
                <p className="mt-2 font-serif text-[16px] leading-snug font-bold text-text">{project.reflection}</p>
              </blockquote>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}

/**
 * Galerie de projets.
 *
 * Grand ecran : la section s'epingle et la piste de cartes defile a
 * l'HORIZONTALE pendant qu'on scrolle verticalement (`data-hscroll`).
 * Mobile, ecran bas ou animations reduites : simple pile verticale.
 */
export function Projects() {
  const { c, t } = useCv()

  return (
    <section id="projets" aria-labelledby="projets-title" data-transition="ink" className="relative">
      <div data-hscroll data-tr-target className="relative py-24 sm:py-32 hs:flex hs:h-svh hs:flex-col hs:justify-center hs:overflow-hidden hs:py-0">
        <Bloom
          kind="peony"
          variant={2}
          className="pointer-events-none absolute top-[6%] -right-[10%] w-[min(40vw,30rem)] opacity-25"
        />

        <div className="relative mx-auto w-full max-w-[96rem] px-5 sm:px-10">
          <div className="flex items-end justify-between gap-6 border-b border-line pb-6 hs:pb-4">
            <div>
              <p className="label flex items-center gap-4 text-scarlet">
                <span>03</span>
                <span aria-hidden="true" className="h-px w-10 bg-blood" />
                <span className="text-dim max-sm:hidden">{t.headings.projectsKicker}</span>
              </p>
              <h2
                id="projets-title"
                data-reveal
                className="mt-5 font-display text-[clamp(3rem,9.5vw,9rem)] leading-[0.95] tracking-[-0.02em] text-text hs:mt-2 hs:text-[clamp(2.8rem,5vw,4.8rem)]"
              >
                <span className="reveal-mask">
                  <span>
                    {t.headings.projects}
                    <span className="text-blood">.</span>
                  </span>
                </span>
              </h2>
            </div>
            <span aria-hidden="true" className="kanji text-lg text-bone/55 sm:text-2xl">
              作
            </span>
          </div>
        </div>

        <div
          data-hscroll-track
          className="relative mt-12 flex flex-col gap-6 px-5 sm:px-10 hs:mt-6 hs:w-max hs:flex-row hs:items-stretch hs:gap-8 hs:pr-[12vw] hs:pl-[max(2.5rem,calc((100vw-96rem)/2+2.5rem))]"
        >
          {c.projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} labels={t.projects} i={i} />
          ))}
        </div>

        <div aria-hidden="true" className="mx-auto mt-6 hidden w-full max-w-[96rem] px-10 hs:block">
          <div className="h-px bg-line">
            <div data-hscroll-bar className="h-full origin-left bg-blood" />
          </div>
        </div>
      </div>
    </section>
  )
}
