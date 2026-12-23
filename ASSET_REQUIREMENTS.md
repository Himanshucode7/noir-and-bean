# NOIR & BEAN — photograph requirements

The site is built around named photograph slots. Until a slot has a file, the page shows a designed "unprinted plate" in its place, so nothing looks broken. Each photograph you add replaces its plate automatically.

**Status today:** 4 of 43 slots are filled (the two cover plates and two small crops, all derived from your existing hero image). **31 photographs are needed** for a complete demo; 8 more are optional.

## How to add a photograph

1. Generate the image (prompts below) and download it at the largest size offered.
2. Rename it to the slot's file name and save it in the matching folder inside `assets-source/`, for example `assets-source/coffee/flat-white.png`. PNG, JPG and WebP all work.
3. Run `npm run assets` (it also runs by itself before `npm run dev` and `npm run build`).

The script makes the AVIF and WebP sizes, updates the site and prints which slots are still empty. No code changes are needed. To check your progress visually, open the site with `?proof` on the end of the address (`http://localhost:5173/?proof`): every empty plate then shows the file name and shape it is waiting for.

Replacing a photograph later is the same: save the new file over the old one and run `npm run assets`.

## Generating in ChatGPT

Work in **one chat per section** so the images in it stay consistent with each other.

1. Start the chat by pasting the **house style** block below, followed by: *"Remember this style. I will ask for several photographs; apply it to every one."*
2. Send one prompt at a time. Each prompt already states its shape.
3. If a result drifts (different cup, different table, daylight from the left), reply: *"Same scene and props as the previous image, but …"* rather than starting again.
4. Reject and regenerate any image with lettering, a logo, a face, a second cup style, or light from the left.

### House style (paste first, in every chat)

```text
HOUSE STYLE for every photograph in this chat:

Editorial photography for NOIR & BEAN, a luxury coffee house. Photorealistic, shot on a full-frame camera,
50mm lens, f/2.8, shallow depth of field.

LIGHT: warm, low late-afternoon sunlight entering from a tall window on the RIGHT side of the frame, raking
across the scene and casting long soft shadows to the left. The rest of the room falls away into deep, warm
shadow. No flash, no studio lighting, no overhead glare.

PALETTE: near-black espresso brown (#14110F), dark walnut wood (#32231D), muted antique gold and aged brass
(#C5A46D), warm ivory ceramics and linen (#F1E8D9), muted olive green velvet (#727963). Nothing brighter or
more saturated than these.

PROPS AND SETTING: matte cream stoneware cups, saucers and plates with a thin gold rim; small gold teaspoons;
clear, plain, heavy-based glassware for cold drinks; oiled dark walnut tabletops and counters; an olive green
velvet banquette; dark panelled walls; aged brass wall lamps and pendant lights; ivory linen napkins.

MOOD: quiet, unhurried, intimate. Fine natural film grain, true-to-life colour, gentle contrast, and small
honest imperfections (a crumb, a drip, a wisp of steam).

NEVER: any text, lettering, logos, signage, menus with readable words, or watermarks. No faces (hands and
forearms only when a person appears). No plastic sheen, neon, HDR glow, fake bokeh lights, floating objects,
or props that are not listed above.
```

### Shapes and sizes

| Shape | Ask ChatGPT for | Smallest usable | Ideal |
|---|---|---|---|
| 16:9 | "wide 16:9 landscape" | 1672 × 941 | 2400 × 1350 |
| 3:2 | "3:2 landscape" | 1536 × 1024 | 2400 × 1600 |
| 2:3 | "2:3 portrait" | 1024 × 1536 | 1600 × 2400 |
| 1:1 | "square 1:1" | 1024 × 1024 | 2000 × 2000 |

A photograph in a slightly different shape still works: it is cropped to the slot from the centre. Keep the subject inside the middle 70% of the frame so nothing important is lost on phones.

---

## 1. Signature coffee — 8 photographs (needed)

