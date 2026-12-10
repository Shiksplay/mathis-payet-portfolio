import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

/** Doit rester identique a la variante CSS `hs` (index.css). */
const HSCROLL_QUERY = '(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)'

/**
 * EFFETS DE SCROLL — branches une seule fois, par attributs `data-*`.
 *
 * Les composants DECLARENT leurs effets (`data-reveal`, `data-parallax`...)
 * sans importer GSAP : toute la mecanique vit ici, dans un seul contexte
 * `gsap.matchMedia`, revoque d'un bloc au changement de langue (le texte
 * change de longueur, donc les positions aussi).
 *
 * Sous `prefers-reduced-motion`, rien n'est branche : la page reste statique
 * et entierement lisible (aucun etat initial masque n'est pose en CSS).
 *
 *   data-reveal          enfants `.reveal-mask > *` qui glissent depuis le bas
 *   data-fade            apparition douce (opacite + leger decalage)
 *   data-parallax="0.4"  decalage vertical proportionnel au scroll (+ data-spin)
 *   data-fill            mots `.w` qui s'allument au fil du scroll
 *   data-hero-*          dissolution du hero (left/right/fade/scene)
 *   data-hscroll         galerie horizontale epinglee (desktop)
 *   data-stack           cartes collantes qui s'empilent
 *   data-transition      transition d'entree de section (brush/shoji/ink/slash)
 *   data-bloom           eclosion d'une fleur au scroll
 */
export function useScrollFx(enabled: boolean, rebuildKey: string): void {
  useLayoutEffect(() => {
    if (!enabled) return
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // --- Revelation ligne a ligne -------------------------------------
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        // Dans une section a transition, le titre attend que le voile s'ouvre.
        const behindTransition = Boolean(el.closest('[data-transition]:not([data-transition="ink"])'))
        gsap.from(el.querySelectorAll('.reveal-mask > *'), {
          yPercent: 115,
          rotate: 2,
          duration: 1.25,
          ease: 'expo.out',
          stagger: 0.09,
          delay: behindTransition ? 0.55 : 0,
          scrollTrigger: { trigger: el, start: behindTransition ? 'top 62%' : 'top 88%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 48,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: Number(el.dataset.fade) || 0,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })

      // --- Parallaxe des fleurs ----------------------------------------
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.2
        const spin = Number(el.dataset.spin) || 0
        const distance = speed * 260
        gsap.fromTo(
          el,
          { y: -distance, rotate: -spin / 2 },
          {
            y: distance,
            rotate: spin / 2,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })

      // --- Texte qui s'allume mot a mot ---------------------------------
      gsap.utils.toArray<HTMLElement>('[data-fill]').forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll('.w'),
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.05,
            scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 52%', scrub: true },
          },
        )
      })

      // --- Dissolution du hero -------------------------------------------
      const hero = document.getElementById('hero')
      if (hero) {
        const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('[data-hero-left]', { xPercent: -18, ease: 'none', scrollTrigger: st })
        gsap.to('[data-hero-right]', { xPercent: 18, ease: 'none', scrollTrigger: st })
        gsap.to('[data-hero-fade]', { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: st })
        gsap.to('[data-hero-scene]', { scale: 1.12, autoAlpha: 0.15, ease: 'none', scrollTrigger: st })
      }

      // --- Cartes empilees ------------------------------------------------
      const stackCards = gsap.utils.toArray<HTMLElement>('[data-stack]')
      stackCards.forEach((card, i) => {
        const next = stackCards[i + 1]
        if (!next) return
        gsap.to(card, {
          scale: 0.94,
          filter: 'brightness(0.55)',
          ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 70%', end: 'top 25%', scrub: true },
        })
      })

      // --- Transitions d'entree de section --------------------------------
      gsap.utils.toArray<HTMLElement>('[data-transition]').forEach((section) => {
        const type = section.dataset.transition
        const layer = section.querySelector<HTMLElement>('[data-tr-layer]')
        const st = { trigger: section, start: 'top 72%', once: true }
        const done = () => layer && gsap.set(layer, { autoAlpha: 0 })

        if (type === 'ink') {
          const target = section.querySelector('[data-tr-target]')
          if (!target) return
          gsap.fromTo(
            target,
            { clipPath: 'circle(0% at 88% 6%)' },
            { clipPath: 'circle(160% at 88% 6%)', duration: 1.9, ease: 'power2.inOut', scrollTrigger: st, clearProps: 'clipPath' },
          )
          return
        }
        if (!layer) return
        gsap.set(layer, { autoAlpha: 1 })
        const tl = gsap.timeline({ scrollTrigger: st, onComplete: done })

        if (type === 'shoji') {
          tl.to(layer.querySelector('[data-tr-a]'), { xPercent: -101, duration: 1.4, ease: 'power3.inOut' }, 0.05).to(
            layer.querySelector('[data-tr-b]'),
            { xPercent: 101, duration: 1.4, ease: 'power3.inOut' },
            0.05,
          )
        } else if (type === 'brush') {
          const brush = layer.querySelector('[data-tr-brush]')
          gsap.set(brush, { scaleX: 0, transformOrigin: 'left center' })
          tl.to(brush, { scaleX: 1, duration: 0.6, ease: 'power3.in' })
            .set(layer.querySelector('[data-tr-cover]'), { autoAlpha: 0 })
            .set(brush, { transformOrigin: 'right center' })
            .to(brush, { scaleX: 0, duration: 0.75, ease: 'power3.out' })
        } else if (type === 'slash') {
          tl.to(layer.querySelector('[data-tr-line]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, ease: 'power2.in' })
            .to(layer.querySelector('[data-tr-a]'), { yPercent: -70, xPercent: -6, duration: 1.1, ease: 'expo.out' }, '+=0.05')
            .to(layer.querySelector('[data-tr-b]'), { yPercent: 70, xPercent: 6, duration: 1.1, ease: 'expo.out' }, '<')
            .to(layer.querySelector('[data-tr-line]'), { autoAlpha: 0, duration: 0.4 }, '<')
        }
      })

      // --- Eclosion -------------------------------------------------------
      gsap.utils.toArray<HTMLElement>('[data-bloom]').forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.2, rotate: -75, autoAlpha: 0 },
          {
            scale: 1,
            rotate: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top 85%',
              end: 'center 55%',
              scrub: 0.6,
            },
          },
        )
      })
    })

    // --- Galerie horizontale : desktop uniquement ------------------------
    mm.add(HSCROLL_QUERY, () => {
      gsap.utils.toArray<HTMLElement>('[data-hscroll]').forEach((wrap) => {
        const track = wrap.querySelector<HTMLElement>('[data-hscroll-track]')
        if (!track) return
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        // Barre de progression de la galerie.
        const bar = wrap.querySelector('[data-hscroll-bar]')
        if (bar) {
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: { trigger: wrap, start: 'top top', end: () => `+=${distance()}`, scrub: true },
            },
          )
        }
      })
    })

    // Les polices web changent la hauteur des blocs : on recalcule une fois
    // qu'elles sont la.
    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh()
    })

    return () => {
      cancelled = true
      mm.revert()
    }
  }, [enabled, rebuildKey])
}
