import { ArrowLeft } from 'lucide-react'
import { Wordmark } from '@/components/marks'
import { menu } from '@/content/menu'
import { site } from '@/content/site.config'
import { Colophon } from '@/features/colophon/Colophon'
import { MenuExplorer } from '@/features/menu/MenuExplorer'
import { SeasonalCard } from '@/features/menu/MenuSection'
import { useCafeClock } from '@/lib/client'
import { openStatus } from '@/lib/hours'
import { countItems } from '@/lib/menu'

const BASE = import.meta.env.BASE_URL

/**
 * The whole menu on one light page, for table QR codes and sharing. No animation libraries:
 * it should open instantly on a phone at the table. Filters live in the address, so
 * /menu?c=desserts&veg=1 opens exactly that.
 */
export function MenuPage() {
  const clock = useCafeClock()
  const status = clock ? openStatus(clock, site.hours) : null

  return (
    <>
      <a className="skip-link" href="#dishes">
        Skip to the dishes
      </a>
      <header className="menu-page__bar" data-tone="noir">
        <div className="sheet menu-page__bar-inner">
          <a href={BASE} className="menu-page__home">
            <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            <Wordmark />
            <span className="visually-hidden">, back to the home page</span>
          </a>
          <p className="menu-page__status t-small" aria-live="off">
            {status ? status.label : ' '}
          </p>
        </div>
      </header>

      <main className="menu-page" data-tone="ivory">
        <div className="sheet">
          <header className="menu-page__head">
            <div className="menu-page__title">
              <h1 className="t-display">The menu</h1>
              <p className="t-lede ink-soft">
                {countItems(menu)} dishes and drinks, from the first espresso to the last slice of cheesecake. Search, filter, or scroll.
              </p>
            </div>
            <SeasonalCard />
          </header>

          <div id="dishes">
            <MenuExplorer mode="page" />
          </div>
        </div>
      </main>

      <Colophon onHomePage={false} />
    </>
  )
}
