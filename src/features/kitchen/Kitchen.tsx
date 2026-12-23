import { Plate } from '@/components/Plate'
import { Price } from '@/components/marks'
import { menu } from '@/content/menu'
import { kitchen } from '@/content/sections'
import { findItem } from '@/lib/menu'

/** How wide each plate is drawn, in order, so the browser fetches the right file. */
const SIZES = [
  '(min-width: 1024px) 23vw, 46vw',
  '(min-width: 1024px) 23vw, 46vw',
  '(min-width: 1024px) 46vw, 92vw',
  '(min-width: 1024px) 38vw, 76vw',
  '(min-width: 1024px) 38vw, 76vw',
  '(min-width: 1024px) 23vw, 46vw',
  '(min-width: 1024px) 23vw, 46vw',
  '(min-width: 1024px) 46vw, 92vw',
]

/**
 * Eight dishes laid out like a magazine spread: mixed shapes, uneven tops, no two rows alike.
 * Positions are set per dish in src/styles/sections/kitchen.css.
 */
export function Kitchen() {
  return (
    <section id="kitchen" className="kitchen section" data-tone="ivory" data-section="kitchen" aria-labelledby="kitchen-title">
      <div className="sheet">
        <div className="kitchen__spread">
          <header className="kitchen__head">
            <h2 id="kitchen-title" className="t-h2" data-reveal="lift">
              {kitchen.headline}
            </h2>
            <p className="t-lede" data-reveal="settle">
              {kitchen.lede}
            </p>
          </header>

          {kitchen.dishes.map((dish, index) => {
            const item = findItem(menu, dish.menuId)
            if (!item) return null
            return (
              <article className={`kitchen__dish kitchen__dish--${index + 1}`} key={dish.menuId}>
                <Plate slot={dish.slot} sizes={SIZES[index] ?? '46vw'} />
                <div className="kitchen__label">
                  <h3 className="t-h4">{item.name}</h3>
                  <Price amount={item.price} className="kitchen__price" />
                  <p className="kitchen__line t-caption">{dish.line}</p>
                </div>
              </article>
            )
          })}

          <p className="kitchen__more">
            <a className="link" href="#menu">
              {kitchen.menuLink}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
