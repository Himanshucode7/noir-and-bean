import type { CSSProperties } from 'react'
import { cover } from '@/content/sections'
import { site } from '@/content/site.config'
import { photograph, slot } from '@/lib/assets'
import { useCafeClock } from '@/lib/client'
import { openStatus } from '@/lib/hours'

/** Viewports taller than 4:5 get the portrait plate. Kept in step with build/site-head.ts. */
const PORTRAIT = '(max-aspect-ratio: 4/5)'

/**
 * The cover: the one full-bleed photograph on the site, with the headline set as live text
 * on the dark wall beside the cup. Its opening is CSS-only (see cover rules in sections.css)
 * so it starts with the first paint and never waits for the script bundle.
 */
export function Cover() {
  const wide = photograph('hero/cover')
  const tall = photograph('hero/cover-portrait')
  const clock = useCafeClock()
  const status = clock ? openStatus(clock, site.hours) : null
  const main = wide ?? tall

  return (
    <section id="home" className="cover" data-tone="noir" data-section="home" aria-labelledby="cover-title">
      {main ? (
        <div className="cover__photo">
          <picture>
            {tall ? <source media={PORTRAIT} type="image/avif" srcSet={tall.avif} sizes="100vw" /> : null}
            {tall ? <source media={PORTRAIT} type="image/webp" srcSet={tall.webp} sizes="100vw" /> : null}
            <source type="image/avif" srcSet={main.avif} sizes="100vw" />
            <source type="image/webp" srcSet={main.webp} sizes="100vw" />
            <img
              data-cover-image=""
              src={main.src}
              width={main.width}
              height={main.height}
              alt={slot('hero/cover').alt}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className="cover__veil" />
          <div className="cover__shade" />
        </div>
      ) : null}

      <div className="cover__body sheet">
        <h1 id="cover-title" className="cover__title t-display">
          {cover.headline.map((line, index) => (
            <span className="cover__line" key={line} style={{ '--i': index } as CSSProperties}>
              <span>{line}</span>{' '}
            </span>
          ))}
        </h1>
        <p className="cover__supporting t-lede" data-intro="" style={{ '--i': 2 } as CSSProperties}>
          {cover.supporting}
        </p>
        <div className="cover__actions" data-intro="" style={{ '--i': 3 } as CSSProperties}>
          <a className="btn btn-solid" href={cover.primary.href}>
            {cover.primary.label}
          </a>
          <a className="link cover__second" href={cover.secondary.href}>
            {cover.secondary.label}
          </a>
        </div>
      </div>

      <div className="cover__foot sheet" data-intro="" style={{ '--i': 4 } as CSSProperties}>
        <p className="cover__status t-small" aria-live="off">
          {status ? (
            <>
              <span className="cover__dot" data-open={status.isOpen ? '' : undefined} aria-hidden="true" />
              {status.label}
            </>
          ) : (
            ' '
          )}
        </p>
        <p className="cover__caption t-caption">{cover.caption}</p>
      </div>
    </section>
  )
}
