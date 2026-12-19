import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from '@playwright/test';
import { buildCompetitionPool } from './opstinski/pools.mjs';
import { analyzeSegments, unitCellStats, runGeometrySmokeChecks } from './opstinski/geometry-checks.mjs';

// Original practice tasks model the supplied municipal papers, never their typos.
// The authoring modules retain solutions and constraint checks outside quiz JSON.
// node scripts/generate-opstinski-quizzes.mjs [--check]
const checking = process.argv.includes('--check');
const keys = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const reviewDirectory = new URL('../.tmp/opstinski.local/', import.meta.url);
const solutionFile = new URL('../docs/opstinski-solutions.json', import.meta.url);
function randomFor(seed) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const frame = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"><rect width="640" height="320" fill="#fffdf7"/><g fill="#25334d" font-family="Arial, sans-serif" font-size="22">${inner}</g></svg>`;
const solutions = [];
runGeometrySmokeChecks();
let browser;
try {
  if (!checking) {
    await mkdir(reviewDirectory, { recursive: true });
    try { browser = await chromium.launch({ headless: true }); }
    catch (error) {
      if (!error.message.includes("Executable doesn't exist")) throw error;
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    }
  }
  const diagramPage = browser && await browser.newPage({ viewport: { width: 640, height: 320 }, deviceScaleFactor: 1 });
  for (const grade of [4, 5]) {
    const entries = buildCompetitionPool(grade);
    assert.equal(entries.length, 200, `Grade ${grade}: pool size`);
    assert.equal(new Set(entries.map(q => q.id)).size, 200, 'Unique editorial IDs');
    assert.equal(new Set(entries.map(q => `${q.prompt.normalize('NFC').trim()}|${q.visual || ''}`)).size, 200, 'Unique problems, including their diagrams');
    assert.ok(new Set(entries.map(q => q.family)).size >= 30, 'At least 30 distinct problem families');
    assert.equal(entries.filter(q => q.visual).length, 100, 'Exactly half the pool requires visual geometry');
    const random = randomFor(0x6d3a20 + grade);
    const ordered = shuffle(entries, random);
    const positions = shuffle(keys.flatMap(key => Array(50).fill(key)), random);
    const file = new URL(`../public/data/matematika_${grade}_opstinski_natprevar_200_questions.json`, import.meta.url);
    const existing = checking && JSON.parse(await readFile(file, 'utf8'));
    if (checking) assert.deepEqual(Object.keys(existing), ['Questions']);
    if (checking) assert.equal(existing.Questions.length, 200);
    const Questions = [];
    for (const [index, q] of ordered.entries()) {
      const label = `Grade ${grade}, ${q.id}`;
      assert.ok(q.verify === true, `${label}: mathematical constraint check failed`);
      if (q.audit?.segments) {
        const figures = analyzeSegments(q.audit.segments);
        for (const [kind, count] of Object.entries(q.audit.expected || {})) {
          assert.equal(figures[kind]?.length, count, `${label}: independent ${kind} enumeration`);
        }
      }
      if (q.audit?.cells) {
        const measured = unitCellStats(q.audit.cells);
        for (const [kind, amount] of Object.entries(q.audit.expected || {})) {
          assert.equal(measured[kind], amount, `${label}: independent cell ${kind} check`);
        }
      }
      assert.ok(q.prompt?.trim() && q.solution?.trim() && q.family?.trim(), `${label}: missing editorial content`);
      assert.equal(q.wrong.length, 3, `${label}: distractor count`);
      const choices = [q.correct, ...q.wrong];
      assert.ok(choices.every(c => typeof c === 'string' && c.trim()), `${label}: choice strings`);
      assert.equal(new Set(choices.map(c => c.normalize('NFC').trim())).size, 4, `${label}: distinct choices`);
      const wrong = shuffle(q.wrong, random);
      const CorrectAnswer = positions[index];
      const record = { Question: q.prompt };
      for (const key of keys) record[key] = key === CorrectAnswer ? q.correct : wrong.shift();
      record.CorrectAnswer = CorrectAnswer;
      if (q.visual) {
        assert.ok(q.imageAlt?.trim(), `${label}: diagram alternative text`);
        if (checking) {
          record.image = existing.Questions[index].image;
        } else {
          await diagramPage.setContent(`<html><body style="margin:0">${frame(q.visual)}</body></html>`);
          await diagramPage.evaluate(() => document.fonts.ready);
          const clippedLabels = await diagramPage.evaluate(() => [...document.querySelectorAll('svg text')].filter(node => {
            const bounds = node.getBoundingClientRect();
            return bounds.left < 0 || bounds.top < 0 || bounds.right > 640 || bounds.bottom > 320;
          }).map(node => node.textContent));
          assert.deepEqual(clippedLabels, [], `${label}: labels must fit inside the diagram`);
          record.image = `data:image/png;base64,${(await diagramPage.screenshot({ type: 'png', animations: 'disabled' })).toString('base64')}`;
        }
        assert.match(record.image, /^data:image\/png;base64,/);
        const png = Buffer.from(record.image.split(',')[1], 'base64');
        assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        assert.equal(png.readUInt32BE(16), 640);
        assert.equal(png.readUInt32BE(20), 320);
        record.imageAlt = q.imageAlt;
      }
      if (checking) assert.deepEqual(existing.Questions[index], record, `${label}: JSON differs from verified authoring entry`);
      Questions.push(record);
      solutions.push({ grade, question: index + 1, id: q.id, family: q.family, prompt: q.prompt, answer: q.correct, solution: q.solution,
        ...(q.visual ? { diagram: {
          svgSha256: createHash('sha256').update(q.visual).digest('hex'),
          pngSha256: createHash('sha256').update(Buffer.from(record.image.split(',')[1], 'base64')).digest('hex'),
        } } : {}),
      });
    }
    const distribution = Object.fromEntries(keys.map(key => [key, Questions.filter(q => q.CorrectAnswer === key).length]));
    assert.deepEqual(Object.values(distribution), [50, 50, 50, 50]);
    if (!checking) {
      await writeFile(file, JSON.stringify({ Questions }, null, 2) + '\n', 'utf8');
      const illustrated = Questions.map((q, i) => ({ ...q, index: i + 1 })).filter(q => q.image);
      const review = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
      for (let i = 0; i < illustrated.length; i += 8) {
        await review.setContent(`<html><meta charset="utf-8"/><style>body{font:17px Arial;margin:16px;display:grid;grid-template-columns:1fr 1fr;gap:18px;background:#edf2f7}article{padding:12px;background:white;border:1px solid #cbd5e1}h3{font-size:17px;min-height:65px}img{width:100%}p{color:#166534}</style><body>${illustrated.slice(i, i + 8).map(q => `<article><h3>${q.index}. ${xml(q.Question)}</h3><img src="${q.image}"/><p>${xml(q[q.CorrectAnswer])}</p></article>`).join('')}</body></html>`);
        await review.screenshot({ path: fileURLToPath(new URL(`grade${grade}-diagrams-${i + 1}.png`, reviewDirectory)), fullPage: true });
      }
      await review.close();
    }
    console.log(`${checking ? 'Checked' : 'Generated'} grade ${grade}: 200 questions, ${new Set(entries.map(q => q.family)).size} families, ${Questions.filter(q => q.image).length} PNG diagrams; answers ${JSON.stringify(distribution)}`);
  }
  if (checking) assert.deepEqual(JSON.parse(await readFile(solutionFile, 'utf8')), solutions, 'Solution ledger matches banks');
  else await writeFile(solutionFile, JSON.stringify(solutions, null, 2) + '\n', 'utf8');
} finally {
  await browser?.close();
}
