// Family paths: each parent chooses up to two things they would love to share with their little
// one (music, stories, languages, calm, nature, family), and Today leans towards them.
//
// WORDING RULE: a path is about what the family enjoys sharing, never about who the child will
// become. Nothing here may promise or imply an effect on a baby's development, talent or
// intelligence (pilot terms, "Not medical care"). No path is better than another.
import type { IconName } from '@/components/Icon'
import type { Category, FamilyPath, Preferences } from '@/types/db'
import { noteLink, recordPromptLink } from './prompts'

export const MAX_PATHS = 2

export interface PathInfo {
  key: FamilyPath
  /** "Music and singing" */
  label: string
  /** "music": used in "your music path". */
  short: string
  icon: IconName
  art: string
  /** One line for the chooser: what the family shares, never what the baby gains. */
  description: string
  /** Small weekly ideas, one per week in rotation. No health advice. */
  ideas: readonly string[]
  /** Where an idea leads: the songbook, a voice memory, the breathing pace or a written note. */
  action: 'songs' | 'record' | 'breathe' | 'note'
}

const list: PathInfo[] = [
  {
    key: 'music',
    label: 'Music and singing',
    short: 'music',
    icon: 'music',
    art: 'sing-a-song',
    description: 'Share the songs you love: sing, hum or play them, and keep a few favourites for after the birth too.',
    action: 'songs',
    ideas: [
      'Pick one song to be “your song” and sing or hum it once a day this week.',
      'Make a short playlist of songs that mean something to you, and play one tonight.',
      'Hum a lullaby you remember from your own childhood. Any tune is fine.',
      'Sing along to a favourite record, out loud, just for the fun of it.',
      'Tap a gentle rhythm on the table while you sing a simple nursery rhyme.',
      'Ask someone in your family which songs they sang to their babies, and learn one.',
      'Make up a short song with your little one’s nickname in it.',
      'Play a piece of calm music and simply listen for a few minutes.',
      'Sing the same goodnight song at bedtime every night this week.',
      'Record yourself singing a song you love, to keep as a voice memory.',
      'Try a song in a style you rarely sing: a folk tune, a jazz standard or an old pop song.',
      'Sway slowly around the kitchen to one song you love.',
    ],
  },
  {
    key: 'stories',
    label: 'Stories and reading',
    short: 'stories',
    icon: 'book',
    art: 'family-reading',
    description: 'Read aloud the stories, poems and books you enjoy, in your everyday voice.',
    action: 'record',
    ideas: [
      'Read one page of a book you love, slowly and in your everyday voice.',
      'Choose a children’s book you would like to share one day and read the first pages aloud.',
      'Tell the story of your day, from the moment you woke up.',
      'Read a short poem aloud twice: once to hear it, once to enjoy it.',
      'Retell a fairy tale you remember, and change the ending however you like.',
      'Read aloud from whatever you are reading now: a novel, the news or a recipe.',
      'Make up a short story about a small animal going on an adventure.',
      'Pick one favourite story and read it a few times this week.',
      'Tell the story of how you met someone you love.',
      'Visit a library or bookshop and choose one book for the shelf at home.',
      'Read a short story aloud and keep it as a voice memory.',
      'Write the first lines of a story you would like to tell them one day.',
    ],
  },
  {
    key: 'languages',
    label: 'Languages',
    short: 'languages',
    icon: 'chat',
    art: 'conversation',
    description: 'Speak, sing and read in the languages of your family, so they are part of your days together.',
    action: 'record',
    ideas: [
      'Say good morning in every language spoken in your family.',
      'Sing a song from your childhood in the language you first learned it in.',
      'Count to ten slowly in one of your family’s languages.',
      'Tell your little one about your day in your home language.',
      'Learn a few words of your partner’s language, or teach them a few of yours.',
      'Read a short rhyme or poem aloud in a family language.',
      'Name five things around you in two languages.',
      'Ask a grandparent or relative to record a greeting in their language.',
      'Learn a lullaby in a language that is part of your family’s story.',
      'Talk about a place where one of your family’s languages is spoken.',
      'Say “I love you” in every language you know.',
      'Choose a word in your home language that you love, and say why.',
    ],
  },
  {
    key: 'calm',
    label: 'Calm and mindfulness',
    short: 'calm',
    icon: 'wind',
    art: 'a-calm-place',
    description: 'Slow breaths, quiet pauses and gentle attention: a little stillness to share each day.',
    action: 'breathe',
    ideas: [
      'Take three slow breaths with a hand resting wherever feels comfortable.',
      'Sit somewhere quiet for two minutes and notice five sounds around you.',
      'Breathe in for a count of four and out for a count of six, a few times.',
      'Before sleep, name three good things about today.',
      'Make a warm drink and enjoy it slowly, with no screen nearby.',
      'Let your shoulders drop, soften your jaw and take one long breath out.',
      'Notice how your feet feel on the floor, then your hands, then your shoulders.',
      'Dim the lights for a few minutes and sit with your own thoughts.',
      'Listen to a calm piece of music with your eyes closed.',
      'Write down one worry, then one small thing that would help a little.',
      'Spend a minute looking out of a window, just noticing.',
      'Say something kind to yourself out loud, the way you would to a friend.',
    ],
  },
  {
    key: 'nature',
    label: 'Nature',
    short: 'nature',
    icon: 'leaf',
    art: 'special-place',
    description: 'Bring the outdoors in: describe walks, weather, plants and the sounds around you.',
    action: 'note',
    ideas: [
      'Take a short walk and describe out loud what you see.',
      'Open a window and describe the weather: the light, the air, the sounds.',
      'Bring home a leaf, flower or pebble and tell the story of where you found it.',
      'Listen for birds for a minute and count how many different songs you hear.',
      'Look at the sky tonight and describe the moon or the clouds.',
      'Water a plant, or sow a few seeds in a pot, and talk about what will grow.',
      'Sit in a park or garden and name every colour you can see.',
      'Describe the season you are in and what you love about it.',
      'Smell something from nature, like rain, cut grass or an orange, and describe it.',
      'Talk about a place in nature you would like to show them one day.',
      'Collect a few small things on a walk for a little nature shelf at home.',
      'Listen to rain, wind or the sea, outside or recorded, for a few quiet minutes.',
    ],
  },
  {
    key: 'family',
    label: 'Family and culture',
    short: 'family',
    icon: 'people',
    art: 'family-circle',
    description: 'Share family stories, traditions, recipes and the people who are waiting to meet them.',
    action: 'note',
    ideas: [
      'Tell your little one about someone in the family they will meet one day.',
      'Share a family tradition and why it matters to you.',
      'Cook or describe a family recipe, and say who taught it to you.',
      'Look through old photos and tell the story behind one of them.',
      'Ask an older relative what they remember about the year you were born.',
      'Talk about the places your family comes from.',
      'Write down a saying your family always uses, and what it means.',
      'Describe a celebration your family loves, and how you mark it.',
      'Ask a relative for one piece of advice to pass on to your little one.',
      'Talk about the people who are excited to meet them.',
      'Start a list of family stories you would like to pass on.',
      'Share a game you loved as a child, and who played it with you.',
    ],
  },
]

