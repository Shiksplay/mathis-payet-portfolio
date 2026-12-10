import { Bloom } from '@/components/flora/Bloom'
import { SectionShell } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'

/**
 * Experiences en cartes collantes qui s'empilent : chaque carte se fige sous
 * la nav, la suivante vient la recouvrir, et la precedente recule dans l'ombre
 * (`data-stack`, voir useScrollFx). Sans animation, ce sont des cartes
 * empilees normalement.
 */
export function Experience() {
  const { c, t } = useCv()

  return (
    <SectionShell
      id="experience"
      index="02"
      kanji="道"
      title={t.headings.experience}
      transition="shoji"
      decor={
        <Bloom kind="amaryllis" variant={0} parallax={0.3} spin={30} className="absolute top-[38%] -left-[14%] w-[min(48vw,32rem)] opacity-45" />
      }
    >
      <ol className="space-y-8">
        {c.experiences.map((xp, i) => (
          <li key={xp.title} className="sticky" style={{ top: `calc(6rem + ${i * 1.5}rem)` }}>
            <article data-stack className="card origin-top p-6 sm:p-10 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <p className="label text-scarlet">{xp.period}</p>
                    <p className="label">{xp.type}</p>
                  </div>
                  <h3 className="mt-6 font-display text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[1.08] tracking-[-0.01em] text-text">
                    {xp.title}
                  </h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-dim">{xp.org}</p>
                </div>

                <ul className="space-y-4 self-end">
                  {xp.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-4 border-t border-line pt-4 text-[15px] leading-relaxed text-text/90">
                      <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-blood" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 bottom-2 font-display text-[clamp(4rem,9vw,8rem)] leading-none text-bordeaux/60 sm:right-10"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </article>
          </li>
        ))}
      </ol>
    </SectionShell>
  )
}
