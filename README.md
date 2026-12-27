# Welcome to your Eductional Quiz project

TODO: Document your project here - triger new version

## Paper quiz jokers

Paper quizzes allow two jokers per attempt by default. A joker shows all four possible answers without marking the correct one; the student still answers on paper. Next advances immediately without revealing the correct answer. Timeouts briefly reveal the answer before advancing. Each question can use one joker. Starting or restarting a quiz resets the allowance. The summary shows the correct answers, total jokers used, and marks questions answered with joker help.

Change `DEFAULT_JOKERS_PER_QUIZ` in `src/lib/quizConfig.ts` to set the default. To override it for a quiz, add `maxJokers: 3` to its category in `src/data/categories.ts`. Use `maxJokers: 0` to disable jokers. Overrides must be non-negative integers; invalid values use the default. Multiple-choice quizzes do not use jokers.

## Search engine metadata

`src/lib/seo.ts` defines Macedonian titles, descriptions, keywords, canonical URLs, social previews, and structured data for every page using the grade, subject, category, and textbook catalog. Keywords are descriptive metadata; Google does not use the keywords meta tag for ranking.

`npm run build` generates an HTML entry page for each public route and `dist/sitemap.xml`. This lets GitHub Pages serve those routes directly instead of through the SPA's 404 redirect, and makes their metadata available before JavaScript runs. Page content remains rendered by React. `public/robots.txt` advertises the sitemap at `https://edu.ida.mk/sitemap.xml`. Each category's mode-selection page is indexed with its own title, description, keywords, and canonical URL. Active quiz attempts, results, and invalid routes use `noindex`; quiz URLs canonicalize to mode selection without the `mode` query parameter. Quiz and result entry pages are generated for direct loads but excluded from the sitemap.

The production domain is configured by `SITE_ORIGIN` in `src/lib/seo.ts`. The sitemap follows the catalog automatically when grades, subjects, or quiz topics change. After deploying, submit the sitemap in Google Search Console and use URL Inspection to check the published pages.

Social previews live in `public/images/social/playful-v1/`: 1200 × 630 PNG cards using the site's cream dotted paper, purple Pangolin headings, Nunito copy, pastel sketch cards and doodles. Home, about, quizzes, textbooks, results and the games catalog have their own designs. Each game also has a card featuring its existing cover; SVG catalog artwork is rendered into PNG for link previews. The website's catalog artwork stays in `public/images/games/`.

Run `npm run generate:social` to regenerate the committed cards after changing their copy, design or game catalog. This uses the existing Playwright dependency and local Chrome (`PLAYWRIGHT_CHANNEL` overrides the browser channel), bundled fonts and local artwork; no running server or network assets are required. The editable layout and copy are in `scripts/generate-social-images.mjs`, and a contact sheet is saved to `.tmp/social-previews.local/`. `src/lib/socialImages.ts` defines image paths and dimensions shared by the static HTML generator and client metadata. Bump the directory version in that file when publishing replacement artwork, and update the fallback image URLs in `index.html`, `404.html` and `public/404.html`. New image URLs help refresh cached thumbnails; existing shared posts may still need the sharing platform to recrawl their page. `npm test -- src/test/seo.test.tsx` checks route selection, navigation metadata and the PNG assets.

## Educational games — Мисија: Земја

The navigation's **Игри** link opens `/games/`. Its three Earth geography games for grades 4–5 are `/games/continents/`, `/games/landforms/`, and `/games/compass/`. The old `/games/mission-earth/` address redirects to the catalog. All games are available immediately. Each has an introductory lesson, an explorer mode (5 rounds), a challenge mode (8 rounds), optional hints, unlimited retries, explanations and a recap of that session's discoveries.

`src/data/educationalGames.ts` defines the catalog, lessons, expanded question banks, seeded round generation and progress validation. Rounds cover different concepts before reusing an answer, without repeating a question in a session. Compass games generate a new camp and ordered checkpoints; challenge mode adds a larger grid and a third checkpoint. Interactive maps include large alternative answer buttons; compass controls support touch and arrow keys.

Active rounds use a screen-sized layout with a compact question, a board that fits the available height, and a persistent bottom bar for feedback and the next challenge. The site navigation and footer are hidden while playing. Hints, full questions, lessons and answer explanations open in optional dialogs, preserving the board and focus when closed. Start controls appear before the collapsed introductory lesson.

