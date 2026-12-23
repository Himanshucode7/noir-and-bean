import { Wordmark } from '@/components/marks'
import { site } from '@/content/site.config'

/** Served by the host for any address that does not exist. Static: no script runs on it. */
export function NotFoundPage() {
  return (
    <main className="lost" data-tone="noir">
      <div className="sheet lost__inner">
        <a href="/" className="lost__home" aria-label={`${site.brand.name}, home`}>
          <Wordmark />
        </a>
        <div className="lost__body">
          <p className="t-caption ink-accent">Page not found</p>
          <h1 className="t-display lost__title">This table is not ours.</h1>
          <p className="t-lede ink-soft">The page you were looking for has moved, or never existed. The coffee, at least, is where it always was.</p>
          <p className="lost__links">
            <a className="btn btn-solid" href="/">
              Back to the house
            </a>
            <a className="link" href="/menu">
              See the menu
            </a>
          </p>
        </div>
      </div>
    </main>
  )
}
