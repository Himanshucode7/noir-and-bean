import { Plate } from '@/components/Plate'
import { moments } from '@/content/sections'
import { site } from '@/content/site.config'
import { hasPhotograph } from '@/lib/assets'

/**
 * A strip of recent photographs. It appears only once at least four photographs from its
 * pool exist, so it never shows as a row of empty plates. Links to the café's Instagram
 * when one is set; no followers, likes or handles are invented.
 */
export function Moments() {
  const filled = moments.pool.filter((id) => hasPhotograph(id)).slice(0, moments.show)
  if (filled.length < 4) return null

  return (
    <section className="moments section" data-tone="ivory" aria-labelledby="moments-title">
      <div className="sheet">
        <header className="moments__head">
          <h2 id="moments-title" className="t-h3" data-reveal="lift">
            {moments.headline}
          </h2>
          {site.social.instagram ? (
            <a className="link moments__follow" href={site.social.instagram} target="_blank" rel="noopener noreferrer">
              More on Instagram
            </a>
          ) : null}
        </header>
        <ul className="moments__strip" role="list">
          {filled.map((id) => (
            <li key={id}>
              <Plate slot={id} ratio="1:1" sizes="(min-width: 1024px) 16vw, (min-width: 640px) 31vw, 46vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
