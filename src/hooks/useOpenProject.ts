import type { MouseEvent } from 'react'
import type { SourceId } from '@/data/cv'
import { useAppStore } from '@/store/useAppStore'

/**
 * Lien interne vers une page projet : le lien garde un vrai href
 * (/projets/<id>, ouvrable dans un nouvel onglet), mais un clic simple ouvre
 * la page sans recharger le site.
 */
export function useOpenProject() {
  const openProject = useAppStore((s) => s.openProject)
  return (id: SourceId) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    openProject(id)
  }
}
