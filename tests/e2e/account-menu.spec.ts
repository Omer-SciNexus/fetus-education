import { expect, test } from '@playwright/test'
import { admit, completeOnboarding, devSignIn, uniqueEmail } from './helpers'

test('the account button opens a menu with quick links and sign out', async ({ page, isMobile }) => {
  const email = uniqueEmail('account')
  await admit(email)
  await devSignIn(page, email)
  await completeOnboarding(page, 'Robin')

  // The sidebar holds the button on large screens; the avatar in the header on phones.
  const account = page.locator(isMobile ? '.account-header' : '.account-sidebar')
  const button = account.getByRole('button', { name: isMobile ? 'Account menu for Robin' : /Robin/ })
  await expect(button).toHaveAttribute('aria-expanded', 'false')

  await button.click()
  const menu = account.getByRole('menu', { name: 'Account' })
  await expect(menu).toBeVisible()
  await expect(account.getByText(email)).toBeVisible()
  await expect(menu.getByRole('menuitem')).toHaveText([
    'Your space',
    'Preferences',
    'Family & sharing',
    'Privacy & your data',
    'Help & support',
    'Sign out',
  ])

  // Keyboard: the first item has focus, arrows move, Escape closes and returns focus.
  await expect(menu.getByRole('menuitem', { name: 'Your space' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(menu.getByRole('menuitem', { name: 'Sign out' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(button).toBeFocused()

  // A click outside closes it; a link goes there and closes it.
  await button.click()
  await page.locator('main').click({ position: { x: 5, y: 5 } })
  await expect(menu).toHaveCount(0)
  await button.click()
  await menu.getByRole('menuitem', { name: 'Preferences' }).click()
  await expect(page).toHaveURL(/\/settings\/preferences$/)
  await expect(menu).toHaveCount(0)

  // Sign out leaves the app.
  await button.click()
  await menu.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/today')
  await expect(page).toHaveURL(/\/sign-in/)
})
