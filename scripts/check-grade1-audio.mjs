// Start npm run dev first. Verifies real desktop media playback, not mocked TTS.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { getNarration } from './grade1/narration.mjs';

const base = process.env.GRADE1_TEST_URL || 'http://127.0.0.1:5181';
const recordings = new Set();
let questions = 0;
for (const file of (await readdir('public/data/grade1')).filter(f => f.endsWith('.json'))) {
  const quiz = JSON.parse(await readFile(`public/data/grade1/${file}`, 'utf8'));
  for (const question of quiz.Questions) {
    assert.equal(question.audio, getNarration(question.Question).file, `${file}: narration is missing or outdated`);
    recordings.add(question.audio);
    questions++;
  }
}
assert.equal(questions, 720);
const browser = await chromium.launch({headless:true, channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome', args:['--autoplay-policy=document-user-activation-required']});
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.__nativeSpeechCalls = 0;
    Object.defineProperty(window, 'speechSynthesis', {configurable:true, value:{
      getVoices:() => [], cancel:() => {},
      speak:() => { window.__nativeSpeechCalls++; },
    }});
  });
  const path = '/grade/grade1/subject/matematika-1/category/broevi-i-broenje-1/quiz';
  for (const mode of ['multiple-choice', 'paper']) {
    await page.goto(`${base}${path}?mode=${mode}`);
    await page.getByText('Прашање 1 од 40', {exact:true}).waitFor();
    await page.getByRole('button', {name:'Слушни',exact:true}).click();
    await page.waitForFunction(() => {
      const audio = document.querySelector('audio');
      return audio && !audio.paused && audio.currentTime > 0.15 && audio.duration > 0;
    });
    await page.getByRole('button', {name:'Стоп',exact:true}).click();
    assert.ok(await page.locator('audio').evaluate(audio => audio.paused && audio.currentTime === 0));
    await page.getByRole('button', {name:'Слушни',exact:true}).click();
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0.15);
    const active = await page.locator('audio').elementHandle();
    await page.getByRole('button', {name:'Почетна',exact:true}).last().click();
    assert.ok(await active.evaluate(audio => audio.paused), 'Narration must stop on navigation');
    assert.equal(await page.evaluate(() => window.__nativeSpeechCalls), 0);
  }
  // Decode every distinct file and inspect its samples to reject silent/corrupt MP3s.
  const paths = [...recordings];
  for (let i = 0; i < paths.length; i += 20) {
    const failures = await page.evaluate(async ({base,paths}) => {
      const context = new OfflineAudioContext(1, 1, 24000);
      const results = await Promise.all(paths.map(async path => {
        try {
          const response = await fetch(`${base}/${path}`);
          if (!response.ok) return `${path}: HTTP ${response.status}`;
          const buffer = await context.decodeAudioData(await response.arrayBuffer());
          const signal = buffer.getChannelData(0);
          let peak = 0;
          for (let j = 0; j < signal.length; j++) peak = Math.max(peak, Math.abs(signal[j]));
          return buffer.duration > 0.2 && peak > 0.001 ? null : `${path}: empty or silent audio`;
        } catch (error) { return `${path}: ${error.message}`; }
      }));
      return results.filter(Boolean);
    }, {base,paths:paths.slice(i,i+20)});
    assert.deepEqual(failures, []);
  }
  assert.deepEqual(errors, []);
  console.log(`Desktop Chrome playback passed without system voices in both quiz modes. Decoded ${recordings.size} non-silent recordings covering all ${questions} questions.`);
} finally { await browser.close(); }
