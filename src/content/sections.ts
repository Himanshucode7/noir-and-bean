/**
 * COPY AND PHOTOGRAPH CHOICES FOR EVERY SECTION OF THE HOME PAGE
 * ----------------------------------------------------------------------------
 * Headlines, paragraphs, captions and which photograph slot each one uses.
 * Prices are never typed here: showcases look them up in menu.ts by `menuId`.
 *
 * House rules for copy: short sentences, plain words, nothing invented that a
 * guest could mistake for a fact about a real business (no awards, founders,
 * customer numbers or sourcing claims).
 */
import type { SlotId } from './images'

// ---------------------------------------------------------------- navigation

export interface NavItem {
  label: string
  /** The section's id on the home page. */
  id: string
}

/** Order here is the order in the header and in the Contents list. */
export const navigation: readonly NavItem[] = [
  { label: 'Our Coffee', id: 'coffee' },
  { label: 'Menu', id: 'menu' },
  { label: 'Our Story', id: 'story' },
  { label: 'The Space', id: 'space' },
  { label: 'Experiences', id: 'experiences' },
  { label: 'Visit Us', id: 'visit' },
]

export const reserveLabel = 'Reserve a Table'

/** Which header entry is "current" while each section is on screen. */
export const sectionOwner: Record<string, string> = {
  coffee: 'coffee',
  craft: 'coffee',
  kitchen: 'menu',
  menu: 'menu',
  story: 'story',
  space: 'space',
  experiences: 'experiences',
  visit: 'visit',
}

// ---------------------------------------------------------------- cover

export const cover = {
  headline: ['Slow mornings.', 'Exceptional coffee.'],
  supporting: 'A neighbourhood coffee house celebrating thoughtfully crafted coffee, seasonal food and moments worth staying for.',
  primary: { label: 'Explore Our Menu', href: '#menu' },
  secondary: { label: 'Reserve a Table', href: '#reserve' },
  caption: 'The house cappuccino, four in the afternoon.',
} as const

// ---------------------------------------------------------------- preface

export const preface = {
  headline: 'More than a cup of coffee.',
  paragraphs: [
    'Noir & Bean is a neighbourhood coffee house for slow mornings, long lunches and the last cup of the evening. We make coffee with care, cook simply from the season, and keep the room warm enough that you will want to stay.',
    'Take the table by the window. Nobody will hurry you.',
  ],
  statement: 'A little slower. A little better.',
  plate: { slot: 'lifestyle/house-book' as SlotId, caption: 'The house book, on the corner table.' },
} as const

// ---------------------------------------------------------------- signature coffee

export interface SignatureCoffee {
  /** The dish in menu.ts this row takes its price from. */
  menuId: string
  name: string
  /** One line: what it is and how it tastes. */
  note: string
  slot: SlotId
}

export const coffee = {
  headline: 'Eight signatures.',
  lede: 'The cups we make most often, and the ones we would pour for a friend.',
  items: [
    { menuId: 'espresso', name: 'Classic Espresso', note: 'A double shot, pulled short. Dark cocoa, toasted almond, a long sweet finish.', slot: 'coffee/classic-espresso' },
    { menuId: 'cappuccino', name: 'Cappuccino', note: 'Espresso under a deep, glossy cap of foam. The cup on our cover.', slot: 'coffee/cappuccino' },
    { menuId: 'flat-white', name: 'Flat White', note: 'Two ristretto shots and a thin layer of microfoam. Strong and silky.', slot: 'coffee/flat-white' },
    { menuId: 'spanish-latte', name: 'Spanish Latte', note: 'Espresso over sweetened condensed milk. Round, creamy, quietly sweet.', slot: 'coffee/spanish-latte' },
    { menuId: 'vanilla-cold-brew', name: 'Vanilla Cold Brew', note: 'Steeped overnight, with vanilla bean and a float of cream.', slot: 'coffee/vanilla-cold-brew' },
    { menuId: 'dark-chocolate-mocha', name: 'Dark Chocolate Mocha', note: 'Espresso stirred into melted dark chocolate. More cocoa than sugar.', slot: 'coffee/dark-chocolate-mocha' },
    { menuId: 'salted-caramel-latte', name: 'Salted Caramel Latte', note: 'Caramel from our own kitchen, a double shot, a pinch of sea salt.', slot: 'coffee/salted-caramel-latte' },
    { menuId: 'iced-matcha-latte', name: 'Iced Matcha Latte', note: 'Matcha whisked to order over cold milk. Grassy, cool, gently sweet.', slot: 'coffee/iced-matcha-latte' },
  ] satisfies SignatureCoffee[],
  menuLink: 'Every coffee, with prices',
} as const

