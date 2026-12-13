import { readFile } from 'node:fs/promises';

// Validate strict public quiz data without modifying it or printing image data.
const args = process.argv.slice(2);
let filename;
let expectedCount = 100;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--count') expectedCount = Number(args[++i]);
  else if (!filename && !args[i].startsWith('--')) filename = args[i];
  else throw new Error(`Unexpected argument: ${args[i]}`);
}
if (!filename || !Number.isInteger(expectedCount) || expectedCount <= 0 || expectedCount % 4 !== 0) {
  console.error('Usage: node validate-quiz.mjs <quiz.json> [--count N]; N must be a positive multiple of four.');
  process.exit(1);
}

let bank;
try {
  bank = JSON.parse((await readFile(filename, 'utf8')).replace(/^\uFEFF/, ''));
} catch (error) {
  console.error(`Cannot read quiz JSON: ${error.message}`);
  process.exit(1);
}
const errors = [];
const optionKeys = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const requiredFields = ['Question', ...optionKeys, 'CorrectAnswer'];
const allowedFields = new Set([...requiredFields, 'image']);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const normalized = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('mk');
if (!object(bank) || Object.keys(bank).length !== 1 || !Object.hasOwn(bank, 'Questions') || !Array.isArray(bank.Questions)) {
  console.error('Expected an object with only a Questions array.');
  process.exit(1);
}
if (bank.Questions.length !== expectedCount) errors.push(`Expected ${expectedCount} questions, found ${bank.Questions.length}.`);
const correctCounts = Object.fromEntries(optionKeys.map(key => [key, 0]));
const seenPrompts = new Set();
let imageCount = 0;
for (const [index, question] of bank.Questions.entries()) {
  const label = `Question ${index + 1}`;
  if (!object(question)) {
    errors.push(`${label}: expected an object.`);
    continue;
  }
  for (const key of Object.keys(question)) {
    if (!allowedFields.has(key)) errors.push(`${label}: extra property ${key}.`);
  }
  for (const key of requiredFields) {
    if (!Object.hasOwn(question, key) || !nonempty(question[key])) errors.push(`${label}: missing or empty ${key}.`);
  }
  if (!optionKeys.includes(question.CorrectAnswer)) errors.push(`${label}: invalid CorrectAnswer.`);
  else correctCounts[question.CorrectAnswer]++;
  if (nonempty(question.Question)) {
    const prompt = normalized(question.Question);
    if (seenPrompts.has(prompt)) errors.push(`${label}: duplicate prompt.`);
    seenPrompts.add(prompt);
  }
  if (optionKeys.every(key => nonempty(question[key]))) {
    if (new Set(optionKeys.map(key => normalized(question[key]))).size !== 4) errors.push(`${label}: answer choices must be distinct.`);
  }
  if (Object.hasOwn(question, 'image')) {
    imageCount++;
    const match = typeof question.image === 'string' && question.image.match(/^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!match) {
      errors.push(`${label}: image must be a complete raster data URI.`);
      continue;
    }
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.toString('base64') !== match[2]) errors.push(`${label}: image base64 is invalid.`);
    const type = match[1];
    const validHeader = type === 'png'
      ? bytes.length >= 33 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
        && bytes.subarray(12, 16).toString('ascii') === 'IHDR' && bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0
      : type === 'jpeg'
        ? bytes.length >= 4 && bytes.subarray(0, 3).toString('hex') === 'ffd8ff' && bytes.subarray(-2).toString('hex') === 'ffd9'
        : type === 'webp'
          ? bytes.length >= 16 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP'
          : bytes.length >= 13 && ['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString('ascii'))
            && bytes.readUInt16LE(6) > 0 && bytes.readUInt16LE(8) > 0;
    if (!validHeader) errors.push(`${label}: image bytes do not match a valid ${type} raster header.`);
  }
}
for (const key of optionKeys) {
  if (correctCounts[key] !== expectedCount / 4) errors.push(`${key}: expected ${expectedCount / 4} correct answers, found ${correctCounts[key]}.`);
}
if (errors.length) {
  console.error(errors.slice(0, 30).join('\n'));
  if (errors.length > 30) console.error(`Plus ${errors.length - 30} additional errors.`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${bank.Questions.length} questions, ${imageCount} embedded images, and ${expectedCount / 4} correct answers per option; no extra JSON properties.`);
}
