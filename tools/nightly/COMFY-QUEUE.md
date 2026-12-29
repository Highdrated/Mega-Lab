# ComfyUI queue

Prompts waiting for a session that can reach Kaatje's desktop and her local ComfyUI. Newest on top. Mark an item `status: done` once the image is placed and she has approved it. Never name an artist, a copyrighted character or a game asset in a prompt.

## 2026-12-24-5 · Admle · Pip, the new courier (needs her yes first)
- file: `labs/img/admle/pip.webp`
- why: Pip hands over the last ticket of step 1. The arrival screen has a slot for a portrait on the left of the ticket card, like the visitors in the Junle room, and it is empty.
- size: 900x1200, transparent background (WEBP with alpha; shown about 600 px tall, bottom-aligned)
- existing art to match: the Sky Post instrument room at night (item 2026-12-24-1) once she has approved it. The portrait stands on the deep navy interface, so keep the edges clean and the light warm from the upper left. The Junle visitors (`labs/img/junle-room/visitor-elf.webp`) show the framing: half body, three-quarter view, looking toward the right where the card sits.
- positive: half-body portrait of a small cheerful fantasy courier, a young sprite-like person with windswept hair, a too-big sky-blue courier coat with brass buttons, a leather satchel strap across the chest, a small paper wing pin on the collar, shy friendly smile, soft painterly fantasy illustration, warm lamp light from the upper left, deep navy, cream and brass gold palette, elegant not cartoony, clean edges, plain transparent background
- negative: text, letters, logo, watermark, real person likeness, photo, 3D render, anime, harsh shadows, dark background, weapons, busy background, cropped head
- placing: no code change. `tools/admle/app.js` loads `img/admle/<sender name in lower case>.webp` on the arrival screen and hides the slot when the file is missing.
- status: todo

## 2026-12-24-4 · Admle · Mistral, the workshop sprite (needs her yes first)
- file: `labs/img/admle/mistral.webp`
- why: Mistral hands over tickets 3 and 4. Same empty portrait slot on the arrival screen.
- size: 900x1200, transparent background (WEBP with alpha)
- existing art to match: as for Pip, and the two portraits should look like one family.
- positive: half-body portrait of a small cloud sprite tinkerer, soft rounded features, hair like a wisp of pale cloud, a canvas work apron with small brass tools in the pocket, rolled sleeves, round goggles pushed up on the forehead, calm practical expression, soft painterly fantasy illustration, warm lamp light from the upper left, deep navy, cream and brass gold palette, elegant not cartoony, clean edges, plain transparent background
- negative: text, letters, logo, watermark, real person likeness, photo, 3D render, anime, harsh shadows, dark background, weapons, busy background, cropped head
- placing: no code change, loaded by name.
- status: todo

## 2026-12-24-3 · Admle · Cirra, the postmaster (needs her yes first)
- file: `labs/img/admle/cirra.webp`
- why: Cirra hands over the first two tickets, so hers is the first face of the lab. Same empty portrait slot.
- size: 900x1200, transparent background (WEBP with alpha)
- existing art to match: as for Pip.
- positive: half-body portrait of a kind elderly cloud sprite postmaster, silver hair in a neat bun, a tailored cream uniform jacket with a sky-blue sash and a small brass post-horn badge, half-moon spectacles, holding a sealed letter, warm composed expression, soft painterly fantasy illustration, warm lamp light from the upper left, deep navy, cream and brass gold palette, elegant not cartoony, clean edges, plain transparent background
- negative: text, letters on the envelope, logo, watermark, real person likeness, photo, 3D render, anime, harsh shadows, dark background, weapons, busy background, cropped head
- placing: no code change, loaded by name.
- status: todo

## 2026-12-24-2 · Admle · The Sky Post instrument room, paper theme (needs her yes first)
- file: `labs/img/admle/room-paper.webp`
- why: the paper theme of Admle needs the same room as the night picture, drawn as a blueprint on warm paper.
- size: 1920x1080, no transparency
- existing art to match: the night room (item 2026-12-24-1). Same room, same camera, same furniture. Best made from the night picture with image-to-image so nothing moves.
- positive: the same round instrument room drawn as a fine technical ink drawing on warm cream drafting paper, thin dark blue lines, light cross-hatching, faint measurement ticks and construction circles, brass parts picked out in one ochre accent, calm and precise, the middle of the picture kept plain and empty
- negative: text, letters, numbers, logo, watermark, people, faces, colour painting, heavy shading, photo, 3D render, clutter in the centre, different furniture, bright white background
- placing: no code change. `tools/admle/app.js` loads `img/admle/room-<theme>.webp` behind the panels and falls back to the blueprint grid when the file is missing.
- status: todo

## 2026-12-24-1 · Admle · The Sky Post instrument room at night (needs her yes first)
- file: `labs/img/admle/room-night.webp`
- why: on 29 Dec she said the rebuilt Admle was closer but "very light" and missing "the fancy technical build combined with elegance". The lab now has a deep blueprint look with live readouts, but behind the panels there is only a grid. The room should look like an elegant instrument room, not a pale nursery.
- size: 1920x1080, no transparency
- existing art to match: none in this folder yet. The Junle room (`labs/img/junle-room/room-v8.webp`) is the sibling in framing: one painted room seen from the desk, a big window in the middle, furniture left and right. Admle's interface is deep ink navy with thin pale lines, one warm gold accent and one cyan accent.
- positive: interior of a round post tower high among the clouds at night, seen from the desk, a tall arched window with a deep indigo sky, stars and moonlit cloud tops, a large brass orrery and an astrolabe on a stand, walls lined with fine engraved brass pneumatic tubes, dials and small pigeonhole drawers, rolled star charts and blueprints pinned in neat rows, a slim workbench with closed laptops on a shelf on the right, a few small warm lamps, elegant and precise, cute only in its small scale, painterly fantasy illustration with crisp technical detail, deep navy and ink blue palette with warm brass gold and a little cyan glow, low contrast, the middle of the picture kept dark and plain for a panel
- negative: text, letters, numbers on dials, logo, watermark, people, faces, neon, harsh contrast, photo, 3D render, anime, cartoon, pastel colours, bright daylight, clutter in the centre, modern office furniture
- placing: no code change. Check the arrival card, the briefing and the desk in the night theme at 1440 and 390: the panels must stay easy to read on top of it.
- status: todo

## 2026-12-21-2 · Vigil · Exam day seal (needs her yes first)
- file: `labs/img/vigil/seal.webp`
- why: the new Exam day card on the Trial page is the last step before the real exam, and it is all lines and ticks. A small engraved seal in its header would make it feel like the final rite of the observatory, not a form.
- size: 240x240, transparent background (WEBP with alpha; shown about 56 px)
- existing art to match: Vigil's look is a technical blueprint: thin dark ink lines (#232a31) on warm off-white paper, one orange accent (#e8772e) and one teal accent (#0f8fa8). Its two images (Mirethil and the lock screen) are fine ink engravings with light cross-hatching, not paintings.
- positive: a round wax seal drawn as a fine ink line engraving, an eight-pointed star in the centre with thin constellation lines between its points, a narrow ring of small degree ticks around the edge, a slender quill crossing behind the seal at an angle, light cross-hatching on the wax, thin uniform dark lines, one small orange accent on the centre star, technical drawing style, calm and precise, isolated on a transparent background
- negative: text, letters, numbers, logo, watermark, colour painting, red wax fill, heavy shading, photo, 3D render, cartoon, anime, glow, face, busy background, frame border
- placing: in `tools/vigil/demo.template.html`, `edayHTML()`: inside `.edh`, put `<img class="edseal" src="img/vigil/seal.webp" alt="">` before the first `<div>`, with a rule `.eday .edseal{width:56px;height:56px;flex:none;margin-right:-4px;opacity:.9}` next to the `.eday` rules. Rebuild with `node tools/vigil/build.js`, check the Trial page at 1280, 1440 and 1920, keep `tools/vigil/test.py` ALL OK. Vigil's look is her own design, so ask before placing.
- status: todo

