import { describe, expect, it } from 'vitest'
import { isGentleArt } from '../../src/components/Artwork'
import {
  familyPaths,
  isFamilyPath,
  MAX_PATHS,
  onPaths,
  pathArt,
  pathIdea,
  pathIdeaLink,
  pathInfo,
  pathsOf,
  pathsPhrase,
  togglePath,
} from '../../src/lib/paths'

describe('family paths', () => {
  it('has the six paths, each with a description and twelve distinct ideas', () => {
    expect(familyPaths.map((p) => p.key)).toEqual(['music', 'stories', 'languages', 'calm', 'nature', 'family'])
    for (const p of familyPaths) {
      expect(p.label).toBeTruthy()
      expect(p.description.length).toBeGreaterThan(20)
      expect(p.ideas).toHaveLength(12)
      expect(new Set(p.ideas).size).toBe(12)
      expect(pathInfo[p.key]).toBe(p)
    }
  })

  // The wording rule the user agreed: a path is what the family shares, never a promise about
  // the child, and never health advice (pilot terms, "Not medical care").
  it('never promises anything about the child or gives health advice', () => {
    const promises =
      /smart|intellig|\biq\b|talent|gifted|genius|clever|brain|develop|future|success|succeed|boost|improve|advantage|head start|better baby|learn faster/i
    const health = /symptom|medic|diagnos|supplement|vitamin|diet|weight|exercise|doctor|midwife|treatment/i
    for (const p of familyPaths) {
      for (const text of [p.label, p.description, ...p.ideas]) {
        expect(text, `${p.key}: ${text}`).not.toMatch(promises)
        expect(text, `${p.key}: ${text}`).not.toMatch(health)
      }
    }
  })

  it('recognises path names only', () => {
    expect(isFamilyPath('music')).toBe(true)
    expect(isFamilyPath('maths')).toBe(false)
    expect(isFamilyPath('toString')).toBe(false)
    expect(isFamilyPath(undefined)).toBe(false)
  })
})

describe('pathArt', () => {
  it('uses each path’s own illustration', () => {
    for (const p of familyPaths) expect(pathArt(p.key)).toBe(p.art)
  })

  it('only shows bump- and baby-free illustrations while paused', () => {
    for (const p of familyPaths) expect(isGentleArt(pathArt(p.key, true)), p.key).toBe(true)
  })
})

describe('pathsOf', () => {
  it('returns the chosen paths', () => {
    expect(pathsOf({ paths: ['nature', 'music'] })).toEqual(['nature', 'music'])
  })

  it('keeps an explicit "none" instead of falling back to old interests', () => {
    expect(pathsOf({ paths: [], categories: ['music'] })).toEqual([])
  })

  it('maps interests chosen before paths existed', () => {
    expect(pathsOf({ categories: ['story', 'voice'] })).toEqual(['stories'])
    expect(pathsOf({ categories: ['calm', 'family', 'music'] })).toEqual(['calm', 'family'])
    expect(pathsOf({ categories: ['voice', 'learn', 'reflect'] })).toEqual([])
  })

  it('drops unknown and repeated values and caps at two', () => {
    expect(MAX_PATHS).toBe(2)
    const stored = { paths: ['maths', 'music', 'music', 'calm', 'nature'] } as unknown as Parameters<typeof pathsOf>[0]
    expect(pathsOf(stored)).toEqual(['music', 'calm'])
  })

  it('copes with missing preferences', () => {
    expect(pathsOf(undefined)).toEqual([])
    expect(pathsOf(null)).toEqual([])
    expect(pathsOf({})).toEqual([])
  })
})

describe('togglePath', () => {
  it('adds and removes paths', () => {
    expect(togglePath([], 'music', true)).toEqual(['music'])
    expect(togglePath(['music', 'calm'], 'music', false)).toEqual(['calm'])
  })

  it('never goes above two or repeats a path', () => {
    expect(togglePath(['music', 'calm'], 'nature', true)).toEqual(['music', 'calm'])
    expect(togglePath(['music'], 'music', true)).toEqual(['music'])
  })
})

describe('onPaths', () => {
  it('matches items tagged with any of the paths', () => {
    expect(onPaths({ paths: ['music', 'languages'] }, ['languages'])).toBe(true)
    expect(onPaths({ paths: ['calm'] }, ['music', 'nature'])).toBe(false)
    expect(onPaths({ paths: [] }, ['music'])).toBe(false)
  })

  it('treats items without tags as on no path', () => {
    expect(onPaths({}, ['music'])).toBe(false)
    expect(onPaths({ paths: null }, ['music'])).toBe(false)
  })
})

describe('pathIdea', () => {
  it('follows the week and wraps around the twelve ideas', () => {
    const ideas = pathInfo.nature.ideas
    expect(pathIdea('nature', 4)).toBe(ideas[4])
    expect(pathIdea('nature', 16)).toBe(ideas[4])
    expect(pathIdea('nature', 40)).toBe(ideas[4])
    expect(pathIdea('nature', 23)).toBe(ideas[11])
  })

  it('is safe for any number', () => {
    expect(pathInfo.music.ideas).toContain(pathIdea('music', -5))
    expect(pathInfo.music.ideas).toContain(pathIdea('music', 2958.4))
  })
})

describe('pathIdeaLink', () => {
  it('sends each path to a fitting place', () => {
    expect(pathIdeaLink('music', 'x')).toEqual({ to: '/talk#songs', cta: 'See the songs' })
    expect(pathIdeaLink('calm', 'x')).toEqual({ to: '/breathe', cta: 'Breathe for a minute' })
  })

  it('carries the idea into a voice memory or a note', () => {
    const idea = pathInfo.languages.ideas[0]
    const record = pathIdeaLink('languages', idea)
    expect(record.cta).toBe('Record it')
    expect(record.to).toContain('/memories/new?kind=voice')
    expect(new URL(record.to, 'http://x').searchParams.get('prompt')).toBe(idea)

    const note = pathIdeaLink('family', 'Share a family tradition & why')
    expect(note.cta).toBe('Write about it')
    expect(new URL(note.to, 'http://x').searchParams.get('prompt')).toBe('Share a family tradition & why')
  })
})

describe('pathsPhrase', () => {
  it('names the paths in a short sentence', () => {
    expect(pathsPhrase(['music', 'nature'])).toBe('music and nature')
    expect(pathsPhrase(['stories'])).toBe('stories')
  })
})
