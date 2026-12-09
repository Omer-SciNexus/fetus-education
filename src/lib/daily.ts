// "Today's moment": one suggestion on Today that changes with the day of the week, so the
// screen is different every day even before the next program activity is done.
// Built only from published content and the toolkit lists: no new health text, no AI.
import type { Memory, PublishedItem } from '@/types/db'
import { contentArt, isGentleArt } from '@/components/Artwork'
import { dailyInsight, weekIndex } from './recommend'
import { FIRST_WEEK, weekInfo, type PregnancyWeek } from './weeks'
import { gentleNotePrompts, lullabies, notePrompts } from './prompts'

export type MomentKind = 'week' | 'story' | 'learn' | 'calm' | 'together' | 'sing' | 'note' | 'lookback'

export interface DailyMoment {
  kind: MomentKind
  /** e.g. "Tuesday · A story to read aloud" */
  eyebrow: string
  title: string
  text: string
  to: string
  cta: string
  art: string
  /** Shows the "Placeholder" badge: the text is awaiting clinical review. */
  placeholder: boolean
}

export interface DailyMomentInput {
  items: PublishedItem[]
  completed: ReadonlySet<string>
  /** Null without a due date, for partners who can't see pregnancy details, or while paused. */
  week: PregnancyWeek | null
  paused: boolean
  /** The family uses Little Bloom together (preferences.use_mode === 'shared'). */
  together: boolean
  /** Memories saved since Monday, or null while they are still loading. */
  memoriesThisWeek: number | null
  /** "your little one", or the bump nickname. */
  littleOne: string
}

/** Monday first, matching the "This week" row on Explore. */
const schedule: MomentKind[] = ['week', 'story', 'learn', 'calm', 'together', 'note', 'lookback']

/** What to show instead when a day's moment has nothing suitable. "note" always works. */
const fallbacks: Record<MomentKind, MomentKind[]> = {
  week: ['learn', 'note'],
  story: ['note'],
  learn: ['calm', 'note'],
  calm: ['note'],
  together: ['sing', 'calm', 'note'],
  sing: ['calm', 'note'],
  note: [],
  lookback: ['note'],
}

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** 0 = Monday … 6 = Sunday, in local time. */
export function weekday(now: Date = new Date()): number {
  return (now.getDay() + 6) % 7
}

/** Local midnight on the Monday that starts the current week. */
export function startOfWeek(now: Date = new Date()): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  start.setDate(start.getDate() - weekday(now))
  return start
}

/** Active memories the viewer can see that were saved since Monday. */
export function countThisWeek(memories: Pick<Memory, 'state' | 'created_at'>[], now: Date = new Date()): number {
  const since = startOfWeek(now).getTime()
  return memories.filter((m) => m.state === 'active' && new Date(m.created_at).getTime() >= since).length
}

export interface RhythmDay {
  /** "M", "T", … for the dot label. */
  letter: string
  name: string
  /** At least one small moment on this day. */
  active: boolean
  isToday: boolean
  future: boolean
}

export interface WeekRhythm {
  days: RhythmDay[]
  /** Days this week with at least one moment. Never a streak: missing a day costs nothing. */
  count: number
  message: string
}

/**
 * Which days this week (Monday to Sunday, local time) had a small moment: an activity marked
 * done or a memory saved. Resets every Monday; there is no streak to break.
 */
export function weekRhythm(timestamps: string[], now: Date = new Date()): WeekRhythm {
  const start = startOfWeek(now)
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  const active = new Set<number>()
  for (const ts of timestamps) {
    const at = new Date(ts)
    if (at >= start && at < end) active.add(weekday(at))
  }
  const today = weekday(now)
  const days = dayNames.map((name, i) => ({
    letter: name[0],
    name,
    active: active.has(i),
    isToday: i === today,
    future: i > today,
  }))
  const count = active.size
  return { days, count, message: rhythmMessage(count, today) }
}

function rhythmMessage(count: number, today: number): string {
  if (count === 0) {
    return today === 0 ? 'A new week. Any small moment counts.' : 'Any small moment counts, whenever it suits you.'
  }
  return `Little moments on ${count} ${count === 1 ? 'day' : 'days'} this week`
}

function dayNumber(now: Date) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000)
}

/** A stable pick for this week, preferring things not yet explored. */
function pickFresh(list: PublishedItem[], completed: ReadonlySet<string>, now: Date): PublishedItem | null {
  if (!list.length) return null
  const sorted = [...list].sort((a, b) => a.slug.localeCompare(b.slug))
  const fresh = sorted.filter((i) => !completed.has(i.id))
  const pool = fresh.length ? fresh : sorted
  return pool[weekIndex(now) % pool.length]
}

const linkFor = (item: PublishedItem) =>
  item.kind === 'education' ? `/learn/${item.slug}` : `/activities/${item.slug}`

export function noteLink(prompt: string) {
  return `/memories/new?title=${encodeURIComponent('A little note')}&prompt=${encodeURIComponent(prompt)}`
}

type Draft = Omit<DailyMoment, 'eyebrow' | 'kind'> & { label: string }

