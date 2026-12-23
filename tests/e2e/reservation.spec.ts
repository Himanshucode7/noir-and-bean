import { expect, test } from '@playwright/test'
import { liveSlip } from './support.ts'

test('an empty request points to what is missing', async ({ page }) => {
  await page.goto('/')
  const slip = await liveSlip(page)

  await slip.getByRole('button', { name: 'Request this table' }).click()
  await expect(slip.getByText('Please choose a time.')).toBeVisible()
  await expect(slip.getByText('Please tell us your name.')).toBeVisible()
  await expect(slip.getByText('Leave an email or a phone number, so the café can confirm.')).toBeVisible()
  // The first field to fix takes the focus.
  await expect(slip.getByLabel('Time', { exact: true })).toBeFocused()
})

test('a complete request ends in a clear, honest confirmation, and sends nothing', async ({ page }) => {
  await page.goto('/')
  const slip = await liveSlip(page)
  const sent: string[] = []
  page.on('request', (request) => {
    if (request.method() !== 'GET') sent.push(`${request.method()} ${request.url()}`)
  })

  await slip.getByLabel('Time', { exact: true }).selectOption({ index: 1 })
  await slip.getByRole('button', { name: 'One guest more' }).click()
  await expect(slip.locator('.slip__count')).toHaveText('3 guests')
  await slip.getByLabel('Name', { exact: true }).fill('Test Guest')
  await slip.getByLabel('Phone', { exact: true }).fill('98765 43210')
  await slip.getByLabel('Occasion', { exact: true }).selectOption('birthday')
  await slip.getByRole('button', { name: 'Request this table' }).click()

  const done = slip.locator('.slip__done')
  await expect(done).toBeFocused()
  await expect(done).toContainText('Thank you, Test.')
  await expect(done.locator('.slip__sentence')).toHaveText(/^A table for 3 guests, on \w+ \d{1,2} \w+ at .+, for a birthday\.$/)
  await expect(done).toContainText('This was a demonstration.')
  await expect(done.locator('.slip__message')).toContainText('Name: Test Guest')
  await expect(done.locator('.slip__message')).toContainText('Phone: 98765 43210')
  expect(sent).toEqual([])

  await done.getByRole('button', { name: 'Make another request' }).click()
  await expect(slip.getByRole('button', { name: 'Request this table' })).toBeVisible()
})

test('a short phone number is caught on leaving the field', async ({ page }) => {
  await page.goto('/')
  const slip = await liveSlip(page)
  const phone = slip.getByLabel('Phone', { exact: true })

  await phone.fill('12345')
  await phone.blur()
  await expect(slip.getByText('Please enter a phone number of 10 digits or more.')).toBeVisible()
  await expect(phone).toHaveAttribute('aria-invalid', 'true')
})

test('“Plan a birthday” arrives at the slip with the occasion chosen', async ({ page }) => {
  await page.goto('/')
  const slip = await liveSlip(page)

  await page.getByRole('link', { name: 'Plan a birthday' }).click()
  await expect(slip.getByLabel('Occasion', { exact: true })).toHaveValue('birthday')
  await expect(slip).toBeInViewport()
})
