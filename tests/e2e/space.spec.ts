import { expect, test } from '@playwright/test'

test('the row of photographs moves with its arrows', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On phones the photographs are stacked, not in a row.')
  await page.goto('/')

  const rail = page.getByRole('region', { name: 'Photographs of the café' })
  const earlier = page.getByRole('button', { name: 'Earlier photographs' })
  const more = page.getByRole('button', { name: 'More photographs' })

  await expect(earlier).toBeDisabled()
  await more.click()
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
  await expect(earlier).toBeEnabled()
})

test('a photograph opens full screen, pages and closes', async ({ page }) => {
  await page.goto('/')
  const openers = page.locator('#space').getByRole('button', { name: /^View larger:/ })
  const count = await openers.count()
  test.skip(count === 0, 'No photographs of the room are in place yet, so nothing opens. This runs once they are added.')

  await openers.first().click()
  const viewer = page.getByRole('dialog', { name: 'Photographs of the café' })
  await expect(viewer).toBeVisible()
  await expect(viewer.getByRole('button', { name: 'Close' })).toBeFocused()

  if (count > 1) {
    const counter = viewer.locator('.lightbox__count')
    await expect(counter).toHaveText(/^1\b/)
    await page.keyboard.press('ArrowRight')
    await expect(counter).toHaveText(/^2\b/)
    await viewer.getByRole('button', { name: 'Previous photograph' }).click()
    await expect(counter).toHaveText(/^1\b/)
  }

  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(openers.first()).toBeFocused()
})