**Where:** "Eight signatures", the walnut section after the introduction. On desktop all eight appear one at a time in the *same frame* as the visitor moves down the list, so they must match each other closely. On phones they form a swipeable row.

**Consistency rules for all eight:** 2:3 portrait. One drink only, centred left to right, its base sitting on the lower third of the frame. Camera about 30° above the table. The same walnut tabletop, the same dark panelled wall out of focus behind, the same window light from the right. Leave the top third of the frame as quiet dark wall.

| File | Drink | Prompt |
|---|---|---|
| `coffee/classic-espresso.png` | Classic Espresso | `2:3 portrait. A double espresso in a small matte cream stoneware demitasse with a thin gold rim, on its saucer with a small gold spoon. Thick hazel-brown crema with fine tiger striping. A small glass of water just behind, out of focus. Cup centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/cappuccino.png` | Cappuccino | `2:3 portrait. A cappuccino in a matte cream stoneware cup with a thin gold rim, on its saucer with a gold teaspoon. A glossy, domed cap of microfoam with a many-leaved rosetta poured into it. Cup centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/flat-white.png` | Flat White | `2:3 portrait. A flat white in a low, wide matte cream stoneware cup with a thin gold rim, on its saucer. A thin, silky layer of microfoam with a small, precise tulip in latte art, the coffee showing a rich hazel ring at the edge. Cup centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/spanish-latte.png` | Spanish Latte | `2:3 portrait. A Spanish latte in a clear, heavy-based glass on a small cream saucer: a pale layer of sweetened condensed milk at the bottom, warm milk above it, espresso bleeding down through the top in soft bands, a thin layer of foam. Sunlight glows through the layers from the right. Glass centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/vanilla-cold-brew.png` | Vanilla Cold Brew | `2:3 portrait. Vanilla cold brew in a tall, clear, heavy-based glass over one large crystal-clear ice cube, a float of cream curling down into the dark coffee, beads of condensation on the glass. A split vanilla pod lies on the walnut table beside it. Sunlight passes through the glass and throws an amber shadow to the left. Glass centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/dark-chocolate-mocha.png` | Dark Chocolate Mocha | `2:3 portrait. A dark chocolate mocha in a matte cream stoneware cup with a thin gold rim, on its saucer: deep brown surface with a simple heart in latte art and a light dusting of cocoa. Two small squares of dark chocolate rest on the saucer. Cup centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/salted-caramel-latte.png` | Salted Caramel Latte | `2:3 portrait. A salted caramel latte in a clear, heavy-based glass cup with a handle, on a cream saucer: milky coffee with a thin ribbon of amber caramel running down the inside of the glass, soft foam on top with a few flakes of sea salt. Glass centred, base on the lower third; dark panelled wall fills the top third.` |
| `coffee/iced-matcha-latte.png` | Iced Matcha Latte | `2:3 portrait. An iced matcha latte in a tall, clear, heavy-based glass: cold milk and clear ice below, vivid but natural green matcha drifting down through it from the top in soft clouds. A bamboo matcha whisk rests on the walnut table beside the glass. Sunlight passes through the glass from the right. Glass centred, base on the lower third; dark panelled wall fills the top third.` |

## 2. The craft — 5 photographs (needed), 1 to upgrade

**Where:** "Six steps to every cup", a strip of six square plates on noir that light up in order. Until these arrive the strip shows fine line drawings of each step.

**Consistency rules:** square. Close and dark: the subject fills about two thirds of the frame, the background is near-black. Same walnut bar, same brass-trimmed espresso machine, same barista (hands and forearms only, rolled ivory linen sleeves, dark apron). Light from the right.

