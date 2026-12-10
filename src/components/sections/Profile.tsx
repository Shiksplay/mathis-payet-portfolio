import { Bloom } from '@/components/flora/Bloom'
import { InkRule } from '@/components/ui/Ink'
import { SectionShell, Words } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'

export function Profile() {
  const { c, t } = useCv()

  const facts = [
    { kanji: '専', label: t.facts.focus, value: c.title },
    { kanji: '願', label: t.facts.status, value: c.availability },
    { kanji: '所', label: t.facts.location, value: c.location },
  ]

  return (
    <SectionShell
      id="profil"
      index="01"
      kanji="人"
      title={t.headings.profile}
      transition="brush"
      decor={
        <>
          <Bloom kind="peony" variant={0} parallax={0.35} spin={20} className="absolute top-[16%] -right-[10%] w-[min(52vw,36rem)] opacity-85" />
          <Bloom kind="amaryllis" variant={2} parallax={-0.25} spin={-20} className="absolute bottom-[2%] -left-[8%] w-[min(30vw,18rem)] opacity-60" />
        </>
      }
    >
      {/* Le profil se lit en grand, mot a mot : chaque mot s'allume au fil du
          scroll. Le texte complet reste dans le DOM, donc lisible sans animation. */}
      <p
        data-fill
        className="max-w-[60rem] font-serif text-[clamp(1.45rem,2.9vw,2.7rem)] leading-[1.3] font-bold text-text"
      >
        <Words text={c.profile} />
      </p>

      {/* Faits cles : lignes d'estampe (kanji + libelle + valeur), separees par
          un trait de pinceau, plutot qu'une grille de cases. */}
      <dl className="mt-16 max-w-[60rem]">
        {facts.map((fact, i) => (
          <div key={fact.label} data-fade={i * 0.08}>
            <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-5 py-5 sm:grid-cols-[2.5rem_11rem_minmax(0,1fr)]">
              <span aria-hidden="true" className="font-kanji text-2xl font-extrabold text-blood">
                {fact.kanji}
              </span>
              <dt className="label text-scarlet">{fact.label}</dt>
              <dd className="col-start-2 mt-1 text-[16px] leading-relaxed text-text sm:col-start-3 sm:mt-0">{fact.value}</dd>
            </div>
            <InkRule seed={i + 11} className="opacity-80" />
          </div>
        ))}
      </dl>
    </SectionShell>
  )
}
