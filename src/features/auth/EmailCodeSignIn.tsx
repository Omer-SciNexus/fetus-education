import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '@/lib/supabase'
import { RESEND_SECONDS, cleanCode, emailCodeError, isCode, isEmail, normaliseEmail } from '@/lib/emailCode'
import { Button, Card, Field, Notice, TextInput } from '@/components/ui'

/**
 * Sign in (or sign up) with a code sent by email. Two steps: the address, then the code.
 * New addresses get an account automatically, as with Google. `onSignedIn` runs after a
 * successful check; the session itself arrives through the auth listener.
 */
export function EmailCodeSignIn({ onSignedIn }: { onSignedIn?: () => void }) {
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [waitUntil, setWaitUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  const secondsLeft = Math.max(0, Math.ceil((waitUntil - now) / 1000))
  useEffect(() => {
    if (!secondsLeft) return
    const t = window.setTimeout(() => setNow(Date.now()), 1000)
    return () => window.clearTimeout(t)
  }, [secondsLeft, now])

  const send = async () => {
    const address = normaliseEmail(email)
    if (!isEmail(address)) {
      setError('Please enter a full email address, like name@example.com.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setBusy(false)
    if (err) {
      setError(emailCodeError(err, 'send'))
      return
    }
    setEmail(address)
    setCode('')
    setStep('code')
    setWaitUntil(Date.now() + RESEND_SECONDS * 1000)
    setNow(Date.now())
  }

  const verify = async (e: FormEvent) => {
    e.preventDefault()
    if (!isCode(code)) {
      setError('Enter the 6-digit code from the email.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' })
    setBusy(false)
    if (err) setError(emailCodeError(err, 'verify'))
    else onSignedIn?.()
  }

  return (
    <Card className="email-code space-y-4">
      {step === 'email' ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <Field label="Email address" hint="We’ll email you a 6-digit code. No password needed.">
            {(p) => (
              <TextInput
                {...p}
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
          </Field>
          <Button type="submit" full variant="secondary" loading={busy} className="border-ink/20">
            Email me a code
          </Button>
        </form>
      ) : (
        <form className="space-y-3" onSubmit={verify}>
          <p className="text-sm" role="status">
            We sent a code to <strong>{email}</strong>. It can take a minute to arrive; check your spam
            folder too.
          </p>
          <Field label="Sign-in code">
            {(p) => (
              <TextInput
                {...p}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={10}
                required
                autoFocus
                className="tracking-[0.3em]"
                value={code}
                onChange={(e) => setCode(cleanCode(e.target.value))}
              />
            )}
          </Field>
          <Button type="submit" full loading={busy}>
            Sign in
          </Button>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <button
              type="button"
              className="font-semibold text-ink-soft underline disabled:no-underline disabled:opacity-60"
              disabled={busy || secondsLeft > 0}
              onClick={() => void send()}
            >
              {secondsLeft > 0 ? `Send a new code in ${secondsLeft}s` : 'Send a new code'}
            </button>
            <button
              type="button"
              className="font-semibold text-ink-soft underline"
              disabled={busy}
              onClick={() => {
                setStep('email')
                setError(null)
              }}
            >
              Use a different email
            </button>
          </div>
        </form>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </Card>
  )
}
