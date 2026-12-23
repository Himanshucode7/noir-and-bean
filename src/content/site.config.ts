/**
 * SITE CONFIGURATION
 * ----------------------------------------------------------------------------
 * Everything that changes from one café to the next lives here and in the other
 * files of src/content. Components never contain a café's name, hours or copy.
 *
 * NOIR & BEAN is a fictional café. Contact details are deliberately left empty
 * (null): the site then shows a short "demonstration" note instead of a link,
 * so nothing can be sent to an invented phone number or address.
 *
 * This file must stay free of imports: the build reads it directly.
 */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface HoursRule {
  days: readonly DayKey[]
  /** 24-hour "HH:MM" in the café's own time zone. */
  open: string
  close: string
}

export type ReservationMode =
  /** Validates and confirms on screen. Nothing leaves the browser. */
  | 'demo'
  /** Opens WhatsApp with the request written out (needs contact.whatsapp). */
  | 'whatsapp'
  /** Sends guests to a booking service (needs reservation.externalUrl). */
  | 'external'

export const site = {
  brand: {
    name: 'Noir & Bean',
    /** The two halves of the wordmark; the ampersand between them is set in gold. */
    wordmark: ['Noir', 'Bean'] as const,
    kind: 'Coffee house',
    tagline: 'Slow mornings. Exceptional coffee.',
    statement: 'A little slower. A little better.',
    description:
      'A neighbourhood coffee house celebrating thoughtfully crafted coffee, seasonal food and moments worth staying for.',
  },

  /** Shown in the footer and beside the menu and booking form. Set to null for a real café. */
  demoNotice: {
    short: 'A design concept. Not a real café.',
    long: 'Noir & Bean is a fictional coffee house, created to show what a café website can be. The menu, prices, photographs and details here are illustrative, and nothing can be ordered or booked.',
  } as { short: string; long: string } | null,

  locale: {
    /** IANA time zone used for opening hours and booking slots. */
    timeZone: 'Asia/Kolkata',
    /** Minutes ahead of UTC. India has no daylight saving, so one number is enough. */
    utcOffsetMinutes: 330,
    language: 'en-IN',
    currency: 'INR',
  },

  hours: [
    { days: ['mon', 'tue', 'wed', 'thu'], open: '08:00', close: '22:00' },
    { days: ['fri', 'sat', 'sun'], open: '08:00', close: '23:00' },
  ] as readonly HoursRule[],

  location: {
    city: 'Gurugram',
    region: 'Haryana',
    countryCode: 'IN',
    /** Street address, e.g. "Shop 12, Example Arcade, Sector 00". null hides it. */
    street: null as string | null,
    postalCode: null as string | null,
    /** One line shown where the street address would be while it is unset. */
    placeholder: 'Our exact address is set for each café. This concept is placed in Gurugram.',
    /** Directions link. City-level for the concept; use the café's own Maps link for a client. */
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gurugram%2C+Haryana' as string | null,
    geo: null as { latitude: number; longitude: number } | null,
  },

  contact: {
    /** International format, e.g. "+91 98XXX XXXXX". null shows a demonstration note. */
    phone: null as string | null,
    /** Digits only with country code, e.g. "9198XXXXXXXX". */
    whatsapp: null as string | null,
    email: null as string | null,
  },

  social: {
    instagram: null as string | null,
    facebook: null as string | null,
    /** Link to a real Google or Zomato profile. Reviews are never invented here. */
    reviews: null as string | null,
  },

  delivery: {
    /** Links to the café's own listings, e.g. Swiggy or Zomato. */
    partners: [] as { name: string; url: string }[],
  },

  reservation: {
    mode: 'demo' as ReservationMode,
    externalUrl: null as string | null,
    maxGuests: 12,
    /** How far ahead a table can be requested. */
    daysAhead: 30,
    slotMinutes: 30,
    /** The last table is seated this many minutes before closing. */
    lastSeatingBeforeClose: 60,
    /** A table cannot be requested for sooner than this many minutes from now. */
    leadMinutes: 45,
  },

  /** Practical details. All illustrative for the concept; replace with the café's own. */
  facts: {
    costForTwo: 1200,
    payments: ['UPI', 'Cards', 'Cash'],
    serviceModes: ['Dine-in', 'Takeaway', 'Delivery'],
    parking: 'Valet parking in the evenings and at weekends. Street parking is usually easy before noon.',
    accessibility: 'Step-free entrance, a ground-floor room throughout and an accessible washroom.',
    wifi: 'Free Wi-Fi at every table, with sockets along the banquette.',
    goodToKnow: 'Vegetarian and vegan dishes are marked on the menu. Oat and almond milk are always available.',
    /** ISO date the details above were last confirmed with the café, e.g. "2026-12-01". */
    lastVerified: null as string | null,
  },

  seo: {
    /** Final public address, without a trailing slash. Vercel builds use the project's production domain instead. */
    siteUrl: 'https://noir-and-bean-demo.netlify.app' as string,
    /**
     * false keeps the site out of search engines (noindex meta and header) and leaves out
     * structured data. Switch to true only for a real café with real details.
     */
    indexable: false,
    titleHome: 'Noir & Bean — Coffee House, Gurugram',
    titleMenu: 'Menu — Noir & Bean',
    descriptionMenu: 'Coffee, breakfast, brunch, bakes and desserts at Noir & Bean, with prices.',
    socialImage: 'assets/branding/social-card.jpg',
    themeColor: '#14110f',
    ogLocale: 'en_IN',
    priceRange: '₹₹',
    servesCuisine: ['Coffee', 'Café', 'Bakery', 'Brunch'],
  },
} as const

export type Site = typeof site
