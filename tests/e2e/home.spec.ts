import { expect, test } from '@playwright/test'
import { jumpTo, liveSlip, watchForProblems } from './support.ts'

test('the home page loads cleanly and comes to life', async ({ page }) => {
  const problems = watchForProblems(page)
  await page.goto('/')

  await expect(page).toHaveTitle(/NOIR & BEAN/i)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Slow mornings. Exceptional coffee.')
  await expect(page.getByRole('link', { name: 'Explore Our Menu' }).first()).toBeVisible()

  // Hydrated: the booking slip knows today's date, and the cover says whether the café is open.
  await liveSlip(page)
  await expect(page.locator('.cover__status')).toHaveText(/^(Open|Opens) /)

  for (const id of ['home', 'coffee', 'menu', 'story', 'space', 'experiences', 'visit', 'reserve']) {
    await expect(page.locator(`#${id}`), `#${id}`).toHaveCount(1)
  }
  for (const headline of ['More than a cup of coffee.', 'Made for the moments in between.', 'Find your favourite corner.']) {
    await expect(page.getByRole('heading', { name: headline }), headline).toHaveCount(1)
  }

  // A demonstration should say so, and should not ask to be indexed.
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('footer.colophon')).toContainText(/fictional/i)

  expect(problems).toEqual([])
})

test('the section links in the header take you there', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones reach the sections through Contents.')
  await page.goto('/')
  const visit = page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Visit Us' })
  await visit.click()
  await expect(page.locator('#visit')).toBeInViewport()
  await expect(visit).toHaveAttribute('aria-current', 'location')
})

test('on a phone, Contents opens, closes and leads to a section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wider screens show the sections in the header.')
  await page.goto('/')
  await liveSlip(page)

  const toggle = page.getByRole('button', { name: 'Contents' })
  const contents = page.getByRole('dialog', { name: 'Contents' })

  await toggle.click()
  await expect(contents).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(contents).toBeHidden()
  await expect(toggle).toBeFocused()

  await toggle.click()
  await contents.getByRole('link', { name: 'Visit Us' }).click()
  await expect(contents).toBeHidden()
  await expect(page.locator('#visit')).toBeInViewport()
})

test('on a phone, the shortcut bar arrives after the cover and steps aside at the booking slip', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The shortcut bar is for phones.')
  await page.goto('/')
  await liveSlip(page)

  const bar = page.locator('nav.shortcuts')
  await expect(bar).not.toHaveAttribute('data-visible')

  await jumpTo(page, 'menu')
  await expect(bar).toHaveAttribute('data-visible', '')
  await expect(bar.getByRole('link', { name: 'Reserve' })).toBeVisible()

  await jumpTo(page, 'reserve')
  await expect(bar).not.toHaveAttribute('data-visible')
})
