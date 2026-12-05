# First-grade play spaces

Four original, freely playable games accompany the supplied official first-grade textbooks. They open directly into a toy or creative scene. Each has its own interaction model; none uses the existing quiz, round, mission, station, badge, or summary flows.

| Game | Play and learning | Book and printed pages |
| --- | --- | --- |
| Весел воз | Attach 1–10 wagons, board or remove animals, see counting and addition/subtraction, take a train journey. | `matematika_1.pdf`, 42–58; PDF page 43 shows printed page 42, “Броиме до 10”. |
| Моето театарче | Create three scenes from a character, place, and action; perform and retell the story. Every combination is valid. | `makedonski_1.pdf`, 34, 91, 116–117, 134: storytelling from pictures, continuing stories, and acting in roles. |
| Турни, тркалај! | Push or pull a toy, change the push strength or surface, observe movement and stopping. | `prirodni_1.pdf`, 77–82 (PDF pages 78–83): movement, moving toys, pushing and pulling, and changes in motion. |
| Нашиот весел дом | Tidy and unpack toys, set and clear a table, water a plant, wash hands, change day/night. All rooms remain accessible. | `opstestvo_1.pdf`, 55, 60–63, 66–67 (PDF pages +1): rooms, shared chores regardless of gender, hygiene, water saving, day/night. |

The stories, illustrations, and interactions are newly authored. References identify the related textbook concepts. The track uses a simplified toy model of friction opposing movement; its numbers are not physical measurements. The home's handwashing sequence wets hands, soaps with the tap off, rinses, then dries with the tap off.

The catalog supports grade 1 and `/games/?grade=1`; the first-grade subject screen also links to these games. Each game has a direct route, a local SVG cover, metadata, a static entry page, and sitemap inclusion. The games have no timer, wrong-answer penalty, score, or mandatory lesson text. Main controls use large tap targets and keyboard-accessible buttons. Animations respect reduced motion. Creations are validated and saved locally where storage is available; blocked or corrupt storage does not prevent play.

Fifty bundled Macedonian MP3s provide short instructions, counts 0–10, and 27 theatre sentences. Playback uses one narration player; interaction, mute, Back, and leaving a game stop old audio. No installed speech voice or live speech service is needed by the deployed app. Initial narration starts from a button gesture; later theatre scenes reuse the same player.

To regenerate narration after editing its text:

1. Run `node scripts/generate-firstgrade-play-audio.mjs` to write the audio plan and TypeScript manifest.
2. In the existing authoring environment with `edge-tts==7.4.2`, run `python scripts/generate-firstgrade-play-audio.py .tmp/firstgrade-play.local/audio-plan.json`. Add `--force` when changing narration text to replace the existing recordings. Only the public narration text is sent to the voice service; complete local MP3s are otherwise reused.
3. With the dev server on port 5181, run `npm run check:grade1-play` (or set `GRADE1_TEST_URL`). It tests 320/375px phones and desktop, tap sizes, play, counting, theatre progression, movement, local playback without system voices, mute/exit behavior, and decoding all 50 recordings. Screenshots are stored in `.tmp/firstgrade-play.local`.

Focused tests live in `countingTrain.test.tsx`, `puppetTheatre.test.tsx`, `happyHome.test.tsx`, and `firstGradePlay.test.tsx`. They exercise meaningful interactions, independent saved creations, malformed or unavailable storage, sequence cancellation, direct-gesture narration, routing/catalog discovery, and toy motion.