/** The six paths in display order. */
export const familyPaths: readonly PathInfo[] = list
export const pathInfo = Object.fromEntries(list.map((p) => [p.key, p])) as Record<FamilyPath, PathInfo>

export function isFamilyPath(value: unknown): value is FamilyPath {
  return list.some((p) => p.key === value)
}

/** Illustrations with no bump, baby or baby items (isGentleArt), shown while pregnancy content is paused. */
const pausedArt: Record<FamilyPath, string> = {
  music: 'evening',
  stories: 'story-garden',
  languages: 'voice-memory',
  calm: 'a-calm-place',
  nature: 'special-place',
  family: 'a-routine-to-keep',
}

/** The path's illustration, or a gentle one while pregnancy content is paused. */
export function pathArt(path: FamilyPath, paused = false): string {
  return paused ? pausedArt[path] : pathInfo[path].art
}

/** Interests chosen before family paths existed, mapped to the nearest path. */
const fromCategory: Partial<Record<Category, FamilyPath>> = {
  music: 'music',
  story: 'stories',
  calm: 'calm',
  family: 'family',
}

/**
 * A member's paths: what they chose, or, for members who chose interests before paths existed,
 * the paths those interests map to. At most MAX_PATHS, unknown values dropped.
 */
export function pathsOf(preferences: Preferences | null | undefined): FamilyPath[] {
  const chosen = preferences?.paths
  const raw: unknown[] = Array.isArray(chosen)
    ? chosen
    : (preferences?.categories ?? []).map((c) => fromCategory[c]).filter(Boolean)
  return [...new Set(raw.filter(isFamilyPath))].slice(0, MAX_PATHS)
}

/** Adds or removes a path in the chooser, never going above MAX_PATHS. */
export function togglePath(current: FamilyPath[], path: FamilyPath, on: boolean): FamilyPath[] {
  if (!on) return current.filter((p) => p !== path)
  if (current.includes(path) || current.length >= MAX_PATHS) return current
  return [...current, path]
}

/** True when the item is tagged with any of the paths. Items stay untagged until the migration runs. */
export function onPaths(item: { paths?: FamilyPath[] | null }, paths: readonly FamilyPath[]): boolean {
  return !!item.paths?.some((p) => paths.includes(p))
}

/** The path's idea for a week: the pregnancy week when known, otherwise a calendar week count. */
export function pathIdea(path: FamilyPath, week: number): string {
  const ideas = pathInfo[path].ideas
  return ideas[((Math.round(week) % ideas.length) + ideas.length) % ideas.length]
}

/** Where a path idea leads, with its button label. */
export function pathIdeaLink(path: FamilyPath, idea: string): { to: string; cta: string } {
  switch (pathInfo[path].action) {
    case 'songs':
      return { to: '/talk#songs', cta: 'See the songs' }
    case 'record':
      return { to: recordPromptLink(idea), cta: 'Record it' }
    case 'breathe':
      return { to: '/breathe', cta: 'Breathe for a minute' }
    case 'note':
      return { to: noteLink(idea), cta: 'Write about it' }
  }
}

/** "music and nature", for short sentences. */
export function pathsPhrase(paths: readonly FamilyPath[]): string {
  return paths.map((p) => pathInfo[p].short).join(' and ')
}