## 2026-12-21-1 · Hexle · School lesson header, the witch's study desk (needs her yes first)
- file: `labs/img/hexle/school-desk.webp`
- why: the School lesson screen (Lesson 1 of 3, "Tags come in pairs") is the first screen a new learner sees, and it is all dark text panels. The Village, Grimoire and Grove screens next to it have full painted art.
- size: 1600x260, no transparency (WEBP, shown about 130 px tall and cover-cropped, so keep the subject in the middle band)
- existing art to match: Hexle's plots (`hut.webp`, `lighthouse.webp`, `project-1.webp`) are detailed painted fantasy illustrations: a mossy stone cottage with warm amber windows and a curl of smoke, ivy and moss everywhere, deep forest greens, warm candle gold, aged parchment tones, soft painterly shading on a near-black background. Cosy, slightly storybook, not cartoony.
- positive: a long horizontal view across a witch's wooden study desk at night, an open old grimoire with blank parchment pages in the middle, two short beeswax candles with warm flames, a brass quill holder and a quill, a small potted moonwort plant, dried herbs hanging from a beam at the top edge, moss creeping over the desk corner, a small round window with a crescent moon on the far right, deep forest green and warm candle gold palette, aged parchment tones, soft painterly fantasy illustration, cosy and calm, warm low candle light from the centre, dark edges that fade to near-black, wide panoramic composition with quiet space on the left third
- negative: text, letters, runes, writing on the pages, logo, watermark, people, faces, hands, cat, skull, blood, neon, glow effects, cartoon, anime, 3D render look, photo, harsh contrast, busy clutter, bright daylight
- placing: needs a small code change. In `labs/hexle.html`, `renderLesson()` (about line 2635) fills `#dbox`; put `<img class="lhead" src="img/hexle/school-desk.webp" alt="">` first in that HTML, with a rule `.lhead{display:block;width:100%;height:130px;object-fit:cover;border-radius:4px;margin-bottom:14px;opacity:.95}` and `height:90px` under 760 px. Check the School screen at 1440 and 390 in every theme. Her design, so ask before placing.
- status: todo

## 2026-12-11-1 · Vigil · Tonight header, the observatory dome (needs her yes first)
- file: `labs/img/vigil/dome.webp`
- why: Tonight is the screen she opens every evening, and it is all text, lines and boxes. The only art on it is Mirethil's 30 px portrait. The right half of the greeting card (above the night track) is empty.
- size: 560x200, transparent background (WEBP with alpha)
- existing art to match: Vigil's look is a technical blueprint: thin dark ink lines (#232a31) on warm off-white paper, a pale grey grid, one orange accent (#e8772e) and one teal accent, degree scales and constellation line-work. The two images it has (Mirethil and the lock screen) are fine ink engravings with light cross-hatching, not paintings.
- positive: wide fine ink line engraving of a small stone observatory on a cliff at night, a round dome with its slit open, a slender brass telescope pointing out of the slit, a thin arc of degree ticks across the sky above it, a few stars joined by thin constellation lines, one star marked with a small orange accent, light cross-hatching on the stone, thin uniform dark lines, technical drawing style, calm and precise, the building on the right third, open empty sky on the left, isolated on a transparent background
- negative: text, letters, numbers, logo, watermark, colour painting, filled night sky, heavy shading, photo, 3D render, cartoon, anime, glow, moon face, people, busy background, frame border
- placing: in `tools/vigil/demo.template.html`, `#whead` (about line 4653): the greeting is a flex row with the heading block on the left and `.wdate` on the right. Put `<img class="wdome" src="img/vigil/dome.webp" alt="">` between them, with a rule `.wdome{height:110px;width:auto;align-self:flex-end;opacity:.9}` and hide it under 760 px. Rebuild with `node tools/vigil/build.js`, check 1440 and 390, keep `tools/vigil/test.py` ALL OK. Vigil's look is her own design, so ask before placing.
- status: todo

## 2026-12-10-1 · Sprint · start screen banner, the track (needs her yes first)
- file: `labs/img/sprint/track.webp` (new folder `labs/img/sprint/`)
- why: Sprint has no art at all. Its story is a race track with an official and stands, but the start screen is plain text and buttons with half the screen empty below them.
- size: 1200x300, transparent background (WEBP with alpha, so it sits on both the Drafting and the Orbital theme)
- existing look to match: Sprint shares Enrolle's drafting look. Drafting is pale blue-grey grid paper with thin cobalt-blue ink lines and small mono labels; Orbital is the same layout in dark navy. There is no painted art in either lab yet, so the banner should look like a fine technical line drawing, not a painting.
- positive: wide technical line drawing of a fantasy racing track seen in three-quarter view from above, an oval track with lane lines curving away, a small stone starting arch with banners at the left, a tall slim official in a long coat holding a raised flag beside the start line, rows of empty tiered stone stands along the far side, a tall clock tower with a large round dial on the right, fine cobalt-blue ink lines of even weight on a transparent background, blueprint and architectural drafting style, light hatching for shade, small dimension tick marks along the track edge, calm and precise, lots of empty space in the middle
- negative: text, letters, numbers, logo, watermark, colour fill, painted shading, photo, 3D render, cars, horses, crowd faces, modern stadium, neon, cartoon, anime, heavy black lines, background paper texture, grid
- placing: in `tools/sprint/sprint.template.html`, `home()` (about line 228): after the `h1` "Sprint" line, append `el("img", "track")` with `src = "img/sprint/track.webp"` and `alt = ""`, and add a rule `.track{display:block; width:100%; max-width:720px; height:auto; margin:4px 0 14px}` next to the `.call` rules (line 71). In the Orbital theme give it `filter: invert(1) hue-rotate(180deg)` or ask her which colour she wants there. Rebuild with `node tools/sprint/build.js`, check 1440 and 390 in both themes, and keep `tools/sprint/test.py` ALL OK.
- status: todo

## 2026-12-09-1 · Enrolle · portrait of Quartermaster Brindle (needs her yes first)
- file: `labs/img/enrolle/npc-brindle.webp` (new folder `labs/img/enrolle/`)
- why: Enrolle has no art at all yet (its PLAN says prompts go here). Brindle answers every question in the right rail, but only as a name. Vigil and Meridian helpers have painted portraits.
- size: 512x512, no transparency (WEBP; shown about 56 px, round)
- existing look to match: Enrolle is a calm drafting-table design. The default Drafting theme is pale blue-grey grid paper with thin blue ink lines; the build sheet is a fine line drawing of a sleek ship seen from above. The yard is Halcyon Yards, where ships get registry numbers before they may enter. Vellum is a warm cream paper theme, Orbital a dark blue one. The portrait has to sit on all three, so keep its background soft and muted.
- positive: head and shoulders portrait of a steady, kind-eyed shipyard quartermaster in her fifties, short silver hair tied back, a dark blue work coat with brass buttons and a drafting pencil behind one ear, a rolled ship blueprint under her arm, behind her a softly blurred fantasy shipyard with tall cranes and the ribs of a sleek ship hull in morning haze, painterly fantasy illustration with fine ink line accents, soft even light, muted blue-grey, cream and brass palette, centred composition with room around the head for a round crop
- negative: text, letters, numbers, logo, watermark, modern office, laptop, phone, headset, photo, 3D render, anime, cartoon, chibi, neon, harsh contrast, busy background, cropped head, extra fingers
- placing: in `labs/enrolle.html` the `.helper` block in the right rail (line 232): put `<img class="face" src="img/enrolle/npc-brindle.webp" alt="">` before `<div class="who">Brindle</div>`, and add a rule `.helper .face{width:56px;height:56px;border-radius:50%;float:left;margin:0 12px 6px 0}` near the `.rail` rules (line 134). Check the rail at 1280, 1440 and 390 in all three themes, and that `tools/enrolle/test.py` stays ALL OK (it checks the rail for overflow). Add the file to the service worker only if Enrolle's files are listed there.
- status: todo

## 2026-12-08-1 · Meridian · School lesson header, the ship's hull
- file: `labs/img/meridian/hero-school.webp` (replaces the current 7 KB file)
- why: the header above every School lesson is only a dark teal glow with a few stars and a small crescent; its own prompt in `labs/img/meridian/PROMPTS.md` asks for the ship, and the Tickets banner and the crew portraits are full paintings next to it.
- size: 1720x300, no transparency (WEBP, shown 150 px tall and cover-cropped, so keep the subject in the middle band)
- existing art to match: `labs/img/meridian/banner-tickets.webp` is a soft painterly sci-fi view from a cream starship lounge through a wide rounded window onto a ringed gas giant in pale peach and cream, black space with small stars; `backdrop-bridge.webp` is deep navy with tiny status lights. Calm, elegant, muted, cinematic, no harsh contrast.
- positive: a long horizontal view along the hull of a sleek long-haul carrier starship drifting past a pale cream and peach planet, rows of small warm lit windows along the side of the hull, brushed ivory hull plates with thin brass trim, a faint teal engine glow at the far right, deep black space with soft scattered stars, lots of quiet empty space on the left third, painterly sci-fi concept art, calm and elegant, soft cinematic side light, muted teal, cream and brass palette, high detail, wide panoramic composition
- negative: text, letters, logo, watermark, people, faces, cockpit interior, explosions, lasers, battle, lens flare, neon, cartoon, anime, 3D render look, harsh contrast, busy composition, cropped ship nose in the centre
- placing: `heroArt()` in `labs/meridian.html` (line 1832) already loads `img/meridian/hero-school.webp` into `.hero` (`.hero img` rule, line 64: `object-fit: cover`, 150 px tall). Just overwrite the file; check the School page at 1440 and 390 in all three themes (the SVG behind it stays as the fallback).
- status: todo

