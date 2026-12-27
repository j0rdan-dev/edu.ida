# Quiz data review

## Fifth-grade Македонски јазик — 2026-12-27

Replaced the fifth-grade subject's nine active banks with 348 questions based on the user-supplied `makedonski_5.pdf` (2023 edition): 128 definition/rule questions and 220 original application questions. The catalog now loads separate `public/data/grade5/makedonski-*.json` files through the existing category IDs. The questions require no textbook poem, short story, character, author, plot, or literary passage.

| Topic | Definitions/rules | Applications | Total |
| --- | ---: | ---: | ---: |
| Значење на зборовите | 8 | 23 | 31 |
| Гласови, слогови и акцент | 12 | 22 | 34 |
| Глаголи | 16 | 34 | 50 |
| Реченици и структура | 8 | 25 | 33 |
| Именки | 18 | 22 | 40 |
| Придавки | 14 | 28 | 42 |
| Лични, показни и прашални заменки | 12 | 21 | 33 |
| Комбинирани теми | 34 | 24 | 58 |
| Интерпункциски знаци | 6 | 21 | 27 |

All 47 definition/rule excerpts were compared directly against text extracted from the supplied PDF. The comparison ignores layout whitespace only; wording, capitalization, and punctuation must match. This preserves even unusual wording and typography in the source. Each focused bank asks a direct question about the concept, with a verbatim textbook answer, and a completion of the same original wording. The combined bank reviews each relevant quotation once through a direct question. Only explanations actually present in this edition are presented as textbook quotations.

Application tasks use new, self-contained examples: classify collective/material/abstract nouns; distinguish a collective noun from a plural form; derive and agree material adjectives; infer comparisons from lengths and heights; distinguish personal and demonstrative pronouns with the same form; select demonstratives using explicit distance; agree interrogative pronouns; change verb person, number, tense, and imperative forms; identify subjects after the predicate and complete future predicates; add adverbial modifiers; diagnose agreement errors; compare synonyms, antonyms, homonyms, and figurative meaning; locate stress; transfer words across lines; and edit punctuation and direct speech. Each question has four distinct choices, with correct positions balanced within one question per bank. Quiz attempts continue to select ten random questions.

Authoring sources: `scripts/grade5-makedonski/definitions.mjs` and `exercises.mjs`. Regenerate with `npm run generate:grade5-makedonski`; verify generated output with `npm run check:grade5-makedonski`. The separate `docs/grade5-makedonski-source-map.json` records every printed page, question type, and definition ID. Printed page + 2 is the PDF page in this edition. References for application questions identify the lesson being applied, not the source of their original examples. The supplied PDF and its full extraction are not bundled with the app.

To repeat the independent wording comparison, use `npm run check:grade5-makedonski -- --textbook-pages <extracted-pages.json>`. The input is an array of `{ "page": <one-based PDF page>, "text": "<extracted page text>" }`. `npm run check:data` also validates the new banks with the repository-wide structural checks.

Validation passed: all 47 PDF quotations, generated-data consistency, repository-wide data validation, and production build. Of 32 existing configuration, SEO, and paper-mode tests, 31 passed. The remaining paper-mode test at `src/test/paperQuiz.test.tsx:252` expects the default timer to expire after 60 seconds; the unchanged app default is 180 seconds. The same test fails with the original catalog from `HEAD`. A browser check opened all nine fifth-grade routes in multiple-choice and paper mode at phone width, verified that each loads its intended bank without horizontal overflow or runtime/network errors, advanced paper questions, and completed a ten-question multiple-choice attempt with a 100% score.

## Fourth-grade Македонски јазик — 2026-12-27

Replaced the fourth-grade subject's nine active quiz banks with 443 questions based on the supplied `makedonski_4.pdf` (2022 edition): 99 definition/rule questions and 344 original application questions. The former banks had 659 questions; this revision removes story/poem recall, padded true/false items, and repetitive or ambiguous questions. All examples are self-contained and require no knowledge of a textbook poem, story, character, or plot.

| Topic | Definitions/rules | Applications | Total |
| --- | ---: | ---: | ---: |
| Зборови со исто и спротивно значење | 4 | 28 | 32 |
| Гласови, букви, збор, слогови | 10 | 36 | 46 |
| Глаголи | 8 | 62 | 70 |
| Реченици и структура | 14 | 38 | 52 |
| Именки | 16 | 42 | 58 |
| Придавки | 6 | 36 | 42 |
| Лични заменки | 6 | 36 | 42 |
| Комбинирани теми | 25 | 40 | 65 |
| Интерпункциски знаци | 10 | 26 | 36 |

