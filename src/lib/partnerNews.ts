import type { Memory } from '@/types/db'

/**
 * Shared memories from the other family member that arrived since `seenAt` (when the viewer
 * last opened Memories). Uses the time a memory was *shared*, so a note written privately
 * last month and shared today still counts as new today.
 */
export function newFromPartner(
  memories: Pick<Memory, 'id' | 'author_id' | 'visibility' | 'state' | 'shared_at'>[],
  userId: string,
  seenAt: string | null | undefined,
): Set<string> {
  const since = seenAt ? new Date(seenAt).getTime() : Number.POSITIVE_INFINITY
  return new Set(
    memories
      .filter(
        (m) =>
          m.author_id !== userId &&
          m.visibility === 'shared' &&
          m.state === 'active' &&
          m.shared_at !== null &&
          new Date(m.shared_at).getTime() > since,
      )
      .map((m) => m.id),
  )
}

export function newFromPartnerLabel(count: number): string {
  return count === 1 ? '1 new memory from your partner' : `${count} new memories from your partner`
}
