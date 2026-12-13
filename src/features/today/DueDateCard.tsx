import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui'
import { Icon } from '@/components/Icon'

export function letterLink(who: string) {
  const prompt = `Write to ${who}: about this time, how you feel, or anything you want them to know one day.`
  return `/memories/new?title=${encodeURIComponent(`A letter to ${who}`)}&prompt=${encodeURIComponent(prompt)}`
}

/**
 * Shown on Today from the estimated due date onwards, in place of the week strip. It must
 * read well whether the baby has arrived, is still on the way, or has died: no
 * congratulations, no countdown, and a quiet way to step back.
 */
export function DueDateCard({ who }: { who: string }) {
  return (
    <section className="due-card" aria-labelledby="due-card-title">
      <p className="eyebrow">Around your due date</p>
      <h2 id="due-card-title">However things are going, this is still your space.</h2>
      <p>
        Some families write a letter, some finish their keepsake book, and some take a break for a while. All of these
        are fine, and so is doing nothing at all.
      </p>
      <div className="due-card-actions">
        <ButtonLink to={letterLink(who)} variant="secondary">
          <Icon name="heart" size={16} /> Write a letter to {who}
        </ButtonLink>
        <ButtonLink to="/memories/book" variant="secondary">
          <Icon name="printer" size={16} /> Keepsake book
        </ButtonLink>
      </div>
      <p className="due-card-break">
        Need a break?{' '}
        <Link to="/settings" className="underline">
          Pause pregnancy content in Your space
        </Link>
        . Your memories stay as they are.
      </p>
    </section>
  )
}
