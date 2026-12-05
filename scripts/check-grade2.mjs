// Start npm run dev before running this browser check.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.env.GRADE2_TEST_URL || 'http://127.0.0.1:5182';
const output = '.tmp/grade2-review.local';
await mkdir(output, { recursive: true });
const subjects = [['matematika', 'matematika-2'], ['makedonski', 'makedonski-jazik-2'], ['prirodni', 'prirodni-nauki-2'], ['opstestvo', 'opstestvo-2']];
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' });
  const errors = [], failed = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
  let quizzes = 0;
  for (const [name, subject] of subjects) {
    const { categories } = await import(`./grade2/${name}.mjs`);
    for (const category of categories) {
      const path = `/grade/grade2/subject/${subject}/category/${category.id}-2`;
      const data = JSON.parse(await readFile(`public/data/grade2/${name}-${category.id}.json`, 'utf8'));
      await page.goto(base + path, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /Со понудени одговори/ }).click();
      await page.getByText('Прашање 1 од 10', { exact: true }).waitFor();
      assert.equal(await page.locator('.question-options button').count(), 4);
      await page.locator('img[src*="/illustrations/grade2/"]').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${category.id}: phone overflow`);
      if (quizzes === 0) {
        await page.screenshot({ path: `${output}/phone-quiz.png`, fullPage: true });
        const seen = [];
        for (let i = 0; i < 10; i++) {
          await page.getByText(`Прашање ${i + 1} од 10`, { exact: true }).waitFor();
          const prompt = await page.locator('h2').last().textContent();
          const diagram = page.locator('img[src*="/illustrations/grade2/"]');
          const src = await diagram.count() ? await diagram.first().getAttribute('src') : null;
          const question = data.Questions.find(q => q.Question === prompt && (!q.image || src?.endsWith(q.image)));
          assert.ok(question, `Could not find rendered question: ${prompt}`);
          seen.push(`${prompt}|${question.image || ''}`);
          const options = page.locator('.question-options button');
          const index = ['OptionA', 'OptionB', 'OptionC', 'OptionD'].indexOf(question.CorrectAnswer);
          await options.nth(index).click();
        }
        await page.getByText('100%', { exact: true }).waitFor();
        assert.equal(new Set(seen).size, 10);
        await page.screenshot({ path: `${output}/phone-results.png`, fullPage: true });
        await page.getByRole('button', { name: 'Рестарт', exact: true }).click();
        await page.getByText('Прашање 1 од 10', { exact: true }).waitFor();
      }
      await page.goto(base + path + '/quiz?mode=paper', { waitUntil: 'domcontentloaded' });
      await page.getByText('Прашање 1 од 10', { exact: true }).waitFor();
      assert.equal(await page.locator('.question-options button').count(), 0);
      await page.getByRole('button', { name: 'Наредно прашање', exact: true }).click();
      await page.getByText('Прашање 2 од 10', { exact: true }).waitFor();
      quizzes++;
    }
  }
  // Decode every diagram, including ones random attempts did not draw.
  const sources = JSON.parse(await readFile('docs/grade2-source-map.json', 'utf8'));
  const pictures = new Set();
  for (const source of sources) {
    const data = JSON.parse(await readFile(`public/${source.file}`, 'utf8'));
    for (const q of data.Questions) if (q.image) pictures.add(q.image);
  }
  for (const picture of pictures) {
    const url = `${base}/${picture}`;
    await page.evaluate(async url => { const img = new Image(); img.src = url; await img.decode(); }, url);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual([...new Set(failed)], []);
  console.log(`Checked ${quizzes} second-grade quizzes in both modes at phone width, a complete attempt and restart, and ${pictures.size} decoded diagrams.`);
} finally { await browser.close(); }
