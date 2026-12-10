import { useEffect, useMemo, useState } from 'react'
import { Bloom } from '@/components/flora/Bloom'
import { SkillQuery } from '@/components/skills/SkillQuery'
import { SkillResults } from '@/components/skills/SkillResults'
import { SkillTree } from '@/components/skills/SkillTree'
import { buildSources } from '@/components/skills/sources'
import { useSkillSelection } from '@/components/skills/useSkillSelection'
import { SectionShell } from '@/components/ui/SectionShell'
import { SKILLS, TASKS, checkCompetences, type CategoryId, type SkillId } from '@/data/competences'
import { useCv } from '@/hooks/useCv'

const RESULTS_ID = 'competences-resultats'

/**
 * MOTEUR DE COMPETENCES (consigne S5 « Portfolio 2.0 »).
 *
 * Le recruteur choisit une ou plusieurs competences, dans l'arbre ou en
 * partant d'un besoin type ; la page affiche alors, competence par
 * competence, toutes les taches qui les ont mises en oeuvre, quelle que soit
 * la realisation d'origine (projet, stage, experience, engagement).
 *
 * Donnees : `src/data/competences.ts`. Selection : recopiee dans l'URL
 * (`?competences=...`), donc partageable.
 */
export function Skills() {
  const { c, t } = useCv()
  const { selected, toggle, replace, clear } = useSkillSelection()
  const [branch, setBranch] = useState<CategoryId>(() => (selected[0] ? SKILLS[selected[0]].cat : 'reseau'))

  const sources = useMemo(() => buildSources(c, t), [c, t])

  const totals = useMemo(() => {
    const tasks = TASKS.filter((task) => task.skills.some((s) => selected.includes(s)))
    return { tasks: tasks.length, sources: new Set(tasks.map((task) => task.source)).size }
  }, [selected])

  // Un besoin type amene l'arbre sur la branche de sa premiere competence.
  const onNeed = (skills: readonly SkillId[]) => {
    replace(skills)
    const first = skills[0]
    if (first) setBranch(SKILLS[first].cat)
  }

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const problems = checkCompetences(new Set(sources.keys()))
    if (problems.length) console.warn('[competences]', problems)
  }, [sources])

  return (
    <SectionShell
      id="competences"
      index="05"
      kanji="技"
      title={t.headings.skills}
      transition="shoji"
      decor={<Bloom kind="peony" variant={1} parallax={0.4} spin={40} className="absolute top-[22%] -right-[12%] w-[min(40vw,26rem)] opacity-35" />}
    >
      <p className="max-w-[46rem] font-serif text-[clamp(1.15rem,1.8vw,1.45rem)] leading-snug font-bold text-text">{t.engine.lead}</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <SkillTree selected={selected} onToggle={toggle} branch={branch} onBranch={setBranch} />
        <SkillQuery
          selected={selected}
          taskCount={totals.tasks}
          sourceCount={totals.sources}
          onToggle={toggle}
          onNeed={onNeed}
          onClear={clear}
          resultsId={RESULTS_ID}
        />
      </div>

      <SkillResults id={RESULTS_ID} selected={selected} sources={sources} totals={totals} />
    </SectionShell>
  )
}
