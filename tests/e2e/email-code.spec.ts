import { expect, test } from '@playwright/test'
import { uniqueEmail } from './helpers'

// Local Supabase delivers every email to Mailpit instead of sending it.
const MAILPIT = process.env.E2E_MAILPIT_URL ?? 'http://127.0.0.1:54324'

async function latestCode(to: string): Promise<string> {
  if (!/127\.0\.0\.1|localhost/.test(MAILPIT)) throw new Error('E2E tests must use the local Mailpit only.')
  let code = ''
  await expect
    .poll(async () => {
      const list = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json()
      const id = list.messages?.[0]?.ID
      if (!id) return ''
      const msg = await (await fetch(`${MAILPIT}/api/v1/message/${id}`)).json()
      code = /\b(\d{6,10})\b/.exec(`${msg.Text ?? ''} ${msg.HTML ?? ''}`.replace(/<[^>]+>/g, ' '))?.[1] ?? ''
      return code
    }, { timeout: 15_000 })
    .not.toBe('')
  return code
}

test('a new person signs up with an emailed code, with no password', async ({ page }) => {
  const email = uniqueEmail('code')
  await page.goto('/sign-in')
  const card = page.locator('.email-code')
  await card.getByLabel('Email address').fill(email.toUpperCase()) // addresses are not case-sensitive
  await card.getByRole('button', { name: 'Email me a code' }).click()
  await expect(card.getByRole('status')).toContainText(`We sent a code to ${email}`)
  await expect(card.getByRole('button', { name: /Send a new code in \d+s/ })).toBeDisabled()

  const code = await latestCode(email)

  // A wrong code is explained, and the right one still works afterwards.
  const wrong = code === '000000' ? '111111' : '000000'
  await card.getByLabel('Sign-in code').fill(wrong)
  await card.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(card.getByText('That code is wrong or has expired.', { exact: false })).toBeVisible()

  await card.getByLabel('Sign-in code').fill(` ${code.slice(0, 3)} ${code.slice(3)} `) // pasted with spaces
  await card.getByRole('button', { name: 'Sign in', exact: true }).click()
  // Open sign-up: a brand-new address goes straight to onboarding.
  await expect(page).toHaveURL(/\/onboarding$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome')
})

test('the code step can go back to change the address', async ({ page }) => {
  await page.goto('/sign-in')
  const card = page.locator('.email-code')
  await card.getByLabel('Email address').fill('not-an-address')
  await card.getByRole('button', { name: 'Email me a code' }).click()
  // The browser's own check stops it first; either way no code step appears.
  await expect(card.getByLabel('Sign-in code')).toHaveCount(0)

  await card.getByLabel('Email address').fill(uniqueEmail('back'))
  await card.getByRole('button', { name: 'Email me a code' }).click()
  await card.getByRole('button', { name: 'Use a different email' }).click()
  await expect(card.getByLabel('Email address')).toBeVisible()
})
