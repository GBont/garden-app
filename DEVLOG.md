# Development log

Newest first.

## 2026-12-25: Published, and miniature art in the lists
- **Change:** The owner published the app at https://gbont.github.io/garden-app/ and tested it. The lists now show small versions of the illustrations instead of the symbols (D008).
- **Reason:** The owner asked for more colour in the lists.
- **Impact:** Both list screens are more colourful. Checked at 375 and 430 px, in light and dark, and with double-size text.

## 2026-12-25: Dutch app, all illustrations, install and offline use
- **Change:** Put the app and plant data in Dutch (D006). Added klimjasmijn and echinacea, changed distel to kogeldistel and leverkruid to longkruid, and recorded the owner's answers on verbena, hortensia and rozen. Drew the other 64 illustrations and four symbols. Added the web app manifest, icons and `sw.js` (D007).
- **Reason:** The owner approved the illustration style, answered the open questions and asked to continue with the plan.
- **Impact:** 67 plants, all illustrated. Bloom time is unknown for 4 and flower colour for 37; where the colour is not known, the drawing says its colour is an example. In Safari on a Mac, with the server stopped, the app reopened with all plants and drawings, and changed plant data arrived when the server was back. Not yet tested on an iPhone.

## 2026-12-25: Real plants and first three illustrations
- **Change:** Added 65 plants to `plants.json` with a source for each recorded fact. Drew vingerhoedskruid, gebroken hartje and korenbloem. Added four symbols, a "Does not flower" state for ferns, and heights in metres for tall plants.
- **Reason:** The owner supplied the plant list. See D005 for how general names are handled.
- **Impact:** The app now shows the real garden. Bloom time is unknown for 7 plants and flower colour for 39. "Nergens" on the list was left out until the owner says which plant it is. The other illustrations wait for approval of the style.

## 2026-12-25: Date logic, data checker and first screens
- **Change:** Built the Now, Year and plant screens, the bloom date logic, a data checker with tests, and seven invented sample plants. `plants.json` is still empty.
- **Reason:** Agree the look and check the logic before adding real plants.
- **Impact:** View samples with `?sample=1`, and other dates with `?date=YYYY-MM-DD`. Date tests run in the browser at `tests/index.html` because Node is not installed. Offline use and installing are not built yet.

## 2026-12-25: Project started
- **Change:** Agreed the version 1 plan and recorded D001 to D004.
- **Reason:** Settle platform, data format, style and hosting before writing code.
- **Impact:** Sets the structure for all later work.
