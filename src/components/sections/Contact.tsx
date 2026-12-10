import { ArrowUpRight, Check, Copy, Download } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Bloom } from '@/components/flora/Bloom'
import { BrushStroke, InkRule } from '@/components/ui/Ink'
import { TransitionLayer } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'
import { telHref } from '@/lib/text'

/**
 * Bouton "copier", en texte (pas de pastille). La confirmation est annoncee
 * via `aria-live` ; echoue sans bruit si le presse-papiers est refuse.
 */
function CopyButton({ value, label, copiedLabel }: { value: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)
  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* presse-papiers indisponible */
    }
  }, [value])

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`${label} : ${value}`}
      className="label inline-flex shrink-0 items-center gap-2 py-2 transition-colors hover:text-bone"
    >
      {copied ? <Check className="size-3.5 text-scarlet" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      <span aria-hidden="true">{copied ? copiedLabel : label}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </button>
  )
}

/**
 * Contact : un hibiscus eclot derriere le titre au fil du scroll
 * (`data-bloom`). Les coordonnees sont posees comme une inscription d'estampe :
 * un kanji, un libelle, une valeur, un trait de pinceau — pas de cases.
 */
export function Contact() {
  const { c, t } = useCv()

  const rows = [
    { kanji: '話', label: t.contact.phoneLabel, value: c.phone, href: telHref(c.phone), copy: true },
    { kanji: '縁', label: t.contact.linkedinLabel, value: 'mathis-payet', href: c.linkedin, external: true },
    { kanji: '所', label: t.contact.locationLabel, value: c.location },
  ]

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      data-transition="slash"
      className="relative overflow-hidden py-28 sm:py-36 lg:py-44"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <Bloom kind="hibiscus" bloom className="w-[min(110vw,58rem)] opacity-45" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_45%,rgba(7,3,4,.4),rgba(7,3,4,.94))]"
      />

      <div data-tr-target className="relative mx-auto max-w-[96rem] px-5 sm:px-10">
        <p className="label flex items-center justify-center gap-4 text-scarlet">
          <span>08</span>
          <span aria-hidden="true" className="h-px w-10 bg-blood" />
          <span aria-hidden="true" className="font-kanji text-base font-extrabold tracking-[0.3em] text-bone/70">
            縁
          </span>
        </p>
        <h2
          id="contact-title"
          data-reveal
          className="mt-6 text-center font-display text-[clamp(4rem,15vw,14rem)] leading-[0.9] tracking-[-0.03em] text-text"
        >
          <span className="reveal-mask">
            <span>
              {t.headings.contact}
              <span className="text-blood">.</span>
            </span>
          </span>
        </h2>
        <p data-fade className="mx-auto mt-8 max-w-xl text-center text-lg text-text/90 sm:text-xl">
          {t.contact.intro}
        </p>

        {/* E-mail : l'element le plus gros, pose sur un coup de pinceau. */}
        <div data-fade className="relative mx-auto mt-14 flex max-w-4xl flex-col items-center gap-3">
          <BrushStroke seed={19} color="var(--color-bordeaux)" className="pointer-events-none absolute inset-x-[-4%] top-1/2 -z-0 h-[150%] w-[108%] -translate-y-1/2 opacity-70" />
          <span className="label relative text-text/80">{t.contact.emailLabel}</span>
          <a
            href={`mailto:${c.email}`}
            className="relative font-display text-[clamp(1.5rem,4.8vw,4rem)] leading-tight break-all text-bone transition-colors hover:text-scarlet"
          >
            {c.email}
          </a>
          <div className="relative">
            <CopyButton value={c.email} label={t.contact.copy} copiedLabel={t.contact.copied} />
          </div>
        </div>

        <dl className="mx-auto mt-16 max-w-3xl">
          {rows.map((row, i) => (
            <div key={row.label} data-fade={i * 0.08}>
              <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-5 py-5">
                <span aria-hidden="true" className="font-kanji text-2xl font-extrabold text-blood">
                  {row.kanji}
                </span>
                <div className="min-w-0">
                  <dt className="label text-scarlet">{row.label}</dt>
                  <dd className="mt-1">
                    {row.href ? (
                      <a
                        href={row.href}
                        {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="inline-flex items-center gap-1.5 font-serif text-lg font-bold break-all text-text transition-colors hover:text-scarlet"
                      >
                        {row.value}
                        {row.external ? <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /> : null}
                      </a>
                    ) : (
                      <span className="font-serif text-lg font-bold text-text">{row.value}</span>
                    )}
                  </dd>
                </div>
                {row.copy ? <CopyButton value={row.value} label={t.contact.copy} copiedLabel={t.contact.copied} /> : <span />}
              </div>
              <InkRule seed={i + 31} />
            </div>
          ))}
        </dl>

        <div data-fade className="mt-14 flex justify-center">
          <a href="/cv/CV_Mathis_Payet.pdf" download="CV_Mathis_Payet.pdf" className="btn-blade">
            <Download className="size-4" aria-hidden="true" />
            {t.hero.downloadCv}
          </a>
        </div>
      </div>

      <TransitionLayer type="slash" />
    </section>
  )
}
