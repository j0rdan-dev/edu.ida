import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// The editable question banks apply the concepts in the supplied textbooks.
// Page references use printed textbook pages. Original diagrams are rendered
// locally, keeping the deployed quizzes independent of fonts and services.
const subjects = [
  { name: 'matematika', id: 'matematika-2', label: 'Математика', icon: 'Calculator', color: '340 65% 50%', year: 2023 },
  { name: 'makedonski', id: 'makedonski-jazik-2', label: 'Македонски јазик', icon: 'BookOpen', color: '14 80% 45%', year: 2022 },
  { name: 'prirodni', id: 'prirodni-nauki-2', label: 'Природни науки', icon: 'Sprout', color: '120 65% 40%', year: 2022 },
  { name: 'opstestvo', id: 'opstestvo-2', label: 'Општество', icon: 'Globe', color: '220 65% 55%', year: 2023 },
];
const keys = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const assets = new Map();
const catalog = [];
const sourceMap = [];
function imageFor(content) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300"><rect x="2" y="2" width="636" height="296" rx="20" fill="#fffdf7" stroke="#dbe3ef" stroke-width="3"/>${content}</svg>`;
  const hash = createHash('sha256').update(svg).digest('hex').slice(0, 16);
  const path = `illustrations/grade2/${hash}.png`;
  assets.set(path, svg);
  return path;
}
await mkdir('public/data/grade2', { recursive: true });
await mkdir('public/illustrations/grade2', { recursive: true });
for (const subject of subjects) {
  const book = `${subject.name}_2.pdf`;
  const { categories } = await import(`./grade2/${subject.name}.mjs`);
  const entries = [];
  for (const category of categories) {
    assert.equal(category.questions.length, 100, `${subject.name}/${category.id}: expected 100 questions`);
    const seen = new Set();
    const Questions = category.questions.map((q, index) => {
      assert.ok(q.prompt?.trim(), `${category.id} #${index + 1}: prompt missing`);
      assert.equal(q.wrong.length, 3, `${category.id} #${index + 1}: expected three distractors`);
      const choices = [q.correct, ...q.wrong];
      assert.ok(choices.every(value => typeof value === 'string' && value.trim()), `${q.prompt}: empty choice`);
      assert.equal(new Set(choices).size, 4, `${q.prompt}: duplicate choice`);
      assert.ok(Number.isInteger(q.page) && q.page > 0, `${q.prompt}: source page missing`);
      assert.ok(q.page >= category.sourcePages[0] && q.page <= category.sourcePages[1], `${q.prompt}: source outside topic`);
      const signature = `${q.prompt.normalize('NFC').trim()}|${q.visual || ''}`;
      assert.ok(!seen.has(signature), `${category.id}: duplicate question: ${q.prompt}`);
      seen.add(signature);
      const correctIndex = index % 4;
      const options = Array.from({ length: 4 }, (_, i) => choices[(i - correctIndex + 4) % 4]);
      assert.ok(!q.visual || q.imageAlt?.trim(), `${q.prompt}: diagram needs alternative text`);
      return {
        Question: q.prompt,
        ...Object.fromEntries(keys.map((key, i) => [key, options[i]])),
        CorrectAnswer: keys[correctIndex],
        ...(q.visual ? { image: imageFor(q.visual), imageAlt: q.imageAlt } : {}),
        source: { book, page: q.page },
      };
    });
    const filename = `${subject.name}-${category.id}.json`;
    await writeFile(`public/data/grade2/${filename}`, JSON.stringify({
      title: category.label,
      source: { book, year: subject.year, printedPages: category.sourcePages },
      Questions,
    }, null, 2) + '\n');
    entries.push({ id: `${category.id}-2`, label: category.label, filename });
    sourceMap.push({ subject: subject.label, topic: category.label, file: `data/grade2/${filename}`, book, printedPages: category.sourcePages, questions: Questions.length, illustratedQuestions: Questions.filter(q => q.image).length });
    console.log(`${subject.name}/${category.id}: ${Questions.length} questions`);
  }
  catalog.push({ ...subject, categories: entries });
}

if (assets.size) {
  const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage();
    await page.setContent('<html><body></body></html>');
    const pictures = [...assets];
    for (let i = 0; i < pictures.length; i += 30) {
      const batch = pictures.slice(i, i + 30);
      const pngs = await page.evaluate(async svgs => Promise.all(svgs.map(async svg => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 300;
        canvas.getContext('2d').drawImage(img, 0, 0);
        return canvas.toDataURL('image/png').split(',')[1];
      })), batch.map(([, svg]) => svg));
      await Promise.all(batch.map(([path], j) => writeFile(`public/${path}`, Buffer.from(pngs[j], 'base64'))));
    }
  } finally { await browser.close(); }
}
const code = `// Generated by scripts/generate-grade2.mjs. Edit scripts/grade2 to regenerate.\nimport { Calculator, BookOpen, Sprout, Globe } from 'lucide-react';\nimport type { Subject } from './categories';\n\nexport const grade2Subjects: Subject[] = [\n${catalog.map(s => `  {\n    id: ${JSON.stringify(s.id)}, label: ${JSON.stringify(s.label)}, icon: ${s.icon}, color: ${JSON.stringify(s.color)},\n    categories: [\n${s.categories.map(c => `      { id: ${JSON.stringify(c.id)}, label: ${JSON.stringify(c.label)}, description: '10 случајни прашања од вкупно 100', file: \`\${import.meta.env.BASE_URL}data/grade2/${c.filename}\`, numberOfQuestions: 10, icon: ${s.icon}, color: ${JSON.stringify(s.color)} },`).join('\n')}\n    ],\n  },`).join('\n')}\n];\n`;
await writeFile('src/data/grade2Categories.ts', code);
await writeFile('docs/grade2-source-map.json', JSON.stringify(sourceMap, null, 2) + '\n');
console.log(`Created ${sourceMap.length} quizzes and ${assets.size} original local diagrams.`);
