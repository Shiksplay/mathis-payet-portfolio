import { useCallback, useEffect, useState } from 'react'
import { isSkillId, type SkillId } from '@/data/competences'

/** Parametre d'URL qui porte la recherche : `?competences=vlan,ad`. */
const PARAM = 'competences'

function readFromUrl(): SkillId[] {
  if (typeof window === 'undefined') return []
  const raw = new URLSearchParams(window.location.search).get(PARAM) ?? ''
  return [...new Set(raw.split(',').map((s) => s.trim()).filter(isSkillId))]
}

/**
 * Selection de competences du moteur, dans l'ordre ou le recruteur les a
 * choisies. Elle est recopiee dans l'URL : un lien partage rouvre la page sur
 * la meme recherche.
 */
export function useSkillSelection() {
  const [selected, setSelected] = useState<SkillId[]>(readFromUrl)

  useEffect(() => {
    const url = new URL(window.location.href)
    if (selected.length) url.searchParams.set(PARAM, selected.join(','))
    else url.searchParams.delete(PARAM)
    // Virgules lisibles dans un lien partage (`?competences=vlan,ad`).
    url.search = url.searchParams.toString().replaceAll('%2C', ',')
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url)
  }, [selected])

  const toggle = useCallback((id: SkillId) => {
    setSelected((cur) => (cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id]))
  }, [])

  /** Remplace la selection ; la meme liste une seconde fois la vide (bouton bascule). */
  const replace = useCallback((ids: readonly SkillId[]) => {
    setSelected((cur) => (sameSet(cur, ids) ? [] : [...ids]))
  }, [])

  const clear = useCallback(() => setSelected([]), [])

  return { selected, toggle, replace, clear }
}

export function sameSet(a: readonly SkillId[], b: readonly SkillId[]): boolean {
  return a.length === b.length && a.every((id) => b.includes(id))
}