function build(kind: MomentKind, input: DailyMomentInput, now: Date): Draft | null {
  const { items, completed, paused } = input
  // Health-related items never appear here: this card is for small, everyday moments.
  const everyday = items.filter((i) => !i.version.health_related)

  switch (kind) {
    case 'week': {
      const w = input.week
      if (paused || !w || w.pastDueDate || w.week < FIRST_WEEK) return null
      // The week strip above already links "Around week N"; this card leads with the idea.
      return {
        label: `An idea for week ${w.week}`,
        title: weekInfo(w.week).idea,
        text: 'One small thing to try this week, if it suits you.',
        to: '/weeks',
        cta: 'See this week',
        art: 'home-connect',
        placeholder: false,
      }
    }
    case 'story': {
      const item = pickFresh(
        everyday.filter((i) => i.kind === 'story'),
        completed,
        now,
      )
      if (!item) return null
      return {
        label: 'A story to read aloud',
        title: item.version.title,
        text: item.version.summary,
        to: linkFor(item),
        cta: 'Read it',
        art: contentArt(item, paused),
        placeholder: item.version.is_placeholder,
      }
    }
    case 'learn': {
      if (paused) return null
      const item = dailyInsight(items, now)
      if (!item) return null
      return {
        label: 'Something to read',
        title: item.version.title,
        text: item.version.summary,
        to: linkFor(item),
        cta: 'Read more',
        art: contentArt(item),
        placeholder: item.version.is_placeholder,
      }
    }
    case 'calm': {
      const item = pickFresh(
        everyday.filter((i) => i.category === 'calm' && (i.kind === 'audio' || i.kind === 'activity')),
        completed,
        now,
      )
      if (!item) {
        return {
          label: 'A quiet moment',
          title: 'Breathe for a minute',
          text: 'A slow, steady rhythm to follow, just for you.',
          to: '/breathe',
          cta: 'Start',
          art: 'a-calm-place',
          placeholder: false,
        }
      }
      return {
        label: 'A quiet moment',
        title: item.version.title,
        text: item.version.summary,
        to: linkFor(item),
        cta: 'Take a moment',
        art: contentArt(item, paused),
        placeholder: item.version.is_placeholder,
      }
    }
    case 'together': {
      // Together activities talk to the baby, so they wait while pregnancy content is paused.
      if (!input.together || paused) return null
      const item = pickFresh(
        everyday.filter((i) => i.kind === 'activity' && i.version.together_steps.trim()),
        completed,
        now,
      )
      if (!item) return null
      return {
        label: 'Something to do together',
        title: item.version.title,
        text: item.version.summary,
        to: linkFor(item),
        cta: 'Try it together',
        art: contentArt(item),
        placeholder: item.version.is_placeholder,
      }
    }
    case 'sing': {
      if (paused || !lullabies.length) return null
      const song = lullabies[weekIndex(now) % lullabies.length]
      return {
        label: 'A song to sing',
        title: song.title,
        text: `Sing it to ${input.littleOne} in your everyday voice. Any tune is fine.`,
        to: '/talk#songs',
        cta: 'See the words',
        art: 'sing-a-song',
        placeholder: false,
      }
    }
    case 'note': {
      const prompts = paused ? gentleNotePrompts : notePrompts
      const prompt = prompts[dayNumber(now) % prompts.length]
      return {
        label: 'A memory to keep',
        title: 'A little note',
        text: prompt,
        to: noteLink(prompt),
        cta: 'Write it',
        // Not "journal": Today's "A family story" tile already shows it while paused.
        art: paused ? 'botanical' : 'memory-note-1',
        placeholder: false,
      }
    }
    case 'lookback': {
      const n = input.memoriesThisWeek
      if (n === null) return null
      // Not "today-saved": the "Your saved moments" tile beside it already uses that.
      const art = paused ? 'memories-without-pressure' : 'keepsakes'
      if (n === 0) {
        const prompt = (paused ? gentleNotePrompts : notePrompts)[0]
        return {
          label: 'Looking back',
          title: 'A quiet week',
          text: 'Nothing saved this week, and that’s fine. If you like, write one line about it.',
          to: noteLink(prompt),
          cta: 'Write a line',
          art,
          placeholder: false,
        }
      }
      return {
        label: 'Looking back',
        title: `${n} ${n === 1 ? 'memory' : 'memories'} saved this week`,
        text: 'Take a minute to look back over them, or add one more.',
        to: '/memories',
        cta: 'Look back',
        art,
        placeholder: false,
      }
    }
  }
}

/** Today's moment. Stable for the whole local day; different on each day of the week. */
export function dailyMoment(input: DailyMomentInput, now: Date = new Date()): DailyMoment {
  const planned = schedule[weekday(now)]
  for (const kind of [planned, ...fallbacks[planned]]) {
    const draft = build(kind, input, now)
    if (!draft) continue
    const { label, ...rest } = draft
    return {
      ...rest,
      kind,
      eyebrow: `${dayNames[weekday(now)]} · ${label}`,
      // Belt and braces: while paused, only bump- and baby-free illustrations.
      art: input.paused && !isGentleArt(draft.art) ? 'journal' : draft.art,
    }
  }
  // Unreachable: "note" always builds. Kept so the return type stays total.
  throw new Error('no daily moment')
}
