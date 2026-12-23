import { expect, test } from '@playwright/test'
import { liveSlip, watchForProblems } from './support.ts'

test.describe('the menu on the home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await liveSlip(page)
  })

  test('shows one section at a time', async ({ page }) => {
    const menu = page.locator('#menu')
    const index = menu.getByRole('navigation', { name: 'Menu sections' })

    await expect(index.getByRole('button', { name: 'Espresso Bar' })).toHaveAttribute('aria-current', 'true')
    await index.getByRole('button', { name: 'Desserts' }).click()
    await expect(index.getByRole('button', { name: 'Desserts' })).toHaveAttribute('aria-current', 'true')
    await expect(index.getByRole('button', { name: 'Espresso Bar' })).not.toHaveAttribute('aria-current')
    await expect(menu.locator('.carte__category')).toHaveCount(1)
    await expect(menu.getByRole('heading', { name: 'Desserts', level: 3 })).toBeVisible()
    await expect(menu.getByRole('heading', { name: /Basque Cheesecake/ })).toBeVisible()
  })

  test('searches across the whole menu, and clears', async ({ page }) => {
    const menu = page.locator('#menu')
    const search = menu.getByRole('searchbox', { name: 'Search the menu' })

    await search.fill('croissant')
    await expect(menu.getByRole('heading', { name: /Butter Croissant/ })).toBeVisible()
    await expect(menu.locator('.dish mark').first()).toHaveText(/croissant/i)
    await expect(menu.locator('.carte__summary')).toContainText('for “croissant”')

    await menu.getByRole('button', { name: 'Clear the search' }).click()
    await expect(search).toHaveValue('')
    await expect(menu.locator('.carte__summary')).toHaveCount(0)
  })

  test('says so when nothing matches', async ({ page }) => {
    const menu = page.locator('#menu')
    const search = menu.getByRole('searchbox', { name: 'Search the menu' })

    await search.fill('zzzz')
    await expect(menu.getByText('Nothing on the menu matches that.')).toBeVisible()
    await menu.getByRole('button', { name: 'Show the whole menu' }).click()
    await expect(search).toHaveValue('')
    await expect(menu.locator('.dish').first()).toBeVisible()
  })

  test('the vegan filter leaves only vegan dishes', async ({ page }) => {
    const menu = page.locator('#menu')
    await menu.locator('label.carte__check', { hasText: 'Vegan' }).click()
    await expect(menu.getByRole('checkbox', { name: 'Vegan' })).toBeChecked()
    await expect(menu.locator('.carte__summary')).toContainText('vegan only')

    const dishes = menu.locator('.dish')
    const count = await dishes.count()
    expect(count).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) await expect(dishes.nth(i).locator('.dish__contains')).toContainText('Vegan.')
  })
})

test.describe('the menu page for table QR codes', () => {
  test('lists every section on one page, without errors', async ({ page }) => {
    const problems = watchForProblems(page)
    await page.goto('/menu')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The menu')
    await expect(page.locator('.carte__category')).toHaveCount(11)
    await expect(page.locator('.carte__demo')).toBeVisible()
    expect(problems).toEqual([])
  })

  test('opens with the search and filters given in its address', async ({ page }) => {
    await page.goto('/menu?q=croissant&veg=1')
    await expect(page.getByRole('searchbox', { name: 'Search the menu' })).toHaveValue('croissant')
    await expect(page.getByRole('checkbox', { name: 'Vegetarian' })).toBeChecked()
    await expect(page.getByRole('heading', { name: /Butter Croissant/ })).toBeVisible()
    await expect(page.locator('.dish .diet--nonveg, .dish .diet--egg')).toHaveCount(0)
  })

  test('keeps a search in its address, ready to share', async ({ page }) => {
    await page.goto('/menu')
    await page.getByRole('searchbox', { name: 'Search the menu' }).fill('pasta')
    await expect(page).toHaveURL(/\/menu\?q=pasta$/)
    await expect(page.getByRole('heading', { name: /Creamy Mushroom Pasta/ })).toBeVisible()
  })
})
