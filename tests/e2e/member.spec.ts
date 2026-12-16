import { expect, test } from '@playwright/test'
import { admit, completeOnboarding, devSignIn, uniqueEmail } from './helpers'

test('owner: sign in -> onboarding -> activity -> text memory', async ({ page }) => {
  const email = uniqueEmail('owner')
  await admit(email)
  await devSignIn(page, email)
  await completeOnboarding(page, 'Sam')

  await expect(page).toHaveURL(/\/today/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sam')
  await expect(page.locator('.week-rhythm h2')).toHaveText(/Any small moment counts/)
  await page.getByRole('link', { name: 'Start' }).click()
  await page.getByRole('button', { name: 'Mark as done' }).click()
  await expect(page.getByText(/You completed this on/)).toBeVisible()
  // Completing is idempotent and reversible.
  await page.getByRole('button', { name: 'Mark as not done' }).click()
  await page.getByRole('button', { name: 'Mark as done' }).click()

  await page.getByRole('link', { name: 'Save a memory' }).click()
  await page.getByLabel('Title (optional)').fill('First hello')
  await page.getByLabel('Your memory').fill('Today we said hello for the first time.')
  await page.getByRole('button', { name: 'Save memory' }).click()
  await expect(page.getByText('Saved.')).toBeVisible()
  await expect(page.getByText('Private')).toBeVisible()

  await page.goto('/memories')
  await expect(page.getByRole('link', { name: 'First hello' })).toBeVisible()

  // An activity and a memory on the same day count as one day, with today's dot filled.
  await page.goto('/today')
  await expect(page.locator('.week-rhythm h2')).toHaveText('Little moments on 1 day this week')
  await expect(page.locator('.week-rhythm-days li.today.active')).toHaveCount(1)
})

test('anyone can sign up without an invitation', async ({ page }) => {
  // Not added to the invitation list: sign-up is open (migration 20261216000100_open_sign_up).
  await devSignIn(page, uniqueEmail('newcomer'))
  await completeOnboarding(page, 'Sam')
  await expect(page).toHaveURL(/\/today$/)
  await expect(page.getByRole('heading', { name: "You're not on the pilot list yet" })).toHaveCount(0)
})

test('partner joins, sees only shared memories, and can be revoked', async ({ browser }) => {
  const ownerEmail = uniqueEmail('owner')
  await admit(ownerEmail)
  const ownerCtx = await browser.newContext()
  const owner = await ownerCtx.newPage()
  await devSignIn(owner, ownerEmail)
  await completeOnboarding(owner, 'Alex')

  for (const [title, vis] of [['Private note', 'Only me'], ['Shared note', 'Share with my family partner']] as const) {
    await owner.goto('/memories/new')
    await owner.getByLabel('Title (optional)').fill(title)
    await owner.getByLabel('Your memory').fill(`${title} body`)
    await owner.getByText(vis, { exact: true }).click()
    await owner.getByRole('button', { name: 'Save memory' }).click()
    await expect(owner.getByText('Saved.')).toBeVisible()
  }

  await owner.goto('/family')
  await owner.getByRole('button', { name: 'Create invitation link' }).click()
  const link = await owner.getByLabel('Invitation link').inputValue()
  expect(link).toMatch(/\/join#token=[0-9a-f]{64}$/)

  const partnerCtx = await browser.newContext()
  const partner = await partnerCtx.newPage()
  await partner.goto(link)
  await expect(partner.getByRole('heading', { name: "You've been invited" })).toBeVisible()
  expect(partner.url()).not.toContain('token=') // removed from the address bar
  await partner.getByRole('button', { name: 'Sign in to accept' }).click()
  const devForm = partner.locator('.dev-login')
  await devForm.getByLabel('Email', { exact: true }).fill(uniqueEmail('partner'))
  await devForm.getByLabel('Password').fill('test-password-123')
  await devForm.getByRole('button', { name: 'Sign in (dev)' }).click()
  await partner.getByRole('button', { name: 'Accept' }).click()
  await completeOnboarding(partner, 'Jo')

  // Partners get a weekly idea of their own on Today.
  await partner.goto('/today')
  await expect(partner.locator('#partner-idea .eyebrow')).toHaveText('For you as a partner · this week')

  await partner.goto('/memories')
  await expect(partner.getByRole('link', { name: 'Shared note' })).toBeVisible()
  await expect(partner.getByRole('link', { name: 'Private note' })).toHaveCount(0)
  // Shared before the partner joined: not announced as news.
  await expect(partner.getByText('New', { exact: true })).toHaveCount(0)

  // The partner shares a memory: the owner sees it as new on Today, in the navigation and
  // in Memories, and the count clears once Memories has been opened.
  await partner.goto('/memories/new')
  await partner.getByLabel('Title (optional)').fill('From Jo')
  await partner.getByLabel('Your memory').fill('Hello from Jo.')
  await partner.getByText('Share with my family partner', { exact: true }).click()
  await partner.getByRole('button', { name: 'Save memory' }).click()
  await expect(partner.getByText('Saved.')).toBeVisible()

  await owner.goto('/today')
  await expect(owner.getByText('1 new memory from your partner.')).toBeVisible()
  await expect(owner.locator('#partner-idea')).toHaveCount(0) // the owner's Today is unchanged
  // Seen as "1"; read out as "Memories (1 new memory from your partner)".
  const memoriesWithNews = owner.getByRole('link', { name: 'Memories (1 new memory from your partner)' })
  await expect(memoriesWithNews).toBeVisible()
  await expect(owner.locator('.nav-badge:visible [aria-hidden]')).toHaveText('1')
  await memoriesWithNews.click()
  await expect(owner).toHaveURL(/\/memories$/)
  const fromJo = owner.locator('.memory-card').filter({ hasText: 'From Jo' })
  await expect(fromJo.getByText('New', { exact: true })).toBeVisible()
  await expect(owner.locator('.memory-card').first()).toContainText('From Jo') // news first
  await expect(owner.locator('.nav-badge:visible')).toHaveCount(0)
  await owner.goto('/today')
  await expect(owner.getByText('A collection of what matters most.')).toBeVisible()
  await owner.goto('/memories')
  await expect(owner.getByRole('link', { name: 'From Jo' })).toBeVisible()
  await expect(owner.getByText('New', { exact: true })).toHaveCount(0)

  await owner.goto('/family')
  await owner.getByRole('button', { name: 'Remove partner' }).click()
  await owner.getByRole('dialog').getByRole('button', { name: 'Remove partner' }).click()
  await expect(owner.getByRole('button', { name: 'Create invitation link' })).toBeVisible()

  await partner.goto('/memories')
  await expect(partner.getByRole('link', { name: 'Shared note' })).toHaveCount(0)

  await ownerCtx.close()
  await partnerCtx.close()
})
