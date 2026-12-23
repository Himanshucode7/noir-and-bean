import { useState } from 'react'
import { Plate } from '@/components/Plate'
import { Price } from '@/components/marks'
import { menu } from '@/content/menu'
import { coffee } from '@/content/sections'
import { useMediaQuery } from '@/lib/client'
import { findItem } from '@/lib/menu'

/**
 * Eight signature coffees as an index. On wide screens the list sits beside one fixed
 * plate that changes with the row under the pointer; on phones each coffee keeps its own
 * plate and the list becomes a row to swipe through. One list in the markup serves both.
 */
export function SignatureCoffee() {
  const [active, setActive] = useState(0)
  // The rows only act as controls where the single shared plate exists.
  const wide = useMediaQuery('(min-width: 1024px)')

  return (
    <section id="coffee" className="coffee section" data-tone="walnut" data-section="coffee" aria-labelledby="coffee-title">
      <div className="sheet">
        <header className="coffee__head">
          <h2 id="coffee-title" className="t-h2" data-reveal="lift">
            {coffee.headline}
          </h2>
          <p className="t-lede ink-soft" data-reveal="settle">
            {coffee.lede}
          </p>
        </header>

        {/* Below 1024px the list is a row to swipe through, so it takes focus for the arrow keys. */}
        <ol
          className="coffee__list"
          role="list"
          data-lenis-prevent-horizontal=""
          tabIndex={wide ? undefined : 0}
          aria-label={wide ? undefined : coffee.headline}
        >
          {coffee.items.map((item, index) => {
            const price = findItem(menu, item.menuId)?.price
            const isActive = index === active
            return (
              <li className="coffee__item" role="listitem" key={item.menuId} data-active={isActive ? '' : undefined}>
                <Plate
                  className="coffee__plate"
                  slot={item.slot}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 38vw, 74vw"
                  develop={false}
                />
                <div className="coffee__row" onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}>
                  <h3 className="coffee__name t-h3">
                    {wide ? (
                      <button type="button" aria-current={isActive ? 'true' : undefined} onFocus={() => setActive(index)} onClick={() => setActive(index)}>
                        {item.name}
                      </button>
                    ) : (
                      item.name
                    )}
                  </h3>
                  {price !== undefined ? <Price amount={price} className="coffee__price" /> : null}
                  <p className="coffee__note">{item.note}</p>
                </div>
              </li>
            )
          })}
        </ol>

        <p className="coffee__more">
          <a className="link" href="#menu">
            {coffee.menuLink}
          </a>
        </p>
      </div>
    </section>
  )
}
