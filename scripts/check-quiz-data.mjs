import { readdir, readFile } from "node:fs/promises";
import { getNarration } from "./grade1/narration.mjs";

const dataDirectory = new URL("../public/data/", import.meta.url);
const optionKeys = ["OptionA", "OptionB", "OptionC", "OptionD"];
const units = {
  mm: ["length", 0.001], cm: ["length", 0.01], dm: ["length", 0.1],
  m: ["length", 1], km: ["length", 1000],
  g: ["mass", 1], kg: ["mass", 1000], t: ["mass", 1_000_000],
  ml: ["volume", 0.001], cl: ["volume", 0.01], dl: ["volume", 0.1], l: ["volume", 1],
};

// Parse only unambiguous standalone values, never prose or arbitrary expressions.
function numericValue(text) {
  const value = text.trim().replace(/\.$/, "").replace(/−/g, "-");
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed && Number(mixed[3]) !== 0) {
    return { amount: Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]), unit: "number" };
  }
  const fraction = value.match(/^(-?\d+)\/(\d+)$/);
  if (fraction && Number(fraction[2]) !== 0) {
    return { amount: Number(fraction[1]) / Number(fraction[2]), unit: "number" };
  }
  const number = value.match(/^(-?[\d\s]+(?:,\d+)?)\s*(%|[a-z²³]+)?$/i);
  if (!number) return null;
  const amount = Number(number[1].replace(/\s/g, "").replace(",", "."));
  const unit = number[2] || "number";
  if (unit === "%") return { amount: amount / 100, unit: "number" };
  if (units[unit]) return { amount: amount * units[unit][1], unit: units[unit][0] };
  return { amount, unit };
}

