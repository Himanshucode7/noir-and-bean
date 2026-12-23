import type { Locator, Page } from '@playwright/test'

/**
 * Collects anything a visitor's browser would report as a fault: console errors, uncaught
 * exceptions, failed requests and responses with an error status. Read it at the end of a test.
 */
export function watchForProblems(page: Page): string[] {
  const problems: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console error: ${message.text()}`)
  })
  page.on('pageerror', (error) => problems.push(`uncaught: ${error.message}`))
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? 'failed'
    // The browser cancels requests on its own (a lazy image replaced by a better size, a navigation).
    if (reason.includes('ERR_ABORTED')) return
    problems.push(`request failed: ${request.url()} (${reason})`)
  })
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`)
  })
  return problems
}

/**
 * The booking slip, once the page has hydrated: the day strip is only filled in on the client,
 * where the café's clock is known, so a checked day means the form is live.
 */
export async function liveSlip(page: Page): Promise<Locator> {
  const slip = page.locator('#reserve')
  await slip.locator('input[name="date-strip"]:checked').waitFor({ state: 'attached' })
  return slip
}

/** Scrolls an element to the top of the window without smooth scrolling getting in the way. */
export async function jumpTo(page: Page, id: string) {
  await page.evaluate((target) => {
    document.getElementById(target)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, id)
}
