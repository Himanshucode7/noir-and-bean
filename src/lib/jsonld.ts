/**
 * schema.org structured data for the café, generated from site.config.ts.
 * Emitted only when seo.indexable is true, so the fictional concept never
 * presents itself to search engines as a real business.
 */
import type { DayKey, Site } from '../content/site.config.ts'

const SCHEMA_DAY: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

export function buildJsonLd(site: Site): Record<string, unknown> {
  const { brand, location, contact, social, seo, hours, facts, reservation } = site
  const url = seo.siteUrl
  const sameAs = [social.instagram, social.facebook, social.reviews].filter((v): v is string => Boolean(v))

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': `${url}/#cafe`,
    name: brand.name,
    description: brand.description,
    url: `${url}/`,
    image: `${url}/${seo.socialImage}`,
    menu: `${url}/menu`,
    servesCuisine: seo.servesCuisine,
    priceRange: seo.priceRange,
    currenciesAccepted: site.locale.currency,
    paymentAccepted: facts.payments.join(', '),
    acceptsReservations: reservation.mode !== 'demo',
    address: {
      '@type': 'PostalAddress',
      ...(location.street ? { streetAddress: location.street } : {}),
      addressLocality: location.city,
      addressRegion: location.region,
      ...(location.postalCode ? { postalCode: location.postalCode } : {}),
      addressCountry: location.countryCode,
    },
    openingHoursSpecification: hours.map((rule) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: rule.days.map((d) => SCHEMA_DAY[d]),
      opens: rule.open,
      closes: rule.close,
    })),
  }

  if (location.geo) data.geo = { '@type': 'GeoCoordinates', ...location.geo }
  if (location.mapsUrl) data.hasMap = location.mapsUrl
  if (contact.phone) data.telephone = contact.phone
  if (contact.email) data.email = contact.email
  if (sameAs.length) data.sameAs = sameAs
  return data
}
