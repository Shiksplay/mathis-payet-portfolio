import type { CvContent, SourceId } from '@/data/cv'
import type { UiStrings } from '@/data/ui'
import { projectPath } from '@/store/useAppStore'

export interface SourceInfo {
  id: SourceId
  /** "Projet 02", "Expérience", "Engagement". */
  kind: string
  title: string
  period?: string | undefined
  /** Page projet, ou section ou lire la realisation complete. */
  href: string
}

/** Retrouve titre, periode et section d'une realisation dans le contenu traduit. */
export function buildSources(c: CvContent, t: UiStrings): Map<SourceId, SourceInfo> {
  const map = new Map<SourceId, SourceInfo>()
  for (const p of c.projects) {
    map.set(p.id, { id: p.id, kind: `${t.engine.kinds.project} ${p.index}`, title: p.title, period: p.period, href: projectPath(p.id) })
  }
  for (const xp of c.experiences) {
    map.set(xp.id, { id: xp.id, kind: t.engine.kinds.experience, title: xp.title, period: xp.period, href: '#experience' })
  }
  for (const a of c.activities) {
    map.set(a.id, { id: a.id, kind: t.engine.kinds.activity, title: a.title, period: a.period, href: '#engagements' })
  }
  return map
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n > 1 ? many : one}`
}
