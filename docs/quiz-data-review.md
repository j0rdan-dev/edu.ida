# Quiz data review

Reviewed on 2026-11-07. The quiz banks live in `public/data`; `src/data` contains catalog and game content rather than the four-option quiz records.

The inventory and structural audit covered all 97 quiz files and 7,588 questions. Targeted editorial revisions changed 1,121 questions in 59 files: 3,212 incorrect options, 719 correct-answer texts, and 766 question prompts. These counts overlap. Many correct-answer text changes come from converting padded true/false items into direct questions.

## Editorial approach

- Use related concepts and common mistakes: place-value and unit-conversion errors, confused grammar categories, plant reproduction stages, and competing explanations for physical processes.
- Replace generic filler such as “Можеби” and “Не знам” with substantive options. Where a true/false item could not support four meaningful choices, turn it into a direct question or a concrete scenario.
- Clarify conditions that affect correctness: normal atmospheric pressure, identical experimental conditions, white illumination, initially stationary objects, and a specified order for sentence-rearrangement exercises.
- Correct identified answer errors, including gravity, inclined planes, pulling a sled, dental hygiene, and the food-pyramid categories. Remove duplicate or numerically equivalent alternatives to correct answers.
- Preserve filenames, question counts and order, option keys, other metadata, and all 461 image strings. Existing answer-key positions remain the same; the content in the options was corrected where necessary.

## Fact-check references