## 2026-12-07-1 · Shelle · portrait of Wenna, the harbor watch (needs her yes first)
- file: `labs/img/shelle/npc-wenna.webp`
- why: Wenna talks in every Shelle scenario, but her strip above the terminal is text only. The crews in Meridian and Vigil have painted portraits.
- size: 512x512, no transparency (WEBP, like `labs/img/meridian/npc-*.webp`; shown small and round)
- existing art to match: `labs/img/shelle/backdrop-harbor.webp` is a painted fantasy harbor town at dusk: timber gabled houses with warm lit windows, two wooden sailing ships on teal water, iron street lanterns, an orange and teal sky, soft painterly brushwork, gentle haze.
- positive: head and shoulders portrait of a calm, sharp-eyed harbor watchkeeper woman in her thirties, weathered dark green oilskin coat with a high collar, a small brass spyglass on a strap over one shoulder, short windswept auburn hair, a faint smile, behind her a softly blurred fantasy harbor at dusk with warm lantern light and the masts of wooden ships, painterly fantasy illustration, soft brushwork, warm amber and deep teal palette, rim light from a lantern on the left, centered composition with space around the head for a round crop
- negative: text, letters, logo, watermark, modern clothing, headset, laptop, office, phone, photo, 3D render, anime, cartoon, chibi, extra fingers, hands near the face, harsh contrast, cropped head, busy background
- placing: in `labs/shelle.html`, the `#npc` strip (line 220, `<div class="npc" id="npc">`) gets a 40 px round `<img src="img/shelle/npc-wenna.webp" alt="">` before the `<b>` label, with `border-radius:50%` and the strip set to `display:flex; gap:10px; align-items:center` in the `.npc` rules (lines 159 to 165). Check the phone layout (max-width 520px) after placing.
- status: on hold (23 Dec: she chose code-drawn, geometric art for the shell labs; ask before making a painted portrait)

## 2026-12-06-1 · Codex Microsoft · Recipes hero
- file: `labs/img/mscodex/vol-recipes.webp`
- why: all ten MS Codex volumes open with a white hexagon corridor banner; Recipes (10 whole tasks) opens on bare text.
- size: 1600x280, no transparency (WEBP, like the other `vol-*.webp` banners)
- existing art to match: the ten banners are one bright white corridor of hexagonal cells, thin grey wireframe edges, pale blue light at the far end, one floating geometric object in the left third inside a hexagon frame with a thin blue outline (three white doors for Connect), clean geometric 3D illustration, soft shadows, white and pale grey with a single blue accent.
- positive: wide banner, a bright white corridor built from hexagonal cells, thin grey wireframe edges, pale blue glow from the far end, in the left third a hexagon frame with a thin blue outline holding one floating geometric object: a white stone lectern with an open book whose pages are plain ruled lines, three small white cubes stacked beside it like steps of a task, clean geometric 3D illustration, soft shadows, white and pale grey palette with a single pale blue accent, calm empty space on the right third
- negative: text, letters, numbers, logo, watermark, brand marks, people, faces, hands, dark background, fantasy forest, food, kitchen, clutter, photo, harsh contrast, second object
- placing: `pageHead("Recipes", ...)` at about line 2990 of `labs/mscodex.html` gets `"img/mscodex/vol-recipes.webp"` as its fourth argument, the same way the volumes pass `"img/mscodex/vol-" + vol.id + ".webp"`.
- status: todo

## 2026-12-06-2 · Codex Microsoft · Glossary hero
- file: `labs/img/mscodex/vol-glossary.webp`
- why: the Glossary (42 terms) is the other MS Codex page with no banner; it should match Recipes and the volumes.
- size: 1600x280, no transparency
- existing art to match: same as 2026-12-06-1 (white hexagon corridor, one object in a blue-outlined hexagon on the left third).
- positive: wide banner, a bright white corridor built from hexagonal cells, thin grey wireframe edges, pale blue glow from the far end, in the left third a hexagon frame with a thin blue outline holding one floating geometric object: a row of white index cards standing in a slim white box, one card lifted and tilted toward the viewer, its face blank, clean geometric 3D illustration, soft shadows, white and pale grey palette with a single pale blue accent, calm empty space on the right third
- negative: text, letters, readable writing, logo, watermark, brand marks, people, faces, hands, dark background, fantasy forest, clutter, photo, harsh contrast, second object
- placing: `pageHead("Glossary", ...)` at about line 3020 of `labs/mscodex.html` gets `"img/mscodex/vol-glossary.webp"` as its fourth argument.
- status: todo

## 2026-12-05-1 · Codex · Recipes hero
- file: `labs/img/codex/vol-recipes.webp`
- why: every Codex volume opens with a painted banner, but Recipes (17 whole tasks) opens on bare text.
- size: 1600x280, no transparency (WEBP, like the other `vol-*.webp` banners)
- existing art to match: the ten volume banners share one backdrop: a tall misty grey library with shelves on both sides, arched windows at the back and a reading desk with an open book in the middle, almost monochrome. On the left third sits one bold, colourful inked fantasy emblem (a coiled green serpent for Python, a carved treasure chest for SQL, a cracked orange world-tree egg for Git, a violet jewelled compass rose for HTML and CSS) with a soft coloured glow behind it. Clean dark ink outlines, saturated flat-shaded colour on the emblem only.
- positive: wide banner, tall misty grey library interior, bookshelves on both sides fading into fog, arched windows at the back, a reading desk with an open book in the centre, nearly monochrome grey backdrop; on the left third a single bold inked fantasy emblem: a small brass alchemist's cauldron on three clawed feet with a rolled parchment recipe tied with red cord leaning against it and a thin curl of teal steam, clean dark ink outlines, rich copper, teal and cream colours, a soft warm copper glow behind the emblem, the rest of the scene muted, plenty of empty space on the right
- negative: text, letters, runes, logo, watermark, people, hands, food, kitchen, modern objects, photo, 3d render, cartoon face, frame, border, cluttered right side, second emblem
- placing: `renderRecipes` in `labs/codex.html` calls `pageHead("Recipes", ...)` without the fourth `art` argument; pass `"img/codex/vol-recipes.webp"` there (same as the volumes do at the `pageHead(...)` call near `vol.groups.length + " sections, "`). Add the file to nothing else; Codex is not precached.
- status: todo

## 2026-12-05-2 · Codex · Glossary hero
- file: `labs/img/codex/vol-glossary.webp`
- why: the Glossary (72 terms) is the only other Codex page with no banner; it should match Recipes and the volumes.
- size: 1600x280, no transparency
- existing art to match: same as 2026-12-05-1 (misty grey library backdrop, one colourful inked emblem on the left third with a coloured glow).
- positive: wide banner, tall misty grey library interior, bookshelves on both sides fading into fog, arched windows at the back, a reading desk with an open book in the centre, nearly monochrome grey backdrop; on the left third a single bold inked fantasy emblem: a heavy old lexicon standing upright with a brass clasp and corner guards, a long dark-blue quill crossed in front of it and a small round inkwell at its foot, clean dark ink outlines, deep blue, brass and ivory colours, a soft blue glow behind the emblem, the rest of the scene muted, plenty of empty space on the right
- negative: text, letters, readable writing, runes, logo, watermark, people, hands, modern objects, photo, 3d render, cartoon face, frame, border, cluttered right side, second emblem
- placing: `pageHead("Glossary", ...)` in `labs/codex.html` gets `"img/codex/vol-glossary.webp"` as its fourth argument.
- status: todo

