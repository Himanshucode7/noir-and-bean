import { Wordmark } from '@/components/marks'
import { colophon, navigation, reserveLabel } from '@/content/sections'
import { site } from '@/content/site.config'
import { hoursTable } from '@/lib/hours'

const BASE = import.meta.env.BASE_URL

interface ColophonProps {
  /** Links to sections on the home page; prefixed with the home address when shown elsewhere. */
  onHomePage?: boolean
}

/** The last page of the book: the full mark, where to go next, and an honest note about the concept. */
export function Colophon({ onHomePage = true }: ColophonProps) {
  const prefix = onHomePage ? '' : BASE
  const rows = hoursTable(site.hours)
  const year = 2026

  return (
    <footer className="colophon" data-tone="noir">
      <div className="sheet">
        <div className="colophon__top">
          <img className="colophon__mark" src={`${BASE}assets/branding/lockup.webp`} alt={site.brand.name} width="1098" height="530" loading="lazy" decoding="async" />
          <p className="colophon__closing t-statement">{colophon.closing}</p>
        </div>

        <div className="colophon__grid">
          <nav className="colophon__col" aria-label="Footer">
            <h2 className="t-label ink-accent">Contents</h2>
            <ul>
              {navigation.map((item) => (
                <li key={item.id}>
                  <a className="link-quiet" href={`${prefix}#${item.id}`}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="link-quiet" href={`${BASE}menu`}>
                  The full menu
                </a>
              </li>
            </ul>
          </nav>

          <div className="colophon__col">
            <h2 className="t-label ink-accent">Hours</h2>
            <dl>
              {rows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
            <p className="ink-soft">
              {site.location.city}, {site.location.region}
            </p>
          </div>

          <div className="colophon__col colophon__reserve">
            <h2 className="t-label ink-accent">Tables</h2>
            <p className="ink-soft">Walk in, or keep a table ahead.</p>
            <a className="btn btn-line" href={`${prefix}#reserve`}>
              {reserveLabel}
            </a>
          </div>
        </div>

        <div className="colophon__base">
          <p className="colophon__demo">{site.demoNotice ? site.demoNotice.long : null}</p>
          <p className="colophon__credits ink-soft">
            <Wordmark className="colophon__wordmark" /> <span>© {year}.</span> <span>{colophon.typeCredit}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
