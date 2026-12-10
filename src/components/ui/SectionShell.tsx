import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { BrushStroke, InkRule } from './Ink'

/**
 * Transitions d'entree de section (jouees une fois, voir `useScrollFx`) :
 *   brush  un coup de pinceau rouge balaie la section et la decouvre
 *   shoji  deux portes coulissantes s'ouvrent
 *   ink    la section apparait dans une tache d'encre qui s'etend
 *   slash  une coupe diagonale, puis les deux moities du voile s'ecartent
 */
export type SectionTransition = 'brush' | 'shoji' | 'ink' | 'slash'

/**
 * Calque de transition. Invisible par defaut (`invisible`) : sans JS ou sous
 * animations reduites, il n'existe pas visuellement. `useScrollFx` le rend
 * visible "ferme" au chargement, puis l'ouvre a l'entree dans l'ecran.
 */
export function TransitionLayer({ type }: { type: SectionTransition }) {
  if (type === 'ink') return null // agit directement sur le contenu (clip-path)
  return (
    <div aria-hidden="true" data-tr-layer className="pointer-events-none invisible absolute inset-0 z-30 overflow-hidden">
      {type === 'shoji' ? (
        <>
          <div data-tr-a className="shoji absolute inset-y-0 left-0 w-1/2 border-r-2 border-bordeaux" />
          <div data-tr-b className="shoji absolute inset-y-0 right-0 w-1/2 border-l-2 border-bordeaux" />
        </>
      ) : null}
      {type === 'brush' ? (
        <>
          <div data-tr-cover className="absolute inset-0 bg-night" />
          <div data-tr-brush className="absolute inset-x-[-6%] top-[2%] h-[min(60vh,34rem)]">
            <BrushStroke seed={7} className="size-full" />
          </div>
        </>
      ) : null}
      {type === 'slash' ? (
        <>
          <div data-tr-a className="absolute inset-0 bg-night [clip-path:polygon(0_0,100%_0,100%_38%,0_62%)]" />
          <div data-tr-b className="absolute inset-0 bg-night [clip-path:polygon(0_62%,100%_38%,100%_100%,0_100%)]" />
          <svg data-tr-line viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full [clip-path:inset(0_100%_0_0)]">
            <line x1="0" y1="62" x2="100" y2="38" stroke="var(--color-scarlet)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </>
      ) : null}
    </div>
  )
}

interface SectionShellProps {
  id: string
  /** Numero affiche en tete (ex. "02"). */
  index: string
  title: string
  /** Kanji decoratif, ecrit verticalement a droite du titre. */
  kanji: string
  kicker?: string
  children: ReactNode
  className?: string
  /** Fleurs et ornements en arriere-plan de la section. */
  decor?: ReactNode
  transition?: SectionTransition
}

/**
 * Enveloppe commune des sections.
 *
 *   index + trait          | kanji vertical
 *   TITRE GEANT.           |
 *   ~~~~~~ trait de pinceau ~~~~~~
 *   contenu
 */
export function SectionShell({ id, index, title, kanji, kicker, children, className, decor, transition }: SectionShellProps) {
  const titleId = `${id}-title`
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      data-transition={transition}
      className={cn('relative py-24 sm:py-32 lg:py-40', className)}
    >
      {decor ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {decor}
        </div>
      ) : null}

      <div data-tr-target className="relative mx-auto max-w-[96rem] px-5 sm:px-10">
        <div className="flex items-start justify-between gap-6 pb-8 sm:pb-10">
          <div className="min-w-0">
            <p className="label flex items-center gap-4 text-scarlet">
              <span>{index}</span>
              <span aria-hidden="true" className="h-px w-10 bg-blood" />
              {kicker ? <span className="text-dim max-sm:hidden">{kicker}</span> : null}
            </p>
            <h2
              id={titleId}
              data-reveal
              className="mt-5 font-display text-[clamp(3rem,9.5vw,9rem)] leading-[0.95] tracking-[-0.02em] text-text"
            >
              <span className="reveal-mask">
                <span>
                  {title}
                  <span className="text-blood">.</span>
                </span>
              </span>
            </h2>
          </div>
          <span aria-hidden="true" className="kanji shrink-0 pt-2 text-xl text-bone/55 sm:text-3xl">
            {kanji}
          </span>
        </div>
        <InkRule seed={Number(index) || 1} />

        <div className="mt-14 sm:mt-20">{children}</div>
      </div>

      {transition ? <TransitionLayer type={transition} /> : null}
    </section>
  )
}

/** Decoupe un texte en mots `.w`, que `data-fill` allume au fil du scroll. */
export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i} className="w">
          {word}{' '}
        </span>
      ))}
    </>
  )
}