## 2026-12-04-1 · Modle · painted helper cat (needs her yes first)
- file: `labs/img/modle/cat-helper.webp`
- why: the helper in the bottom-right corner is a flat cartoon cat made of simple shapes, while the home hero above it is a painted cat; the two do not look like the same character.
- size: 256x256, transparent background (WEBP with alpha); it shows at 68x68
- existing art to match: the Modle home hero (`labs/img/modle/home-hero.webp`) is a soft, detailed digital painting of a golden-orange tabby cat lying on an open book, lit by a glowing candle lantern on the left, deep violet night backdrop with small gold stars, stacked old books on the right. Warm gold, amber and violet palette, painterly brushwork, calm and slightly magical.
- positive: the same golden-orange tabby cat, head and front paws only, peeking up from the lower edge, facing slightly left, calm curious expression, amber eyes, soft fur detail, warm candle light from the upper left with a thin gold rim light, soft detailed digital painting, painterly, centred, isolated on a transparent background, reads clearly at small size
- negative: text, letters, logo, watermark, cartoon, chibi, anime, big eyes, flat vector, outline icon, emoji, background, frame border, cropped ears, extra paws, hat
- placing: `draw()` in `labs/modle/js/progress/cat.js` writes an SVG into `#catArt` (styled by `.cat` and `.cat-art` in `labs/modle/css/drill.css`, 68x68). The SVG changes eyes and mouth by mood and can wear a hat from achievements, so a painted image would drop the moods and hats unless they are kept as an overlay. Ask her first whether she wants the painted cat at all.
- status: todo

## 2026-12-03-1 · Pockle · frost dragon for the exam and ops labs
- file: `labs/img/pockle/dragon-frost.webp`
- why: Pockle gives one dragon per lab group, but Vigil, Controle, Enrolle, Meridian, Proxle and Syncle have none of their own and borrow Juniper's night dragon on the welcome card, the result screen and every card ticket.
- size: 512x512, no transparency (the other dragons sit on a soft light grey to white backdrop)
- existing art to match: the four Pockle dragons are small, skinny, not cartoony dragons in a three-quarter side view, standing on all fours facing left, wings half raised, long curled tail to the right. Detailed painted scales, translucent wing membranes, soft digital painting with clean edges, a pale grey to white studio backdrop with a soft floor shadow. Night is deep blue and teal with tiny sparkles, jade is green and cream, ember is orange, pearl is white.
- positive: a small slender dragon standing on all fours in three-quarter side view facing left, wings half raised, long thin tail curling to the right, silver-white and pale ice-blue scales with fine frost patterns, translucent pale blue wing membranes with thin silver veins, a few small crystal spines along the neck, calm alert expression with light grey eyes, soft detailed digital painting, clean edges, soft studio lighting from the upper left, pale grey to white seamless backdrop, soft shadow under the feet, centred, full body in frame, high detail
- negative: text, letters, logo, watermark, cartoon, chibi, anime, big eyes, cute, chunky, fat, muscular, armour, rider, saddle, fire, smoke, dark background, busy background, extra legs, extra wings, cropped tail, cropped wings, frame border
- placing: in `tools/pockle/pockle.template.html`, add `"vigil": "frost", "controle": "frost", "enrolle": "frost", "meridian": "frost", "proxle": "frost", "syncle": "frost"` to `DRAGON_OF`; rebuild with `cd tools/pockle && node build.js ../../labs/pockle.html` and run `python3 test.py`. Needs item 2026-12-03-2 at the same time, because `dragonImg` also loads the head.
- status: todo

## 2026-12-03-2 · Pockle · frost dragon head
- file: `labs/img/pockle/dragon-frost-head.webp`
- why: the small round head icon on every card ticket and on the answer feedback; it must match 2026-12-03-1.
- size: 160x160, no transparency
- existing art to match: the other `dragon-*-head.webp` files are a close crop of the same dragon's head and neck, facing left, on the same light backdrop, shown in a small circle.
- positive: close portrait of the same small slender silver-white and ice-blue frost dragon, head and upper neck only, facing left, fine frost-patterned scales, small crystal spines, light grey eye, soft detailed digital painting, soft light from the upper left, pale grey to white backdrop, centred so it reads inside a circle crop
- negative: text, letters, logo, watermark, cartoon, chibi, anime, big eyes, fire, dark background, busy background, cropped snout, frame border
- placing: used automatically by `dragonImg(d, true)` once `DRAGON_OF` names "frost" (see 2026-12-03-1). Check a Vigil card ticket at 390x844.
- status: todo

## Run of 25 and 26 Nov 2026: all 35 placed

Kaatje approved all 35 to go live on 26 Nov 2026. Where the result differs from the item below:

