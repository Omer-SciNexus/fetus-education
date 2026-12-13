// Weekly ideas for the invited partner (Babytree's "dad edition", 280days' partner cards;
// docs/research/prenatal-platforms.md §3). Everyday kindness and small ways to join in.
// No health advice and no claims about the baby. Talking to the baby is left out on purpose:
// Today's "little conversation" card already offers that every day.
import { weekIndex } from './recommend'

export interface PartnerIdea {
  text: string
  /** Optional link into the app, with its button label. */
  to?: string
  cta?: string
  /** Mentions the baby or birth: skipped while pregnancy content is paused. */
  baby: boolean
}

export const partnerIdeas: PartnerIdea[] = [
  { text: 'Ask how they are feeling today, and just listen. There is nothing to fix.', baby: false },
  { text: 'Record a short hello to your little one in your own voice.', to: '/memories/new?kind=voice&title=A%20hello%20from%20me', cta: 'Record it', baby: true },
  { text: 'Take over one everyday job this week without being asked.', baby: false },
  { text: 'Add one thing to the hospital bag list.', to: '/plan?list=bag', cta: 'Open the bag list', baby: true },
  { text: 'Plan a slow walk together, with nowhere in particular to go.', baby: false },
  { text: 'Read a story aloud tonight, at whatever pace feels right.', to: '/explore?f=stories', cta: 'Choose a story', baby: false },
  { text: 'Write down a question you would like to ask at the next appointment.', to: '/plan?list=questions', cta: 'Add a question', baby: true },
  { text: 'Ask what would make this week a little easier, and do one thing from the answer.', baby: false },
  { text: 'Try two minutes of slow breathing side by side.', to: '/breathe', cta: 'Breathe together', baby: false },
  { text: 'Heart a name you like on the baby names list.', to: '/plan?list=names', cta: 'See the names', baby: true },
  { text: 'Cook or order a favourite meal and eat it somewhere comfortable.', baby: false },
  { text: 'Look back through your shared memories together.', to: '/memories', cta: 'Open memories', baby: false },
  { text: 'Save a short note about how you are feeling, just for you.', to: '/memories/new', cta: 'Write a note', baby: false },
  { text: 'Sing a song you both know, even if neither of you can sing.', to: '/talk#songs', cta: 'See the words', baby: true },
  { text: 'Send a message in the middle of the day, just to say you are thinking of them.', baby: false },
]

/** This week's idea: the same all week, a new one each Monday. */
export function partnerIdea(paused: boolean, now: Date = new Date()): PartnerIdea {
  const pool = paused ? partnerIdeas.filter((i) => !i.baby) : partnerIdeas
  return pool[weekIndex(now) % pool.length]
}
