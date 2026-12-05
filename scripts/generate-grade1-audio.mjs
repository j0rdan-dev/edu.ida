import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { getNarration, narrationRate, narrationVoice } from './grade1/narration.mjs';

// Prepare a deterministic, deduplicated recording plan. Then run:
// python scripts/generate-grade1-audio.py .tmp/grade1-audio.local/plan.json
// The Python authoring tool requires edge-tts; the website needs no TTS service.
const recordings = new Map();
let questions = 0;
for (const file of (await readdir('public/data/grade1')).filter(f=>f.endsWith('.json')).sort()) {
  const quiz = JSON.parse(await readFile(`public/data/grade1/${file}`, 'utf8'));
  for (const question of quiz.Questions) {
    questions++;
    const narration = getNarration(question.Question);
    recordings.set(narration.file, narration);
  }
}
await mkdir('.tmp/grade1-audio.local', {recursive:true});
await writeFile('.tmp/grade1-audio.local/plan.json', JSON.stringify({voice:narrationVoice,rate:narrationRate,recordings:[...recordings.values()]},null,2)+'\n');
console.log(`Prepared ${recordings.size} Macedonian recordings for all ${questions} first-grade questions.`);
