import { Bloom } from '@/components/flora/Bloom'
import { SectionShell } from '@/components/ui/SectionShell'
import { useCv } from '@/hooks/useCv'

export function Activities() {
  const { c, t } = useCv()

  return (
    <SectionShell id="engagements" index="06" kanji="志" title={t.headings.activities} transition="brush">
      <ul className="grid gap-6 md:grid-cols-2">
        {c.activities.map((activity, i) => (
          <li key={activity.title} data-fade={i * 0.1} className="card group overflow-hidden p-7 sm:p-10">
            <Bloom
              kind={i % 2 ? 'hibiscus' : 'amaryllis'}
              variant={i + 2}
              className="absolute -top-10 -right-10 w-48 opacity-45 transition-transform duration-1000 ease-[var(--ease-bloom)] group-hover:scale-110 group-hover:rotate-12"
            />
            <p className="label relative text-scarlet">{activity.period}</p>
            <h3 className="relative mt-5 font-display text-[clamp(1.5rem,2.4vw,2.2rem)] leading-[1.12] text-text">
              {activity.title}
            </h3>
            <p className="relative mt-4 text-[15px] leading-relaxed text-dim">{activity.desc}</p>
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