The 37 source excerpts preserve the textbook's exact wording and capitalization, including its uppercase noun/verb definitions. Only PDF layout whitespace is normalized. The focused banks use direct questions about each concept, with verbatim textbook answers, and ask students to complete a missing passage from the same quotation. The combined bank reviews 25 relevant definitions once each through direct questions. Distractors change substantive parts of the definition; students never need to choose between equivalent paraphrases. Rules are included where the book supplies a rule rather than a formal definition. Definitions not present in this edition are not presented as textbook quotations.

Application tasks include editing incorrect agreement, changing person/number/tense, matching pronouns to speakers and referents, selecting short pronoun forms in context, distinguishing word classes, finding subjects after the verb and compound subjects, choosing punctuation for a stated intention, and preserving or reversing meaning in a new sentence. Each question has four distinct choices. Generated banks contain no page references in question text or `source` properties; textbook references are retained in the authoring sources and separate source map. Correct answer positions are balanced within one question per bank. Quiz attempts retain the existing random ten-question selection.

Fourth and fifth grade previously shared the same `4-*.json` files. The revised fourth-grade catalog uses `public/data/grade4/makedonski-*.json`; the fifth-grade revision above now uses its own independently reviewed banks. Category IDs and URLs are preserved.

Editable sources are `scripts/grade4-makedonski/definitions.mjs` and `exercises.mjs`. Run `npm run generate:grade4-makedonski` to regenerate the nine banks and `docs/grade4-makedonski-source-map.json`. The source map identifies the printed page, question type, and source definition for each item. PDF page numbers are printed page + 1. Run `npm run check:grade4-makedonski` to check generated files against their sources and `npm run check:data` for the repository-wide structural audit.

All 37 excerpts were additionally compared with text extracted directly from the supplied local PDF, removing only whitespace for the comparison. To repeat that comparison, append `-- --textbook-pages <extracted-pages.json>` to `npm run check:grade4-makedonski`; the JSON format is an array of `{ "page": <one-based PDF page>, "text": "<extracted page text>" }`. The supplied PDF and full extracted text are not bundled in the app.

Validation passed: generated-data consistency, all 37 PDF quotations, repository-wide data validation, production build, and 14 existing configuration/SEO tests. A browser check opened all nine revised category routes in multiple-choice and paper mode at phone width, checked for loading errors and horizontal overflow, advanced paper questions, and completed a ten-question multiple-choice attempt with a 100% score.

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

## Second-grade textbook quizzes — 2026-12-05

Added 16 second-grade topic banks (1,600 questions) from the supplied editions of `matematika_2.pdf` (2023), `makedonski_2.pdf` (2022), `prirodni_2.pdf` (2022), and `opstestvo_2.pdf` (2023). The banks contain 271 illustrated questions using 227 distinct local diagrams.

Each topic has exactly 100 questions, with four distinct choices and one correct answer. The existing quiz engine randomly selects 10 distinct questions per attempt and samples again on restart, in both multiple-choice and paper modes. Second grade uses the standard quiz timing and review behavior used by grades 3–5.

Editable content lives in `scripts/grade2/`. Run `npm run generate:grade2` to rebuild the local JSON banks, subject catalog, original 640×300 PNG diagrams, and `docs/grade2-source-map.json`. Generation requires local Chrome, as does first-grade generation; the deployed app needs no authoring tools, textbook PDFs, or external image services.

The source map records each book, topic, printed-page range, and illustrated-question count. Every individual question also records its book and printed page. Mathematics, Macedonian, and society PDF page numbers are printed page + 1; science uses matching printed and PDF page numbers. A reference identifies the concept or reading skill being practised. Short passages, situations, data sets, and diagrams are original exercises rather than copied textbook questions. Students have all information needed in the question or diagram.

Mathematics groups the book's later symmetry and direction lessons into geometry, separates measurement and data handling, and includes fractions in operations. Macedonian interleaves lessons rather than dividing the contents into consecutive topic chapters; its quizzes group language and communication, literature and expression, and media culture. Science and society follow the books' five and three main topics respectively.

Validation: `npm run check:data` checks the nested banks, exact 100-question counts, duplicate question/image pairs, options and answer keys, numeric answer equivalence, printed-page references, and local PNG paths and dimensions. The second-grade tests check topic registration, balanced answer positions, discoverable metadata, complete ten-question attempts, and resampling on restart in both modes. With the development server running on port 5182, `npm run check:grade2` opens every topic in both modes at phone width, completes and restarts a full attempt, and decodes every diagram. Browser review screenshots are saved under `.tmp/grade2-review.local/`.

The complete 286-test suite passed with two workers and file parallelism disabled. TypeScript checking, data validation, production build, and the second-grade browser check passed. Diagram samples and the phone quiz/results were visually reviewed.
