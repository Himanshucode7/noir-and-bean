import { expect, test } from '@playwright/test'
import { menu, seasonal, type MenuItem } from '../../src/content/menu.ts'
import { coffee, kitchen } from '../../src/content/sections.ts'
import {
  allergenSentence,
  countItems,
  filterMenu,
  findItem,
  highlight,
  NO_FILTERS,
  normalise,
  readMenuParams,
  writeMenuParams,
} from '../../src/lib/menu.ts'

const allItems: MenuItem[] = menu.flatMap((category) => [...category.items])
const byName = (name: string) => allItems.find((item) => item.name === name)
const names = (query: string, extra: Partial<typeof NO_FILTERS> = {}) =>
  filterMenu(menu, { ...NO_FILTERS, query, ...extra }).flatMap((group) => group.items.map((item) => item.name))

test.describe('the menu data', () => {
  test('has the eleven categories of the brief, in order', () => {
    expect(menu.map((category) => category.name)).toEqual([
      'Espresso Bar',
      'Signature Coffee',
      'Cold Coffee',
      'Tea and Matcha',
      'Non-Coffee Beverages',
      'Breakfast',
      'All-Day Brunch',
      'Sandwiches',
      'Pasta and Light Meals',
      'Artisan Bakery',
      'Desserts',
    ])
  })

  test('keeps the prices given in the brief', () => {
    const prices: Record<string, number> = {
      Espresso: 140,
      Americano: 170,
      Cappuccino: 210,
      'Café Latte': 230,
      'Flat White': 240,
      'Dark Chocolate Mocha': 260,
      'Spanish Latte': 290,
      'Salted Caramel Latte': 310,
      'Classic Cold Brew': 250,
      'Vanilla Cold Brew': 290,
      'Iced Matcha Latte': 320,
      'Butter Croissant': 180,
      'Chocolate Croissant': 220,
      'Avocado Sourdough Toast': 380,
      'Grilled Chicken Sandwich': 340,
      'Creamy Mushroom Pasta': 420,
      'Classic Pancakes': 350,
      'Basque Cheesecake': 320,
      'Belgian Chocolate Brownie': 240,
    }
    for (const [name, price] of Object.entries(prices)) {
      expect(byName(name)?.price, name).toBe(price)
    }
  })

  test('gives every dish a unique id, a whole-rupee price and a description', () => {
    const ids = allItems.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const item of allItems) {
      expect(Number.isInteger(item.price) && item.price > 0, item.id).toBe(true)
      expect(item.description.length, item.id).toBeGreaterThan(10)
    }
    expect(countItems(menu)).toBe(allItems.length)
  })

  test('only links showcases to dishes that exist', () => {
    for (const drink of coffee.items) expect(findItem(menu, drink.menuId), drink.menuId).toBeDefined()
    for (const dish of kitchen.dishes) expect(findItem(menu, dish.menuId), dish.menuId).toBeDefined()
    for (const id of seasonal.itemIds) expect(findItem(menu, id)?.seasonal, id).toBe(true)
  })

  test('shows eight signature coffees', () => {
    expect(coffee.items).toHaveLength(8)
  })
})

test.describe('search', () => {
  test('ignores case, accents and punctuation', () => {
    expect(normalise('  Café LATTE! ')).toBe('cafe latte')
    expect(names('cafe')).toContain('Café Latte')
  })

  test('matches the start of words, so a few letters are enough', () => {
    expect(names('capp')).toContain('Cappuccino')
    expect(names('tte')).not.toContain('Café Latte')
  })

  test('needs every word, in any order', () => {
    expect(names('latte spanish')).toEqual(expect.arrayContaining(['Spanish Latte']))
    expect(names('latte spanish')).not.toContain('Café Latte')
  })

  test('also finds dishes by their other names', () => {
    expect(names('kaapi')).toContain('South Indian Filter Coffee')
  })

  test('returns nothing for a word that is not on the menu', () => {
    expect(filterMenu(menu, { ...NO_FILTERS, query: 'zzzz' })).toEqual([])
  })

  test('underlines only the letters that matched, at the start of a word', () => {
    expect(highlight('Café Latte', 'cafe')).toEqual([
      { text: 'Café', match: true },
      { text: ' Latte', match: false },
    ])
    expect(highlight('Iced Matcha Latte', 'at')).toEqual([{ text: 'Iced Matcha Latte', match: false }])
  })
})

test.describe('filters', () => {
  const kept = (extra: Partial<typeof NO_FILTERS>) => filterMenu(menu, { ...NO_FILTERS, ...extra }).flatMap((group) => group.items)

  test('vegan shows only vegan dishes', () => {
    const items = kept({ vegan: true })
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((item) => item.diet === 'vegan')).toBe(true)
  })

  test('vegetarian includes vegan dishes and leaves out egg and meat', () => {
    const items = kept({ vegetarian: true })
    expect(items.every((item) => item.diet === 'veg' || item.diet === 'vegan')).toBe(true)
    expect(items.some((item) => item.diet === 'vegan')).toBe(true)
  })

  test('signatures shows only house signatures', () => {
    const items = kept({ signature: true })
    expect(items.length).toBeGreaterThanOrEqual(8)
    expect(items.every((item) => item.signature)).toBe(true)
  })

  test('combine with search', () => {
    expect(names('croissant', { vegetarian: true })).not.toContain('Smoked Chicken and Cheddar Croissant')
    expect(names('croissant', { vegetarian: true })).toContain('Butter Croissant')
  })
})

test.describe('shareable menu addresses', () => {
  test('read a category and filters from the address', () => {
    expect(readMenuParams('?c=desserts&q=tart&veg=1', menu)).toEqual({
      category: 'desserts',
      filters: { query: 'tart', vegetarian: true, vegan: false, signature: false },
    })
  })

  test('ignore a category that does not exist', () => {
    expect(readMenuParams('?c=nope', menu).category).toBeNull()
  })

  test('write back only what is set, and read back the same', () => {
    const filters = { ...NO_FILTERS, query: ' flat white ', signature: true }
    const search = writeMenuParams('espresso-bar', filters)
    expect(search).toBe('?c=espresso-bar&q=flat+white&signature=1')
    expect(readMenuParams(search, menu).filters).toEqual({ ...filters, query: 'flat white' })
    expect(writeMenuParams(null, NO_FILTERS)).toBe('')
  })
})

test('lists allergens in a sentence, in a fixed order', () => {
  expect(allergenSentence(['gluten', 'milk'])).toBe('Contains milk and gluten.')
  expect(allergenSentence(['egg', 'milk', 'gluten'])).toBe('Contains milk, gluten and egg.')
  expect(allergenSentence([])).toBe('')
})
