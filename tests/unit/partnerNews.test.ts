import { describe, expect, it } from 'vitest'
import { newFromPartner, newFromPartnerLabel } from '../../src/lib/partnerNews'
import type { Memory } from '../../src/types/db'

const me = 'me'
const partner = 'partner'
const seen = '2026-12-10T12:00:00Z'

function memory(id: string, over: Partial<Memory>): Pick<Memory, 'id' | 'author_id' | 'visibility' | 'state' | 'shared_at'> {
  return { id, author_id: partner, visibility: 'shared', state: 'active', shared_at: '2026-12-11T09:00:00Z', ...over }
}

describe('newFromPartner', () => {
  it('counts shared memories from the partner that arrived after the last visit', () => {
    const list = [
      memory('new', {}),
      memory('old', { shared_at: '2026-12-09T09:00:00Z' }),
      memory('exactly-then', { shared_at: seen }),
    ]
    expect([...newFromPartner(list, me, seen)]).toEqual(['new'])
  })

  it('never counts the viewer’s own memories', () => {
    expect(newFromPartner([memory('mine', { author_id: me })], me, seen).size).toBe(0)
  })

  it('ignores private, unshared and deleting memories', () => {
    const list = [
      memory('private', { visibility: 'private', shared_at: null }),
      memory('deleting', { state: 'deleting' }),
      memory('no-time', { shared_at: null }),
    ]
    expect(newFromPartner(list, me, seen).size).toBe(0)
  })

  it('uses when a memory was shared, not when it was written', () => {
    // Written weeks ago, shared after the last visit: it is new.
    expect(newFromPartner([memory('shared-late', { shared_at: '2026-12-12T08:00:00Z' })], me, seen).has('shared-late')).toBe(
      true,
    )
  })

  it('shows nothing when the last visit is unknown', () => {
    expect(newFromPartner([memory('x', {})], me, null).size).toBe(0)
    expect(newFromPartner([memory('x', {})], me, undefined).size).toBe(0)
  })

  it('words the count naturally', () => {
    expect(newFromPartnerLabel(1)).toBe('1 new memory from your partner')
    expect(newFromPartnerLabel(3)).toBe('3 new memories from your partner')
  })
})
