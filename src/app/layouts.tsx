import { Link, NavLink, Outlet, isRouteErrorResponse, useLocation, useRouteError } from 'react-router'
import { useAuth } from '@/lib/auth'
import { useMemories } from '@/lib/queries'
import { newFromPartner, newFromPartnerLabel } from '@/lib/partnerNews'
import { ButtonLink, Logo, Notice, cx } from '@/components/ui'
import { Icon, type IconName } from '@/components/Icon'

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2"
    >
      Skip to content
    </a>
  )
}

function Footer() {
  return (
    <footer className="public-footer">
      <div className="footer-top">
        <Logo />
        <nav aria-label="Footer">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Pilot terms</Link>
          <Link to="/help">Help & support</Link>
        </nav>
      </div>
      <p>
        Little Bloom is a bonding and memory app. It does not provide medical advice, diagnosis or monitoring.
        If you are worried about your health or your baby, contact your care provider or emergency services.
      </p>
    </footer>
  )
}

export function PublicLayout() {
  const { session } = useAuth()
  // On the samples page "Get started" would link to itself and seem to do nothing, so it
  // offers the next step instead: creating an account (sign-in creates one).
  const onSamples = useLocation().pathname.startsWith('/sample')
  return (
    <div className="public-shell">
      <SkipLink />
      <header className="public-header">
        <Link to="/" aria-label="Little Bloom home">
          <Logo />
        </Link>
        <nav className="public-links" aria-label="Discover">
          <Link to="/#how-it-works">Our approach</Link>
          <Link to="/sample">Activities</Link>
          <Link to="/#memories">Memories</Link>
        </nav>
        <div className="public-actions">
          {session ? (
            <ButtonLink to="/today">
              Open app <Icon name="arrow" size={16} />
            </ButtonLink>
          ) : (
            <>
              <Link to="/sign-in">Sign in</Link>
              <ButtonLink to={onSamples ? '/sign-in' : '/sample'} className="header-try">
                {onSamples ? 'Create account' : 'Get started'} <Icon name="arrow" size={16} />
              </ButtonLink>
            </>
          )}
        </div>
      </header>
      <main id="main" className="public-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

// Toolkit screens sit under "You", so that tab stays highlighted on them.
const youPaths = ['/weeks', '/talk', '/breathe', '/plan']

const nav: { to: string; label: string; icon: IconName }[] = [
  { to: '/today', label: 'Today', icon: 'home' },
  { to: '/explore', label: 'Explore', icon: 'compass' },
  { to: '/memories', label: 'Memories', icon: 'image' },
  { to: '/settings', label: 'You', icon: 'user' },
]

/** The count after "Memories" in the navigation: shared memories from the partner not yet seen. */
function NewBadge({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="nav-badge">
      <span aria-hidden>{count > 9 ? '9+' : count}</span>
      {/* The badge is its own box, so browsers put a space before it: "Memories (1 new …)". */}
      <span className="sr-only">({newFromPartnerLabel(count)})</span>
    </span>
  )
}

export function AppLayout() {
  const { ctx } = useAuth()
  const memories = useMemories()
  const news =
    ctx && memories.data ? newFromPartner(memories.data, ctx.user_id, ctx.profile.memories_seen_at).size : 0
  const badgeFor = (to: string) => (to === '/memories' ? <NewBadge count={news} /> : null)
  const isAdmin = !!ctx?.roles.length
  const name = ctx?.profile.display_name || 'You'
  const { pathname } = useLocation()
  const inYou = youPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const active = (to: string, isActive: boolean) => isActive || (to === '/settings' && inYou)
  return (
    <div className="app-shell">
      <SkipLink />
      <aside className="app-sidebar">
        <Link to="/today" aria-label="Little Bloom today">
          <Logo tone="light" />
        </Link>
        <nav aria-label="Main">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cx('side-link', active(n.to, isActive) && 'active')}>
              <Icon name={n.icon} size={22} />
              {n.label}
              {badgeFor(n.to)}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => cx('side-link', isActive && 'active')}>
              <Icon name="grid" size={22} />
              Content studio
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/help" className="side-link">
            <Icon name="help" size={22} />
            Help & support
          </Link>
          <Link to="/settings" className="sidebar-user">
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <span>
              {name}
              <small>Your space</small>
            </span>
          </Link>
        </div>
      </aside>
      <div className="app-workspace">
        <header className="mobile-header">
          <Link to="/today" aria-label="Little Bloom today">
            <Logo />
          </Link>
          <Link to="/settings" aria-label="Your space" className="avatar">
            {name.charAt(0).toUpperCase()}
          </Link>
        </header>
        <main id="main" className="app-main">
          {ctx?.profile.content_paused && (
            <div className="mb-6">
              <Notice tone="info">
                Pregnancy content is paused. Your memories are still here.{' '}
                <Link className="underline" to="/settings">
                  Change in Your space
                </Link>
              </Notice>
            </div>
          )}
          <Outlet />
        </main>
      </div>
      <nav aria-label="Main" className="mobile-nav">
        <ul>
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} className={({ isActive }) => (active(n.to, isActive) ? 'active' : '')}>
                <Icon name={n.icon} />
                {n.label}
                {badgeFor(n.to)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <Logo />
      <h1 className="mt-8 text-2xl font-bold">{notFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="mt-2 text-ink-soft">
        {notFound
          ? 'This page does not exist.'
          : 'Please reload the page. If the problem continues, contact support.'}
      </p>
      <div className="mt-6">
        <ButtonLink to="/">Go home</ButtonLink>
      </div>
    </main>
  )
}