| File | Step | Prompt |
|---|---|---|
| `preparation/roasted-beans.png` | 1. The beans | `Square 1:1. Close-up of freshly roasted coffee beans in a small aged-brass scoop resting on a dark walnut bar, a few beans spilled beside it. The beans are medium-dark with a soft sheen, each one sharply defined. Near-black background.` |
| `preparation/grinding.png` | 2. The grind | `Square 1:1. Close-up of fresh coffee grounds falling from a matte black grinder spout into a steel portafilter held by a barista's hand; fine particles catch the sunlight as they fall. Rolled ivory linen sleeve, dark apron, no face. Near-black background.` |
| `preparation/extraction.png` | 3. The extraction | `Square 1:1. Close-up of espresso extraction: two thin, syrupy, honey-coloured streams pouring from a steel portafilter's double spout into a matte cream stoneware cup with a thin gold rim, sitting on the drip tray of a brass-trimmed espresso machine. Crema forming in the cup. Near-black background.` |
| `preparation/steaming.png` | 4. The milk | `Square 1:1. Close-up of a polished steel milk pitcher held under the steam wand of a brass-trimmed espresso machine, a barista's hand on the side of the pitcher, a soft wisp of steam rising into the sunlight. Rolled ivory linen sleeve, no face. Near-black background.` |
| `preparation/latte-art-pour.png` | 5. The pour | `Square 1:1. Close-up from above and to the side: a barista's hands pouring steamed milk from a steel pitcher into a tilted matte cream stoneware cup with a thin gold rim, a rosetta half-drawn in the crema. Rolled ivory linen sleeves, dark apron, no face. Near-black background.` |
| `preparation/the-cup.png` | 6. The cup | *Filled by a crop of your hero (520 px). Upgrade when convenient:* `Square 1:1. The finished cappuccino with a rosetta in a matte cream stoneware cup with a thin gold rim, on its saucer with a gold teaspoon, on a dark walnut table. Long shadows fall to the left from the window light. Olive velvet banquette out of focus behind.` |

## 3. From the kitchen — 8 photographs (needed)

**Where:** "From the kitchen", the first ivory section: a loose arrangement of plates in mixed shapes, each captioned with the dish and its price.

**Consistency rules:** every dish on matte cream stoneware with a thin gold rim, on the same dark walnut table, with an ivory linen napkin or a gold fork allowed as the only extra. Real, slightly imperfect food. Shapes vary on purpose; keep each one as listed.

| File | Shape | Prompt |
|---|---|---|
| `food/butter-croissant.png` | 1:1 | `Square 1:1. A single golden butter croissant on a small matte cream plate with a thin gold rim, on a dark walnut table. Deeply laminated, glossy, crisp layers, a few flakes scattered on the plate. Seen from about 40° above. Dark background.` |
| `food/avocado-sourdough-toast.png` | 3:2 | `3:2 landscape. Avocado sourdough toast on a matte cream plate with a thin gold rim: two thick slices of toasted sourdough, roughly smashed avocado, thin rings of pickled red onion, chilli flakes, toasted seeds and a wedge of lime. Seen from about 45° above on a dark walnut table, an ivory linen napkin and a gold fork to the left.` |
| `food/classic-pancakes.png` | 2:3 | `2:3 portrait. A stack of four thick, golden pancakes on a matte cream plate with a thin gold rim, a pat of butter melting on top and maple syrup running down the side, a few fresh berries beside the stack. A small cream jug of syrup just behind. Seen from slightly above eye level on a dark walnut table; dark panelled wall behind.` |
| `food/creamy-mushroom-pasta.png` | 3:2 | `3:2 landscape. Creamy mushroom pasta in a wide, shallow matte cream bowl with a thin gold rim: ribbons of fettuccine in a glossy cream sauce, browned mushrooms, shaved parmesan, thyme leaves and cracked black pepper. Seen from about 45° above on a dark walnut table, a gold fork resting on the rim.` |
| `food/grilled-chicken-sandwich.png` | 3:2 | `3:2 landscape. A grilled chicken sandwich on toasted sourdough, cut in half and stacked to show the layers: chargrilled chicken, basil pesto, roasted red pepper, rocket and melted cheese. On a matte cream plate with a thin gold rim, a small heap of dressed leaves beside it. Seen from just above eye level on a dark walnut table.` |
| `food/basque-cheesecake.png` | 2:3 | `2:3 portrait. One tall slice of burnt Basque cheesecake on a small matte cream plate with a thin gold rim: deeply caramelised, almost black top, pale creamy centre that slumps slightly. A gold dessert fork beside it. Seen from just above eye level on a dark walnut table; dark panelled wall behind.` |
| `food/belgian-chocolate-brownie.png` | 1:1 | `Square 1:1. A thick square of dark chocolate brownie on a small matte cream plate with a thin gold rim: shiny, crackled top, dense fudgy middle, a few flakes of sea salt. Seen from about 40° above on a dark walnut table. Dark background.` |
| `food/spiced-pear-tart.png` | 3:2 | `3:2 landscape. A spiced pear and almond tart on a matte cream plate with a thin gold rim: fanned slices of poached pear set in golden frangipane, glazed, one slice cut and drawn slightly out, a spoonful of softly whipped cream beside it. Seen from about 45° above on a dark walnut table, a cinnamon stick and a star anise nearby.` |

