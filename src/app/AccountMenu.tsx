import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/lib/auth'
import { cx } from '@/components/ui'
import { Icon, type IconName } from '@/components/Icon'

const links: { to: string; label: string; icon: IconName }[] = [
  { to: '/settings', label: 'Your space', icon: 'user' },
  { to: '/settings/preferences', label: 'Preferences', icon: 'leaf' },
  { to: '/family', label: 'Family & sharing', icon: 'people' },
  { to: '/settings/privacy', label: 'Privacy & your data', icon: 'shield' },
  { to: '/help', label: 'Help & support', icon: 'help' },
]

/**
 * The account button (sidebar on large screens, avatar on phones) and the menu it opens:
 * who is signed in, quick links and Sign out. Follows the menu button pattern: Escape or a
 * click outside closes it, arrow keys move between items, and focus returns to the button.
 */
export function AccountMenu({ variant }: { variant: 'sidebar' | 'header' }) {
  const { ctx, session, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  const name = ctx?.profile.display_name || 'You'
  const email = session?.user.email
  const initial = name.charAt(0).toUpperCase()

  // Close after navigating, and on any click outside.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    root.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    const items = [...(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const go = (i: number) => items[(i + items.length) % items.length]?.focus()
    if (e.key === 'ArrowDown') go(at + 1)
    else if (e.key === 'ArrowUp') go(at - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(items.length - 1)
    else if (e.key === 'Tab') setOpen(false)
    else return
    if (e.key !== 'Tab') e.preventDefault()
  }

  const doSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div ref={root} className={cx('account', `account-${variant}`)} onKeyDown={open ? onKeyDown : undefined}>
      <button
        ref={button}
        type="button"
        className={variant === 'sidebar' ? 'sidebar-user' : 'avatar'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={variant === 'header' ? `Account menu for ${name}` : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        {variant === 'sidebar' ? (
          <>
            <span className="avatar">{initial}</span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate">{name}</span>
              <small>Account</small>
            </span>
            <Icon name="chevron" size={16} className="account-chevron" />
          </>
        ) : (
          initial
        )}
      </button>

      {open && (
        <div className="account-menu">
          <p className="account-who">
            <span className="avatar">{initial}</span>
            <span className="min-w-0">
              <strong className="block truncate">{name}</strong>
              {email && <small className="block truncate">{email}</small>}
            </span>
          </p>
          <div id={menuId} role="menu" aria-label="Account">
            {links.map((l) => (
              <Link key={l.to} to={l.to} role="menuitem" className="account-item" onClick={() => setOpen(false)}>
                <Icon name={l.icon} size={18} />
                {l.label}
              </Link>
            ))}
            <hr role="separator" />
            <button
              type="button"
              role="menuitem"
              className="account-item"
              disabled={signingOut}
              onClick={() => void doSignOut()}
            >
              <Icon name="logout" size={18} />
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