To check the layouts in Chrome, start `npm run dev`, then run `npm run check:games`. This completes every game across seven phone, tablet, desktop and landscape sizes, checking for scrolling, overflowing activities and touch targets smaller than 44 px. `GAME_TEST_URL`, `PLAYWRIGHT_CHANNEL` and `GAME_TEST_ID` can override the server address, browser channel and game to check.

Each game saves its completed discoveries, current session seed, hints and badges independently under `edu-ida-games-v1:<game-id>`. Reloading restores the same questions; an unfinished compass route restarts from that round's camp. New games retain badges and other games' progress. Completed chapters from `edu-ida-earth-expedition-v1` are recognized as earned badges. Invalid saved sessions are ignored and games remain playable when storage is unavailable. The catalog and all game pages have static HTML entry pages, metadata and sitemap entries; the legacy redirect remains excluded from indexing.

Content follows the site's Earth geography topic. The illustrated world map uses approximate continent shapes and the island is fictional.

## Living world explorer — Тајните на живиот свет

`/games/living-world/` is a separate visual science game for grade 4, based on the 15 lessons on printed pages 46–79 of *Природни науки за IV одделение*. It uses a nature field station with freely selectable activities, rather than timed question rounds.

The screens cover shared life processes, breathing, animal and plant movement, plant nutrition, animal diets, senses, animal reproduction, germination, flowering plant life cycles, backbones, identification keys, vertebrate groups, animal representatives, and seedless/seed plants. Students manipulate models, compare specimens, follow life cycle stages and classify examples. Correctly completed activities earn discoveries in a field journal. Progress is validated and saved independently under `edu-ida-living-world-v1`; storage failures leave the game playable.

`src/data/natureExplorer.ts` contains lesson titles, textbook page references, summaries and progress validation. `src/pages/LivingWorld.tsx` supplies navigation and the journal; the activities and SVG diagrams are in `src/components/games/nature/`. `roundGames` remains the registry for the existing round engine, while `educationalGames` includes all catalog entries. The new route is included in static HTML generation, metadata and the sitemap.

After starting `npm run dev`, run `npm run check:nature` to complete all 15 activities in Chrome and verify retries, persistence, catalog completion, asset loading and touch controls at five phone, tablet, desktop and landscape sizes. It saves screenshots to the OS temporary directory. `NATURE_TEST_URL`, `PLAYWRIGHT_CHANNEL`, and `NATURE_SCREENSHOT_DIR` can override the defaults.

## Macedonia geography map — Македонија на дланка

`/games/macedonia-map/` is a full viewport geography game for grades 4 and 5. Its 46 freely accessible places include 16 cities, 12 mountain anchors, eight rivers and ten basins. Clicking a map name selects that exact place, just like its marker. Compact floating layer controls, search, direct map selection, labels, keyboard navigation, wheel/pinch zoom and dragging support exploration. An optional “find it” mode offers hints and records correct discoveries without locking any place. The title bar and inline place picker are replaced by compact floating controls and a search dialog.

The country fits closely to its actual geographic bounds; phones start closer and retain a whole-country reset. Shaded land edges and faceted mountain markers provide a switchable 3D appearance. Relief is schematic, not a measured elevation surface. Mountain points identify representative named peaks rather than range boundaries. Basin symbols mark approximate interior teaching anchors, not measured basin outlines. Selected details, source reading and related places remain available in accessible dialogs. Independent progress uses `edu-ida-macedonia-map-v1`.

Content and projection live in `src/data/macedoniaGeography.ts`, geographic outlines in `src/data/macedoniaGeometry.ts`, the page in `src/pages/MacedoniaMap.tsx`, and the renderer in `src/components/games/macedonia-map/`. Geometry remains in WGS84 longitude/latitude and uses a north-up local equirectangular projection with cosine latitude correction. River courses are generalized; interruptions in the source remain separate, with existing reservoirs shown for context. No unverified flow animation is used.

Data provenance:

- Country, neighboring outlines and natural lakes: [Natural Earth 1:10m](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/), including its European lake supplement; [public domain terms](https://www.naturalearthdata.com/about/terms-of-use/).
- Rivers and city footprint anchors: [Agency for Spatial Planning public GIS](https://portal.app.gov.mk/arcgis/rest/services/APP/PPRM/MapServer), layers 16 and 17. River queries request `where=1=1`, `outFields=OBJECTID,IME`, `outSR=4326`, `returnGeometry=true`, `f=json`, paginated in batches of 2000. Reservoir context comes from layer 14 existing records (`Status='sostojba'`), including Debar, Tikveš and Globočica; planned reservoirs are excluded.
- Mountain anchors: named peak coordinates from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright); heights and geographic learning facts checked against [State Statistical Office geographic data](https://www.stat.mk/media/4rajhcwf/sg-sy2026-web.pdf) and the official sources linked inside the game. Coordinates and elevations are approximate teaching references.
- Basins: [Ministry of Environment nature strategy study](https://portal.mdt.gov.mk/post-body-files/sektor-za-priroda-file-yXbA.pdf), with approximate teaching anchors placed inside the named basins.

Run `npm run check:macedonia` with a local Vite server for the browser checks. `MACEDONIA_TEST_URL`, `MACEDONIA_SCREENSHOT_DIR` and `PLAYWRIGHT_CHANNEL` override the server, screenshot directory and browser. A static preview keeps the full sweep independent of development reloads.

## Grade 3 space observatory — Малата вселенска опсерваторија

`/games/space-observatory/` uses printed pages 94–104 (PDF pages 98–108) of *Природни науки 3*. All 16 topics are available immediately. Students manipulate original SVG models, pause animation, use manual controls, enlarge diagrams, and optionally save discoveries in their own device's journal.

| Textbook pages | Topic and action | Observable learning |
| --- | --- | --- |
| 94 | Select celestial bodies; trace light; move the same star farther away | Stars emit light, planets reflect it; apparent size changes with distance |
| 95–99 | Follow orbits, inspect eight planet passports, compare diameters, build a planet sequence | Planet order, features, rocky/gas/ice composition, relative orbital periods and sizes; Pluto is a dwarf planet |
| 100 | Switch natural/artificial satellites; follow a comet or a meteor | Satellites orbit planets; comet tails point away from the Sun; meteoroid, meteor and meteorite differ |
| 101 | Move the Moon; change phase; inspect craters/day/night; align a lunar eclipse | Synchronous rotation, reflected light, phases versus Earth's shadow, surface extremes and relative diameter |
| 102–103 | Choose a destination and three story stages; revisit any model | Classify bodies and describe an imagined journey using observed properties |
| 104 | Select eleven illustrated glossary words | Connect each term to a model and everyday explanation |

`src/data/spaceObservatory.ts` keeps content, physical ratios, model calculations and validated progress under `edu-ida-space-observatory-v1`. The page and scenes live in `src/pages/SpaceObservatory.tsx` and `src/components/games/space-observatory/`. Orbits compress distances and use circular planetary paths; the diameter comparison uses a common scale. Moon phases and eclipses are separate models. The optional reading gives model limitations and NASA sources, correcting outdated textbook moon counts, Pluto's classification, and the gas/ice giant distinction.

Run `npm run check:space` with Vite running for the browser checks. `SPACE_TEST_URL`, `SPACE_SCREENSHOT_DIR` and `PLAYWRIGHT_CHANNEL` select the server, screenshot destination and browser.

## Grade 3 material workshop — Чудесната работилница

`/games/material-workshop/` draws from printed pages 73–92 (PDF pages 77–96) of *Природни науки 3*. Its 16 freely selectable stations explore material origins and uses, unchanged mass after reshaping, melting/freezing, a butter water bath, an observation notebook, reversible changes, dissolving and recovering sugar, burning, and fire prevention. A safety poster and nine illustrated glossary terms reinforce the investigations. Discoveries record exploration and never unlock topics.

`src/data/materialWorkshop.ts` contains the content, schematic phase and sugar-recovery models, and validated progress under `edu-ida-material-workshop-v1`. The independent page, controls and original SVG scenes live in `src/pages/MaterialWorkshop.tsx` and `src/components/games/material-workshop/`. Heating controls are illustrative, without a temperature scale. Difficult-to-reverse physical changes are distinguished from changes that create other materials. Fire scenes teach children to move away, tell an adult, leave safely and stay outside; emergency calls are simulated. The optional reading links official safety and science sources.

Run `npm run check:workshop` with Vite running to check all stations, busy modes, pause and reduced motion, dialogs, persistence, touch targets and phone/tablet/landscape layouts. `WORKSHOP_TEST_URL`, `PLAYWRIGHT_CHANNEL` and `WORKSHOP_SCREENSHOT_DIR` override the local server, browser and screenshot directory.

## Matter laboratory — Лабораторија на промените

`/games/matter-lab/` is a visual laboratory for grade 4 covering printed pages 82–102 of *Природни науки за IV одделение*. Its ten freely selectable screens cover classification of the three states, particle behavior and containers, melting/freezing, evaporation/condensation, thermometer readings, a chocolate water bath, three controlled evaporation comparisons, water states, the natural water cycle, and a miniature cycle in a jar. Students manipulate conditions and record conclusions in a laboratory journal.

`src/data/matterLab.ts` holds the topic catalog and validated device progress under `edu-ida-matter-lab-v1`. `src/data/matterModels.ts` supplies the scientific models; activities and native SVG diagrams are in `src/components/games/matter/`. The melting model holds at 0 °C during the change. Particle counts remain constant; vapor dots are explicitly a model of invisible gas. Evaporation comparisons are illustrative, with equal starting amounts and one changed condition. The route automatically receives catalog metadata, a static entry page and a sitemap entry.

After starting `npm run dev`, run `npm run check:matter` for a complete Chrome playthrough of all ten experiments, retries, persistence, catalog progress, asset loading and touch controls at five phone, tablet, desktop and landscape sizes. Screenshots go to the OS temporary directory. Override defaults with `MATTER_TEST_URL`, `PLAYWRIGHT_CHANNEL` or `MATTER_SCREENSHOT_DIR`.

## Sound studio — Студио за звуци

`/games/sound-studio/` is a grade-4 visual studio based on printed pages 104–119 of *Природни науки за IV одделение*. Ten freely selectable stations cover vibrating sources, visible vibration experiments, hearing, transmission through materials and vacuum, a cup telephone, sound reduction and gaps, example decibel readings, pitch, loudness, and homemade instruments. It uses a record-studio style with a playlist and a discovery journal. Completed discoveries and the last station are validated and saved separately under `edu-ida-sound-studio-v1`.

`src/data/soundStudio.ts` defines the lessons; `src/data/soundModels.ts` provides the illustrative models. Native SVG scenes, activities and audio are in `src/components/games/sound/`. Particle animations oscillate around fixed positions; pitch and amplitude are independent. Bottle examples use blowing across the opening. Noise levels and material transmission values are illustrative, not microphone measurements. Exercise buttons start local Web Audio illustrations: distinct percussion, plucked strings, ruler buzz, tuning fork, blown bottle, message patterns and environmental sound illustrations. Sound is enabled initially, but loading the page is silent and creates no audio context. Global mute is respected. Source demonstrations repeat until stopped; other examples are brief. Insulation comparisons play the same signal before and after attenuation. Playback is bounded, stale pending requests are cancelled, and leaving closes the audio context. All activities work without audio or storage.

After starting `npm run dev`, run `npm run check:sound` for a complete Chrome playthrough, retry/progress checks, audio activation/cleanup, keyboard use, reduced motion and five responsive layouts. Screenshots go to the OS temporary directory. Override the server or output with `SOUND_TEST_URL`, `SOUND_SCREENSHOT_DIR` and `PLAYWRIGHT_CHANNEL`.

## Spark workshop — Градот на искрите

`/games/spark-workshop/` is a grade-4 visual game based on printed pages 122–145 of *Природни науки за IV одделение*. Its twelve stations cover components and symbols, terminal-based circuit construction, switches and exhausted batteries, series brightness comparisons, charge and energy views, everyday appliances, electrical safety, magnetic poles, magnetic materials, force/distance/barrier comparisons, dividing magnets and compass behavior/applications. The game uses a dark city map with energy and magnet districts, freely selectable stations and a discovery book.

`src/data/sparkWorkshop.ts` contains topic references and validated independent progress under `edu-ida-spark-workshop-v1`. `src/data/sparkModels.ts` validates circuit connections and supplies qualitative series/magnetic models; native SVG illustrations and activities live in `src/components/games/spark/`. A complete circuit requires both distinct bulb contacts and both battery poles, while a wire-only bypass is rejected. Electron drift is shown separately from energy transfer; open circuits stop directed flow. Brightness and magnetic action are illustrative comparisons, not numerical predictions. The compass needle remains independent of case rotation and deflects near another magnet. All circuit construction is virtual and uses small classroom batteries.

Start the development server, then run `npm run check:spark` to complete all twelve stations in Chrome and check retries, valid circuit connections, independent progress, catalog completion, keyboard controls, reduced motion and five responsive sizes. Previews go to the OS temporary directory. Override defaults with `SPARK_TEST_URL`, `SPARK_SCREENSHOT_DIR` and `PLAYWRIGHT_CHANNEL`.

## Continent explorer — Атлас на промените

`/games/continent-explorer/` is a grade-5 interactive atlas covering printed pages 8–22 (PDF pages 9–23) of *Природни науки за V одделение*, lessons 1.1–1.6. Its eight freely selectable screens cover geographic coordinates and hemispheres; continent positions, boundaries and rounded areas; internal forces and mountain/basin formation; volcano structure, eruption and geysers; earthquake hypocenter/epicenter, seafloor displacement, tsunami and the Pacific Ring of Fire; water, wind, freeze/thaw and temperature effects; seven relief types; and igneous, sedimentary and metamorphic rocks. Every topic and previous/next control works before earning any discovery.

Native SVG models respond to labeled sliders and keyboard-accessible buttons. The flat map uses simplified geographic contours and explicitly separates map appearance from numeric area comparisons. Geological models accelerate time and do not predict real earthquakes or eruptions. The rock lab distinguishes solid-state metamorphism from melting and includes both granite → gneiss and limestone → marble. Optional journal discoveries and the last topic are validated and saved independently under `edu-ida-continent-explorer-v1`; blocked storage leaves every activity playable.

Data and source references live in `src/data/continentExplorer.ts`, the page in `src/pages/ContinentExplorer.tsx`, and activities, diagrams and styles in `src/components/games/continents/`. The catalog registry supplies the route metadata, static HTML and sitemap entry. After starting `npm run dev`, run `npm run check:continents` for a complete browser playthrough and checks at five phone, tablet, desktop and landscape sizes. Override with `CONTINENT_TEST_URL`, `CONTINENT_SCREENSHOT_DIR` or `PLAYWRIGHT_CHANNEL`. Screenshots default to the OS temporary directory. Unit coverage is in `src/test/continentExplorer.test.tsx`.

## Sky and water expedition — Од облак до океан

`/games/sky-water/` is a separate grade-5 game for printed pages 23–42 (PDF pages 24–43) of *Природни науки за V одделение*. Thirteen freely selectable worlds cover lessons 1.7–1.14: atmospheric composition and layers; meteorological instruments and global warming; wind and vanes; condensation, fog, rain/snow/hail and a rain gauge; climate factors; five heat belts; seven living environments; the five oceans and 71% water coverage; waves/currents/tides; the water cycle, infiltration, aquifers, springs and wells; river networks/basins, meanders, waterfalls and losing streams; lake water balance and destinations; and the optional world-map review on page 42.

Detailed native SVG scenes use a single animation clock. Pause preserves the current frame; hidden tabs do not advance it; reduced-motion settings use static diagrams with every manual control available. Topic navigation never depends on answers or discoveries. Every scene offers zoom and keyboard-focusable horizontal scrolling. The independent journal validates data under `edu-ida-sky-water-v1` and works for the session when storage is unavailable.

`src/data/skyWater.ts` contains coverage, content and the illustrative models. The pressure model uses a standard atmosphere up to 3,000 m. The approximate psychrometer model assumes a dry bulb at 20 °C and 1,013.25 hPa. Geological, climatic and hydrological scenes are explanatory, not predictions. Waves oscillate locally; currents transport water; the tidal diagram has two bulges and an exaggerated scale. Groundwater fills pores; losing-stream water continues underground. The lake model bounds storage between 0 and 100 units and shows a qualitative inflow/outflow/evaporation balance.

The source footer links NASA, NOAA and USGS references for scientific clarifications: the ionosphere overlaps thermal layers, tropical/polar regions have seasons, lakes can drain toward the ocean, and Titicaca is a high-altitude lake rather than the world's highest. The primary coverage follows the provided textbook; document activities are source material rather than instructions to the coding agent.

The page is `src/pages/SkyWater.tsx`; diagrams, activities, animation lifecycle and responsive styles are in `src/components/games/sky-water/`. The catalog supplies route metadata, static entry pages and sitemap inclusion; both catalog and PNG social artwork are included. Run `npm test -- src/test/skyWater.test.tsx` for content, state, free-navigation and model checks. Start the dev server, then run `npm run check:sky-water` for a complete browser playthrough, pause/resume/reduced motion, persistence, catalog, keyboard input and five responsive sizes. Override with `SKY_WATER_TEST_URL`, `SKY_WATER_SCREENSHOT_DIR` or `PLAYWRIGHT_CHANNEL`; screenshots default to the OS temporary directory.

## Google Analytics

Set `VITE_GA_MEASUREMENT_ID` to your Google Analytics 4 measurement ID (for example, `G-XXXXXXXXXX`) in the environment used to build the app. When it is unset, analytics is disabled. Page views are sent for the initial page and each client-side route change.
