import { Bloom } from '@/components/flora/Bloom'
import { SectionShell } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'

/**
 * Formation en lignes de tableau editorial : periode | intitule | etablissement.
 * Au survol, un aplat rouge monte depuis le bas de la ligne et une fleur eclot
 * a droite.
 */
export function Education() {
  const { c, t } = useCv()

  return (
    <SectionShell id="formation" index="04" kanji="学" title={t.headings.education} transition="slash">
      <ol className="border-b border-line">
        {c.education.map((step, i) => (
          <li
            key={step.title}
            data-fade={i * 0.1}
            className="group relative grid gap-3 overflow-hidden border-t border-line py-8 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center sm:gap-10 sm:py-10"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-0 origin-bottom scale-y-0 bg-gradient-to-t from-bordeaux/60 to-transparent transition-transform duration-700 ease-[var(--ease-bloom)] group-hover:scale-y-100"
            />
            <p className="label relative text-scarlet">{step.period}</p>
            <div className="relative">
              <h3 className="font-display text-[clamp(1.6rem,3vw,2.7rem)] leading-[1.1] tracking-[-0.01em] text-text">
                {step.title}
              </h3>
              <p className="mt-2 text-[15px] text-dim">{step.org}</p>
            </div>
            <Bloom
              kind={i % 2 ? 'amaryllis' : 'peony'}
              variant={i + 1}
              className="relative hidden size-20 object-contain scale-50 -rotate-45 opacity-0 transition-all duration-700 ease-[var(--ease-bloom)] group-hover:scale-100 group-hover:rotate-0 group-hover:opacity-100 sm:block"
            />
          </li>
        ))}
      </ol>
    </SectionShell>
  )
}
