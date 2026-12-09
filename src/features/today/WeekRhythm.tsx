import type { WeekRhythm as Rhythm } from '@/lib/daily'

/**
 * Seven quiet dots for Monday to Sunday: filled on days with a small moment. No streak,
 * no target and no "missed" state; past empty days look the same as future ones.
 */
export function WeekRhythm({ rhythm }: { rhythm: Rhythm }) {
  const activeNames = rhythm.days.filter((d) => d.active).map((d) => d.name)
  return (
    <section className="week-rhythm" aria-labelledby="week-rhythm-title">
      <div className="week-rhythm-text">
        <h2 id="week-rhythm-title">{rhythm.message}</h2>
        <p>Activities you mark as done and memories you save. It starts again each Monday.</p>
      </div>
      <ol
        className="week-rhythm-days"
        aria-label={activeNames.length ? `Days with a moment: ${activeNames.join(', ')}` : 'No moments yet this week'}
      >
        {rhythm.days.map((d) => (
          <li
            key={d.name}
            className={[d.active && 'active', d.isToday && 'today'].filter(Boolean).join(' ')}
            aria-hidden
          >
            <span className="dot" />
            <span className="letter">{d.letter}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
