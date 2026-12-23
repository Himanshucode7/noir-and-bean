import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { DietMark, Price } from '@/components/marks'
import { menu, menuFootnotes, type MenuCategory, type MenuItem } from '@/content/menu'
import { menuSection } from '@/content/sections'
import { site } from '@/content/site.config'
import { cx } from '@/lib/client'
import {
  allergenSentence,
  filterMenu,
  highlight,
  isFiltering,
  NO_FILTERS,
  readMenuParams,
  writeMenuParams,
  type MenuFilters,
} from '@/lib/menu'

interface MenuExplorerProps {
  /**
   * "browse": one category at a time beside a fixed panel (home page).
   * "page":   every category on one long page, with filters kept in the address
   *           so a link such as /menu?c=desserts&veg=1 can be shared or printed on a QR card.
   */
  mode: 'browse' | 'page'
  /** Rendered at the top of the control panel (the section's heading and introduction). */
  intro?: ReactNode
  /** Rendered after the dishes (the seasonal card on the home page). */
  aside?: ReactNode
}

interface MenuState {
  category: string
  filters: MenuFilters
}

const FIRST_CATEGORY = menu[0]!.id
const noSubscription = () => () => {}

/** Filters live in component state; in "page" mode they start from, and are written back to, the address bar. */
function useMenuState(syncAddress: boolean) {
  const initialSearch = useSyncExternalStore(
    noSubscription,
    () => (syncAddress ? window.location.search : ''),
    () => '',
  )
  const [edited, setEdited] = useState<MenuState | null>(null)

  const fromAddress = readMenuParams(initialSearch, menu)
  const state: MenuState = edited ?? { category: fromAddress.category ?? FIRST_CATEGORY, filters: fromAddress.filters }

  useEffect(() => {
    if (!syncAddress || !edited) return
    // Written a moment after typing stops: some browsers limit how often the address may change.
    const timer = window.setTimeout(() => {
      const category = edited.category === FIRST_CATEGORY ? null : edited.category
      const next = `${window.location.pathname}${writeMenuParams(category, edited.filters)}${window.location.hash}`
      window.history.replaceState(window.history.state, '', next)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [edited, syncAddress])

  return {
    state,
    setCategory: (category: string) => setEdited({ ...state, category }),
    setFilters: (patch: Partial<MenuFilters>) => setEdited({ ...state, filters: { ...state.filters, ...patch } }),
    clear: () => setEdited({ ...state, filters: NO_FILTERS }),
  }
}

export function MenuExplorer({ mode, intro, aside }: MenuExplorerProps) {
  const { state, setCategory, setFilters, clear } = useMenuState(mode === 'page')
  const { filters } = state
  const searchId = useId()
  const filtering = isFiltering(filters)
  const groups = filterMenu(menu, filters)
  const shown = groups.reduce((total, group) => total + group.items.length, 0)

  // Browsing shows one category; searching or filtering looks across the whole menu.
  const browsingOne = mode === 'browse' && !filtering
  const active = menu.find((category) => category.id === state.category) ?? menu[0]!
  const visible = browsingOne ? [{ category: active, items: [...active.items] }] : groups
  const DishHeading = mode === 'page' ? 'h3' : 'h4'
  const CategoryHeading = mode === 'page' ? 'h2' : 'h3'

  return (
    <div className={cx('carte', `carte--${mode}`)}>
      <div className="carte__panel">
        {intro}

        <div className="carte__controls">
        <div className="carte__search">
          <label htmlFor={searchId} className="visually-hidden">
            {menuSection.searchLabel}
          </label>
          <Search size={18} strokeWidth={1.5} aria-hidden="true" className="carte__search-icon" />
          <input
            id={searchId}
            type="search"
            className="field-input"
            placeholder={menuSection.searchPlaceholder}
            value={filters.query}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(event) => setFilters({ query: event.target.value })}
          />
          {filters.query ? (
            <button type="button" className="carte__search-clear hit" onClick={() => setFilters({ query: '' })} aria-label="Clear the search">
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <fieldset className="carte__diet">
          <legend className="visually-hidden">Show only</legend>
          <Check label="Vegetarian" checked={filters.vegetarian} onChange={(vegetarian) => setFilters({ vegetarian })} />
          <Check label="Vegan" checked={filters.vegan} onChange={(vegan) => setFilters({ vegan })} />
          <Check label="Signatures" checked={filters.signature} onChange={(signature) => setFilters({ signature })} />
        </fieldset>

        <nav className="carte__index" aria-label="Menu sections" data-lenis-prevent-horizontal="">
          <ul>
            {menu.map((category) => {
              const available = !filtering || groups.some((group) => group.category.id === category.id)
              return (
                <li key={category.id}>
                  {mode === 'browse' ? (
                    <button
                      type="button"
                      aria-current={browsingOne && category.id === active.id ? 'true' : undefined}
                      onClick={() => {
                        setCategory(category.id)
                        if (filtering) clear()
                      }}
                    >
                      {category.name}
                    </button>
                  ) : (
                    <a href={`#${category.id}`} aria-disabled={available ? undefined : 'true'} tabIndex={available ? undefined : -1}>
                      {category.name}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        {mode === 'browse' ? (
          <p className="carte__full">
            <a className="link" href={`${import.meta.env.BASE_URL}menu`}>
              {menuSection.fullMenuLink}
            </a>
          </p>
        ) : null}
        </div>
      </div>

      <div className="carte__body">
        <p className="visually-hidden" role="status">
          {filtering ? `${shown} ${shown === 1 ? 'dish' : 'dishes'} shown` : ''}
        </p>

        {filtering ? (
          <p className="carte__summary">
            <span>
              {shown === 0 ? 'Nothing matches' : `${shown} ${shown === 1 ? 'dish' : 'dishes'}`}
              {describeFilters(filters)}
            </span>
            <button type="button" className="link" onClick={clear}>
              Show the whole menu
            </button>
          </p>
        ) : null}

        {visible.length === 0 ? (
          <div className="carte__empty">
            <p className="t-h3">Nothing on the menu matches that.</p>
            <p className="ink-soft">Try a shorter word, or untick a filter. Our team will happily make most things without milk, egg or gluten: ask at the bar.</p>
          </div>
        ) : (
          visible.map(({ category, items }) => (
            <CategoryBlock
              key={category.id}
              category={category}
              items={items}
              query={filters.query}
              Heading={CategoryHeading}
              DishHeading={DishHeading}
              anchor={mode === 'page'}
            />
          ))
        )}

        <footer className="carte__notes t-small">
          <p>{menuFootnotes.milk}</p>
          <p>{menuFootnotes.currency}</p>
          <p>{menuFootnotes.allergy}</p>
          <p className="carte__key">
            <span>
              <span className="diet diet--veg" aria-hidden="true" /> Vegetarian
            </span>
            <span>
              <span className="diet diet--nonveg" aria-hidden="true" /> Contains egg, chicken or fish
            </span>
          </p>
          {site.demoNotice ? <p className="carte__demo">{site.demoNotice.long}</p> : null}
        </footer>
      </div>

      {aside}
    </div>
  )
}

function describeFilters(filters: MenuFilters): string {
  const parts: string[] = []
  if (filters.vegan) parts.push('vegan')
  else if (filters.vegetarian) parts.push('vegetarian')
  if (filters.signature) parts.push('signature')
  const kinds = parts.length ? `, ${parts.join(' and ')} only` : ''
  const query = filters.query.trim()
  return query ? ` for “${query}”${kinds}` : kinds
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="carte__check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="carte__box" aria-hidden="true" />
      <span>{label}</span>
    </label>
  )
}

interface CategoryBlockProps {
  category: MenuCategory
  items: readonly MenuItem[]
  query: string
  Heading: 'h2' | 'h3'
  DishHeading: 'h3' | 'h4'
  anchor: boolean
}

function CategoryBlock({ category, items, query, Heading, DishHeading, anchor }: CategoryBlockProps) {
  return (
    <section className="carte__category" id={anchor ? category.id : undefined} aria-labelledby={`${category.id}-title`}>
      <header className="carte__category-head">
        <Heading id={`${category.id}-title`} className="t-h3">
          {category.name}
        </Heading>
        <p className="t-small ink-soft">{category.note}</p>
      </header>
      <ul className="carte__dishes" role="list">
        {items.map((item) => (
          <Dish key={item.id} item={item} query={query} Heading={DishHeading} />
        ))}
      </ul>
    </section>
  )
}

function Dish({ item, query, Heading }: { item: MenuItem; query: string; Heading: 'h3' | 'h4' }) {
  const allergens = allergenSentence(item.allergens)
  return (
    <li className="dish" role="listitem">
      <div className="dish__top">
        <Heading className="dish__name">
          {item.diet ? <DietMark diet={item.diet} /> : null}
          <span className="dish__words">
            {highlight(item.name, query).map((part, index) => (part.match ? <mark key={index}>{part.text}</mark> : part.text))}
          </span>
        </Heading>
        <Price amount={item.price} bare className="dish__price" />
      </div>
      <p className="dish__desc">
        {item.signature ? <em className="dish__tag">House signature. </em> : null}
        {item.seasonal ? <em className="dish__tag">This winter. </em> : null}
        {item.description}
        {item.diet === 'vegan' || allergens ? (
          <span className="dish__contains">
            {' '}
            {item.diet === 'vegan' ? 'Vegan. ' : ''}
            {allergens}
          </span>
        ) : null}
      </p>
    </li>
  )
}
