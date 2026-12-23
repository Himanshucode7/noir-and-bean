/**
 * THE MENU
 * ----------------------------------------------------------------------------
 * One list drives the menu on the home page, the full /menu page, the signature
 * coffee and kitchen showcases (which look prices up here by id) and the seasonal card.
 *
 * Prices are whole rupees. `diet` follows the Indian convention: veg (green dot),
 * egg and nonveg (brown triangle); vegan dishes are vegetarian and say so in words.
 * NOIR & BEAN is fictional: every dish and price here is illustrative.
 */

export type Diet = 'veg' | 'vegan' | 'egg' | 'nonveg'
export type Allergen = 'milk' | 'gluten' | 'egg' | 'tree nuts' | 'sesame' | 'fish'

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  /** Left out only for sets where the guest chooses. */
  diet?: Diet
  allergens?: readonly Allergen[]
  /** A house signature: marked on the menu and shown by the "Signatures" filter. */
  signature?: boolean
  /** On the menu for the current season only. */
  seasonal?: boolean
  /** Extra words the search should match, e.g. other names for the dish. */
  keywords?: string
}

export interface MenuCategory {
  id: string
  name: string
  /** One practical line under the heading: serving times, extras. */
  note: string
  items: readonly MenuItem[]
}

export const menuFootnotes = {
  milk: 'Oat or almond milk in any drink, 60.',
  currency: 'Prices are in Indian rupees. Taxes as applicable.',
  allergy: 'Our kitchen handles milk, gluten, eggs, nuts and sesame. Please tell us about any allergy before you order.',
} as const

