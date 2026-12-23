import { expect, test } from '@playwright/test'
import { site } from '../../src/content/site.config.ts'
import { buildJsonLd } from '../../src/lib/jsonld.ts'

test('describes the café from site.config.ts', () => {
  const data = buildJsonLd(site)
  expect(data).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: site.brand.name,
    url: `${site.seo.siteUrl}/`,
    menu: `${site.seo.siteUrl}/menu`,
    address: { '@type': 'PostalAddress', addressLocality: site.location.city, addressRegion: site.location.region, addressCountry: 'IN' },
  })
  expect(data.openingHoursSpecification).toEqual([
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '08:00', closes: '22:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Saturday', 'Sunday'], opens: '08:00', closes: '23:00' },
  ])
})

test('never invents contact details that are not configured', () => {
  const data = buildJsonLd({
    ...site,
    contact: { ...site.contact, phone: null, email: null },
    social: { ...site.social, instagram: null, facebook: null, reviews: null },
    location: { ...site.location, street: null, postalCode: null, geo: null },
  })
  expect(data).not.toHaveProperty('telephone')
  expect(data).not.toHaveProperty('email')
  expect(data).not.toHaveProperty('sameAs')
  expect(data).not.toHaveProperty('geo')
  expect(data.address).not.toHaveProperty('streetAddress')
})

test('adds contact details once a real café sets them', () => {
  const data = buildJsonLd({
    ...site,
    contact: { ...site.contact, phone: '+91 00000 00000', email: 'hello@example.com' },
    social: { ...site.social, instagram: 'https://www.instagram.com/example' },
    location: { ...site.location, street: '1 Example Road', postalCode: '122001' },
    reservation: { ...site.reservation, mode: 'external', externalUrl: 'https://example.com/book' },
  })
  expect(data).toMatchObject({
    telephone: '+91 00000 00000',
    email: 'hello@example.com',
    sameAs: ['https://www.instagram.com/example'],
    acceptsReservations: true,
    address: { streetAddress: '1 Example Road', postalCode: '122001' },
  })
})
