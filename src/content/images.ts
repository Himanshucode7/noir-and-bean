/**
 * PHOTOGRAPH SLOTS
 * ----------------------------------------------------------------------------
 * Every photograph on the site has a named slot. To fill one:
 *
 *   1. Save the image as  assets-source/<folder>/<name>.png  (or .jpg / .webp),
 *      e.g. assets-source/coffee/flat-white.png
 *   2. Run  npm run assets   (also runs automatically before `dev` and `build`)
 *
 * Until a file exists the site shows an "unprinted plate" in its place, so the
 * layout never breaks. Optional slots are left out of the page entirely.
 * ASSET_REQUIREMENTS.md has a generation prompt for every slot below.
 *
 * This file must stay free of imports: the asset script reads it directly.
 */

export type Ratio = '16:9' | '3:2' | '2:3' | '1:1'

export interface ImageSlot {
  /** "<folder>/<name>" — matches assets-source/<folder>/<name>.(png|jpg|jpeg|webp) */
  id: string
  /** Shape the layout reserves for this photograph. Other shapes are cropped to fit. */
  ratio: Ratio
  /** What the photograph shows, for screen readers. */
  alt: string
  /** CSS object-position used when cropping, e.g. "50% 40%". */
  focus?: string
  /** Optional slots are omitted from the page until a file exists. */
  optional?: boolean
}

