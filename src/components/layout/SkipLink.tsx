import { useCv } from '@/hooks/useCv'

export function SkipLink() {
  const { t } = useCv()
  return (
    <a
      href="#profil"
      className="sr-only-focusable fixed top-4 left-4 z-[110] rounded-full bg-blood px-5 py-2.5 text-sm font-medium text-bone"
    >
      {t.skipToContent}
    </a>
  )
}
