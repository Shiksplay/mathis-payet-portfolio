import { gsap } from 'gsap'
import { type RefObject, useLayoutEffect } from 'react'

/**
 * DEROULE DU ROULEAU, puis le projet se peint dessus.
 *
 *   0,0 s  le rouleau ferme descend dans l'ecran ;
 *   0,3 s  le rouleau du bas se deroule vers le bas et le papier apparait
 *          au-dessus de lui ; la soie enroulee semble tourner ;
 *   0,6 s  le lavis de montagnes fuse dans le papier, le chiffre est peint,
 *          puis le titre mot a mot (`--wipe`, voir `.ink-wipe`) ;
 *   1,2 s  le reste de l'en-tete sort de l'encre, la suite de la page
 *          apparait en fondu ;
 *   1,9 s  le sceau rouge est tamponne.
 *
 * Le deroule ne repeint rien : une fenetre (`overflow: hidden`) descend
 * pendant que le papier remonte d'autant, deux translations que la carte
 * graphique compose seule. Une variable CSS heritee ou un clip-path anime
 * sur toute la page faisait tomber l'animation a 15 images par seconde.
 *
 * Elements cibles, dans la scene : `[data-ink-wash]`, `[data-ink-word]`,
 * `[data-ink-index]`, `[data-ink-mountains]`, `[data-ink-bleed]`,
 * `[data-ink-rest]`, `[data-ink-seal]`. Rien ne bouge sous
 * prefers-reduced-motion.
 */
export function useUnroll(
  refs: {
    dialog: RefObject<HTMLElement | null>
    stage: RefObject<HTMLElement | null>
    window: RefObject<HTMLElement | null>
    paper: RefObject<HTMLElement | null>
    roller: RefObject<HTMLElement | null>
  },
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const dialog = refs.dialog.current
    const stage = refs.stage.current
    const win = refs.window.current
    const paper = refs.paper.current
    const roller = refs.roller.current
    if (!enabled || !dialog || !stage || !win || !paper || !roller) return

    const H = paper.offsetHeight
    // Le papier commence sous la baguette et la bande de soie du haut.
    const closed = 30
    // Le rouleau descend jusque sous le bas de l'ecran, ou jusqu'au bout du
    // papier si la page est courte (il y rejoint alors le rouleau fixe).
    const end = Math.min(H, dialog.clientHeight - stage.offsetTop + 120)
    const state = { u: closed }
    const apply = () => {
      const u = state.u
      win.style.transform = `translate3d(0, ${u - H}px, 0)`
      paper.style.transform = `translate3d(0, ${H - u}px, 0)`
      roller.style.transform = `translate3d(0, ${u - 14}px, 0)`
      // Rayures de la soie : le rouleau semble tourner en descendant.
      roller.style.setProperty('--roll', `${(u * 0.55).toFixed(1)}px`)
    }

    const ctx = gsap.context(() => {
      gsap.set(win, { overflow: 'hidden', willChange: 'transform' })
      gsap.set(paper, { willChange: 'transform' })
      gsap.set(roller, { autoAlpha: 1, willChange: 'transform' })
      apply()
      gsap.set('[data-ink-wash], [data-ink-word]', { '--wipe': '93%' })

      const tl = gsap.timeline()
      // Opacite seule (pas autoAlpha) : un element en visibility:hidden ne peut
      // pas recevoir le focus, que la page donne au titre des l'ouverture.
      tl.from(stage, { opacity: 0, y: -36, duration: 0.45, ease: 'power2.out' }, 0)
      tl.to(state, { u: end, duration: 1.25, ease: 'power2.inOut', onUpdate: apply }, 0.3)
      tl.set(roller, { autoAlpha: 0 }, 1.55)
      // Deroule fini : on rend au papier son etat normal (le position:
      // sticky de l'en-tete et le defilement n'aiment pas les transforms).
      tl.set([win, paper], { clearProps: 'transform,overflow,willChange' }, 1.56)

      // Peinture. Les flous restent sur de petits elements : flouter toute la
      // suite de la page couterait une image sur deux.
      tl.from(
        '[data-ink-mountains]',
        { autoAlpha: 0, filter: 'blur(12px)', scale: 1.04, duration: 1.6, ease: 'power2.out' },
        0.55,
      )
      tl.to('[data-ink-wash]', { '--wipe': '10%', duration: 0.7, ease: 'sine.inOut' }, 0.55)
      tl.from('[data-ink-index]', { autoAlpha: 0, filter: 'blur(8px)', duration: 0.6, ease: 'power2.out' }, 0.75)
      // Le titre, mot a mot : chaque mot d'un geste, le suivant enchaine.
      tl.to('[data-ink-word]', { '--wipe': '10%', duration: 0.42, ease: 'sine.inOut', stagger: 0.11 }, 0.8)
      tl.from(
        '[data-ink-bleed]',
        { autoAlpha: 0, filter: 'blur(6px)', y: 6, duration: 0.7, ease: 'power2.out', stagger: 0.12 },
        1.2,
      )
      tl.from('[data-ink-rest]', { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, 1.4)
      tl.fromTo(
        '[data-ink-seal]',
        { autoAlpha: 0, scale: 1.7, rotate: -9 },
        { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.32, ease: 'power3.in', immediateRender: true },
        1.9,
      )
      tl.fromTo('[data-ink-seal]', { '--press': 1 }, { '--press': 0, duration: 0.5, ease: 'power2.out' }, 2.22)
      // Les flous poses par l'animation sont retires a la fin : un `filter`
      // laisse en place cree des calques inutiles pendant le defilement.
      tl.set('[data-ink-mountains], [data-ink-index], [data-ink-bleed]', { clearProps: 'filter,willChange' })
    }, stage)

    return () => ctx.revert()
    // Rejoue a chaque nouveau projet (le composant est monte par projet),
    // pas a chaque changement de langue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])
}
