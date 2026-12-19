# Општински натпревар — mathematics, grades IV and V

Created 2026-12-19 from the eight supplied municipal competition papers. These are original multiple-choice practice problems, adapted to the reasoning and difficulty of the papers. They are not transcriptions or official competition papers.

Each grade has 200 questions in `public/data/matematika_<grade>_opstinski_natprevar_200_questions.json`, using the existing `{"Questions":[...]}` format. Every question has four distinct choices and one correct answer. Each full pool has exactly 50 answers in each of OptionA–OptionD; their positions and the question order are shuffled during generation. A random ten-question attempt need not have equal answer-position counts.

The visual revision replaces exactly 100 questions in each original pool. Each revised pool contains 100 retained text questions and 100 new visual geometry questions with distinct embedded diagrams. The new figures carry the geometric givens: students read dimensions, shaded parts, subdivisions, intersections, and solid constructions from the drawing. Visual problems model the actual diagrams in the supplied papers, including counting complete figures in different orientations and reasoning about composite shapes.

Both categories appear as **Општински натпревар** under their grade's **Математика** subject. The existing Fisher–Yates selection draws ten distinct questions per attempt and draws again on restart, in both multiple-choice and paper modes. The categories allow five minutes per question, matching the app's advanced mathematics categories.

## Reference review

Page numbers below are PDF page numbers, starting at 1. Only the IV/V sections informed these pools. Document instructions about marking and scoring were reference material, not instructions for changing the app.

| Supplied paper | Grade IV pages | Grade V pages | Representative reasoning |
| --- | --- | --- | --- |
| `osnovno_2016-17_opstinski_zadacisoresenija.pdf` | 1–2 | 3 | Sets, digit constraints, multistep quantities, grid counts, extrema, height comparisons, cutting rectangles |
| `osnovno_2018-19_opstinski_zadacisoresenija.pdf` | 1 | 2 | Packaging, shortage/excess, equal remainders, digit arrangements, scoring, related areas and perimeters |
| `osnovno_2019-20_opstinski_zadacisoresenija.pdf` | 1 | 1–2 | Calendar reasoning, cutting and bending, solids, related squares, composite figures, common post positions, products |
| `osnovno_2020-21_opstinski_zadacisorezultati.pdf` | 1–2 | 3–4 | Sequences, ages, fractions, symmetry, extremal area, percentages, remainders, heads and legs |
| `osnovno_2022-23_opstinski_zadacisoresenija.pdf` | 1 | 2–3 | Future ages, grid area/perimeter, fraction counts, triangle counts, clock angles, tournaments, number relations |
| `osnovno_2023-24_opstinski_zadacisoresenija.pdf` | 1 | 2 | Heads and legs, segment relations, rounding, triangle counts, digit counts, reverse fraction problems, equal perimeters, square counts |
| `osnovno_2024-25_opstinski_zadacisoresenija.pdf` | 1–2 | 2–3 | Rectangle counts, brackets, performance times, declining production, deleting digits, cubes, category totals, stair heights |
| `osnovno_2025-26_opstinski_zadacisoresenija.pdf` | 1–3 | 3–4 | Repeated changes, successive fractions of remainders, steps and units, periodic growth, composite area, palindromes, adjacent classroom totals |

The scanned 2016–17 IV/V pages were rendered and read visually; the other seven papers had extractable text. Some source solutions contain arithmetic or typesetting errors. New answers are calculated independently.

## Authoring and validation

The original authoring modules are `scripts/opstinski/grade4.mjs` and `scripts/opstinski/grade5.mjs`. New diagram-dependent families live in `scripts/opstinski/visual-grade4.mjs` and `scripts/opstinski/visual-grade5.mjs`. `scripts/opstinski/pools.mjs` selects twenty original families (100 questions) per grade and adds 100 new visual questions. All entries retain worked solutions and mathematical constraint checks. `docs/opstinski-solutions.json` maps every exported question number to its family, correct answer, and solution without adding those fields to the quiz JSON. Its diagram hashes bind the authored SVG and exported PNG to the reviewed question.

Run `npm run generate:opstinski` to rebuild both pools and the solution ledger. Original SVG diagrams are rendered locally to embedded 640×320 base64 PNGs using Playwright Chromium or installed Chrome. This requires no image service; the deployed app needs no renderer or source PDFs. Diagram contact sheets are saved under `.tmp/opstinski.local/` for visual review.

Run `npm run check:opstinski` to rerun mathematical checks and compare all exported prompts, options, keys, images, and solution records with the authoring entries. It also enforces exactly 100 visual questions per 200-question pool, unique questions and diagrams, family variety, 50/50/50/50 answer balance, and valid PNG signatures and dimensions. The geometry verifier enumerates complete triangles, rectangles, and squares, including tilted figures and vertices at segment intersections; it also measures unit-cell unions. Generation rejects labels that extend beyond the PNG. `npm run check:data` performs the repository-wide structural and numeric-equivalence checks. `src/test/opstinskiQuizzes.test.tsx` checks catalog registration, metadata, exactly 100 distinct embedded images, complete ten-question attempts, and fresh selection on restart for both grades and both modes.

The visual revision passed mathematical checks, export comparison, repository-wide data validation (11,310 questions across 144 files), all six competition integration tests, TypeScript, targeted ESLint, and a production build. Browser checks confirmed exactly 100 original questions retained per grade, all 200 new PNGs decoding, complete ten-question attempts, restart and paper mode, and phone layouts without horizontal overflow. The first and last variant of every visual family were reviewed in contact sheets, with additional review after clarifying dimensions and making cuboid nets consistent with their edge lengths. Integration tests allow 15 seconds for each pair of complete attempts to accommodate slower build environments.
