import { lazy, Suspense } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Price } from '@/components/marks'
import { reserve, visit } from '@/content/sections'
import { site } from '@/content/site.config'
import { useCafeClock, cx } from '@/lib/client'
import { hoursTable, openStatus } from '@/lib/hours'

// The form and its validation load separately: they sit at the foot of the page, and the
// prerendered markup is already on screen while the code arrives.
const ReservationForm = lazy(() => import('./ReservationForm').then((module) => ({ default: module.ReservationForm })))

/**
 * The last spread: how to find the café on the left, the booking slip on the right.
 * Every contact detail comes from site.config.ts; while one is unset (as in this concept)
 * a short note says so instead of linking to an invented number.
 */
export function ReserveVisit() {
  return (
    <section id="visit" className="visit section" data-tone="walnut" data-section="visit" aria-labelledby="visit-title">
      <div className="sheet visit__spread">
        <div className="visit__info">
          <h2 id="visit-title" className="t-h2" data-reveal="lift">
            {visit.headline}
          </h2>
          <Hours />
          <Find />
          <GoodToKnow />
          <Contact />
        </div>

        <div id="reserve" className="slip" data-tone="ivory" aria-labelledby="reserve-title">
          <header className="slip__head">
            <h2 id="reserve-title" className="t-h2">
              {reserve.headline}
            </h2>
            <p className="t-body ink-soft">{reserve.lede}</p>
          </header>
          <Suspense fallback={<div className="slip__loading" aria-hidden="true" />}>
            <ReservationForm />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

function Hours() {
  const clock = useCafeClock()
  const status = clock ? openStatus(clock, site.hours) : null
  const rows = hoursTable(site.hours)

  return (
    <div className="visit__block">
      <h3 className="visit__label t-label">{visit.hoursHeading}</h3>
      <p className="visit__status t-caption" aria-live="off">
        {status ? (
          <>
            <span className="cover__dot" data-open={status.isOpen ? '' : undefined} aria-hidden="true" />
            {status.label}.
          </>
        ) : (
          ' '
        )}
      </p>
      <table className="visit__hours">
        <caption className="visually-hidden">Opening hours, India Standard Time</caption>
        <tbody>
          {rows.map((row) => {
            const today = clock ? row.days.includes(clock.day) : false
            return (
              <tr key={row.label} data-today={today ? '' : undefined}>
                <th scope="row">
                  {row.label}
                  {today ? <span className="visit__today"> (today)</span> : null}
                </th>
                <td className="t-price">{row.hours}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Find() {
  const { location } = site
  return (
    <div className="visit__block">
      <h3 className="visit__label t-label">{visit.findHeading}</h3>
      <address className="visit__address">
        {location.street ? (
          <>
            {location.street}
            <br />
          </>
        ) : null}
        {location.city}, {location.region}
        {location.postalCode ? ` ${location.postalCode}` : ''}
      </address>
      {!location.street ? <p className="visit__note t-small">{location.placeholder}</p> : null}
      {location.mapsUrl ? (
        <a className="link visit__action" href={location.mapsUrl} target="_blank" rel="noopener noreferrer">
          {visit.directionsLabel}
          <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
        </a>
      ) : null}
    </div>
  )
}

function GoodToKnow() {
  const { facts } = site
  return (
    <div className="visit__block">
      <h3 className="visit__label t-label">{visit.goodToKnowHeading}</h3>
      <dl className="visit__facts">
        <div>
          <dt>Parking</dt>
          <dd>{facts.parking}</dd>
        </div>
        <div>
          <dt>Access</dt>
          <dd>{facts.accessibility}</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{facts.serviceModes.join(', ')}. {facts.wifi}</dd>
        </div>
        <div>
          <dt>Cost</dt>
          <dd>
            About <Price amount={facts.costForTwo} /> for two. We take {joinWords(facts.payments)}.
          </dd>
        </div>
      </dl>
      {facts.lastVerified ? <p className="visit__note t-small">Details confirmed with the café on {facts.lastVerified}.</p> : null}
    </div>
  )
}

interface ContactLink {
  label: string
  detail: string
  href: string
  external: boolean
}

function Contact() {
  const { contact, social, delivery } = site
  const links: ContactLink[] = [
    contact.phone ? { label: 'Call', detail: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}`, external: false } : null,
    contact.whatsapp ? { label: 'WhatsApp', detail: 'Message us', href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, external: true } : null,
    contact.email ? { label: 'Email', detail: contact.email, href: `mailto:${contact.email}`, external: false } : null,
    social.instagram ? { label: 'Instagram', detail: 'Follow along', href: social.instagram, external: true } : null,
    social.reviews ? { label: 'Reviews', detail: 'Read what guests say', href: social.reviews, external: true } : null,
    ...delivery.partners.map((partner) => ({ label: 'Delivery', detail: partner.name, href: partner.url, external: true })),
  ].filter((link): link is ContactLink => link !== null)

  return (
    <div className="visit__block">
      <h3 className="visit__label t-label">{visit.contactHeading}</h3>
      {links.length ? (
        <ul className="visit__links" role="list">
          {links.map((link) => (
            <li key={`${link.label}-${link.href}`}>
              <a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined}>
                <span className="visit__link-label">{link.label}</span>
                <span className={cx('visit__link-detail', 'link')}>{link.detail}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="visit__note">
          Phone, WhatsApp, email, Instagram and delivery links appear here for a real café. This concept leaves them empty, so nothing can reach an
          invented number.
        </p>
      )}
    </div>
  )
}

function joinWords(words: readonly string[]): string {
  if (words.length <= 1) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}
