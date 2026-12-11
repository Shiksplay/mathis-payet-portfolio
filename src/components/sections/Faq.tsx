import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Download } from 'lucide-react'
import { SectionShell } from '@/components/ui/SectionShell'
import { faq } from '@/data/faq'
import { useCv } from '@/hooks/useCv'

/** Duree de l'ouverture d'une reponse, a garder alignee sur `.faq-item` (index.css). */
const OPEN_MS = 450

/**
 * FAQ en accordeon natif (`<details>`) : clavier, lecteurs d'ecran et absence
 * de JS sont geres par le navigateur. L'ouverture est animee en CSS
 * (`::details-content`) la ou c'est pris en charge.
 *
 * Ouvrir une reponse allonge la page : les declencheurs GSAP situes plus bas
 * (Contact) sont recalcules une fois l'animation finie.
 */
export function Faq() {
  const { lang, t } = useCv()
  const items = faq[lang]

  const onToggle = () => {
    window.setTimeout(() => ScrollTrigger.refresh(), OPEN_MS + 30)
  }

  return (
    <SectionShell id="faq" index="08" kanji="問" title={t.headings.faq} kicker={t.headings.faqKicker} transition="shoji">
      <div className="border-b border-line">
        {items.map((item, i) => (
          <details key={item.id} data-fade={i * 0.05} onToggle={onToggle} className="faq-item group border-t border-line">
            <summary className="grid cursor-pointer list-none grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-3 py-7 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-8 sm:py-9 [&::-webkit-details-marker]:hidden">
              <span className="label text-scarlet">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-display text-[clamp(1.35rem,2.4vw,2.2rem)] leading-[1.15] text-text transition-colors group-hover:text-bone">
                {item.question}
              </span>
              {/* Croix de pinceau : un "+" qui pivote en "x" a l'ouverture. */}
              <span aria-hidden="true" className="relative mt-1 size-5 shrink-0 self-center transition-transform duration-500 ease-[var(--ease-bloom)] group-open:rotate-[135deg]">
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-blood" />
                <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-blood" />
              </span>
            </summary>

            <div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 pb-9 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-8">
              <div className="col-start-2 max-w-3xl">
                <p className="text-[16px] leading-relaxed text-dim sm:text-[17px]">{item.answer}</p>
                {item.link ? (
                  <a
                    href={item.link.href}
                    download={item.link.download}
                    className="label mt-5 inline-flex items-center gap-2 text-scarlet transition-colors hover:text-bone"
                  >
                    {item.link.label}
                    {item.link.download ? (
                      <Download className="size-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    )}
                  </a>
                ) : null}
              </div>
            </div>
          </details>
        ))}
      </div>
    </SectionShell>
  )
}
