// Keepsake book layout: memories in chapters, like 280days' baby book.
import { pregnancyWeek } from './weeks'

export interface Chapter<T> {
  key: string
  title: string
  entries: T[]
}

const monthTitle = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

/**
 * Groups memories (oldest first) into chapters. With a due date, a memory goes under the
 * approximate pregnancy week on the day it was saved ("Around week 24"). Memories from
 * before week 4 or after the due date, and every memory while pregnancy content is paused
 * or without a due date, are grouped by month instead.
 */
export function bookChapters<T extends { created_at: string }>(
  entries: T[],
  dueDate: string | null | undefined,
  paused: boolean,
): Chapter<T>[] {
  const chapters: Chapter<T>[] = []
  for (const entry of entries) {
    const at = new Date(entry.created_at)
    const w = !paused && dueDate ? pregnancyWeek(dueDate, at) : null
    const byWeek = w !== null && !w.pastDueDate && w.week >= 4
    const key = byWeek ? `w${w.week}` : `m${at.getFullYear()}-${at.getMonth()}`
    const last = chapters[chapters.length - 1]
    if (last?.key === key) last.entries.push(entry)
    else chapters.push({ key, title: byWeek ? `Around week ${w.week}` : monthTitle(at), entries: [entry] })
  }
  return chapters
}

/** The book's title. While pregnancy content is paused it does not address the baby. */
export function bookTitle(nickname: string | null | undefined, paused: boolean): string {
  if (paused) return 'Our memories'
  const name = nickname?.trim()
  return name ? `For ${name}` : 'For our little one'
}
