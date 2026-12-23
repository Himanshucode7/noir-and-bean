import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { site } from '../../src/content/site.config.ts'
import { imageSlots } from '../../src/content/images.ts'

/**
 * Vercel does not read dist/_headers, so vercel.json repeats the rules build/site-head.ts writes there.
 * These checks fail when the two drift apart.
 */
type HeaderRule = { source: string; headers: { key: string; value: string }[] }

const { headers } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8')) as { headers: HeaderRule[] }
const rule = (source: string) => headers.find((r) => r.source === source)

test('vercel.json sends noindex exactly while the site is not indexable', () => {
  const robots = rule('/(.*)')?.headers.find((h) => h.key === 'X-Robots-Tag')
  expect(robots?.value ?? null).toBe(site.seo.indexable ? null : 'noindex, nofollow')
})

test('vercel.json caches every photograph folder as immutable', () => {
  const folders = [...new Set(imageSlots.map((slot) => slot.id.split('/')[0]))].sort()
  expect(rule(`/assets/(${folders.join('|')})/(.*)`)?.headers).toEqual([
    { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
  ])
})
