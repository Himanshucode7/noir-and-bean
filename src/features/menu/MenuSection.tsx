import { Plate } from '@/components/Plate'
import { Price } from '@/components/marks'
import { menu, seasonal } from '@/content/menu'
import { menuSection } from '@/content/sections'
import { hasPhotograph } from '@/lib/assets'
import { findItem } from '@/lib/menu'
import { MenuExplorer } from './MenuExplorer'

/** The menu on the home page: the explorer in "browse" mode, with the seasonal card beside it. */
export function MenuSection() {
  return (
    <section id="menu" className="menu" data-tone="ivory" data-section="menu" aria-labelledby="menu-title">
      <div className="sheet">
        <hr className="rule menu__rule" data-reveal="rule" />
        <div className="menu__inner">
          <MenuExplorer
            mode="browse"
            intro={
              <header className="menu__intro">
                <h2 id="menu-title" className="t-h2">
                  {menuSection.headline}
                </h2>
                <p className="t-body ink-soft">{menuSection.lede}</p>
              </header>
            }
            aside={<SeasonalCard />}
          />
        </div>
      </div>
    </section>
  )
}

/** Four seasonal additions on a walnut card. The photograph is optional. */
export function SeasonalCard() {
  const items = seasonal.itemIds.map((id) => findItem(menu, id)).filter((item) => item !== undefined)
  if (items.length === 0) return null

  return (
    <aside className="season" data-tone="walnut" aria-labelledby="season-title">
      {hasPhotograph('coffee/winter-cinnamon-latte') ? (
        <Plate className="season__plate" slot="coffee/winter-cinnamon-latte" sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 50vw, 86vw" />
      ) : null}
      <h3 id="season-title" className="t-h3">
        {seasonal.title}
      </h3>
      <p className="season__intro t-small">{seasonal.intro}</p>
      <ul className="season__list" role="list">
        {items.map((item) => (
          <li className="season__item" role="listitem" key={item.id}>
            <h4>{item.name}</h4>
            <Price amount={item.price} />
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </aside>
  )
}
