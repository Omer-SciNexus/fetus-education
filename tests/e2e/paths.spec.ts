import { expect, test } from '@playwright/test'
import { devSignIn, uniqueEmail } from './helpers'

test('family paths: choose two in onboarding, change them in Preferences', async ({ page }) => {
  await devSignIn(page, uniqueEmail('paths'))
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome')
  await page.getByRole('button', { name: 'Continue' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toContainText('What would you love to share?')
  const path = (label: string) => page.getByRole('checkbox', { name: new RegExp(`^${label}`) })
  await path('Music and singing').check()
  await path('Nature').check()
  // Two at most: the rest wait until one is unticked.
  await expect(path('Stories and reading')).toBeDisabled()
  await expect(page.getByText('Two chosen. Untick one to choose another.')).toBeVisible()
  await path('Nature').uncheck()
  await expect(path('Stories and reading')).toBeEnabled()
  await path('Nature').check()
  await page.getByRole('button', { name: 'Continue' }).click()

  await page.getByRole('button', { name: 'Skip for now' }).click() // pregnancy stage
  await page.getByText('I have read the privacy notice and pilot terms').click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.waitForURL(/\/today/)

  await page.goto('/settings/preferences#paths')
  await expect(page.locator('#paths')).toBeInViewport()
  await expect(path('Music and singing')).toBeChecked()
  await expect(path('Nature')).toBeChecked()
  await expect(path('Languages')).not.toBeChecked()

  await path('Nature').uncheck()
  await path('Languages').check()
  await page.getByRole('button', { name: 'Save preferences' }).click()
  await expect(page.getByText('Preferences saved.')).toBeVisible()

  await page.reload()
  await expect(path('Music and singing')).toBeChecked()
  await expect(path('Languages')).toBeChecked()
  await expect(path('Nature')).not.toBeChecked()
})