// ---------------------------------------------------------------- the craft

export type CraftDrawing = 'beans' | 'grind' | 'extract' | 'steam' | 'pour' | 'cup'

export interface CraftStep {
  name: string
  /** The line shown while this step is lit. */
  sentence: string
  slot: SlotId
  drawing: CraftDrawing
}

export const craft = {
  headline: 'Six steps to every cup.',
  lede: 'Nothing here is hurried, and nothing is left to chance.',
  steps: [
    { name: 'The beans', sentence: 'It starts with beans rested after roasting and weighed for every cup.', slot: 'preparation/roasted-beans', drawing: 'beans' },
    { name: 'The grind', sentence: 'Ground seconds before brewing, and adjusted through the day as the weather turns.', slot: 'preparation/grinding', drawing: 'grind' },
    { name: 'The extraction', sentence: 'Twenty-eight seconds, give or take. We taste the first shot every morning.', slot: 'preparation/extraction', drawing: 'extract' },
    { name: 'The milk', sentence: 'Steamed to sixty degrees, where milk is at its sweetest.', slot: 'preparation/steaming', drawing: 'steam' },
    { name: 'The pour', sentence: 'Poured by hand, slowly, so the crema folds into the milk.', slot: 'preparation/latte-art-pour', drawing: 'pour' },
    { name: 'The cup', sentence: 'Then it is yours. Warm cup, saucer, spoon on the right.', slot: 'preparation/the-cup', drawing: 'cup' },
  ] satisfies CraftStep[],
} as const

// ---------------------------------------------------------------- from the kitchen

export interface KitchenDish {
  menuId: string
  slot: SlotId
  /** Short italic line beneath the name. */
  line: string
}

export const kitchen = {
  headline: 'From the kitchen.',
  lede: 'Baked before the doors open, cooked when you order, and changed a little with the season.',
  dishes: [
    { menuId: 'butter-croissant', slot: 'food/butter-croissant', line: 'Three days in the making' },
    { menuId: 'classic-pancakes', slot: 'food/classic-pancakes', line: 'Butter, maple, seasonal fruit' },
    { menuId: 'avocado-sourdough-toast', slot: 'food/avocado-sourdough-toast', line: 'Pickled onion, chilli, toasted seeds' },
    { menuId: 'creamy-mushroom-pasta', slot: 'food/creamy-mushroom-pasta', line: 'Thyme cream, shaved parmesan' },
    { menuId: 'grilled-chicken-sandwich', slot: 'food/grilled-chicken-sandwich', line: 'Basil pesto, roasted peppers' },
    { menuId: 'basque-cheesecake', slot: 'food/basque-cheesecake', line: 'Burnt on top, barely set' },
    { menuId: 'belgian-chocolate-brownie', slot: 'food/belgian-chocolate-brownie', line: 'Dark, fudgy, sea salt' },
    { menuId: 'spiced-pear-and-almond-tart', slot: 'food/spiced-pear-tart', line: 'This winter’s dessert' },
  ] satisfies KitchenDish[],
  menuLink: 'See everything we cook',
} as const

// ---------------------------------------------------------------- the menu

export const menuSection = {
  headline: 'The menu.',
  lede: 'Coffee, breakfast, brunch, bakes and desserts. Search it, or browse a page at a time.',
  fullMenuLink: 'Open the full menu on one page',
  searchLabel: 'Search the menu',
  searchPlaceholder: 'Flat white, pancakes, vegan…',
} as const

// ---------------------------------------------------------------- our story

