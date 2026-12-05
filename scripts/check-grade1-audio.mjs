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
    await page.goto(`${base}${path}?mode=${mode}`,{waitUntil:'domcontentloaded'});
    await page.getByText('Прашање 1 од 10', {exact:true}).waitFor();
    await page.getByRole('button', {name:'Слушни',exact:true}).click();
    await page.waitForFunction(() => {
      const audio = document.querySelector('.question-narration audio');
      return audio && !audio.paused && audio.currentTime > 0.15 && audio.duration > 0;
    });
    await page.getByRole('button', {name:'Стоп',exact:true}).click();
    assert.ok(await page.locator('.question-narration audio').evaluate(audio => audio.paused && audio.currentTime === 0));
    await page.getByRole('button', {name:'Слушни',exact:true}).click();
    await page.waitForFunction(() => document.querySelector('.question-narration audio')?.currentTime > 0.15);
    const active = await page.locator('.question-narration audio').elementHandle();
    await page.getByRole('button', {name:'Почетна',exact:true}).last().click();
    assert.ok(await active.evaluate(audio => audio.paused), 'Narration must stop on navigation');
    assert.equal(await page.evaluate(() => window.__nativeSpeechCalls), 0);
  }
  const bank = JSON.parse(await readFile('public/data/grade1/matematika-broevi-i-broenje.json', 'utf8'));
  for (const correct of [true, false]) {
    await page.goto(`${base}${path}?mode=multiple-choice`,{waitUntil:'domcontentloaded'});
    await page.locator('.question-options button').first().waitFor();
    const prompt = await page.locator('.question-prompt h2').textContent();
    const image = await page.locator('.question-picture img').getAttribute('src');
    const question = bank.Questions.find(q => q.Question === prompt && image.endsWith(q.image));
    assert.ok(question);
    const key = correct ? question.CorrectAnswer : ['OptionA','OptionB','OptionC','OptionD'].find(key => key !== question.CorrectAnswer);
    await page.getByRole('button', {name:'Слушни',exact:true}).click();
    await page.waitForFunction(() => document.querySelector('.question-narration audio')?.currentTime > 0.1);
    await page.locator(`.question-options button:has(img[src$="${question.optionImages[key]}"])`).click();
    const outcome = correct ? 'correct' : 'incorrect';
    await page.waitForFunction(outcome => {
      const audio = document.querySelector(`audio[data-feedback="${outcome}"]`);
      return audio && !audio.paused && audio.currentTime > 0.1 && audio.duration > 0.5;
    }, outcome);
    assert.ok(await page.locator('.question-narration audio').evaluate(audio => audio.paused && audio.currentTime === 0), 'Answer selection must stop narration');
    assert.ok(await page.locator(`audio[data-feedback="${correct ? 'incorrect' : 'correct'}"]`).evaluate(audio => audio.paused && audio.currentTime === 0));
    const feedback = await page.locator(`audio[data-feedback="${outcome}"]`).elementHandle();
    await page.getByRole('button', {name:'Почетна',exact:true}).last().click();
    assert.ok(await feedback.evaluate(audio => audio.paused), 'Feedback must stop on navigation');
  }
  // Decode every distinct file and inspect its samples to reject silent/corrupt MP3s.
  const paths = [...recordings, 'audio/quiz/correct.wav', 'audio/quiz/incorrect.wav'];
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
  console.log(`Desktop Chrome narration and both answer cues passed without system voices. Decoded ${recordings.size} non-silent recordings covering all ${questions} questions, plus both feedback cues.`);
} finally { await browser.close(); }
