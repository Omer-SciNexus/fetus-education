import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Button, ButtonLink, Card, Field, LoadingState, Notice, PageHeader, TextInput } from '@/components/ui'

/**
 * The password reset email links here (development sign-in only; production uses
 * Google). supabase-js exchanges the recovery code in the URL for a session
 * (detectSessionInUrl), after which the user can choose a new password.
 */
export default function ResetPasswordPage() {
  const { session, restoring } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [linkError, setLinkError] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search + window.location.hash.replace(/^#/, '&'))
    const desc = params.get('error_description') || params.get('error')
    if (desc) setLinkError(desc)
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) setError(err.message)
    else navigate('/today', { replace: true })
  }

  if (restoring) return <LoadingState label="Checking your reset link…" />

  if (linkError || !session) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-10">
        <Notice tone="error" title="This reset link did not work">
          <p>It may have expired or already been used. Request a new one from the sign-in page.</p>
          {linkError && <p className="mt-1 text-xs opacity-80">{linkError.slice(0, 200)}</p>}
        </Notice>
        <ButtonLink to="/sign-in">Back to sign in</ButtonLink>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-5 py-10">
      <PageHeader title="Choose a new password" subtitle={`For ${session.user.email ?? 'your account'}.`} />
      <Card>
        <form onSubmit={submit} className="space-y-3">
          <Field label="New password" hint="At least 6 characters.">
            {(p) => (
              <TextInput
                {...p}
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
          </Field>
          <Field label="Confirm new password">
            {(p) => (
              <TextInput
                {...p}
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            )}
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" loading={busy} full>
            Save new password
          </Button>
        </form>
      </Card>
    </div>
  )
}