export const menu: readonly MenuCategory[] = [
  {
    id: 'espresso-bar',
    name: 'Espresso Bar',
    note: 'Every coffee is a double shot unless you ask otherwise.',
    items: [
      { id: 'espresso', name: 'Espresso', description: 'A double shot, pulled short, with a hazel crema.', price: 140, diet: 'vegan', keywords: 'classic espresso black coffee shot' },
      { id: 'macchiato', name: 'Macchiato', description: 'Espresso marked with a spoonful of milk foam.', price: 160, diet: 'veg', allergens: ['milk'] },
      { id: 'cortado', name: 'Cortado', description: 'Equal parts espresso and warm, silky milk.', price: 190, diet: 'veg', allergens: ['milk'] },
      { id: 'americano', name: 'Americano', description: 'A double shot lengthened with hot water. Clean and bright.', price: 170, diet: 'vegan', keywords: 'black coffee long black' },
      { id: 'cappuccino', name: 'Cappuccino', description: 'Espresso under a deep, glossy cap of foam.', price: 210, diet: 'veg', allergens: ['milk'], signature: true },
      { id: 'cafe-latte', name: 'Café Latte', description: 'A double shot in plenty of steamed milk. Mild and round.', price: 230, diet: 'veg', allergens: ['milk'] },
      { id: 'flat-white', name: 'Flat White', description: 'Two ristretto shots under a thin layer of microfoam. Our strongest milk coffee.', price: 240, diet: 'veg', allergens: ['milk'], signature: true },
      { id: 'pour-over', name: 'Pour-Over', description: 'Filter coffee poured by hand, a cup at a time. Ask what is on the bar today.', price: 260, diet: 'vegan', keywords: 'filter v60 hand brew black coffee' },
      { id: 'south-indian-filter-coffee', name: 'South Indian Filter Coffee', description: 'Slow-dripped decoction and frothed milk, in a steel tumbler and davara.', price: 180, diet: 'veg', allergens: ['milk'], keywords: 'kaapi filter kapi' },
    ],
  },
  {
    id: 'signature-coffee',
    name: 'Signature Coffee',
    note: 'Our own recipes, made the same way every time.',
    items: [
      { id: 'spanish-latte', name: 'Spanish Latte', description: 'Espresso over sweetened condensed milk, finished with steamed milk.', price: 290, diet: 'veg', allergens: ['milk'], signature: true },
      { id: 'salted-caramel-latte', name: 'Salted Caramel Latte', description: 'Caramel made in our kitchen, a double shot and a pinch of sea salt.', price: 310, diet: 'veg', allergens: ['milk'], signature: true },
      { id: 'dark-chocolate-mocha', name: 'Dark Chocolate Mocha', description: 'Espresso stirred into melted dark chocolate, topped with steamed milk.', price: 260, diet: 'veg', allergens: ['milk'], signature: true, keywords: 'mocha cocoa' },
      { id: 'hazelnut-praline-latte', name: 'Hazelnut Praline Latte', description: 'Roasted hazelnut praline melted into a latte.', price: 300, diet: 'veg', allergens: ['milk', 'tree nuts'] },
      { id: 'cardamom-cortado', name: 'Cardamom Cortado', description: 'A cortado with freshly crushed green cardamom.', price: 220, diet: 'veg', allergens: ['milk'], keywords: 'elaichi' },
      { id: 'rose-pistachio-latte', name: 'Rose and Pistachio Latte', description: 'Rose syrup, espresso and steamed milk under crushed pistachio.', price: 320, diet: 'veg', allergens: ['milk', 'tree nuts'], keywords: 'gulab pista' },
      { id: 'affogato', name: 'Affogato', description: 'Vanilla gelato with a hot double shot poured over at the table.', price: 280, diet: 'veg', allergens: ['milk'], keywords: 'ice cream dessert' },
      { id: 'winter-cinnamon-latte', name: 'Winter Cinnamon Latte', description: 'A latte warmed with cinnamon and a little jaggery.', price: 300, diet: 'veg', allergens: ['milk'], seasonal: true, keywords: 'gur dalchini' },
      { id: 'dark-chocolate-hot-coffee', name: 'Dark Chocolate Hot Coffee', description: 'Thick dark hot chocolate with a double shot through it. For cold evenings.', price: 290, diet: 'veg', allergens: ['milk'], seasonal: true },
    ],
  },
  {
    id: 'cold-coffee',
    name: 'Cold Coffee',
    note: 'Cold brew is steeped slowly overnight.',
    items: [
      { id: 'classic-cold-brew', name: 'Classic Cold Brew', description: 'Served over clear ice. Smooth, sweet and low in acidity.', price: 250, diet: 'vegan' },
      { id: 'vanilla-cold-brew', name: 'Vanilla Cold Brew', description: 'Cold brew with vanilla bean syrup and a float of cream.', price: 290, diet: 'veg', allergens: ['milk'], signature: true },
      { id: 'iced-americano', name: 'Iced Americano', description: 'A double shot over ice and cold water.', price: 200, diet: 'vegan' },
      { id: 'iced-latte', name: 'Iced Latte', description: 'Espresso and cold milk over ice.', price: 250, diet: 'veg', allergens: ['milk'] },
      { id: 'iced-spanish-latte', name: 'Iced Spanish Latte', description: 'Our Spanish latte, shaken with ice.', price: 310, diet: 'veg', allergens: ['milk'] },
      { id: 'cold-brew-tonic', name: 'Cold Brew Tonic', description: 'Cold brew over tonic water with a strip of orange peel.', price: 280, diet: 'vegan' },
      { id: 'house-cold-coffee', name: 'House Cold Coffee', description: 'Blended thick with milk and vanilla gelato, the way Delhi likes it.', price: 270, diet: 'veg', allergens: ['milk'], keywords: 'frappe shake' },
    ],
  },
  {
    id: 'tea-and-matcha',
    name: 'Tea and Matcha',
    note: 'Loose-leaf teas are brewed by the pot. Matcha is whisked to order.',
    items: [
      { id: 'iced-matcha-latte', name: 'Iced Matcha Latte', description: 'Stone-ground matcha whisked to order, over cold milk and ice.', price: 320, diet: 'veg', allergens: ['milk'], signature: true, keywords: 'green tea' },
      { id: 'hot-matcha-latte', name: 'Hot Matcha Latte', description: 'Whisked matcha and steamed milk.', price: 300, diet: 'veg', allergens: ['milk'], keywords: 'green tea' },
      { id: 'strawberry-matcha', name: 'Strawberry Matcha', description: 'Crushed winter strawberries under cold milk and whisked matcha.', price: 340, diet: 'veg', allergens: ['milk'], seasonal: true },
      { id: 'masala-chai', name: 'Masala Chai', description: 'Assam tea simmered with ginger, cardamom and milk.', price: 160, diet: 'veg', allergens: ['milk'], keywords: 'tea chaa' },
      { id: 'darjeeling-black-tea', name: 'Darjeeling Black Tea', description: 'Light and floral. Best without milk.', price: 190, diet: 'vegan' },
      { id: 'kashmiri-kahwa', name: 'Kashmiri Kahwa', description: 'Green tea with saffron, cardamom, cinnamon and slivered almonds.', price: 210, diet: 'vegan', allergens: ['tree nuts'], keywords: 'kehwa' },
      { id: 'chamomile-and-honey', name: 'Chamomile and Honey', description: 'Whole chamomile flowers, with honey on the side.', price: 190, diet: 'veg', keywords: 'herbal caffeine free' },
    ],
  },
  {
    id: 'non-coffee-beverages',
    name: 'Non-Coffee Beverages',
    note: 'Pressed, blended and stirred to order.',
    items: [
      { id: 'belgian-hot-chocolate', name: 'Belgian Hot Chocolate', description: 'Dark chocolate melted into steamed milk.', price: 260, diet: 'veg', allergens: ['milk'], keywords: 'cocoa' },
      { id: 'turmeric-latte', name: 'Turmeric Latte', description: 'Haldi doodh, properly made: turmeric, ginger, black pepper and steamed milk.', price: 220, diet: 'veg', allergens: ['milk'], keywords: 'golden milk caffeine free' },
      { id: 'fresh-orange-juice', name: 'Fresh Orange Juice', description: 'Squeezed when you order. Nothing added.', price: 220, diet: 'vegan' },
      { id: 'sparkling-basil-lemonade', name: 'Sparkling Basil Lemonade', description: 'Fresh lime, basil and soda.', price: 200, diet: 'vegan', keywords: 'nimbu soda' },
      { id: 'peach-iced-tea', name: 'Peach Iced Tea', description: 'Cold-steeped black tea with peach.', price: 210, diet: 'vegan' },
      { id: 'banana-and-date-smoothie', name: 'Banana and Date Smoothie', description: 'Banana, dates, oats and milk, blended thick.', price: 260, diet: 'veg', allergens: ['milk', 'gluten'] },
      { id: 'tender-coconut-water', name: 'Tender Coconut Water', description: 'Chilled, with nothing added.', price: 180, diet: 'vegan', keywords: 'nariyal pani' },
    ],
  },
  {
    id: 'breakfast',
    name: 'Breakfast',
    note: 'Served from 8 am until noon.',
    items: [
      { id: 'classic-pancakes', name: 'Classic Pancakes', description: 'A stack of four with butter, maple syrup and seasonal fruit.', price: 350, diet: 'egg', allergens: ['milk', 'gluten', 'egg'], signature: true },
      { id: 'eggs-on-sourdough', name: 'Eggs on Sourdough', description: 'Two eggs, fried, poached or scrambled, on buttered sourdough.', price: 320, diet: 'egg', allergens: ['egg', 'gluten', 'milk'] },
      { id: 'masala-omelette', name: 'Masala Omelette', description: 'Three eggs with onion, green chilli and coriander, and toast.', price: 290, diet: 'egg', allergens: ['egg', 'gluten', 'milk'] },
      { id: 'akuri-on-toast', name: 'Akuri on Toast', description: 'Parsi-style scrambled eggs with tomato, chilli and coriander.', price: 320, diet: 'egg', allergens: ['egg', 'gluten', 'milk'] },
      { id: 'shakshuka', name: 'Shakshuka', description: 'Two eggs baked in spiced tomato and peppers, with sourdough.', price: 380, diet: 'egg', allergens: ['egg', 'gluten'] },
      { id: 'granola-and-yoghurt-bowl', name: 'Granola and Yoghurt Bowl', description: 'House granola, thick yoghurt, seasonal fruit and honey.', price: 320, diet: 'veg', allergens: ['milk', 'gluten', 'tree nuts'], keywords: 'curd dahi muesli' },
      { id: 'overnight-oats', name: 'Overnight Oats', description: 'Oats soaked in almond milk with chia, dates and toasted almonds.', price: 290, diet: 'vegan', allergens: ['gluten', 'tree nuts'] },
    ],
  },
  {
    id: 'all-day-brunch',
    name: 'All-Day Brunch',
    note: 'Served from opening until 5 pm.',
    items: [
      { id: 'avocado-sourdough-toast', name: 'Avocado Sourdough Toast', description: 'Smashed avocado, pickled onion, chilli and toasted seeds on sourdough.', price: 380, diet: 'vegan', allergens: ['gluten', 'sesame'], signature: true },
      { id: 'eggs-benedict-with-spinach', name: 'Eggs Benedict with Spinach', description: 'Poached eggs, wilted spinach and hollandaise on a toasted muffin.', price: 420, diet: 'egg', allergens: ['egg', 'gluten', 'milk'], keywords: 'florentine' },
      { id: 'smoked-chicken-benedict', name: 'Smoked Chicken Benedict', description: 'Poached eggs, smoked chicken and hollandaise on a toasted muffin.', price: 460, diet: 'nonveg', allergens: ['egg', 'gluten', 'milk'] },
      { id: 'brioche-french-toast', name: 'Brioche French Toast', description: 'Thick brioche with berry compote and whipped mascarpone.', price: 360, diet: 'egg', allergens: ['egg', 'gluten', 'milk'] },
      { id: 'mushrooms-on-toast', name: 'Mushrooms on Toast', description: 'Garlic and thyme mushrooms on sourdough with shaved parmesan.', price: 390, diet: 'veg', allergens: ['gluten', 'milk'] },
      { id: 'paneer-bhurji-on-toast', name: 'Paneer Bhurji on Toast', description: 'Soft spiced paneer with tomato and coriander on buttered sourdough.', price: 340, diet: 'veg', allergens: ['gluten', 'milk'] },
      { id: 'the-full-breakfast', name: 'The Full Breakfast', description: 'Two eggs, chicken sausage, grilled tomato, mushrooms, hash brown and toast.', price: 520, diet: 'nonveg', allergens: ['egg', 'gluten', 'milk'], keywords: 'english big' },
      { id: 'weekend-brunch-special', name: 'Weekend Brunch Special', description: 'Two brunch plates, two coffees and a pastry to share. Saturdays and Sundays until 3 pm.', price: 1250, seasonal: true, keywords: 'for two set' },
    ],
  },
  {
    id: 'sandwiches',
    name: 'Sandwiches',
    note: 'Toasted to order, with dressed leaves.',
    items: [
      { id: 'grilled-chicken-sandwich', name: 'Grilled Chicken Sandwich', description: 'Chargrilled chicken, basil pesto, roasted peppers and rocket on sourdough.', price: 340, diet: 'nonveg', allergens: ['gluten', 'milk', 'tree nuts'], signature: true },
      { id: 'caprese-focaccia', name: 'Caprese Focaccia', description: 'Tomato, fresh mozzarella and basil on olive-oil focaccia.', price: 320, diet: 'veg', allergens: ['gluten', 'milk'] },
      { id: 'bombay-masala-toastie', name: 'Bombay Masala Toastie', description: 'Spiced potato, beetroot, green chutney and cheese, pressed until crisp.', price: 280, diet: 'veg', allergens: ['gluten', 'milk'], keywords: 'sandwich aloo' },
      { id: 'smoked-chicken-and-cheddar-croissant', name: 'Smoked Chicken and Cheddar Croissant', description: 'A butter croissant filled with smoked chicken, cheddar and mustard.', price: 360, diet: 'nonveg', allergens: ['gluten', 'milk'] },
      { id: 'pesto-paneer-panini', name: 'Pesto Paneer Panini', description: 'Grilled paneer, basil pesto and roasted peppers.', price: 330, diet: 'veg', allergens: ['gluten', 'milk', 'tree nuts'] },
      { id: 'roasted-vegetable-and-hummus-ciabatta', name: 'Roasted Vegetable and Hummus Ciabatta', description: 'Roasted aubergine, courgette and peppers with hummus.', price: 310, diet: 'vegan', allergens: ['gluten', 'sesame'] },
    ],
  },
  {
    id: 'pasta-and-light-meals',
    name: 'Pasta and Light Meals',
    note: 'Served from noon until the kitchen closes, an hour before we do.',
    items: [
      { id: 'creamy-mushroom-pasta', name: 'Creamy Mushroom Pasta', description: 'Fettuccine in a mushroom and thyme cream with shaved parmesan.', price: 420, diet: 'veg', allergens: ['gluten', 'milk'], signature: true },
      { id: 'spaghetti-aglio-e-olio', name: 'Spaghetti Aglio e Olio', description: 'Garlic, chilli and parsley in good olive oil.', price: 360, diet: 'vegan', allergens: ['gluten'] },
      { id: 'basil-pesto-penne', name: 'Basil Pesto Penne', description: 'Fresh basil pesto, cherry tomatoes and parmesan.', price: 400, diet: 'veg', allergens: ['gluten', 'milk', 'tree nuts'] },
      { id: 'penne-arrabbiata', name: 'Penne Arrabbiata', description: 'Slow-cooked tomato with garlic and plenty of chilli.', price: 380, diet: 'vegan', allergens: ['gluten'] },
      { id: 'grilled-chicken-alfredo', name: 'Grilled Chicken Alfredo', description: 'Fettuccine in parmesan cream with chargrilled chicken.', price: 460, diet: 'nonveg', allergens: ['gluten', 'milk'], keywords: 'pasta' },
      { id: 'chicken-caesar-salad', name: 'Chicken Caesar Salad', description: 'Cos lettuce, grilled chicken, parmesan and sourdough croutons.', price: 390, diet: 'nonveg', allergens: ['egg', 'milk', 'gluten', 'fish'] },
      { id: 'roasted-pumpkin-and-quinoa-salad', name: 'Roasted Pumpkin and Quinoa Salad', description: 'Roasted pumpkin, quinoa, rocket and toasted seeds with a lemon dressing.', price: 360, diet: 'vegan', allergens: ['sesame'] },
      { id: 'tomato-and-basil-soup', name: 'Tomato and Basil Soup', description: 'Roasted tomato soup with a slice of buttered sourdough.', price: 260, diet: 'veg', allergens: ['milk', 'gluten'] },
    ],
  },
  {
    id: 'artisan-bakery',
    name: 'Artisan Bakery',
    note: 'Baked each morning, in small batches.',
    items: [
      { id: 'butter-croissant', name: 'Butter Croissant', description: 'Three days in the making. Crisp outside, soft and open within.', price: 180, diet: 'veg', allergens: ['gluten', 'milk'] },
      { id: 'chocolate-croissant', name: 'Chocolate Croissant', description: 'Two batons of dark chocolate in butter pastry.', price: 220, diet: 'veg', allergens: ['gluten', 'milk'], keywords: 'pain au chocolat' },
      { id: 'almond-croissant', name: 'Almond Croissant', description: 'Filled and topped with almond frangipane, then baked a second time.', price: 240, diet: 'egg', allergens: ['gluten', 'milk', 'egg', 'tree nuts'] },
      { id: 'cinnamon-roll', name: 'Cinnamon Roll', description: 'Soft, sticky and warm, with a cream cheese glaze.', price: 220, diet: 'egg', allergens: ['gluten', 'milk', 'egg'] },
      { id: 'banana-walnut-bread', name: 'Banana Walnut Bread', description: 'A thick slice, toasted, with salted butter.', price: 180, diet: 'egg', allergens: ['gluten', 'milk', 'egg', 'tree nuts'] },
      { id: 'blueberry-muffin', name: 'Blueberry Muffin', description: 'Full of blueberries, with a crumble top.', price: 190, diet: 'egg', allergens: ['gluten', 'milk', 'egg'] },
      { id: 'cheddar-and-chive-scone', name: 'Cheddar and Chive Scone', description: 'Savoury and crumbly. Best warm, with butter.', price: 200, diet: 'veg', allergens: ['gluten', 'milk'] },
      { id: 'sourdough-loaf', name: 'Sourdough Loaf', description: 'Slow-fermented, with a dark crust. To take home, whole.', price: 320, diet: 'vegan', allergens: ['gluten'], keywords: 'bread' },
    ],
  },
  {
    id: 'desserts',
    name: 'Desserts',
    note: 'Made in our kitchen. Ask about whole cakes to order.',
    items: [
      { id: 'basque-cheesecake', name: 'Basque Cheesecake', description: 'Burnt on top, barely set in the middle.', price: 320, diet: 'egg', allergens: ['milk', 'egg', 'gluten'], signature: true },
      { id: 'belgian-chocolate-brownie', name: 'Belgian Chocolate Brownie', description: 'Dense, dark and fudgy, with flakes of sea salt.', price: 240, diet: 'egg', allergens: ['milk', 'egg', 'gluten'] },
      { id: 'tiramisu', name: 'Tiramisu', description: 'Mascarpone, sponge fingers and our own espresso. No alcohol.', price: 340, diet: 'egg', allergens: ['milk', 'egg', 'gluten'] },
      { id: 'lemon-tart', name: 'Lemon Tart', description: 'Sharp lemon curd in a crisp butter pastry case.', price: 280, diet: 'egg', allergens: ['milk', 'egg', 'gluten'] },
      { id: 'spiced-pear-and-almond-tart', name: 'Spiced Pear and Almond Tart', description: 'Poached winter pears baked in almond frangipane.', price: 300, diet: 'egg', allergens: ['milk', 'egg', 'gluten', 'tree nuts'], seasonal: true },
      { id: 'dark-chocolate-mousse', name: 'Dark Chocolate Mousse', description: 'Whipped dark chocolate, made without dairy or egg.', price: 260, diet: 'vegan' },
      { id: 'vanilla-bean-gelato', name: 'Vanilla Bean Gelato', description: 'Two scoops. Add a shot of espresso for 80.', price: 180, diet: 'veg', allergens: ['milk'], keywords: 'ice cream' },
    ],
  },
]

/** The seasonal card beside the menu. Items are the ones marked `seasonal` above. */
export const seasonal = {
  title: 'This winter',
  intro: 'Four additions for the cold months, on the menu until the end of February.',
  itemIds: ['winter-cinnamon-latte', 'dark-chocolate-hot-coffee', 'strawberry-matcha', 'weekend-brunch-special'],
} as const