## 4. The space — 6 photographs (needed), 1 optional

**Where:** "Find your favourite corner", a row of interior photographs that open full-screen.

**Consistency rules:** one room, seen from different places: dark panelled walls, walnut tables, olive velvet banquettes, aged brass lamps, tall windows on the right. Empty of people, or with one or two guests far away and out of focus. Tables may be laid with the house's cream cups.

| File | Shape | Prompt |
|---|---|---|
| `interiors/the-room.png` | 16:9 | `Wide 16:9 landscape. The whole café interior at mid-morning: a long room with dark panelled walls, round and square dark walnut tables, olive green velvet banquettes along the left wall, aged brass pendant lights, and tall steel-framed windows along the right letting in shafts of warm sunlight that fall across the tables and floor. No people. Shot from a corner at standing height.` |
| `interiors/coffee-bar.png` | 3:2 | `3:2 landscape. The coffee bar: a long dark walnut counter with a brass-trimmed espresso machine, a matte black grinder, neat stacks of matte cream cups with thin gold rims on open walnut shelves behind, and a brass rail along the counter edge. Sunlight from the right catches the brass. No people. Shot straight on from across the room.` |
| `interiors/window-seats.png` | 2:3 | `2:3 portrait. A small round dark walnut table for two beside a tall steel-framed window, two cane-backed walnut chairs, sunlight falling across the table and onto the floor. One matte cream cup with a thin gold rim and a folded newspaper with no readable text on the table. No people.` |
| `interiors/velvet-banquette.png` | 3:2 | `3:2 landscape. An olive green velvet banquette against a dark panelled wall, an aged brass wall lamp glowing softly above it, a round dark walnut table in front laid with two matte cream cups. Warm sunlight from the right picks out the pile of the velvet. No people.` |
| `interiors/reading-corner.png` | 2:3 | `2:3 portrait. A quiet corner of the café: a worn tan leather armchair beside a low walnut bookshelf of cloth-bound books with blank spines, an aged brass floor lamp, a small side table with one matte cream cup. Dark panelled walls, a slice of sunlight from the right. No people.` |
| `interiors/evening.png` | 3:2 | `3:2 landscape. The same café in the evening: deep blue dusk in the tall windows on the right, brass pendant lights and small candles glowing warm on the dark walnut tables, the olive velvet banquettes in soft shadow. Two guests far in the background, out of focus, no faces visible.` |
| `interiors/terrace.png` *(optional)* | 3:2 | `3:2 landscape. A shaded café terrace: dark walnut and cane chairs at small round tables, potted olive trees, a dark awning overhead, dappled late-afternoon sunlight on the stone floor. No people, no signage.` |

## 5. Our story — 4 photographs (needed), 1 to upgrade

**Where:** "Crafted with care. Served with warmth.", a short essay on noir with photographs set beside the text.

**Consistency rules:** people appear only as hands and forearms. Same room, cups and light as everything above.