export const story = {
  headline: ['Crafted with care.', 'Served with warmth.'],
  passages: [
    { head: 'The coffee.', text: 'Every cup starts with beans weighed on the bar and ground to order. We set the espresso each morning, taste it through the day, and steam milk only as far as it stays sweet.' },
    { head: 'The kitchen.', text: 'Breakfast is baked before the doors open. The rest of the menu follows the season, pears in winter and mangoes the week they arrive, and is cooked when you ask for it.' },
    { head: 'The room.', text: 'Walnut tables, velvet banquettes, brass lamps and tall windows. It was put together for lingering: the newspaper, the laptop, the second cup.' },
    { head: 'The welcome.', text: 'We would like to know your name and how you take your coffee. Stay as long as you like.' },
  ],
  plates: {
    tall: { slot: 'lifestyle/morning-light' as SlotId, caption: 'Morning, by the window.' },
    wide: { slot: 'lifestyle/brunch-for-two' as SlotId, caption: 'Brunch for two, most Sundays.' },
    left: { slot: 'lifestyle/served-with-care' as SlotId, caption: 'Yours.' },
    right: { slot: 'lifestyle/work-table' as SlotId, caption: 'An afternoon’s work.' },
  },
} as const

// ---------------------------------------------------------------- the space

export const space = {
  headline: 'Find your favourite corner.',
  lede: 'Sit at the bar and watch your coffee being made, take the banquette with friends, or disappear behind a book.',
  rooms: [
    { slot: 'interiors/the-room', caption: 'The room, mid-morning' },
    { slot: 'interiors/window-seats', caption: 'A table for two' },
    { slot: 'interiors/coffee-bar', caption: 'The bar' },
    { slot: 'interiors/reading-corner', caption: 'The reading corner' },
    { slot: 'interiors/velvet-banquette', caption: 'The banquette' },
    { slot: 'interiors/evening', caption: 'After dark' },
    { slot: 'interiors/terrace', caption: 'The terrace' },
  ] satisfies { slot: SlotId; caption: string }[],
} as const

// ---------------------------------------------------------------- experiences

export type ServiceAction =
  /** Opens the booking slip with this occasion chosen. */
  | { kind: 'reserve'; occasion: string; label: string }
  | { kind: 'link'; href: string; label: string }

export interface Service {
  id: string
  name: string
  detail: string
  action: ServiceAction
}

/** Occasions offered in the booking form. The first is the default. */
export const occasions = [
  { id: 'none', label: 'Just a table' },
  { id: 'coffee-date', label: 'A coffee date' },
  { id: 'weekend-brunch', label: 'Weekend brunch' },
  { id: 'birthday', label: 'A birthday' },
  { id: 'celebration', label: 'A private celebration' },
  { id: 'corporate', label: 'A coffee meeting' },
  { id: 'group', label: 'A group of eight or more' },
] as const

export const services: readonly Service[] = [
  { id: 'dine-in', name: 'Dine in', detail: 'Table service from the first coffee to the last. Walk in, or keep a table ahead.', action: { kind: 'reserve', occasion: 'none', label: 'Reserve a table' } },
  { id: 'takeaway', name: 'Takeaway', detail: 'Order at the bar. Coffee is ready in about five minutes, and travels in a cup that keeps it hot.', action: { kind: 'link', href: '#menu', label: 'See the menu' } },
  { id: 'delivery', name: 'Delivery', detail: 'Coffee, bakes and brunch, packed to arrive the way they left.', action: { kind: 'link', href: '#visit', label: 'How to order' } },
  { id: 'work-from-cafe', name: 'Work from the café', detail: 'Weekday mornings are the quietest. Sockets run the length of the banquette.', action: { kind: 'link', href: '#space', label: 'See the room' } },
  { id: 'wifi', name: 'Free Wi-Fi', detail: 'Fast and free at every table. The password is on your receipt.', action: { kind: 'link', href: '#visit', label: 'Opening hours' } },
  { id: 'coffee-dates', name: 'Coffee dates', detail: 'There are four tables for two by the window. Ask for one when you book.', action: { kind: 'reserve', occasion: 'coffee-date', label: 'Reserve for two' } },
  { id: 'weekend-brunch', name: 'Weekend brunch', detail: 'Saturdays and Sundays until 3 pm, with a brunch for two on the menu all winter.', action: { kind: 'reserve', occasion: 'weekend-brunch', label: 'Reserve for brunch' } },
  { id: 'birthdays', name: 'Birthdays', detail: 'Bring the candles. We will bake the cake to order, or serve the one you bring.', action: { kind: 'reserve', occasion: 'birthday', label: 'Plan a birthday' } },
  { id: 'private-celebrations', name: 'Private celebrations', detail: 'Take a corner or the whole room. We plan the menu with you beforehand.', action: { kind: 'reserve', occasion: 'celebration', label: 'Ask about a date' } },
  { id: 'corporate-coffee-meetings', name: 'Corporate coffee meetings', detail: 'A quiet table, a screen if you need one, and coffee that keeps arriving.', action: { kind: 'reserve', occasion: 'corporate', label: 'Reserve a meeting table' } },
  { id: 'group-reservations', name: 'Group reservations', detail: 'Tables for eight or more are set together. Tell us the number when you book.', action: { kind: 'reserve', occasion: 'group', label: 'Reserve for a group' } },
]

