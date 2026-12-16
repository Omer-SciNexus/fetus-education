// Email sign-in with a one-time code (Supabase email OTP). A code typed into the app, rather
// than a link, keeps the sign-in inside the app installed on a phone's home screen: a link in
// the email would open the browser and sign the person in there instead.

/** Seconds before another code may be requested (Supabase's default email frequency). */
export const RESEND_SECONDS = 60

export function normaliseEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/** Supabase codes are 6 digits by default (configurable up to 10). Spaces are ignored. */
export function cleanCode(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10)
}

export function isCode(value: string): boolean {
  return /^\d{6,10}$/.test(value)
}

/** Plain messages for the errors Supabase Auth returns while sending or checking a code. */
export function emailCodeError(error: unknown, step: 'send' | 'verify'): string {
  const e = (error ?? {}) as { message?: string; status?: number; code?: string }
  const msg = `${e.code ?? ''} ${e.message ?? ''}`.toLowerCase()
  if (e.status === 429 || /rate limit|only request this after|over_email_send_rate_limit/.test(msg))
    return 'Please wait a minute before asking for another code.'
  if (/otp_expired|expired|invalid/.test(msg) && step === 'verify')
    return 'That code is wrong or has expired. Check the newest email, or send a new code.'
  if (/signups? not allowed|email_provider_disabled|provider is not enabled|logins are disabled/.test(msg))
    return 'Email sign-in isn’t available right now. Please continue with Google.'
  if (/error sending|smtp|unexpected_failure/.test(msg))
    return 'We couldn’t send the email just now. Please try again in a few minutes.'
  if (/failed to fetch|networkerror|load failed|network request failed|fetch failed/.test(msg))
    return 'No connection. Check your internet and try again.'
  return step === 'send'
    ? 'We couldn’t send a code. Please check the address and try again.'
    : 'We couldn’t check that code. Please try again.'
}