- Meridian backdrops, ticket banner and lesson strip use the white Origin look she chose on 24 Nov, not the cream, brass and teal line. The lesson strip is a band of space (the earlier ship looked too much like a well-known franchise ship). The backdrop now fades out behind the reading column.
- Hexle projects: I tarot cards (project-1), II grimoire journal (project-4, scroll), III potion brewing (project-2, shelf), IV herb quiz (project-3, sign). Painted in the grove ink-and-colour style, not pixel art.
- Hexle orbital: hut, book, tower and drone are the grove art lightened; the rest are repainted line art.
- Vigil: lock screen toned to the real page colours (#f7f9fb to #e9eef2), not warm paper. `tools/vigil/build.js` now copies `labs/img/vigil` next to the demo so the test finds the images.
- Pockle home backdrop shows in the dark themes only (verdant, graphite). Cheering dragon shows on a 90%+ run when the top dragon is night.
- Modle home hero is hidden in the minimal (white) theme.
- Shelle backdrop is night theme only.
- Method notes: shape guide drawn in Python, then image-to-image at 0.8 (see `D:\Small Apps\ComfyUI\output\megalab\COMFY-RUN-2026-11-25.md`).

## 2026-11-26-1 · Vigil · portrait of Keeper Mirethil (needs her yes first)
- file: `labs/img/vigil/mirethil.webp`
- why: the Keeper speaks on Tonight and the Observatory, but a generic outline person icon (`svg.medal`) stands in for her face.
- size: 256x256, transparent background (WEBP with alpha)
- existing art to match: Vigil has no paintings yet. Its look is a technical blueprint: thin dark ink lines (#232a31) on warm off-white paper, pale grey grid, one orange accent (#e8772e) and one teal accent, degree scales and constellation line-work, crisp and calm. The portrait must read as a fine ink engraving that belongs on that drawing, not a painting.
- positive: head and shoulders portrait of an elderly astronomer woman, calm watchful face, silver hair in a loose braid, a high-collared deep blue robe with a thin brass star clasp, a small round brass lens on a chain, fine ink line engraving with cross-hatching, technical drawing style, thin uniform dark lines on warm off-white paper, a faint circular frame of degree ticks behind the head, a single small orange accent on the clasp, centred, clean, high detail, isolated on a transparent background
- negative: text, letters, numbers, logo, watermark, colour painting, heavy shading, photo, cartoon, anime, chibi, big eyes, glowing effects, busy background, frame border, cropped head, extra hands
- placing: in `tools/vigil/demo.template.html`, the `.keeper .who` block (line with `svg class="medal"`) and the Keeper line on Tonight: replace the medal SVG with `<img class="medal" src="img/vigil/mirethil.webp" alt="Keeper Mirethil">`, same 40x40 circle; rebuild with `node tools/vigil/build.js`. Vigil's look is her own design, so ask before placing.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-26-2 · Vigil · workstation lock screen backdrop (needs her yes first)
- file: `labs/img/vigil/lockscreen.webp`
- why: every case opens on the workstation lock screen, a plain grey dotted panel with a clock; it is the first thing she sees in a case and has no sense of the observatory.
- size: 1600x1000, no transparency
- existing art to match: Vigil's blueprint look (see 2026-11-26-1): ink line-work on warm off-white paper, pale grid, orange and teal accents, constellation lines and degree scales, the brass orrery as the centre of the world. The lock screen sits behind a large thin clock and a round initial badge, so the middle must stay quiet and light.
- positive: a wide view through a tall arched observatory window at night, rendered as a soft technical blueprint drawing, a brass orrery silhouette on a desk at the lower left, constellation lines and a few stars drawn in thin teal ink across the window, degree scale arcs along the window frame, warm off-white paper tone, pale grid, one small orange accent on the orrery, very calm, low contrast, wide empty light area in the centre for a clock and text, clean line art, high detail at the edges
- negative: text, letters, numbers, logo, watermark, people, dark heavy background, photo, painting with thick strokes, neon, busy centre, cartoon, anime, frame border, vignette
- placing: `.lockscr` in `tools/vigil/demo.template.html` (about line 327): add `background:url(img/vigil/lockscreen.webp) center/cover` and keep the `:before` dot grid off or at low opacity; check the clock (`.tm`) still reads at 1280, 1440 and 1920; rebuild with `node tools/vigil/build.js`. Ask her first, since it changes Vigil's look.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-23-h4 · Hexle · harbour plot: Fishmonger stall
- file: `labs/img/hexle/fishmonger.webp`
- why: chapter II (the Harbour) has four new plots with no art yet; the scene is an empty fog pool while every other plot has a building.
- size: 480x480, transparent background (WEBP with alpha, like `hut.webp`)
- existing art to match: Hexle's village plots are single buildings painted on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art: weathered stone and dark timber, moss and ivy on roofs, warm amber window light, cool grey-green night palette, a soft fog pool at the base, about 480x480 with the building filling the middle 80%.
- positive: a small wooden fishmonger's stall on a stone quay, striped canvas awning faded teal and cream, crates of silver fish on ice, hanging nets and a brass scale, a lantern on a hook, a few gulls on the awning, wet cobbles, single building isolated on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art, soft brushwork, night, warm amber light from windows against cool grey-green and sea-blue shadows, mossy weathered materials, soft mist at the base, high detail, centred, matching a cosy witch village
- negative: text, letters, runes that read as words, logo, watermark, people, characters, background scenery, sky, frame, border, cartoon, anime, flat vector, photo, oversaturated colours, harsh outlines, cropped building
- placing: add `"fishmonger": "img/hexle/fishmonger.webp"` to `ART` in `labs/hexle.html` (Harbour IV, plot 16; `PLOTS` already uses art key `fishmonger`). For the finale card, also add `art:'fishmonger'` to that harbour target. The Ink theme falls back to this picture until an ink version exists.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-23-h3 · Hexle · harbour plot: Salt Lantern tavern
- file: `labs/img/hexle/tavern.webp`
- why: chapter II (the Harbour) has four new plots with no art yet; the scene is an empty fog pool while every other plot has a building.
- size: 480x480, transparent background (WEBP with alpha, like `hut.webp`)
- existing art to match: Hexle's village plots are single buildings painted on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art: weathered stone and dark timber, moss and ivy on roofs, warm amber window light, cool grey-green night palette, a soft fog pool at the base, about 480x480 with the building filling the middle 80%.
- positive: a crooked two-storey harbour tavern of dark timber and stone, a hanging sign shaped like a lantern with no lettering, glowing round windows, barrels stacked by the door, a small rowing boat tied below on dark water, smoke from the chimney, single building isolated on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art, soft brushwork, night, warm amber light from windows against cool grey-green and sea-blue shadows, mossy weathered materials, soft mist at the base, high detail, centred, matching a cosy witch village
- negative: text, letters, runes that read as words, logo, watermark, people, characters, background scenery, sky, frame, border, cartoon, anime, flat vector, photo, oversaturated colours, harsh outlines, cropped building
- placing: add `"tavern": "img/hexle/tavern.webp"` to `ART` in `labs/hexle.html` (Harbour III, plot 15; `PLOTS` already uses art key `tavern`). For the finale card, also add `art:'tavern'` to that harbour target. The Ink theme falls back to this picture until an ink version exists.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-23-h2 · Hexle · harbour plot: Ferry office
- file: `labs/img/hexle/ferry.webp`
- why: chapter II (the Harbour) has four new plots with no art yet; the scene is an empty fog pool while every other plot has a building.
- size: 480x480, transparent background (WEBP with alpha, like `hut.webp`)
- existing art to match: Hexle's village plots are single buildings painted on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art: weathered stone and dark timber, moss and ivy on roofs, warm amber window light, cool grey-green night palette, a soft fog pool at the base, about 480x480 with the building filling the middle 80%.
- positive: a small stone ferry office at the end of a wooden pier, a ticket window with warm light, a timetable board with blank slates, coiled ropes and a bollard, a moored ferry boat's bow just visible, lantern posts along the pier, single building isolated on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art, soft brushwork, night, warm amber light from windows against cool grey-green and sea-blue shadows, mossy weathered materials, soft mist at the base, high detail, centred, matching a cosy witch village
- negative: text, letters, runes that read as words, logo, watermark, people, characters, background scenery, sky, frame, border, cartoon, anime, flat vector, photo, oversaturated colours, harsh outlines, cropped building
- placing: add `"ferry": "img/hexle/ferry.webp"` to `ART` in `labs/hexle.html` (Harbour II, plot 14; `PLOTS` already uses art key `ferry`). For the finale card, also add `art:'ferry'` to that harbour target. The Ink theme falls back to this picture until an ink version exists.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-23-h1 · Hexle · harbour plot: Lighthouse
- file: `labs/img/hexle/lighthouse.webp`
- why: chapter II (the Harbour) has four new plots with no art yet; the scene is an empty fog pool while every other plot has a building.
- size: 480x480, transparent background (WEBP with alpha, like `hut.webp`)
- existing art to match: Hexle's village plots are single buildings painted on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art: weathered stone and dark timber, moss and ivy on roofs, warm amber window light, cool grey-green night palette, a soft fog pool at the base, about 480x480 with the building filling the middle 80%.
- positive: a tall slim stone lighthouse on a rocky outcrop, white and weathered grey bands, a glowing amber lamp room with a soft beam, a small keeper's cottage with ivy at its foot, waves breaking gently on dark rocks, single building isolated on a transparent background, three-quarter top-down view, semi-realistic painterly fantasy game art, soft brushwork, night, warm amber light from windows against cool grey-green and sea-blue shadows, mossy weathered materials, soft mist at the base, high detail, centred, matching a cosy witch village
- negative: text, letters, runes that read as words, logo, watermark, people, characters, background scenery, sky, frame, border, cartoon, anime, flat vector, photo, oversaturated colours, harsh outlines, cropped building
- placing: add `"lighthouse": "img/hexle/lighthouse.webp"` to `ART` in `labs/hexle.html` (Harbour I, plot 13; `PLOTS` already uses art key `lighthouse`). For the finale card, also add `art:'lighthouse'` to that harbour target. The Ink theme falls back to this picture until an ink version exists.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-23-1 · Spelle · dungeon panel backdrop
- file: `labs/img/spelle/dungeon-depths.webp`
- why: on the quest screen the small painted map floats in a flat black box (`#dungeon-sheet`, #0d0b09); most of the panel is empty void, so the first quests feel like a tiny strip in the dark.
- size: 1200x1400, no transparency (it sits behind the tiles, which cover the middle)
- existing art to match: top-down painted dungeon tiles in grey stone blocks with moss and cracks, iron rings in the walls, a small green-hooded hero with a staff, a swirling blue portal in a brass ring, warm brazier light; muted, semi-realistic painterly game-tile style.
- positive: top-down view into a deep dark dungeon chamber, rough grey stone walls with moss fading into shadow at every edge, a few distant braziers casting small warm pools of orange light near the corners, scattered rubble and old bones at the margins, faint blue magical haze drifting low, the centre an even calm dark stone floor with no objects, strong vignette to near black at the borders, painterly fantasy game art, soft brushwork, muted grey, moss green and ember orange palette, low contrast so tiles on top stay readable
- negative: text, letters, runes that read as words, logo, watermark, characters, hero, monsters, doors, stairs, bright light in the centre, cartoon, anime, photo, high contrast, saturated colours, perspective side view, frame
- placing: `#dungeon-sheet` in `labs/spelle.html`: keep `background: #0d0b09` as the fallback colour and add `url(img/spelle/dungeon-depths.webp) center / cover`. The grid (`#grid`) stays on top unchanged.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-22-1 · Proxle · Create the cluster scene
- file: `labs/img/proxle/create.jpg`
- why: Create the cluster shows `cluster.jpg`, a hall where every stone is lit, while the story is a cluster of one node; the scene says the opposite of the lesson.
- size: 1400x583, no transparency (JPEG like the other Proxle scenes)
- existing art to match: Proxle's scenes are painted interiors of an ancient temple-like hall: tall dark teal stone pillars with carved knotwork, each with a glowing cyan crystal slot at its heart, warm amber sunlight and candle glow, a sandstone domed ceiling, reflective stone floor, cinematic low camera, soft volumetric light. `ready.jpg` shows one stone awake; `cluster.jpg` shows a ring of them all lit.
- positive: wide painted fantasy interior, a circular stone hall with a ring of tall dark teal carved pillars, only ONE pillar in front glows bright cyan from a crystal slot, with thin faint threads of cyan light reaching from it toward two dark unlit pillars waiting beside it, the rest of the ring in shadow, warm amber light from a high window, candle flames, sandstone dome, polished stone floor reflecting the single glow, low cinematic camera, soft volumetric haze, rich detail, semi-realistic painterly style
- negative: text, letters, runes that read as words, logo, people, characters, modern computers, cables, cartoon, flat vector, emoji, blurry, oversaturated, every pillar lit, watermark, frame
- placing: in `labs/proxle.html`, function `scenePick`, the map entry `create:['cluster', ...]` would become `create:['create', ...]` so the banner (`#scene`, layers `i` with `backgroundImage`) loads `img/proxle/create.jpg`. One-word code change when the image is placed.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-21-3 · Modle · networking hub card icons (set of 4, needs her yes first)
- file: `labs/img/modle/net-terminal.webp`, `net-hardware.webp`, `net-exam.webp`, `net-scenarios.webp`
- why: the Modle networking hub is four dark text cards whose only pictures are typed symbols (`>_`, a box, a diamond, a warning sign); it reads as a placeholder next to the painted labs.
- size: 320x320 each, transparent background
- existing art to match: Modle has no painted art yet; its only character is the small golden-yellow cat drawn in simple shapes. The networking page is near-black (#14161b) with thin grey card borders, amber headings and mono type. Keep the set in the same painterly style as the queued Modle home hero (item 2026-11-20-9) so both fit.
- positive: a single small object as a painterly fantasy icon, centred, slight three-quarter view (swap per file: a brass-framed glowing terminal slate with amber runes, a small rack-mounted network switch with softly glowing port lights and one patch cable, a wax-sealed scroll with an amber diamond seal, a cracked server rack lantern giving off a thin wisp of red smoke), soft brushwork, semi-realistic, warm amber glow against deep navy shadows, gold and violet accents, clean silhouette that reads at 48 px
- negative: text, letters, numbers, logo, brand names, watermark, emoji style, flat vector, cartoon outlines, chibi, photo, background scenery, frame, border, drop shadow box
- placing: would replace the `.app-glyph` div in each `a.app` card in `labs/modle/network/index.html`, styled in `labs/modle/network/net.css`; needs an `<img>` at about 40 px per card, so her yes first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-21-2 · Webble · path step icons (set of 5, needs her yes first)
- file: `labs/img/junie/step-school.webp`, `step-target.webp`, `step-seal.webp`, `step-replay.webp`, `step-toolbox.webp`
- why: the four "Your path" cards on Home and the Toolbox button use emoji (book, dartboard, arrows, toolbox) where the rest of the page has Junie, the painted axolotl; she dislikes emoji and these are the first thing under the title.
- size: 256x256 each, transparent background
- existing art to match: Junie in `labs/img/junie/` (soft sage-green axolotl with pink gills, gentle painted shading, no hard outlines, cream page #f4f2ee, accent orange-red #ff4d1c).
- positive: a single small object as a soft painted sticker, centred, slight three-quarter view (swap per file: an open book with a ribbon bookmark, a small round archery target with one arrow, a wax seal stamp pressing an orange-red seal, a looping ribbon arrow, a little wooden toolbox with brass corners), gentle storybook illustration, soft brush shading, warm light from the upper left, palette of sage green, cream and orange-red, clean silhouette that reads at 24 px
- negative: text, letters, numbers, logo, watermark, emoji style, flat vector, thick black outlines, photo, background scenery, drop shadow box, clutter
- placing: would replace the emoji in the `.how` cards (`labs/webble.html`, the `['📖','School',...]` list near "Your path", shown in `.how em`, font-size 20px) and the Toolbox button; needs a small wiring change to use `<img>` at about 28 px, so her yes first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-21-1 · Meridian · ticket queue banner (needs her yes first)
- file: `labs/img/meridian/banner-tickets.webp`
- why: the Tickets tab is two text rows on a plain cream page; it is where she spends her working time in Meridian and has no sense of the ship at all.
- size: 1800x360, no transparency
- existing art to match: no Meridian images exist yet; follow the style line in `labs/img/meridian/PROMPTS.md` and items 2026-11-19-3 and -4 (calm painterly science fiction, cream, brass and muted teal). The interface is cream (#f1f0eb) with dark teal buttons and thin grey rules.
- positive: the operations deck below the bridge of a long-haul starship seen in a wide low view, a long curved desk with soft teal status screens, brass rails, warm cream panels, a slow star field through a long window, ticket slips glowing faintly on a board, quiet early-shift light, wide empty calm area on the right for text, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette of cream, brass and teal, high detail
- negative: text, letters, numbers, logo, watermark, people, faces, crowd, neon, harsh contrast, clutter, photo, dark gloomy mood
- placing: not wired; would sit above `TICKET QUEUE` on the Tickets tab of `labs/meridian.html`, full width of the 900 px list column, about 180 px tall with `object-fit:cover`. Needs a small wiring change, so her yes first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-12 · Junos Lab · front door backdrop (needs her yes first)
- file: `labs/junos-lab/img/front-door.webp`
- why: the first screen of the Junos Lab is a dark card on plain black; the lab she spends most time in has no world behind it, while Junle's room is fully painted.
- size: 1920x1080, no transparency
- existing art to match: none in this folder. The interface is near-black with thin grey lines, green accents for the start buttons and amber for the rank title, monospaced text. Junle's room (`labs/img/junle-room/`) is the sibling: a warm, painted fantasy tower room with a rack and candle light.
- positive: a quiet night watch room at the top of a stone tower, rows of softly glowing network racks built into carved alcoves like bookshelves, thin green status lights and a few amber ones, cables running in neat bundles along the vaulted ceiling, a large dark empty area in the centre for a card, moonlight through one narrow window, painterly fantasy illustration, soft brushwork, semi-realistic, near-black and deep teal palette with green and amber accents, very low contrast
- negative: text, letters, logo, watermark, people, faces, real brand marks, neon, harsh contrast, photo, clutter, bright centre
- placing: would sit under the front door card as the background of `#resume` in `labs/junos-lab/css/` (line with `#resume{position:fixed;inset:0;...}`), darkened so the card stays readable; not wired, look change.
- status: removed 2 Dec 2026 at her request (she prefers the old dark start screen over the blurry backdrop). Do not queue a backdrop for this screen again.

## 2026-11-20-10 · Codex · volume header strips (set of 10, needs her yes first)
- file: `labs/img/codex/vol-junos.webp`, `vol-python.webp`, `vol-web.webp`, `vol-js.webp`, `vol-php.webp`, `vol-git.webp`, `vol-shell.webp`, `vol-sql.webp`, `vol-hexle.webp`, `vol-passle.webp`
- why: the Codex is the one page in the Workshop with no art at all: grey panels, a white rail and text, which reads as an office manual next to labs that each have a world.
- size: 1600x280 each, no transparency
- existing art to match: none on this page. The interface is a pale blue-grey paper look with a serif title, thin rules and one accent colour per volume (rust for Junos, green for Python, violet for HTML and CSS, amber for JavaScript).
- positive: a wide shelf in an old wizard's library seen straight on, one large leather-bound book standing open in the middle with a single glowing emblem on its page (swap per volume: a small castle switch rack, a coiled garden snake, a stained glass window, a lightning rune, a copper cooking pot, a branching tree, a seashell, a stack of wooden drawers, a witch's hut, a bistro table), dust in a beam of light, painterly fantasy illustration, soft brushwork, semi-realistic, muted blue-grey palette with one warm accent colour, calm empty space on the right third, low contrast so text can sit above it
- negative: text, letters, readable runes, logo, watermark, people, cartoon outlines, anime, photo, neon, harsh contrast, clutter
- placing: would sit behind the title block of each volume (`.vol-head` in `labs/codex.html`), faded toward the text; not wired, look change.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-11 · Codex Microsoft · volume header strips (set of 10, needs her yes first)
- file: `labs/img/mscodex/vol-connect.webp`, `vol-pipeline.webp`, `vol-entra.webp`, `vol-tap.webp`, `vol-exchange.webp`, `vol-script.webp`, `vol-sharepoint.webp`, `vol-incident.webp`, `vol-ircmd.webp`, `vol-formulas.webp`
- why: same page shell as the Codex and just as bare; it is the PowerShell companion to Syncle but shares none of its Memory Corridor look.
- size: 1600x280 each, no transparency
- existing art to match: Syncle's backdrop, a white cave of hexagonal cells with thin grey wireframe lines and pale blue light (`labs/img/syncle/`), clean and geometric.
- positive: a bright white corridor built from hexagonal cells, thin grey wireframe edges, pale blue glow from the far end, one floating geometric object in the middle distance (swap per volume: three doors, a glass pipe, a ring of small figures as plain pawns, an hourglass, an envelope, a scroll of lines, a folder stack, a cracked hexagon in red, a toolbox, a set of measuring rods), clean geometric 3D illustration, soft shadows, white and pale grey palette with a single blue accent, calm empty space on the right third
- negative: text, letters, logo, watermark, real brand marks, people, faces, dark background, fantasy forest, clutter, photo, harsh contrast
- placing: would sit behind the title block of each volume (`.vol-head` in `labs/mscodex.html`), faded toward the text; not wired, look change.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-7 · Git Lab · hangar backdrop (needs her yes first)
- file: `labs/img/git-lab/hangar.webp`
- why: Git Lab has no art at all; the Flight Path panel is an empty dark box until the first commit, and the whole lab reads as a plain console.
- size: 1920x1080, no transparency
- existing art to match: none in this lab. The interface is charcoal and navy with amber labels and a "nav console" voice (missions, flight path, station).
- positive: the inside of a quiet starship hangar seen from a raised control deck, one small courier ship resting on the pad, amber guide lights along the floor, soft haze, a large dark empty area in the upper centre for a diagram, painterly science fantasy illustration, soft brushwork, charcoal and deep navy palette with warm amber accents, low contrast
- negative: text, letters, logo, watermark, people in the foreground, real brand marks, neon, harsh contrast, photo, clutter
- placing: would sit behind the commit graph in the FLIGHT PATH panel of `labs/git-lab.html`, darkened so the graph stays readable; not wired, look change.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-8 · Opsle · mission banners (set of 4)
- file: `labs/img/opsle/mission-ticket-triage.webp`, `mission-site-status.webp`, `mission-onboarding-intake.webp`, `mission-ops-portal.webp`
- why: the four mission cards are grey text boxes; the only art on the page is one small Junie with a wrench, so a locked first visit looks empty.
- size: 960x320 each, no transparency
- existing art to match: `labs/img/junie/junie-wrench.webp`, a small sage-green axolotl with pink gills holding a wrench, soft painterly storybook brushwork on a light background.
- positive: a small sage-green axolotl with pink feathery gills at work (swap per card: sorting a pile of paper tickets into three trays; watching a wall of four glowing status lanterns, one red; welcoming new arrivals at a wooden desk with name tags; loading a crate onto a small cargo boat at a pier), wide banner composition with calm empty space on the right, soft painterly storybook illustration, gentle brushwork, light warm palette with sage and coral
- negative: text, letters, logo, watermark, cartoon outlines, anime, photo, humans, dark background, clutter
- placing: top of each mission card in `tools/opsle/template.html`; needs one `<img>` per card, so ask her first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-9 · Modle · home screen hero
- file: `labs/img/modle/home-hero.webp`
- why: the Modle home is text and buttons on flat navy; the only character is a small drawn cat in the corner, and she finds plain screens dull.
- size: 1200x400, transparent background
- existing art to match: a small golden-yellow cat mascot drawn in simple shapes (`labs/modle/js/progress/cat.js`), navy background, gold and violet accents.
- positive: a small golden-yellow cat sitting on a stack of old books in a wizard's study at night, glowing gold numbers and simple symbols floating up from an open book, a violet lantern, painterly fantasy illustration, soft brushwork, semi-realistic, deep navy and gold palette with violet accents, soft edges that fade out, transparent background
- negative: text that reads as words, logo, watermark, cartoon outlines, chibi, anime, photo, harsh contrast, frame, border
- placing: above the title on the home screen (`labs/modle/js/screens/home.js`); needs one `<img>`, so ask her first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-1 · Hexle · orbital village plots (set of about 8)
- file: `labs/img/hexle/<name>-orbital.webp`, one per plot that has no orbital art yet (use the plot names already in `ART`, line 589 of `labs/hexle.html`)
- why: in the orbital theme only the path, shop, market and witch have art; plots 4 and 6 show as near-black silhouettes and plots 7 to 12 as grey sketches with black smudges, so one village mixes three looks.
- size: 480x480 each, transparent background
- existing art to match: clean dark-grey line illustration on white, flat, no shading, isometric three-quarter view, one small building or object per tile.
- positive: a single small witch-village building (swap per plot: herb hut, well, bridge, cauldron stall, owl tower, bakery, greenhouse, gate), isometric three-quarter view, clean dark grey line illustration, even line weight, flat, no fill, no shading, centred with a little margin, transparent background
- negative: colour, shading, gradients, texture, pixel art, text, letters, watermark, people, ground plane, shadow, photo
- placing: register each file in `ART_O` (line 590 of `labs/hexle.html`); the village already reads from it.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-2 · Hexle · Grimoire project cards I to IV
- file: `labs/img/hexle/project-1.webp` to `project-4.webp`
- why: the four project cards all show the same witch as a stand-in.
- size: 480x480 each, transparent background
- existing art to match: grove theme, detailed pixel art in isometric three-quarter view, moss greens and stone greys, warm amber windows.
- positive: a small themed object for a witch's project (swap per card: a spread of tarot cards on a cloth, a potion shelf, a hanging shop sign, a spell scroll with a wax seal), detailed pixel art, isometric three-quarter view, moss green and stone grey palette with warm amber light, crisp pixels, transparent background
- negative: text, letters, readable runes, watermark, people, smooth painting, blur, photo, background scene
- placing: the `art` of each project target (`tg.art`, resolved through `ART`, line 589 of `labs/hexle.html`).
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-3 · Hexle · grove finale witch, cheering
- file: `labs/img/hexle/witchcheer.webp`
- why: on the grove finale card the witch renders about 50 px tall beside a 150 px hut, and the grove theme has no cheer pose while the ink theme does.
- size: 312x572, transparent background
- existing art to match: `labs/img/hexle/witchpng.png`, the grove witch in detailed pixel art, moss green robe, pointed hat.
- positive: the same small witch in a moss green robe and pointed hat, full body, both arms raised in a cheer, a few amber sparks above her staff, detailed pixel art, isometric three-quarter view, crisp pixels, transparent background
- negative: text, watermark, extra limbs, second character, smooth painting, blur, photo, background scene
- placing: `.finale .fwitch` in `labs/hexle.html`.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-4 · Webble · gym hub header
- file: `labs/img/webble/gym-hero.webp`
- why: the gym hub and all gym screens have no art at all, while Home has Junie swimming next to the title.
- size: 640x400, transparent background
- existing art to match: Junie, a small sage-green axolotl with pink gills and a cream belly, soft painterly storybook brushwork (`labs/img/junie/*.webp`).
- positive: a small sage-green axolotl with pink feathery gills and a cream belly lifting a tiny dumbbell made of two river pebbles, determined happy face, a few bubbles, soft painterly storybook illustration, gentle brushwork, warm off-white and coral accents, transparent background
- negative: text, letters, watermark, cartoon outlines, anime, photo, human, gym machines, dark background
- placing: the `.ghero` block of the gym hub (around line 5446 of `labs/webble.html`); needs one `<img>` there, so ask her first.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-5 · Webble · empty console
- file: `labs/img/webble/console-empty.webp`
- why: the Work screen is plain and office-like; the empty console is a blank box.
- size: 480x200, transparent background
- existing art to match: Junie as above.
- positive: a small sage-green axolotl with pink gills asleep on a smooth river stone, a tiny lantern beside it, soft painterly storybook illustration, muted warm palette, lots of empty space on the right, transparent background
- negative: text, letters, watermark, cartoon outlines, anime, photo, bright saturated colours
- placing: background of `#cons` when it has no lines (look change, ask her first).
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-20-6 · Webble · sharper Junie on Home
- file: `labs/img/junie/junie-swim@2x.webp`
- why: the Home hero shows Junie at 158 px wide from a 200x119 source, so it is soft on a retina screen.
- size: 400x238, transparent background
- existing art to match: the current swimming Junie on Webble Home; same pose, same colours.
- positive: a small sage-green axolotl with pink feathery gills and a cream belly swimming to the left, tail curved, friendly face, soft painterly storybook illustration, gentle brushwork, transparent background
- negative: text, watermark, cartoon outlines, anime, photo, different pose, background
- placing: `.jnhero` image in `labs/webble.html` (line 81); swap the file name only.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-7 · Meridian · portrait of Lunelle
- file: `labs/img/meridian/npc-linnea.webp`
- why: the ticket queue shows the initials LM instead of a face; she is the first crew member a new player meets.
- size: 512x512, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: head and shoulders portrait of a ship's purser, a precise woman in her thirties, neat dark bob, crisp cream uniform jacket, holding a slim tablet, faint polite smile, plain dark backdrop, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, cartoon, anime, photo, extra people, hands near face, harsh contrast, neon
- placing: already wired; `face()` in `labs/meridian.html` loads `img/meridian/npc-<id>.webp` and falls back to initials.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-8 · Meridian · portrait of Odran
- file: `labs/img/meridian/npc-odran.webp`
- why: initials stand in for the chief engineer, who brings most tickets.
- size: 512x512, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: head and shoulders portrait of a starship chief engineer, a broad man in his forties with a short beard, rolled sleeves, a grease mark on his cheek, a headset around his neck, friendly but tired, plain dark backdrop, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, cartoon, anime, photo, extra people, hands near face, harsh contrast, neon
- placing: already wired; `face()` in `labs/meridian.html` loads `img/meridian/npc-<id>.webp` and falls back to initials.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-9 · Meridian · portrait of Seraphine
- file: `labs/img/meridian/npc-seraphine.webp`
- why: initials stand in for the captain.
- size: 512x512, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: head and shoulders portrait of a starship captain, a composed woman in her fifties, silver hair tied back, dark navy uniform with a single brass pin, calm steady eyes, plain dark backdrop, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, cartoon, anime, photo, extra people, hands near face, harsh contrast, neon
- placing: already wired; `face()` in `labs/meridian.html` loads `img/meridian/npc-<id>.webp` and falls back to initials.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-10 · Meridian · portrait of Tamsin
- file: `labs/img/meridian/npc-tamsin.webp`
- why: initials stand in for the comms officer.
- size: 512x512, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: head and shoulders portrait of a young starship comms officer with cropped auburn hair, a slim softly glowing earpiece, focused expression, layered grey uniform, plain dark backdrop, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, cartoon, anime, photo, extra people, hands near face, harsh contrast, neon
- placing: already wired; `face()` in `labs/meridian.html` loads `img/meridian/npc-<id>.webp` and falls back to initials.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-11 · Meridian · night watch backdrop
- file: `labs/img/meridian/backdrop-nightwatch.webp`
- why: the Night watch theme has no backdrop and falls back to a flat colour.
- size: 1920x1080, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: a starship observation promenade during the night watch, lights dimmed to deep charcoal, a few amber console glows, stars bright through tall windows, calm and focused, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, people, clutter, neon, photo
- placing: already wired; the theme backdrop code loads `img/meridian/backdrop-nightwatch.webp`.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-12 · Meridian · bridge backdrop
- file: `labs/img/meridian/backdrop-bridge.webp`
- why: the Bridge theme has no backdrop and falls back to a flat colour.
- size: 1920x1080, no transparency
- existing art to match: none yet in this lab; items 3 and 4 below set the look (calm painterly science fiction, cream, brass and navy).
- positive: a starship engineering bridge in deep navy blue, rows of server racks behind glass with tiny status lights, a curved window showing a gas giant, cool and precise, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, people, clutter, neon, photo
- placing: already wired; the theme backdrop code loads `img/meridian/backdrop-bridge.webp`.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-1 · Pockle · home screen backdrop
- file: `labs/img/pockle/lair-night.webp`
- why: the home screen is a flat grey list; the only art is one 80 px dragon badge, so there is no world to open the app for.
- size: 864x1536, no transparency
- existing art to match: four small, skinny, semi-realistic painted dragons (night blue with teal wing membranes, jade, ember, pearl) on round starry badges, soft painterly brushwork, not cartoony.
- positive: a quiet dragon roost high in a stone tower at night, seen in portrait, a round window onto a deep blue starry sky, small perches and nests of woven rope along the walls, a few glowing teal lanterns, scattered scrolls and brass instruments, empty calm space in the upper two thirds for interface cards, painterly fantasy illustration, soft brushwork, semi-realistic, gentle rim light from the lanterns, palette of midnight blue, teal and warm brass, low contrast so text stays readable
- negative: text, letters, logo, watermark, people, cartoon, chibi, anime, photo, harsh contrast, bright white, clutter, frame, border
- placing: new `background-image` on `.app` (or `#home`) in `tools/pockle/pockle.template.html`, darkened with a gradient; needs her yes first because it changes the look (see Pockle ideas in LOG.md).
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-2 · Pockle · result screen dragon
- file: `labs/img/pockle/dragon-night-cheer.webp`
- why: the result screen reuses the idle badge, so a clean run and a bad run look the same.
- size: 512x512, no transparency (round starry badge like the others)
- existing art to match: `labs/img/pockle/dragon-night.webp`, a small skinny night-blue dragon with teal wing membranes on a round starry badge.
- positive: the same small, skinny night-blue dragon with teal wing membranes, wings half spread, head lifted, a tiny spark of teal fire at its mouth, proud and pleased, centred on a round badge with a deep starry sky behind it, painterly fantasy illustration, semi-realistic, soft brushwork, cool blue and teal palette with one warm highlight
- negative: text, letters, watermark, cartoon, chibi, anime, big eyes, fat body, extra limbs, extra wings, photo, frame
- placing: `#resImg` in `tools/pockle/pockle.template.html` when accuracy is 90% or more.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-3 · Meridian · promenade backdrop
- file: `labs/img/meridian/backdrop-promenade.webp`
- why: the lab requests this file on every load and gets a 404; the default theme falls back to a plain colour.
- size: 1920x1080, no transparency
- existing art to match: none yet in this lab; the style is set in `labs/img/meridian/PROMPTS.md` (calm painterly science fiction, muted palette).
- positive: the observation promenade of a long-haul starship, warm cream walls and brushed brass rails, tall windows onto a slow star field, a quiet systems console in the foreground, morning light, light and airy, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette, high detail
- negative: text, letters, logo, watermark, people, crowd, clutter, neon, harsh contrast, photo
- placing: already wired; the theme backdrop rule in `labs/meridian.html` loads `img/meridian/backdrop-promenade.webp`.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-4 · Meridian · lesson header strip
- file: `labs/img/meridian/hero-school.webp`
- why: 404 on every load; the lesson header shows a drawn placeholder shape instead of art.
- size: 1720x300, no transparency
- existing art to match: same style line as item 3.
- positive: a long horizontal view along the hull of a sleek long-haul carrier ship drifting past a pale planet, small lit windows along the side, wide empty space on the left for text, soft and minimal, painterly science fiction concept art, calm and elegant, soft cinematic light, muted palette
- negative: text, letters, logo, watermark, people, busy detail on the left third, neon, photo
- placing: already wired; `heroArt()` in `labs/meridian.html` uses `img/meridian/hero-school.webp`.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-5 · Spelle · title screen
- file: `labs/img/spelle/title-grimoire.webp`
- why: the title screen is a plain parchment card with no art, while the dungeon behind it has painted stone tiles, a hooded hero and a glowing portal.
- size: 1600x900, no transparency
- existing art to match: top-down painted dungeon tiles in grey stone with moss, a small green-hooded hero with a staff, a swirling blue portal in a brass ring.
- positive: an open spellbook on a worn stone lectern at the mouth of a dungeon stair, a green-hooded apprentice with a staff seen from behind looking down the steps, a faint swirling blue portal glow far below, torchlight on grey mossy stone, parchment and warm candle tones in the foreground, painterly fantasy illustration, soft brushwork, centre left kept calm for a title card
- negative: text, letters, runes that read as words, logo, watermark, cartoon, anime, photo, gore, bright saturated colours
- placing: `background-image` behind the title card (the first full-screen overlay in `labs/spelle.html`), under the existing parchment card.
- status: done (placed 26 Nov 2026, approved by Kaatje to go live)

## 2026-11-19-6 · Shelle · backdrop (dropped 23 Dec: Shelle and Syncle scenery is drawn in code now, see tools/syncle/PLAN.md)
- file: `labs/img/shelle/backdrop-harbor.webp`
- why: Shelle is a white, office-style page with no art at all; she finds plain scenes dull. No element uses an image yet, so this is a look change and waits for her decision.
- size: 1920x1080, no transparency
- existing art to match: none in this lab. Suggested world: a fantasy harbour, because the lab ships containers.
- positive: a fantasy harbour at dusk seen from a harbourmaster's desk, wooden cranes lifting rune-marked cargo crates onto tall ships, lanterns along the quay, calm water, a large dark empty area in the centre for a terminal window, painterly fantasy illustration, soft brushwork, deep teal and amber palette, low contrast
- negative: text, letters, logo, watermark, modern ships, real brand marks, people in the foreground, photo, harsh contrast
- placing: would sit behind the terminal in night theme only; not wired.
- status: dropped
