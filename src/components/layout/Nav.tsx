import { useEffect, useState } from 'react'
import { Bloom } from '@/components/flora/Bloom'
import { LANGS } from '@/data/cv'
import { SECTIONS } from '@/data/sections'
import { useCv } from '@/hooks/useCv'
import { cn } from '@/lib/cn'
import { getLenis } from '@/motion/smoothScroll'
import { useAppStore } from '@/store/useAppStore'

/** FR / EN en texte : la langue active est soulignee d'un trait rouge. */
export function LangSwitch() {
  const { lang, t } = useCv()
  const setLang = useAppStore((s) => s.setLang)
  return (
    <div role="group" aria-label={t.nav.langLabel} className="flex items-center gap-1">
      {LANGS.map((code, i) => (
        <span key={code} className="flex items-center gap-1">
          {i > 0 ? (
            <span aria-hidden="true" className="text-dim/60">
              /
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={cn(
              'relative px-1.5 py-2 text-[12px] font-bold tracking-[0.16em] uppercase transition-colors',
              lang === code ? 'text-bone' : 'text-dim hover:text-text',
            )}
          >
            {code}
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-x-1 bottom-1 h-[2px] origin-left bg-blood transition-transform duration-500',
                lang === code ? 'scale-x-100' : 'scale-x-0',
              )}
            />
          </button>
        </span>
      ))}
    </div>
  )
}

/**
 * Navigation : invisible pendant l'intro, puis transparente en haut de page
 * et sur fond d'encre une fois qu'on a commence a defiler. Sur mobile, menu
 * plein ecran avec les intitules en tres grand.
 */
export function Nav() {
  const { lang, t } = useCv()
  const activeSection = useAppStore((s) => s.activeSection)
  const introDone = useAppStore((s) => s.introDone)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const links = SECTIONS.filter((s) => s.inNav)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const lenis = getLenis()
    lenis?.stop()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[opacity,background-color,border-color] duration-700',
        introDone ? 'opacity-100' : 'pointer-events-none opacity-0',
        scrolled && !open ? 'border-b border-line/70 bg-night/85 backdrop-blur-md' : 'border-b border-transparent',
      )}
    >
      <nav aria-label="Navigation" className="mx-auto flex max-w-[96rem] items-center justify-between gap-6 px-5 py-3 sm:px-10">
        <a href="#hero" aria-label={t.nav.home} className="group flex items-center gap-2" onClick={() => setOpen(false)}>
          <Bloom kind="peony" eager className="size-10 object-contain transition-transform duration-700 ease-[var(--ease-bloom)] group-hover:rotate-45" />
          <span className="font-display text-2xl text-text">
            Mathis<span className="text-blood">.</span>
          </span>
        </a>

        <ul className="hidden items-center gap-7 xl:flex">
          {links.map((link) => {
            const active = activeSection === link.id
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'relative py-2 text-[12px] font-bold tracking-[0.16em] uppercase transition-colors',
                    active ? 'text-bone' : 'text-dim hover:text-text',
                  )}
                >
                  {link.label[lang]}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-blood transition-transform duration-500',
                      active ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-4">
          <LangSwitch />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.menu}
            className="flex h-10 w-9 flex-col items-end justify-center gap-[7px] xl:hidden"
          >
            <span className={cn('block h-[2px] bg-text transition-all duration-500', open ? 'w-7 translate-y-[4.5px] rotate-45' : 'w-7')} />
            <span className={cn('block h-[2px] bg-blood transition-all duration-500', open ? 'w-7 -translate-y-[4.5px] -rotate-45' : 'w-4')} />
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-[4rem] bottom-0 overflow-y-auto bg-night xl:hidden"
        data-lenis-prevent
      >
        <Bloom kind="amaryllis" variant={0} className="pointer-events-none absolute -right-20 -bottom-16 w-80 opacity-50" />
        <ul className="relative px-5 py-8">
          {links.map((link, i) => (
            <li key={link.id} className="border-b border-line">
              <a
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 py-4 font-display text-4xl text-text transition-colors hover:text-scarlet"
              >
                <span className="label text-scarlet">{String(i + 1).padStart(2, '0')}</span>
                {link.label[lang]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
