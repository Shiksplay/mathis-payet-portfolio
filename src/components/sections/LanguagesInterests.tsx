import { InkRule } from '@/components/ui/Ink'
import { SectionShell } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'

/**
 * Langues et centres d'interet partagent une section : ni l'une ni l'autre ne
 * justifie une section pleine.
 */
export function LanguagesInterests() {
  const { c, t } = useCv()

  return (
    <SectionShell id="langues" index="07" kanji="言" title={t.headings.languagesInterests} transition="ink" className="lg:py-28">
      <div className="grid gap-12 md:grid-cols-2">
        <div data-fade>
          <h3 className="label text-scarlet">{t.headings.languages}</h3>
          <ul className="mt-4">
            {c.languages.map((language) => (
              <li key={language.name}>
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <span className="font-display text-3xl text-text">{language.name}</span>
                  <span className="label">{language.level}</span>
                </div>
                <InkRule seed={21} />
              </li>
            ))}
          </ul>
        </div>
        <div data-fade={0.1}>
          <h3 className="label text-scarlet">{t.headings.interests}</h3>
          <ul className="dotlist mt-5 font-serif text-[clamp(1.3rem,2vw,1.7rem)] font-bold text-text">
            {c.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
          </ul>
        </div>
      </div>
    </SectionShell>
  )
}
