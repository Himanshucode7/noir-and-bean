import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Checked at rest, as a reader who prefers less motion would see it, so nothing is mid-animation.
test.use({ reducedMotion: 'reduce' })

for (const path of ['/', '/menu', '/404.html']) {
  test(`no serious accessibility problems on ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const serious = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id}: ${violation.help} — ${violation.nodes.slice(0, 4).map((node) => node.target.join(' ')).join(' | ')}`)

    expect(serious).toEqual([])
  })
}
