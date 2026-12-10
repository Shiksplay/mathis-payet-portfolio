import { ArrowUp } from 'lucide-react'
import { PHOTO_CREDITS } from '@/data/credits'
import { useCv } from '@/hooks/useCv'

export function Footer() {
  const { c, t } = useCv()
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-line">
      {/* Signature geante, en aplat bordeaux (plus de contour fin illisible). */}
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.18em] pt-16 text-center font-display text-[clamp(3rem,14vw,19rem)] leading-[0.85] tracking-[-0.03em] whitespace-nowrap text-bordeaux/70 select-none"
      >
        {c.name}
      </p>
      <div className="relative border-t border-line bg-night">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-10">
          <p className="label">
            © {year} — {t.footer.builtWith}
          </p>
          <span aria-hidden="true" className="font-kanji text-sm font-extrabold tracking-[0.4em] text-bone/60">
            牡丹 · 仏桑花 · アマリリス
          </span>
          <a href="#hero" className="label inline-flex items-center gap-2 transition-colors hover:text-scarlet">
            {t.footer.backToTop}
            <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Credits obligatoires (licences CC BY / BY-SA des photos de fleurs). */}
        <details className="mx-auto max-w-[96rem] px-5 pb-6 sm:px-10">
          <summary className="label cursor-pointer transition-colors hover:text-text">{t.footer.photoCredits}</summary>
          <ul className="mt-3 grid gap-1 text-xs leading-relaxed text-dim sm:grid-cols-2">
            {PHOTO_CREDITS.map((credit) => (
              <li key={credit.file}>
                <a href={credit.source} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-2 hover:text-text">
                  {credit.title}
                </a>{' '}
                — {credit.author},{' '}
                <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="hover:text-text">
                  {credit.license}
                </a>
                {t.footer.derived}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  )
}
