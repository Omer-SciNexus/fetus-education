import { describe, expect, it } from 'vitest'
import { bookChapters, bookTitle } from '../../src/lib/keepsake'

// Due 1 March 2027, so 1 December 2026 is about 27 weeks.
const due = '2027-03-01'
const at = (y: number, m: number, d: number, h = 12) => ({ id: `${y}-${m}-${d}-${h}`, created_at: new Date(y, m - 1, d, h).toISOString() })

describe('bookChapters', () => {
  it('groups memories by approximate pregnancy week when a due date is known', () => {
    const chapters = bookChapters([at(2026, 12, 1, 9), at(2026, 12, 1, 20), at(2026, 12, 9), at(2026, 12, 10)], due, false)
    expect(chapters.map((c) => c.title)).toEqual(['Around week 27', 'Around week 28'])
    expect(chapters.map((c) => c.entries.length)).toEqual([2, 2])
  })

  it('uses months without a due date, and while pregnancy content is paused', () => {
    const entries = [at(2026, 11, 28), at(2026, 12, 2), at(2026, 12, 20)]
    expect(bookChapters(entries, null, false).map((c) => c.title)).toEqual(['November 2026', 'December 2026'])
    const paused = bookChapters(entries, due, true)
    expect(paused.map((c) => c.title)).toEqual(['November 2026', 'December 2026'])
    expect(paused.some((c) => /week/i.test(c.title))).toBe(false)
  })

  it('uses months before week 4 and after the due date', () => {
    const chapters = bookChapters([at(2026, 6, 1), at(2026, 12, 1), at(2027, 3, 10)], due, false)
    expect(chapters.map((c) => c.title)).toEqual(['June 2026', 'Around week 27', 'March 2027'])
  })

  it('keeps every memory exactly once, in order', () => {
    const entries = [at(2026, 9, 5), at(2026, 10, 1), at(2026, 12, 1), at(2027, 1, 15), at(2027, 4, 1)]
    const flat = bookChapters(entries, due, false).flatMap((c) => c.entries)
    expect(flat).toEqual(entries)
    expect(bookChapters([], due, false)).toEqual([])
  })
})

describe('bookTitle', () => {
  it('addresses the little one by nickname, or gently without one', () => {
    expect(bookTitle('Peanut', false)).toBe('For Peanut')
    expect(bookTitle('  ', false)).toBe('For our little one')
    expect(bookTitle(null, false)).toBe('For our little one')
  })

  it('does not address the baby while pregnancy content is paused', () => {
    expect(bookTitle('Peanut', true)).toBe('Our memories')
    expect(bookTitle(null, true)).toBe('Our memories')
  })
})
