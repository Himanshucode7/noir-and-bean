import { expect, test } from '@playwright/test'

/** The widths the brief asks for: small and large phones, tablets, laptops and a wide desktop. */
const WIDTHS = [360, 390, 430, 768, 1024, 1440, 1920]
const PAGES = ['/', '/menu']

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`nothing spills sideways on ${path} at ${width}px`, async ({ browser }, testInfo) => {
      const phone = width < 768
      const context = await browser.newContext({
        baseURL: testInfo.project.use.baseURL,
        viewport: { width, height: phone ? 800 : 900 },
        isMobile: phone,
        hasTouch: phone,
        locale: 'en-IN',
        timezoneId: 'Asia/Kolkata',
      })
      const page = await context.newPage()
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)

      const report = await page.evaluate(() => {
        const edge = document.documentElement.clientWidth
        // Rails that scroll sideways, and masks that clip, are meant to hold wider content.
        const insideClip = (el: Element) => {
          for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
            if (getComputedStyle(node).overflowX !== 'visible') return true
          }
          return false
        }
        const offenders: string[] = []
        for (const el of document.body.querySelectorAll('*')) {
          const rect = el.getBoundingClientRect()
          if (rect.width === 0 || rect.height === 0 || rect.right <= edge + 1) continue
          if (insideClip(el)) continue
          offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).join('.')} reaches ${Math.round(rect.right)}px`)
        }
        return { edge, scrollWidth: document.documentElement.scrollWidth, offenders: offenders.slice(0, 10) }
      })

      expect(report.scrollWidth, 'page width').toBeLessThanOrEqual(report.edge)
      expect(report.offenders).toEqual([])
      await context.close()
    })
  }
}
