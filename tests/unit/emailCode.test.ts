import { describe, expect, it } from 'vitest'
import { cleanCode, emailCodeError, isCode, isEmail, normaliseEmail } from '../../src/lib/emailCode'

describe('email sign-in code', () => {
  it('accepts addresses in any case and with stray spaces', () => {
    expect(normaliseEmail('  Sam@Example.COM ')).toBe('sam@example.com')
    expect(isEmail('sam@example.com')).toBe(true)
    for (const bad of ['', 'sam', 'sam@', 'sam@example', 'sam @example.com']) expect(isEmail(bad), bad).toBe(false)
  })

  it('keeps only digits, so pasted codes with spaces work', () => {
    expect(cleanCode(' 123 456 ')).toBe('123456')
    expect(cleanCode('12-34-56')).toBe('123456')
    expect(cleanCode('12345678901234')).toBe('1234567890')
    expect(isCode('123456')).toBe(true)
    expect(isCode('12345')).toBe(false)
  })

  it('explains the errors people can actually fix', () => {
    expect(emailCodeError({ status: 429, message: 'email rate limit exceeded' }, 'send')).toMatch(/wait a minute/)
    expect(emailCodeError({ message: 'For security purposes, you can only request this after 42 seconds.' }, 'send')).toMatch(/wait a minute/)
    expect(emailCodeError({ code: 'otp_expired', message: 'Token has expired or is invalid' }, 'verify')).toMatch(/wrong or has expired/)
    expect(emailCodeError({ message: 'Signups not allowed for otp' }, 'send')).toMatch(/continue with Google/)
    expect(emailCodeError({ message: 'Error sending magic link email' }, 'send')).toMatch(/couldn’t send the email/)
    expect(emailCodeError({ message: 'TypeError: Failed to fetch' }, 'verify')).toMatch(/No connection/)
    expect(emailCodeError(null, 'send')).toMatch(/couldn’t send a code/)
  })
})