const errors = [];
let files = 0;
let questions = 0;
let images = 0;
const checkedAssets = new Set();
for (const file of (await readdir(dataDirectory, { recursive: true })).filter(file => file.endsWith(".json")).sort()) {
  if (file === "learning_tips.json") continue;
  let data;
  try {
    data = JSON.parse((await readFile(new URL(file, dataDirectory), "utf8")).replace(/^\uFEFF/, ""));
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
    continue;
  }
  if (!Array.isArray(data.Questions) || !data.Questions.length) {
    errors.push(`${file}: expected a nonempty Questions array`);
    continue;
  }
  files++;
  const firstGrade = file.replaceAll("\\", "/").startsWith("grade1/");
  const secondGrade = file.replaceAll("\\", "/").startsWith("grade2/");
  if (firstGrade && data.Questions.length !== 40) errors.push(`${file}: first-grade quizzes must have exactly 40 questions`);
  if (secondGrade && data.Questions.length !== 100) errors.push(`${file}: second-grade quizzes must have exactly 100 questions`);
  const seenQuestions = new Set();
  for (const [index, question] of data.Questions.entries()) {
    const location = `${file}, question ${index + 1}`;
    questions++;
    if (!question || typeof question !== "object") {
      errors.push(`${location}: expected a question object`);
      continue;
    }
    if (typeof question.Question !== "string" || !question.Question.trim()) {
      errors.push(`${location}: missing question text`);
    }
    if (!optionKeys.includes(question.CorrectAnswer)) errors.push(`${location}: invalid CorrectAnswer key`);
    if (optionKeys.some(key => typeof question[key] !== "string" || !question[key].trim())) {
      errors.push(`${location}: expected four nonempty answer options`);
      continue;
    }
    // Some spelling exercises intentionally distinguish upper and lower case.
    const testsCase = /мала|голема|буква/i.test(question.Question);
    const options = optionKeys.map(key => {
      const text = question[key].normalize("NFC").trim().replace(/\s+/g, " ");
      return testsCase ? text : text.toLocaleLowerCase("mk");
    });
    if (new Set(options).size !== 4) errors.push(`${location}: duplicate answer options`);
    for (const key of optionKeys) {
      if (/^(?:Не знам|Можеби|Зависи|Понекогаш|И двете се точни)[.! ]*$/i.test(question[key])) {
        errors.push(`${location}: generic filler option in ${key}`);
      }
      if (/\bB{3,}\b|\uFFFD/.test(question[key])) errors.push(`${location}: placeholder or invalid text in ${key}`);
    }
    // Ordinal notation (e.g. "10." versus "10") is itself the learning objective.
    if (!/редни|реден|редниот|десетти/i.test(question.Question) && optionKeys.includes(question.CorrectAnswer)) {
      const correct = numericValue(question[question.CorrectAnswer]);
      for (const key of optionKeys.filter(key => key !== question.CorrectAnswer)) {
        const candidate = numericValue(question[key]);
        if (correct && candidate && correct.unit === candidate.unit && Math.abs(correct.amount - candidate.amount) < 1e-9) {
          errors.push(`${location}: ${key} is numerically equivalent to the correct answer`);
        }
      }
    }
    if (question.image !== undefined) {
      if (typeof question.image !== "string" || !question.image.trim()) errors.push(`${location}: invalid image`);
      else images++;
    }
    if (secondGrade) {
      const signature = `${question.Question?.normalize('NFC').trim()}|${question.image || ''}`;
      if (seenQuestions.has(signature)) errors.push(`${location}: duplicate second-grade question`);
      seenQuestions.add(signature);
      const pageLimits = { 'matematika_2.pdf': 144, 'makedonski_2.pdf': 150, 'prirodni_2.pdf': 92, 'opstestvo_2.pdf': 98 };
      const reference = question.source;
      if (!reference || !pageLimits[reference.book] || reference.book !== data.source?.book || !Number.isInteger(reference.page) || reference.page < 1 || reference.page > pageLimits[reference.book] || reference.page < data.source.printedPages[0] || reference.page > data.source.printedPages[1]) {
        errors.push(`${location}: invalid textbook page reference`);
      }
      if (question.image) {
        if (!question.imageAlt?.trim()) errors.push(`${location}: missing diagram alternative text`);
        if (!/^illustrations\/grade2\/[a-f0-9]{16}\.png$/.test(question.image)) {
          errors.push(`${location}: expected a local second-grade diagram`);
        } else if (!checkedAssets.has(question.image)) {
          checkedAssets.add(question.image);
          try {
            const png = await readFile(new URL(`../${question.image}`, dataDirectory));
            if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || png.readUInt32BE(16) !== 640 || png.readUInt32BE(20) !== 300) errors.push(`${question.image}: expected a 640×300 PNG`);
          } catch { errors.push(`${question.image}: diagram file missing`); }
        }
      }
    }
    if (firstGrade) {
      const expectedAudio = getNarration(question.Question).file;
      if (question.audio !== expectedAudio) errors.push(`${location}: missing or outdated narration`);
      if (question.audio === expectedAudio && !checkedAssets.has(question.audio)) {
        checkedAssets.add(question.audio);
        try {
          const mp3 = await readFile(new URL(`../${question.audio}`, dataDirectory));
          if (mp3.length < 1000 || !(mp3.subarray(0,3).toString() === 'ID3' || (mp3[0] === 0xff && (mp3[1] & 0xe0) === 0xe0))) errors.push(`${question.audio}: invalid MP3`);
        } catch { errors.push(`${question.audio}: recording file missing`); }
      }
      const signature = `${question.Question}|${question.image}`;
      if (seenQuestions.has(signature)) errors.push(`${location}: duplicate picture question`);
      seenQuestions.add(signature);
      if (!question.imageAlt?.trim()) errors.push(`${location}: missing image alternative`);
      if (!question.source?.book || !Number.isInteger(question.source?.page)) errors.push(`${location}: missing textbook reference`);
      const pictures = [question.image, ...optionKeys.map(key => question.optionImages?.[key])];
      if (new Set(optionKeys.map(key => question.optionImages?.[key])).size !== 4) errors.push(`${location}: answer pictures must be distinct`);
      for (const picture of pictures) {
        if (typeof picture !== "string" || !/^illustrations\/grade1\/[a-f0-9]{16}\.png$/.test(picture)) {
          errors.push(`${location}: missing or invalid local picture`);
        } else if (!checkedAssets.has(picture)) {
          checkedAssets.add(picture);
          try {
            const png = await readFile(new URL(`../${picture}`, dataDirectory));
            if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || png.readUInt32BE(16) !== 640 || png.readUInt32BE(20) !== 300) errors.push(`${picture}: expected a 640×300 PNG`);
          } catch { errors.push(`${picture}: picture file missing`); }
        }
      }
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${questions} questions across ${files} quiz files (${images} images).`);
  console.log("Checks cover structure, answer keys, duplicate options, filler text and equivalent numeric answers. Content still requires editorial review.");
}
