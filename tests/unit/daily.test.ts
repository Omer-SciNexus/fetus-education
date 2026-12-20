import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  countThisWeek,
  dailyMoment,
  startOfWeek,
  weekday,
  weekRhythm,
  type DailyMomentInput,
} from '../../src/lib/daily'
import { isGentleArt } from '../../src/components/Artwork'
import { gentleNotePrompts, notePrompts } from '../../src/lib/prompts'
import type { Category, ContentKind, PublishedItem } from '../../src/types/db'

function item(
  id: string,
  opts: Partial<{ kind: ContentKind; category: Category; health: boolean; together: string; placeholder: boolean }> = {},
): PublishedItem {
  return {
    id,
    slug: id,
    kind: opts.kind ?? 'activity',
    category: opts.category ?? 'story',
    is_sample: false,
    program_position: null,
    paths: [],
    published_version_id: `v-${id}`,
    withdrawn_at: null,
    created_at: '',
    sources: [],
    version: {
      id: `v-${id}`, item_id: id, version: 1, status: 'published', title: `Title ${id}`, summary: `Summary ${id}`,
      body: '', solo_steps: 'Do it.', together_steps: opts.together ?? '', reflection_prompt: '', duration_minutes: 5,
      stages: [], health_related: opts.health ?? false, is_placeholder: opts.placeholder ?? false, audio_path: null,
      transcript: null, revision_note: '', author_id: null, created_at: '', updated_at: '', published_at: '',
    },
  }
}

const items = [
  item('the-little-lantern', { kind: 'story' }),
  item('pip-counts-the-stars', { kind: 'story' }),
  item('settle-in', { kind: 'audio', category: 'calm' }),
  item('quiet-pause', { kind: 'activity', category: 'calm' }),
  item('say-hello', { kind: 'activity', category: 'voice', together: 'Take turns.' }),
  item('reading-aloud', { kind: 'education', category: 'learn', placeholder: true }),
  item('when-to-get-help', { kind: 'education', category: 'learn', health: true, placeholder: true }),
]

const base: DailyMomentInput = {
  items,
  completed: new Set(),
  week: { week: 24, daysToGo: 112, pastDueDate: false },
  paused: false,
  together: true,
  memoriesThisWeek: 2,
  littleOne: 'Bean',
}

// 7 December 2026 is a Monday. Local times, mid-morning.
const day = (offset: number, hour = 10) => new Date(2026, 11, 7 + offset, hour)
const week = Array.from({ length: 7 }, (_, i) => day(i))

describe('dailyMoment', () => {
  it('shows a different kind of moment on each day of the week', () => {
    expect(week.map((d) => weekday(d))).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(week.map((d) => dailyMoment(base, d).kind)).toEqual([
      'week', 'story', 'learn', 'calm', 'together', 'note', 'lookback',
    ])
    expect(dailyMoment(base, day(0)).eyebrow).toBe('Monday · An idea for week 24')
    // Not "Around week 24": the week strip on Today already has a link with that name.
    expect(dailyMoment(base, day(0)).title).not.toMatch(/Around week/)
  })

  it('stays the same all day', () => {
    for (const d of week) {
      const morning = dailyMoment(base, new Date(d.getFullYear(), d.getMonth(), d.getDate(), 6))
      const night = dailyMoment(base, new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 30))
      expect(night).toEqual(morning)
    }
  })

  it('falls back to something else when the day has nothing suitable', () => {
    // No due date: Monday shows a reading card instead of the week.
    expect(dailyMoment({ ...base, week: null }, day(0)).kind).toBe('learn')
    // Solo families get a song on Friday instead of a together activity.
    const friday = dailyMoment({ ...base, together: false }, day(4))
    expect(friday.kind).toBe('sing')
    expect(friday.text).toContain('Bean')
    // No content at all: every day still has a note to write.
    for (const d of week) expect(dailyMoment({ ...base, items: [], week: null }, d).kind).not.toBe('learn')
    expect(dailyMoment({ ...base, items: [] }, day(1)).kind).toBe('note')
  })

  it('keeps pregnancy and baby content out while paused', () => {
    const paused = { ...base, paused: true, week: null }
    for (const d of week) {
      const m = dailyMoment(paused, d)
      expect(['week', 'learn', 'together', 'sing']).not.toContain(m.kind)
      expect(isGentleArt(m.art)).toBe(true)
      if (m.kind === 'note') expect(gentleNotePrompts as readonly string[]).toContain(m.text)
    }
    // Even if a week were passed in, pause wins.
    expect(dailyMoment({ ...paused, week: base.week }, day(0)).kind).not.toBe('week')
  })

  it('never picks health-related content for everyday moments', () => {
    const healthOnly = [
      item('h-story', { kind: 'story', health: true }),
      item('h-calm', { kind: 'audio', category: 'calm', health: true }),
    ]
    expect(dailyMoment({ ...base, items: healthOnly }, day(1)).kind).toBe('note')
    expect(dailyMoment({ ...base, items: healthOnly }, day(3)).to).toBe('/breathe')
  })

  it('prefers stories that have not been explored yet', () => {
    const done = new Set(['the-little-lantern'])
    expect(dailyMoment({ ...base, completed: done }, day(1)).to).toBe('/activities/pip-counts-the-stars')
    const both = new Set(['the-little-lantern', 'pip-counts-the-stars'])
    expect(dailyMoment({ ...base, completed: both }, day(1)).kind).toBe('story')
  })

  it('marks placeholder reading as such', () => {
    const m = dailyMoment(base, day(2))
    expect(m.kind).toBe('learn')
    expect(m.placeholder).toBe(true)
  })

  it('looks back over the week on Sunday', () => {
    expect(dailyMoment(base, day(6)).title).toBe('2 memories saved this week')
    expect(dailyMoment({ ...base, memoriesThisWeek: 1 }, day(6)).title).toBe('1 memory saved this week')
    const quiet = dailyMoment({ ...base, memoriesThisWeek: 0 }, day(6))
    expect(quiet.title).toBe('A quiet week')
    expect(quiet.to).toMatch(/^\/memories\/new\?/)
    // Still loading: a note rather than a wrong count.
    expect(dailyMoment({ ...base, memoriesThisWeek: null }, day(6)).kind).toBe('note')
  })

  it('links notes to a prefilled new memory', () => {
    const m = dailyMoment(base, day(5))
    expect(notePrompts as readonly string[]).toContain(m.text)
    const url = new URL(m.to, 'http://x')
    expect(url.pathname).toBe('/memories/new')
    expect(url.searchParams.get('prompt')).toBe(m.text)
  })

  it('only uses illustrations that exist', () => {
    const inputs = [base, { ...base, paused: true }, { ...base, together: false }, { ...base, memoriesThisWeek: 0 }]
    for (const input of inputs) {
      for (const d of week) {
        const name = dailyMoment(input, d).art
        expect(existsSync(`public/editorial-assets/${name}.webp`), name).toBe(true)
      }
    }
  })
})