| File | Shape | Prompt |
|---|---|---|
| `lifestyle/morning-light.png` | 2:3 | `2:3 portrait. A guest's hands wrapped around a matte cream stoneware cup with a thin gold rim at a dark walnut table beside a tall window; an open hardback book with no readable text lies beside the saucer. Soft morning sunlight from the right, a cream knitted sleeve at the wrist. No face.` |
| `lifestyle/brunch-for-two.png` | 3:2 | `3:2 landscape, seen from directly above. A dark walnut table laid for brunch for two: a stack of pancakes, avocado sourdough toast, a butter croissant and two flat whites, all on matte cream stoneware with thin gold rims, ivory linen napkins, gold cutlery. Two pairs of hands reach in from opposite sides, one lifting a cup, one holding a fork. No faces.` |
| `lifestyle/work-table.png` | 1:1 | `Square 1:1. A dark walnut table by the window with a closed slim laptop in dark grey with no logo, an open notebook with a brass pen across it, and a flat white in a matte cream cup with a thin gold rim. Sunlight from the right, long shadows. No people.` |
| `lifestyle/served-with-care.png` | 1:1 | `Square 1:1. A barista's hands setting a cappuccino in a matte cream stoneware cup with a thin gold rim down on a dark walnut bar, towards the camera. Rolled ivory linen sleeves, dark apron, the brass-trimmed espresso machine out of focus behind. No face.` |
| `lifestyle/house-book.png` | 3:2 | *Filled by a small crop of your hero (400 px). Upgrade when convenient:* `3:2 landscape. A dark brown leather-bound book lying closed on a dark walnut table, a small coffee-branch emblem with three leaves and three berries blind-stamped in gold on its cover, no lettering. A matte cream cup with a thin gold rim sits just behind it, out of focus. Sunlight from the right.` |

## 6. Optional extras — 7 photographs

These slots are left out of the page until a file exists, so there is nothing to fix if you skip them.

| File | Shape | Where | Prompt |
|---|---|---|---|
| `coffee/winter-cinnamon-latte.png` | 1:1 | "This winter" card beside the menu | `Square 1:1. A cinnamon latte in a matte cream stoneware cup with a thin gold rim, a simple leaf in latte art dusted with cinnamon, a cinnamon stick on the saucer, on a dark walnut table in low winter sunlight from the right.` |
| `social/morning-pour.png` | 1:1 | "Moments" strip | `Square 1:1. Morning sunlight across the walnut coffee bar as a barista's hands pour milk into a cream cup; steam and dust in the light. No face.` |
| `social/croissant-window.png` | 1:1 | "Moments" strip | `Square 1:1. A butter croissant on a small cream plate and an espresso in a cream demitasse on a sunlit walnut windowsill, long shadows.` |
| `social/table-for-two.png` | 1:1 | "Moments" strip | `Square 1:1, seen from above. Two cream cups of coffee and one shared slice of burnt Basque cheesecake with two gold forks on a dark walnut table.` |
| `social/bar-at-dusk.png` | 1:1 | "Moments" strip | `Square 1:1. The walnut coffee bar at dusk, brass pendant lights glowing, blue evening in the window, cups stacked on the shelves. No people.` |
| `social/menu-and-flat-white.png` | 1:1 | "Moments" strip | `Square 1:1. A plain ivory card with no readable text lying on a dark walnut table beside a flat white in a matte cream cup with a thin gold rim, in window light.` |
| `social/terrace-light.png` | 1:1 | "Moments" strip | `Square 1:1. Dappled late-afternoon sunlight across small round walnut tables and cane chairs on a shaded terrace, an olive tree in a pot. No people.` |

The "Moments" strip appears once four or more of its photographs exist. If you skip the `social/` files it borrows from the photographs above instead.

## 7. The cover — filled, with an optional upgrade

Both cover plates were made from your hero image by removing the baked-in logo and headline, so the site can set the headline as real, crisp, accessible text.

| File | Shape | Status |
|---|---|---|
| `hero/cover.png` | 16:9 | Filled, 1672 × 941. Sharp on laptops; slightly soft on large or high-density screens. |
| `hero/cover-portrait.png` | 2:3 | Filled, 1020 × 1530, built from the right-hand side of the hero. |

