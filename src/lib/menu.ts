/**
 * Menu lookups, search and filters. Pure functions, shared by both pages and the tests.
 */
import type { Allergen, Diet, MenuCategory, MenuItem } from '../content/menu.ts'

export interface MenuFilters {
  /** Free-text search. Every word must match somewhere in the dish. */
  query: string
  /** Show only dishes without meat, fish or egg. */
  vegetarian: boolean
  /** Show only dishes without any animal products. */
  vegan: boolean
  /** Show only house signatures. */
  signature: boolean
}

export const NO_FILTERS: MenuFilters = { query: '', vegetarian: false, vegan: false, signature: false }

/** Lower-case, accents removed ("Café" matches "cafe"), punctuation to spaces. */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function searchWords(query: string): string[] {
  const normalised = normalise(query)
  return normalised ? normalised.split(' ') : []
}

function haystack(item: MenuItem, category: MenuCategory): string {
  const diet = item.diet === 'vegan' ? 'vegan vegetarian veg' : item.diet === 'veg' ? 'vegetarian veg' : item.diet === 'egg' ? 'egg' : item.diet === 'nonveg' ? 'non veg chicken' : ''
  return normalise(
    [item.name, item.description, item.keywords ?? '', category.name, diet, item.signature ? 'signature' : '', item.seasonal ? 'seasonal winter' : ''].join(' '),
  )
}

export function matches(item: MenuItem, category: MenuCategory, filters: MenuFilters): boolean {
  if (filters.vegan && item.diet !== 'vegan') return false
  if (filters.vegetarian && item.diet !== 'veg' && item.diet !== 'vegan') return false
  if (filters.signature && !item.signature) return false
  const words = searchWords(filters.query)
  if (!words.length) return true
  const text = haystack(item, category)
  // Each word may match the start of any word in the dish, so "capp" finds "Cappuccino".
  return words.every((word) => text.startsWith(word) || text.includes(` ${word}`))
}

export interface FilteredCategory {
  category: MenuCategory
  items: MenuItem[]
}

export function filterMenu(categories: readonly MenuCategory[], filters: MenuFilters): FilteredCategory[] {
  return categories
    .map((category) => ({ category, items: category.items.filter((item) => matches(item, category, filters)) }))
    .filter((group) => group.items.length > 0)
}

export const isFiltering = (filters: MenuFilters) =>
  filters.query.trim() !== '' || filters.vegetarian || filters.vegan || filters.signature

export function findItem(categories: readonly MenuCategory[], id: string): MenuItem | undefined {
  for (const category of categories) {
    const item = category.items.find((i) => i.id === id)
    if (item) return item
  }
  return undefined
}

export function countItems(categories: readonly MenuCategory[]): number {
  return categories.reduce((total, category) => total + category.items.length, 0)
}

// ---------------------------------------------------------------- words for marks

export const DIET_LABEL: Record<Diet, string> = {
  veg: 'Vegetarian',
  vegan: 'Vegan',
  egg: 'Contains egg',
  nonveg: 'Non-vegetarian',
}

const ALLERGEN_ORDER: readonly Allergen[] = ['milk', 'gluten', 'egg', 'tree nuts', 'sesame', 'fish']

/** "Contains milk, gluten and egg." */
export function allergenSentence(allergens: readonly Allergen[] | undefined): string {
  if (!allergens || allergens.length === 0) return ''
  const sorted = ALLERGEN_ORDER.filter((a) => allergens.includes(a))
  if (sorted.length === 1) return `Contains ${sorted[0]}.`
  return `Contains ${sorted.slice(0, -1).join(', ')} and ${sorted[sorted.length - 1]}.`
}

// ---------------------------------------------------------------- search highlighting

export interface TextPart {
  text: string
  match: boolean
}

/** Splits a dish name so the letters that matched the search can be underlined. */
export function highlight(text: string, query: string): TextPart[] {
  const words = searchWords(query)
  if (!words.length) return [{ text, match: false }]

  // Compare on an accent-free, lower-case copy of the same length.
  const plain = Array.from(text, (ch) => {
    const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    return base.length === 1 ? base : ch.toLowerCase()
  }).join('')

  const marks = new Array<boolean>(text.length).fill(false)
  for (const word of words) {
    let from = 0
    while (from <= plain.length - word.length) {
      const at = plain.indexOf(word, from)
      if (at === -1) break
      const atWordStart = at === 0 || !/[a-z0-9]/.test(plain[at - 1]!)
      if (atWordStart) for (let i = at; i < at + word.length; i++) marks[i] = true
      from = at + 1
    }
  }

  const parts: TextPart[] = []
  for (let i = 0; i < text.length; i++) {
    const match = marks[i]!
    const last = parts[parts.length - 1]
    if (last && last.match === match) last.text += text[i]
    else parts.push({ text: text[i]!, match })
  }
  return parts
}

// ---------------------------------------------------------------- shareable addresses

/** Reads filters and the open category from a query string such as "?c=desserts&q=tart&veg=1". */
export function readMenuParams(search: string, categories: readonly MenuCategory[]): { category: string | null; filters: MenuFilters } {
  const params = new URLSearchParams(search)
  const c = params.get('c')
  return {
    category: c && categories.some((cat) => cat.id === c) ? c : null,
    filters: {
      query: (params.get('q') ?? '').slice(0, 60),
      vegetarian: params.get('veg') === '1',
      vegan: params.get('vegan') === '1',
      signature: params.get('signature') === '1',
    },
  }
}

export function writeMenuParams(category: string | null, filters: MenuFilters): string {
  const params = new URLSearchParams()
  if (category) params.set('c', category)
  if (filters.query.trim()) params.set('q', filters.query.trim())
  if (filters.vegetarian) params.set('veg', '1')
  if (filters.vegan) params.set('vegan', '1')
  if (filters.signature) params.set('signature', '1')
  const text = params.toString()
  return text ? `?${text}` : ''
}
