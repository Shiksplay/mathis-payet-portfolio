/**
 * Fil de progression en haut de page, lu depuis `--scroll-progress`
 * (ecrit une fois par frame par `useScrollProgress`).
 */
export function ScrollProgressBar() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
      <div
        className="h-full origin-left bg-gradient-to-r from-crimson via-blood to-scarlet"
        style={{ transform: 'scaleX(var(--scroll-progress, 0))', boxShadow: '0 0 10px var(--color-blood)' }}
      />
    </div>
  )
}
