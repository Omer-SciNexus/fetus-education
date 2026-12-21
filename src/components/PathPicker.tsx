import { familyPaths, MAX_PATHS, pathArt, togglePath } from '@/lib/paths'
import type { FamilyPath } from '@/types/db'
import { Choice } from './ui'

/** Chooser for up to two family paths, used in onboarding and Preferences. */
export function PathPicker({
  value,
  onChange,
  paused = false,
}: {
  value: FamilyPath[]
  onChange: (paths: FamilyPath[]) => void
  /** Pregnancy content is paused: only bump- and baby-free illustrations. */
  paused?: boolean
}) {
  const full = value.length >= MAX_PATHS
  return (
    <div className="space-y-3">
      <div className="path-grid">
        {familyPaths.map((p) => {
          const checked = value.includes(p.key)
          return (
            <Choice
              key={p.key}
              type="checkbox"
              name="paths"
              value={p.key}
              checked={checked}
              disabled={full && !checked}
              onChange={(on) => onChange(togglePath(value, p.key, on))}
              label={p.label}
              description={p.description}
              art={pathArt(p.key, paused)}
            />
          )
        })}
      </div>
      <p className="text-sm text-ink-soft" aria-live="polite">
        {full
          ? 'Two chosen. Untick one to choose another.'
          : 'Choose up to two, or none for a little of everything. There’s no right choice.'}
      </p>
    </div>
  )
}
