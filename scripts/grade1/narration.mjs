import { createHash } from 'node:crypto';

export const narrationVoice = 'mk-MK-MarijaNeural';
export const narrationRate = '-10%';
const spokenPictures = new Map([['🍎','јаболка'],['🍐','круши'],['🍌','банани'],['🍊','портокали']]);

export function getNarration(prompt) {
  let text = prompt.normalize('NFC');
  for (const [picture, word] of spokenPictures) text = text.replaceAll(picture, word);
  text = text.replace(/\s+/g, ' ').trim();
  const hash = createHash('sha256').update(`${narrationVoice}|${narrationRate}|${text}`).digest('hex').slice(0,16);
  return { text, file: `audio/grade1/${hash}.mp3` };
}
