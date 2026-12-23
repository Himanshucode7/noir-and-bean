import { expect, test } from '@playwright/test'
import { liveSlip } from './support.ts'

// Runs in the "reduced" project, which asks for reduced motion.
test('with reduced motion, everything is simply there', async ({ page }) => {
  await page.goto('/')
  await liveSlip(page)

  const state = await page.evaluate(() => {
    const still = (style: CSSStyleDeclaration) => style.transform === 'none' || style.transform === 'matrix(1, 0, 0, 1, 0, 0)'
    const moving: string[] = []
    for (const el of document.querySelectorAll('[data-reveal], [data-intro], .cover__line > span')) {
      const style = getComputedStyle(el)
      if (style.opacity !== '1' || !still(style)) moving.push(`${el.className}: opacity ${style.opacity}, ${style.transform}`)
    }
    const craft = document.querySelector<HTMLElement>('.craft')
    const stage = document.querySelector<HTMLElement>('.craft__stage')
    return {
      smooth: document.documentElement.classList.contains('lenis'),
      moving,
      craftHeight: craft?.getBoundingClientRect().height ?? 0,
      pinHeight: window.innerHeight * 3,
      stage: stage ? getComputedStyle(stage).position : 'missing',
    }
  })

  expect(state.smooth, 'smooth scrolling').toBe(false)
  expect(state.moving).toEqual([])
  expect(state.stage).not.toBe('sticky')
  expect(Math.abs(state.craftHeight - state.pinHeight)).toBeGreaterThan(1)
})
