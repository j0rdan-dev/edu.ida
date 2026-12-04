// Original gentle cues: ascending bells for success, descending notes for retry.
// No external audio service or runtime synthesis is needed.
import { mkdir, writeFile } from 'node:fs/promises';

const sampleRate = 24000;
await mkdir('public/audio/quiz', { recursive: true });
for (const [name, notes] of Object.entries({ correct: [523.25, 659.25, 783.99], incorrect: [392, 329.63] })) {
  const duration = 0.85;
  const samples = Math.ceil(duration * sampleRate);
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24); wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    const time = i / sampleRate;
    let signal = 0;
    for (let n = 0; n < notes.length; n++) {
      const t = time - n * 0.16;
      if (t < 0) continue;
      const envelope = Math.min(1, t / 0.012) * Math.exp(-t * 9) * Math.min(1, (duration - time) / 0.03);
      signal += 0.2 * envelope * (Math.sin(2 * Math.PI * notes[n] * t) + 0.15 * Math.sin(4 * Math.PI * notes[n] * t));
    }
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, signal)) * 32767), 44 + i * 2);
  }
  await writeFile(`public/audio/quiz/${name}.wav`, wav);
}
console.log('Generated correct and incorrect answer cues.');