describe('weekRhythm', () => {
  const at = (d: Date) => d.toISOString()

  it('marks the days this week with a moment, once each, Monday to Sunday', () => {
    const thursday = day(3, 18)
    const r = weekRhythm(
      [
        at(new Date(2026, 11, 7, 0, 10)), // Monday, just after midnight
        at(new Date(2026, 11, 9, 8)), // Wednesday morning…
        at(new Date(2026, 11, 9, 21)), // …and evening: still one day
        at(new Date(2026, 11, 6, 23, 50)), // last Sunday: not this week
        at(new Date(2026, 11, 14, 9)), // next Monday: not this week
      ],
      thursday,
    )
    expect(r.days.map((d) => d.letter).join('')).toBe('MTWTFSS')
    expect(r.days.map((d) => d.active)).toEqual([true, false, true, false, false, false, false])
    expect(r.count).toBe(2)
    expect(r.message).toBe('Little moments on 2 days this week')
    expect(r.days.findIndex((d) => d.isToday)).toBe(3)
    expect(r.days.map((d) => d.future)).toEqual([false, false, false, false, true, true, true])
  })

  it('uses gentle wording with no streak or target', () => {
    expect(weekRhythm([], day(0)).message).toBe('A new week. Any small moment counts.')
    expect(weekRhythm([], day(5)).message).toBe('Any small moment counts, whenever it suits you.')
    expect(weekRhythm([at(day(2))], day(5)).message).toBe('Little moments on 1 day this week')
    for (const d of week) expect(weekRhythm([], d).message).not.toMatch(/streak|missed|again|behind/i)
  })

  it('starts again every Monday', () => {
    const sundayMoment = at(day(6, 9))
    expect(weekRhythm([sundayMoment], day(6, 20)).count).toBe(1)
    expect(weekRhythm([sundayMoment], new Date(2026, 11, 14, 8)).count).toBe(0)
  })
})

describe('countThisWeek', () => {
  it('counts active memories since Monday, local time', () => {
    const sunday = day(6, 20)
    expect(startOfWeek(sunday)).toEqual(new Date(2026, 11, 7))
    const at = (d: Date) => d.toISOString()
    const memories = [
      { state: 'active' as const, created_at: at(new Date(2026, 11, 7, 0, 5)) }, // Monday just after midnight
      { state: 'active' as const, created_at: at(new Date(2026, 11, 13, 19)) }, // Sunday
      { state: 'active' as const, created_at: at(new Date(2026, 11, 6, 23, 55)) }, // last Sunday
      { state: 'deleting' as const, created_at: at(new Date(2026, 11, 10)) }, // being deleted
    ]
    expect(countThisWeek(memories, sunday)).toBe(2)
  })
})