/**
 * The experiences paragraph. Strings are set as they are; pairs are links
 * [words shown, service id] that lead to that service's details below.
 */
export const experiences = {
  headline: 'Made for the moments in between.',
  paragraph: [
    'Come in for ',
    ['a slow breakfast', 'dine-in'],
    ', take ',
    ['a flat white to go', 'takeaway'],
    ', or have brunch ',
    ['brought to your door', 'delivery'],
    '. Stay the afternoon with ',
    ['your laptop', 'work-from-cafe'],
    ' and ',
    ['our Wi-Fi', 'wifi'],
    '. Bring someone for ',
    ['a coffee date', 'coffee-dates'],
    ', bring everyone for ',
    ['weekend brunch', 'weekend-brunch'],
    '. And for ',
    ['birthdays', 'birthdays'],
    ', ',
    ['private celebrations', 'private-celebrations'],
    ', ',
    ['coffee with the team', 'corporate-coffee-meetings'],
    ' or ',
    ['a long table of friends', 'group-reservations'],
    ', tell us what you have in mind.',
  ] as ReadonlyArray<string | readonly [string, string]>,
  detailsHeading: 'The details',
} as const

// ---------------------------------------------------------------- visit and reserve

export const visit = {
  headline: 'Visit us.',
  hoursHeading: 'Opening hours',
  findHeading: 'Find us',
  goodToKnowHeading: 'Good to know',
  contactHeading: 'Say hello',
  directionsLabel: 'Get directions',
  /** Shown in place of a contact link while that detail is unset in site.config.ts. */
  contactPlaceholder: {
    phone: 'A café’s own number appears here.',
    whatsapp: 'A café’s own WhatsApp appears here.',
    email: 'A café’s own email appears here.',
    delivery: 'A café’s own delivery listings are linked here.',
  },
} as const

export const reserve = {
  headline: 'Keep a table.',
  lede: 'Tell us when and how many. We will hold the table for fifteen minutes past your time.',
  submit: 'Request this table',
  demoNote: 'This form is a demonstration. Nothing you enter is sent or stored.',
  again: 'Make another request',
  /** Shown above the message a real guest would send by WhatsApp. */
  handoffHeading: 'On a live site, this message would go straight to the café:',
} as const

// ---------------------------------------------------------------- moments

export const moments = {
  headline: 'Lately, at the house.',
  /** Shown in this order. Slots without a file are skipped; the strip needs at least four. */
  pool: [
    'social/morning-pour',
    'social/croissant-window',
    'social/table-for-two',
    'social/bar-at-dusk',
    'social/menu-and-flat-white',
    'social/terrace-light',
    'lifestyle/served-with-care',
    'food/butter-croissant',
    'interiors/evening',
    'coffee/flat-white',
    'lifestyle/work-table',
    'food/basque-cheesecake',
  ] satisfies SlotId[],
  show: 6,
} as const

// ---------------------------------------------------------------- colophon

export const colophon = {
  closing: 'A little slower. A little better.',
  typeCredit: 'Set in Cormorant Garamond and Manrope.',
} as const
