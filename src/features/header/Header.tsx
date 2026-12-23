import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Dialog } from '@/components/Dialog'
import { Wordmark } from '@/components/marks'
import { navigation, reserveLabel, sectionOwner } from '@/content/sections'
import { site } from '@/content/site.config'
import { useCafeClock, cx } from '@/lib/client'
import { hoursTable, openStatus } from '@/lib/hours'

/**
 * Watches which section crosses the middle of the screen, and whether the cover is still
 * behind the header. Both drive the header: its ground, the marked link and the running head.
 */
function usePagePosition() {
  const [current, setCurrent] = useState<string | null>(null)
  const [overCover, setOverCover] = useState(true)

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
    const middle = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent((entry.target as HTMLElement).dataset.section ?? null)
        }
      },
      { rootMargin: '-45% 0px -55% 0px' },
    )
    sections.forEach((section) => middle.observe(section))

    const coverEl = document.getElementById('home')
    const top = new IntersectionObserver(([entry]) => setOverCover(Boolean(entry?.isIntersecting)), { rootMargin: '-72px 0px 0px 0px' })
    if (coverEl) top.observe(coverEl)

    return () => {
      middle.disconnect()
      top.disconnect()
    }
  }, [])

  return { current, overCover }
}

export function Header() {
  const { current, overCover } = usePagePosition()
  const [contentsOpen, setContentsOpen] = useState(false)
  const owner = current ? sectionOwner[current] : undefined
  const runningHead = navigation.find((item) => item.id === owner)?.label

  return (
    <>
      <header className="masthead" data-solid={overCover ? undefined : ''}>
        <div className="masthead__bar sheet">
          <a href="#home" className="masthead__home" aria-label={`${site.brand.name}, back to the top`}>
            <Wordmark />
          </a>

          <p className="masthead__running t-caption" aria-hidden="true" data-show={runningHead && !overCover ? '' : undefined}>
            {runningHead ?? ' '}
          </p>

          <nav className="masthead__nav" aria-label="Sections">
            <ul>
              {navigation.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="link-quiet" aria-current={owner === item.id ? 'location' : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="masthead__actions">
            <a href="#reserve" className="btn btn-line masthead__reserve">
              {reserveLabel}
            </a>
            <button type="button" className="masthead__toggle" aria-haspopup="dialog" aria-expanded={contentsOpen} onClick={() => setContentsOpen(true)}>
              Contents
            </button>
          </div>
        </div>
      </header>

      <Contents open={contentsOpen} onClose={() => setContentsOpen(false)} current={owner} />
    </>
  )
}

function Contents({ open, onClose, current }: { open: boolean; onClose: () => void; current: string | undefined }) {
  const clock = useCafeClock()
  const status = clock ? openStatus(clock, site.hours) : null
  const rows = hoursTable(site.hours)

  return (
    <Dialog open={open} onClose={onClose} label="Contents" className="contents">
      <div className="contents__inner" data-tone="noir">
        <div className="contents__top sheet">
          <Wordmark />
          <button type="button" className="contents__close" onClick={onClose}>
            <span>Close</span>
            <X size={20} strokeWidth={1.25} aria-hidden="true" />
          </button>
        </div>

        <nav className="contents__nav sheet" aria-label="Contents">
          <ol>
            <li>
              <a href="#home" onClick={onClose}>
                Home
              </a>
            </li>
            {navigation.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} onClick={onClose} aria-current={current === item.id ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="contents__foot sheet">
          <a href="#reserve" className="btn btn-foil" onClick={onClose}>
            {reserveLabel}
          </a>
          <div className="contents__hours">
            <p className={cx('t-caption', 'ink-accent')}>{status ? `${status.label}.` : ' '}</p>
            <dl className="t-small">
              {rows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
