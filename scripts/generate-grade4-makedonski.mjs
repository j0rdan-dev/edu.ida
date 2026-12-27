import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { definitions } from './grade4-makedonski/definitions.mjs';
import { exercises } from './grade4-makedonski/exercises.mjs';

const check = process.argv.includes('--check');
const root = new URL('../', import.meta.url);
const keys = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const book = 'makedonski_4.pdf';
const mixed = 'struktura_imenki_zamenki_glagoli_pridavki';
const topics = [
  'isto_i_sprotivno_znacenje', 'glasovi_bukvi_zbor_slogovi', 'glagoli',
  'recenici_i_struktura', 'imenki', 'pridavki', 'licni_zamenki', mixed,
  'interpunkciski_znaci',
];

// Optional independent comparison with text extracted from the supplied PDF.
// Input: [{ page: <1-based PDF page>, text: <extracted text> }, ...].
const pagesFlag = process.argv.indexOf('--textbook-pages');
if (pagesFlag !== -1) {
  assert(process.argv[pagesFlag + 1], '--textbook-pages requires an extracted pages JSON path');
  const pages = JSON.parse(await readFile(process.argv[pagesFlag + 1], 'utf8'));
  const normalize = text => text.replace(/\s/g, '');
  for (const definition of definitions) {
    const page = pages.find(p => p.page === definition.page + 1);
    assert(page && normalize(page.text).includes(normalize(definition.quote)), `${definition.id}: wording differs from PDF page ${definition.page + 1}`);
  }
  console.log(`Verified all ${definitions.length} quotations against the extracted textbook, ignoring only layout whitespace.`);
}

function definitionItems(definition) {
  const { id, page, concept, quote, blank, distractors } = definition;
  assert.equal(quote.split(blank).length, 2, `Unique blank required: ${id}`);
  return [
    {
      page, definitionId: id, format: 'quotation',
      prompt: `Кој одговор го пренесува дословно објаснувањето за ${concept} од учебникот (стр. ${page})?`,
      correct: quote,
      wrong: distractors.map(word => quote.replace(blank, word)),
    },
    {
      page, definitionId: id, format: 'completion',
      prompt: `Дополни го извадокот точно како во учебникот (стр. ${page}): „${quote.replace(blank, '___')}“`,
      correct: blank, wrong: distractors,
    },
  ];
}

// Spread the two definition formats through each bank rather than putting all
// recall questions at the front. Runtime sampling remains the existing engine's.
function interleave(definitionQuestions, applications) {
  const result = [];
  for (let i = 0; i < Math.max(definitionQuestions.length, applications.length); i++) {
    if (i < definitionQuestions.length) result.push(definitionQuestions[i]);
    if (i < applications.length) result.push({ ...applications[i], format: 'application' });
  }
  return result;
}

const sourceMap = {
  book, edition: 2022, pdfPageOffset: 1,
  definitions: definitions.map(({ id, topic, page, concept, quote }) => ({ id, topic, page, concept, quote })),
  topics: [],
};
for (const topic of topics) {
  const selectedDefinitions = topic === mixed
    ? definitions.filter(d => ['glagoli', 'recenici_i_struktura', 'imenki', 'pridavki', 'licni_zamenki'].includes(d.topic))
    : definitions.filter(d => d.topic === topic);
  // The mixed bank reviews each underlying definition once; focused banks have
  // both the exact quotation and a completion of the same original wording.
  const recall = selectedDefinitions.flatMap(d => topic === mixed ? definitionItems(d).slice(0, 1) : definitionItems(d));
  const items = interleave(recall, exercises[topic]);
  const seen = new Set();
  const Questions = items.map((item, i) => {
    assert.equal(item.wrong.length, 3, `${topic}: ${item.prompt}`);
    const testsCase = /мала|голема|буква/i.test(item.prompt);
    assert.equal(new Set([item.correct, ...item.wrong].map(s => {
      const normalized = s.normalize('NFC').trim();
      return testsCase ? normalized : normalized.toLocaleLowerCase('mk');
    })).size, 4, `${topic}: distinct choices: ${item.prompt}`);
    assert(!seen.has(item.prompt), `${topic}: duplicate question: ${item.prompt}`);
    seen.add(item.prompt);
    assert(Number.isInteger(item.page) && item.page >= 1 && item.page <= 193);
    const position = i % 4;
    const wrong = [...item.wrong];
    // Rotate distractors too; the correct answer is evenly distributed.
    for (let j = 0; j < i % 3; j++) wrong.push(wrong.shift());
    const options = keys.map((_, j) => j === position ? item.correct : wrong.shift());
    return {
      Question: item.prompt,
      ...Object.fromEntries(keys.map((key, j) => [key, options[j]])),
      CorrectAnswer: keys[position], source: { book, page: item.page },
    };
  });
  const file = `public/data/grade4/makedonski-${topic}.json`;
  const pages = items.map(q => q.page);
  const output = {
    source: { book, edition: 2022, printedPages: [Math.min(...pages), Math.max(...pages)] },
    Questions,
  };
  const contents = JSON.stringify(output, null, 2) + '\n';
  if (check) assert.equal(await readFile(new URL(file, root), 'utf8'), contents, `${file}: regenerate with npm run generate:grade4-makedonski`);
  else {
    await mkdir(new URL('public/data/grade4/', root), { recursive: true });
    await writeFile(new URL(file, root), contents);
  }
  sourceMap.topics.push({
    topic, file, definitions: recall.length, applications: exercises[topic].length,
    questions: items.map((q, i) => ({ question: i + 1, page: q.page, type: q.format, ...(q.definitionId ? { definitionId: q.definitionId } : {}) })),
  });
  console.log(`${topic}: ${recall.length} definition/rule questions + ${exercises[topic].length} applications = ${Questions.length}`);
}
const mapContents = JSON.stringify(sourceMap, null, 2) + '\n';
if (check) assert.equal(await readFile(new URL('docs/grade4-makedonski-source-map.json', root), 'utf8'), mapContents);
else await writeFile(new URL('docs/grade4-makedonski-source-map.json', root), mapContents);
console.log(check ? 'All nine banks and their source map match the authoring sources.' : 'Generated all nine banks and their source map.');
