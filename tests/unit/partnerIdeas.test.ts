import { describe, expect, it } from 'vitest'
import { partnerIdea, partnerIdeas } from '../../src/lib/partnerIdeas'
import { weekIndex } from '../../src/lib/recommend'

// 7 December 2026 is a Monday.
const monday = new Date(2026, 11, 7, 9)
const sunday = new Date(2026, 11, 13, 21)
const nextMonday = new Date(2026, 11, 14, 9)

// Every route the app defines that an idea may link to (src/app/router.tsx).
const routes = ['/memories', '/memories/new', '/plan', '/explore', '/breathe', '/talk']

describe('partnerIdea', () => {
  it('stays the same all week and changes on Monday', () => {
    expect(weekIndex(sunday)).toBe(weekIndex(monday))
    expect(partnerIdea(false, sunday)).toEqual(partnerIdea(false, monday))
    expect(partnerIdea(false, nextMonday)).not.toEqual(partnerIdea(false, monday))
  })

  it('goes through every idea before repeating', () => {
    const seen = new Set<string>()
    for (let w = 0; w < partnerIdeas.length; w++) {
      seen.add(partnerIdea(false, new Date(2026, 11, 7 + 7 * w, 9)).text)
    }
    expect(seen.size).toBe(partnerIdeas.length)
  })

  it('never mentions the baby while pregnancy content is paused', () => {
    for (let w = 0; w < 40; w++) {
      const idea = partnerIdea(true, new Date(2026, 11, 7 + 7 * w, 9))
      expect(idea.baby).toBe(false)
      expect(idea.text).not.toMatch(/little one|baby|hospital|birth|appointment|names/i)
    }
  })

  it('marks every idea that mentions the baby or birth', () => {
    for (const idea of partnerIdeas) {
      if (/little one|baby|hospital|birth|appointment/i.test(idea.text)) expect(idea.baby, idea.text).toBe(true)
    }
  })

  it('links only to pages that exist, always with a button label', () => {
    for (const idea of partnerIdeas.filter((i) => i.to)) {
      const path = new URL(idea.to!, 'http://x').pathname
      expect(routes, idea.to).toContain(path)
      expect(idea.cta, idea.text).toBeTruthy()
    }
  })

  it('keeps away from health advice', () => {
    for (const idea of partnerIdeas) {
      expect(idea.text).not.toMatch(/symptom|movement|kick|contraction|medic|diagnos|should feel/i)
    }
  })
})