export const imageSlots = [
  // Cover --------------------------------------------------------------------
  {
    id: 'hero/cover',
    ratio: '16:9',
    focus: '70% 62%',
    alt: 'A cappuccino with a rosetta in a cream, gold-rimmed cup on a walnut table, late sun falling across it from the window, an olive velvet banquette and a brass wall lamp behind.',
  },
  {
    id: 'hero/cover-portrait',
    ratio: '2:3',
    focus: '50% 70%',
    alt: 'A cappuccino with a rosetta in a cream, gold-rimmed cup on a walnut table in warm window light, an olive velvet banquette behind.',
  },

  // Signature coffee -----------------------------------------------------------
  { id: 'coffee/classic-espresso', ratio: '2:3', alt: 'A short espresso with thick hazel crema in a small cream cup on a walnut counter.' },
  { id: 'coffee/cappuccino', ratio: '2:3', alt: 'A cappuccino with a glossy cap of foam and a rosetta, in a cream cup with a gold rim.' },
  { id: 'coffee/flat-white', ratio: '2:3', alt: 'A flat white with fine latte art on a walnut table in window light.' },
  { id: 'coffee/spanish-latte', ratio: '2:3', alt: 'A Spanish latte in a clear glass, layers of condensed milk, espresso and milk visible through the side.' },
  { id: 'coffee/vanilla-cold-brew', ratio: '2:3', alt: 'Vanilla cold brew over one large clear ice cube in a tall glass beaded with condensation.' },
  { id: 'coffee/dark-chocolate-mocha', ratio: '2:3', alt: 'A dark chocolate mocha dusted with cocoa, a square of dark chocolate on the saucer.' },
  { id: 'coffee/salted-caramel-latte', ratio: '2:3', alt: 'A salted caramel latte in a glass cup with a ribbon of caramel and flakes of sea salt.' },
  { id: 'coffee/iced-matcha-latte', ratio: '2:3', alt: 'An iced matcha latte, green matcha drifting down through milk and ice in a tall glass.' },
  { id: 'coffee/winter-cinnamon-latte', ratio: '1:1', optional: true, alt: 'A cinnamon latte with a cinnamon stick on the saucer, on a walnut table in low winter light.' },

  // The craft -------------------------------------------------------------------
  { id: 'preparation/roasted-beans', ratio: '1:1', alt: 'Freshly roasted coffee beans in a brass scoop, their oils catching the light.' },
  { id: 'preparation/grinding', ratio: '1:1', alt: 'Fresh grounds falling from the grinder into a portafilter held by a barista.' },
  { id: 'preparation/extraction', ratio: '1:1', alt: 'Two streams of espresso pouring from the portafilter into a cream cup.' },
  { id: 'preparation/steaming', ratio: '1:1', alt: 'A steel milk pitcher under the steam wand, a wisp of steam rising.' },
  { id: 'preparation/latte-art-pour', ratio: '1:1', alt: 'A barista pouring steamed milk into a cup, drawing a rosetta through the crema.' },
  { id: 'preparation/the-cup', ratio: '1:1', alt: 'The finished cappuccino on its saucer with a gold spoon, on a walnut table.' },

  // From the kitchen -------------------------------------------------------------
  { id: 'food/butter-croissant', ratio: '1:1', alt: 'A golden, flaky butter croissant on a cream plate.' },
  { id: 'food/avocado-sourdough-toast', ratio: '3:2', alt: 'Smashed avocado on toasted sourdough with pickled onion, chilli and toasted seeds.' },
  { id: 'food/classic-pancakes', ratio: '2:3', alt: 'A stack of pancakes with butter melting and maple syrup running down the side.' },
  { id: 'food/creamy-mushroom-pasta', ratio: '3:2', alt: 'Creamy mushroom pasta with parmesan and thyme in a shallow cream bowl.' },
  { id: 'food/grilled-chicken-sandwich', ratio: '3:2', alt: 'A grilled chicken sandwich on toasted sourdough, cut in half to show the filling.' },
  { id: 'food/basque-cheesecake', ratio: '2:3', alt: 'A slice of burnt Basque cheesecake with a caramelised top and soft centre.' },
  { id: 'food/belgian-chocolate-brownie', ratio: '1:1', alt: 'A square of Belgian chocolate brownie with a crackled top.' },
  { id: 'food/spiced-pear-tart', ratio: '3:2', alt: 'A spiced pear and almond tart, one slice cut, with a spoonful of cream.' },

  // The space -----------------------------------------------------------------------
  { id: 'interiors/the-room', ratio: '16:9', alt: 'The café at mid-morning: walnut tables, olive velvet banquettes and brass pendant lights beneath tall, sunlit windows.' },
  { id: 'interiors/coffee-bar', ratio: '3:2', alt: 'The coffee bar: a walnut counter, a brass-trimmed espresso machine and shelves of cream cups.' },
  { id: 'interiors/window-seats', ratio: '2:3', alt: 'A small walnut table for two beside a tall window, sunlight across the chairs.' },
  { id: 'interiors/velvet-banquette', ratio: '3:2', alt: 'An olive velvet banquette beneath a brass pendant light, a round walnut table in front.' },
  { id: 'interiors/reading-corner', ratio: '2:3', alt: 'A leather armchair beside a bookshelf and a brass floor lamp in a quiet corner.' },
  { id: 'interiors/evening', ratio: '3:2', alt: 'The café in the evening, candles and pendant lights glowing against a dusk window.' },
  { id: 'interiors/terrace', ratio: '3:2', optional: true, alt: 'A shaded terrace with walnut and cane chairs and potted olive trees.' },

  // Our story ----------------------------------------------------------------------
  { id: 'lifestyle/morning-light', ratio: '2:3', alt: "A guest's hands around a cup at a sunlit window table, a book open beside it." },
  { id: 'lifestyle/brunch-for-two', ratio: '3:2', alt: 'Brunch for two from above: pancakes, avocado toast and two flat whites, hands reaching in.' },
  { id: 'lifestyle/work-table', ratio: '1:1', alt: 'A laptop, a notebook and a flat white on a walnut table by the window.' },
  { id: 'lifestyle/served-with-care', ratio: '1:1', alt: "A barista's hands setting a cappuccino down on the walnut bar." },
  { id: 'lifestyle/house-book', ratio: '3:2', focus: '60% 50%', alt: "The café's leather-bound house book on a walnut table, a gold coffee sprig embossed on its cover." },

  // Social strip (optional) --------------------------------------------------------
  { id: 'social/morning-pour', ratio: '1:1', optional: true, alt: 'Morning light on the bar as a barista pours.' },
  { id: 'social/croissant-window', ratio: '1:1', optional: true, alt: 'A croissant and an espresso on a sunlit windowsill.' },
  { id: 'social/table-for-two', ratio: '1:1', optional: true, alt: 'Two cups and a shared slice of cheesecake on a walnut table.' },
  { id: 'social/bar-at-dusk', ratio: '1:1', optional: true, alt: 'The bar at dusk with the pendant lights on.' },
  { id: 'social/menu-and-flat-white', ratio: '1:1', optional: true, alt: 'A printed menu card beside a flat white.' },
  { id: 'social/terrace-light', ratio: '1:1', optional: true, alt: 'Dappled sunlight across the terrace tables.' },
] as const satisfies readonly ImageSlot[]

export type SlotId = (typeof imageSlots)[number]['id']

export const slotById: Record<SlotId, ImageSlot> = Object.fromEntries(imageSlots.map((s) => [s.id, s])) as Record<SlotId, ImageSlot>
