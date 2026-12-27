import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { definitions } from './grade5-makedonski/definitions.mjs';
import { exercises } from './grade5-makedonski/exercises.mjs';

const check = process.argv.includes('--check');
const root = new URL('../', import.meta.url);
const keys = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const book = 'makedonski_5.pdf';
const mixed = 'struktura_imenki_zamenki_glagoli_pridavki';
const mixedTopics = ['recenici_i_struktura', 'imenki', 'licni_zamenki', 'glagoli', 'pridavki'];
const topics = [
  'isto_i_sprotivno_znacenje', 'glasovi_bukvi_zbor_slogovi', 'glagoli',
  'recenici_i_struktura', 'imenki', 'pridavki', 'licni_zamenki', mixed,
  'interpunkciski_znaci',
];
assert.equal(new Set(definitions.map(d => d.id)).size, definitions.length, 'Definition IDs must be unique');

// Independent comparison against extraction of the user-supplied local PDF.
// JSON input: [{page: <one-based PDF page>, text: <extracted text>}, ...].
// Ignore layout whitespace only: wording, punctuation and case must match.
const pagesFlag = process.argv.indexOf('--textbook-pages');
if (pagesFlag !== -1) {
  assert(process.argv[pagesFlag + 1], '--textbook-pages requires an extracted pages JSON path');
  const pages = JSON.parse(await readFile(process.argv[pagesFlag + 1], 'utf8'));
  const normalize = text => text.replace(/\s/g, '');
  for (const definition of definitions) {
    const page = pages.find(p => p.page === definition.page + 2);
    assert(page && normalize(page.text).includes(normalize(definition.quote)), `${definition.id}: wording differs from PDF page ${definition.page + 2}`);
  }
  console.log(`Verified all ${definitions.length} quotations against the supplied textbook, ignoring only layout whitespace.`);
}

function definitionItems({ id, page, question, quote, blank, distractors }) {
  assert.equal(quote.split(blank).length, 2, `${id}: completion must remove one unique passage`);
  assert(typeof question === 'string' && question.endsWith('?'), `${id}: direct question required`);
  return [
    {
      page, definitionId: id, format: 'quotation',
      prompt: question,
      correct: quote,
      wrong: distractors.map(word => quote.replace(blank, word)),
    },
    {
      page, definitionId: id, format: 'completion',
      prompt: `Дополни го извадокот точно како во учебникот: „${quote.replace(blank, '___')}“`,
      correct: blank, wrong: distractors,
    },
  ];
}

function interleave(recall, applications) {
  const items = [];
  for (let i = 0; i < Math.max(recall.length, applications.length); i++) {
    if (i < recall.length) items.push(recall[i]);
    if (i < applications.length) items.push({ ...applications[i], format: 'application' });
  }
  return items;
}

const sourceMap = {
  book, edition: 2023, pdfPageOffset: 2,
  pageNumbering: 'Printed pages. PDF page = printed page + 2.',
  applicationSources: 'Original examples applying the language lesson on the referenced page; no textbook literary passages.',
  definitions: definitions.map(({ id, topic, page, concept, quote }) => ({ id, topic, page, concept, quote })),
  topics: [],
};
for (const topic of topics) {
  const selected = definitions.filter(d => topic === mixed ? mixedTopics.includes(d.topic) : d.topic === topic);
  assert(selected.length > 0 && exercises[topic]?.length >= 10, `${topic}: definitions and applications required`);
  const recall = selected.flatMap(d => topic === mixed ? definitionItems(d).slice(0, 1) : definitionItems(d));
  const items = interleave(recall, exercises[topic]);
  const seen = new Set();
  const Questions = items.map((item, i) => {
    assert.equal(item.wrong.length, 3, `${topic}: three distractors required: ${item.prompt}`);
    const testsCase = /мала|голема|буква/i.test(item.prompt);
    const choices = [item.correct, ...item.wrong];
    assert(choices.every(s => typeof s === 'string' && s.trim()), `${topic}: nonempty choices required`);
    assert.equal(new Set(choices.map(s => {
      const normalized = s.normalize('NFC').trim().replace(/\s+/g, ' ');
      return testsCase ? normalized : normalized.toLocaleLowerCase('mk');
    })).size, 4, `${topic}: distinct choices required: ${item.prompt}`);
    assert(!seen.has(item.prompt), `${topic}: duplicate prompt: ${item.prompt}`);
    seen.add(item.prompt);
    assert(Number.isInteger(item.page) && item.page >= 1 && item.page <= 204, `${topic}: invalid printed page`);
    const position = i % 4;
    const wrong = [...item.wrong];
    for (let j = 0; j < i % 3; j++) wrong.push(wrong.shift());
    return {
      Question: item.prompt,
      ...Object.fromEntries(keys.map((key, j) => [key, j === position ? item.correct : wrong.shift()])),
      CorrectAnswer: keys[position],
    };
  });
  const file = `public/data/grade5/makedonski-${topic}.json`;
  const contents = JSON.stringify({ Questions }, null, 2) + '\n';
  if (check) assert.equal(await readFile(new URL(file, root), 'utf8'), contents, `${file}: regenerate with npm run generate:grade5-makedonski`);
  else {
    await mkdir(new URL('public/data/grade5/', root), { recursive: true });
    await writeFile(new URL(file, root), contents);
  }
  sourceMap.topics.push({
    topic, file, definitions: recall.length, applications: exercises[topic].length,
    questions: items.map((q, i) => ({ question: i + 1, page: q.page, type: q.format, ...(q.definitionId ? { definitionId: q.definitionId } : {}) })),
  });
  console.log(`${topic}: ${recall.length} definition/rule questions + ${exercises[topic].length} applications = ${Questions.length}`);
}
const mapContents = JSON.stringify(sourceMap, null, 2) + '\n';
if (check) assert.equal(await readFile(new URL('docs/grade5-makedonski-source-map.json', root), 'utf8'), mapContents);
else await writeFile(new URL('docs/grade5-makedonski-source-map.json', root), mapContents);
console.log(check ? 'All nine banks and their source map match the authoring sources.' : 'Generated all nine banks and their source map.');