**Recommended upgrade** (the biggest single improvement to first impressions): regenerate the hero at a higher resolution with **no text**.

```text
Wide 16:9 landscape, as large as possible. The signature photograph for the coffee house: a cappuccino
with a rosetta in a matte cream stoneware cup with a thin gold rim, on its saucer with a gold teaspoon,
on a dark walnut table in the lower RIGHT third of the frame. Beside it lies a dark brown leather-bound
book with a small gold coffee-branch emblem on its cover and no lettering. Behind, out of focus, an olive
green velvet banquette and an aged brass wall lamp. Low late-afternoon sunlight from a window on the right
rakes across the table. The LEFT half of the frame is a plain, dark, softly lit panelled wall with nothing
on it: keep it empty, because a headline will be placed there. No text, lettering or logo anywhere.
```

For phones, ask in the same chat: `Now the same scene as a 2:3 portrait: the cup and book in the lower half of the frame, the upper half plain dark wall, no text.` Save the results as `assets-source/hero/cover.png` and `assets-source/hero/cover-portrait.png`.

Your two original images are kept untouched in the project's parent folder and as `assets-source/branding/logo-original.png` and `assets-source/hero/hero-original.png`.

---

## Checklist

**Needed (31)**

- [ ] `coffee/classic-espresso` · 2:3
- [ ] `coffee/cappuccino` · 2:3
- [ ] `coffee/flat-white` · 2:3
- [ ] `coffee/spanish-latte` · 2:3
- [ ] `coffee/vanilla-cold-brew` · 2:3
- [ ] `coffee/dark-chocolate-mocha` · 2:3
- [ ] `coffee/salted-caramel-latte` · 2:3
- [ ] `coffee/iced-matcha-latte` · 2:3
- [ ] `preparation/roasted-beans` · 1:1
- [ ] `preparation/grinding` · 1:1
- [ ] `preparation/extraction` · 1:1
- [ ] `preparation/steaming` · 1:1
- [ ] `preparation/latte-art-pour` · 1:1
- [ ] `food/butter-croissant` · 1:1
- [ ] `food/avocado-sourdough-toast` · 3:2
- [ ] `food/classic-pancakes` · 2:3
- [ ] `food/creamy-mushroom-pasta` · 3:2
- [ ] `food/grilled-chicken-sandwich` · 3:2
- [ ] `food/basque-cheesecake` · 2:3
- [ ] `food/belgian-chocolate-brownie` · 1:1
- [ ] `food/spiced-pear-tart` · 3:2
- [ ] `interiors/the-room` · 16:9
- [ ] `interiors/coffee-bar` · 3:2
- [ ] `interiors/window-seats` · 2:3
- [ ] `interiors/velvet-banquette` · 3:2
- [ ] `interiors/reading-corner` · 2:3
- [ ] `interiors/evening` · 3:2
- [ ] `lifestyle/morning-light` · 2:3
- [ ] `lifestyle/brunch-for-two` · 3:2
- [ ] `lifestyle/work-table` · 1:1
- [ ] `lifestyle/served-with-care` · 1:1

**Filled from the hero, better replaced (4):** `hero/cover`, `hero/cover-portrait`, `preparation/the-cup`, `lifestyle/house-book`

**Optional (8):** `coffee/winter-cinnamon-latte`, `interiors/terrace`, and the six `social/` squares

## Brand files already made

These were derived from your logo and hero by `npm run brand` and need nothing from you.

| File | Use |
|---|---|
| `public/assets/branding/lockup.webp` | The full arch-and-sprig logo with a transparent background, used in the footer |
| `public/assets/branding/sprig.webp`, `sprig.png` | The coffee sprig on its own |
| `public/assets/branding/emblem-mask.png` | The sprig as a stamp for empty plates |
| `public/assets/branding/social-card.jpg` | 1200 × 630 preview shown when the link is shared |
| `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser and home-screen icons |

A vector (SVG) version of the logo from its designer would be sharper than the keyed PNG at very large sizes. It is not required for the demo.