| Topic | References used for factual corrections |
| --- | --- |
| Seasons, Antarctica, atmosphere, planets | [NASA: seasons](https://spaceplace.nasa.gov/seasons/en/), [Antarctica](https://www.nasa.gov/frequently-asked-questions-about-antarctica/), [atmospheric layers](https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/), [Solar System](https://solarsystem.nasa.gov/solar-system/our-solar-system/in-depth.amp) |
| Matter and evaporation | [ACS: matter](https://www.acs.org/content/dam/acsorg/msc/downloads/chapter-1/ch1-student-reading.pdf), [USGS: evaporation](https://www.usgs.gov/water-science-school/science/evaporation-and-water-cycle?page=1) |
| Forces and plate movement | [NASA: forces and acceleration](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/simplified-aircraft-motion/), [USGS: plate-driving forces](https://pubs.usgs.gov/gip/dynamic/unanswered.html) |
| Plant reproduction | [USA National Phenology Network: botany primer](https://www.usanpn.org/files/npn/reports/USA-NPN_Botany-Primer-2018.pdf), [Washington State University: basic botany](https://extension.wsu.edu/pnw-gardeners-handbook/basic-botany/) |
| Hygiene, teeth, sleep and activity | [CDC: handwashing](https://cdc.gov/clean-hands/data-research/facts-stats/), [coughing and sneezing](https://www.cdc.gov/hygiene/about/coughing-and-sneezing.html), [fluoride and brushing](https://www.cdc.gov/oral-health/prevention/about-fluoride.html), [children’s sleep](https://www.cdc.gov/healthy-schools/sleep/index.html), [physical activity](https://www.cdc.gov/physical-activity-basics/health-benefits/children.html) |
| Human rights | [UN: Universal Declaration](https://www.un.org/en/about-us/universal-declaration-of-human-rights), [UNICEF: inherent human rights](https://www.unicef.org/child-rights-convention/what-are-human-rights) |
| Illuminance | [NIST: lux](https://www.nist.gov/glossary-term/26871) |

## Validation

Run `npm run check:data` to check JSON structure, four nonempty distinct options, valid answer keys, generic filler, placeholder text, and standalone numeric alternatives equivalent to the correct answer. The numeric check understands simple fractions, mixed numbers, decimal commas, percentages, and common length, mass and capacity units. It preserves intentional case distinctions and ordinal notation exercises.

These checks do not establish the semantic truth of arbitrary prose, interpret images, or replace a teacher’s subject review. Textbook-specific reading-comprehension material was retained where the underlying passage was not available.

The application’s 60 tests and production build also passed. A comparison against the original data confirmed unchanged question counts, metadata, answer-key positions and image strings.

## First-grade picture quizzes — 2026-12-04

Added 18 quizzes, each with 40 questions (720 total), based on the four supplied first-grade PDFs:

| Book | Quiz categories |
| --- | --- |
| `matematika_1.pdf` | Броеви и броење; Геометрија; Операции со броеви; Мерење; Работа со податоци |
| `makedonski_1.pdf` | Слушање и зборување; Почетно читање и пишување; Литература, изразување и творење; Медиумска писменост и медиумска култура |
| `prirodni_1.pdf` | Човекот и човечкото тело; Живи суштества; Материјали; Сили и движење; Звук |
| `opstestvo_1.pdf` | Јас сум дете; Јас сум ученик; Мојот дом; Местото во кое живеам |

The curriculum modules in `scripts/grade1` are the editable source. Run `npm run generate:grade1` with local Chrome installed to regenerate `public/data/grade1`, the catalog, and deduplicated picture cards. Every question has a main PNG and four illustrated answers, short Macedonian text, and a printed textbook page reference. References identify the related concept or picture-story skill; the original mini-stories and diagrams are newly authored exercises, not reproduced textbook questions. Society and science PDF page numbers are printed page + 1; mathematics and Macedonian printed page numbers match PDF page numbers.

Questions cover the books' main strands rather than creating separate quizzes for every individual lesson. Mathematics groups the book's repeated geometry/measurement and number/operation sections into five topics. The question sets include later first-grade number and letter work, so an adult can choose a suitable category and read the short prompt while the child answers with pictures.

First-grade attempts randomly draw 10 distinct questions from each 40-question bank, including on restart. There is no answering countdown. Selecting a picture plays a gentle success or retry cue, stops narration, and shows the answer for three seconds before advancing automatically. The compact phone layout keeps pictures, choices, and navigation together, with large touch targets. Paper mode supports drawing or an oral answer with an adult, with illustrated answers retained in the review. Picture cards are local raster images.

Question narration is bundled as local Macedonian MP3s, including spoken names for fruit symbols in prompts. Desktop playback does not require an installed speech voice or a third-party TTS connection. The “Слушни” button starts playback directly from the click, changes to “Стоп”, and supports replay. Navigating away stops playback and ignores callbacks from an abandoned question. Native Macedonian speech is a fallback for missing recordings and waits for asynchronously loaded desktop voices.

To regenerate recordings after changing prompts:

1. Run `npm run generate:grade1` to refresh the quiz banks from the curriculum modules, then `npm run plan:grade1-audio`.
2. In an authoring environment with Python 3.9+, install `edge-tts==7.4.2` and run `python scripts/generate-grade1-audio.py .tmp/grade1-audio.local/plan.json`. This step uses the online voice service and reuses existing complete files.
3. Run `npm run check:data` to verify the generated recording paths and files.

Recordings use the [Macedonian Marija voice](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=text-to-speech) through the [edge-tts authoring tool](https://github.com/rany2/edge-tts). Neither Python nor the speech client is part of the deployed app. Run `npm run check:grade1-audio` with the development server running to test real desktop playback under autoplay restrictions with no system voices, stop/replay/navigation behavior, and decoding of every bundled recording.

`npm run check:data` also checks the new nested banks, exact counts, distinct picture choices, source references, and PNG availability/dimensions. `npm run check:grade1` checks all 18 categories in both modes at phone width, completes and restarts a full 10-question quiz, and saves review sheets in `.tmp/grade1-review.local`. Unit tests cover configuration, picture/answer pairing, untimed answering and automatic progression, and both speech availability paths. Two older integration-test waits were aligned with the existing 60-second default; isolated card tests still exercise custom 45-second limits.

Answer cues are original bundled WAVs, generated with `node scripts/generate-quiz-feedback.mjs`. They play directly from the answer click and stop when leaving the question.
