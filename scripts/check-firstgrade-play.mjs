// Start the dev server first. Exercises real play and audio with desktop autoplay restrictions.
import assert from 'node:assert/strict';
import { mkdir, readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.env.GRADE1_TEST_URL || 'http://127.0.0.1:5181';
const output = '.tmp/firstgrade-play.local';
await mkdir(output, { recursive: true });
const ids = ['counting-train', 'puppet-theatre', 'rolling-playground', 'happy-home'];
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', args: ['--autoplay-policy=document-user-activation-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
  const errors = [], failed = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], cancel: () => {}, speak: () => { throw Error('Bundled play audio must not depend on system voices'); } } });
  });
  for (const [width, height] of [[320,640], [375,812], [1366,900]]) {
    await page.setViewportSize({ width, height });
    for (const id of ids) {
      await page.goto(`${base}/games/${id}/`, { waitUntil: 'domcontentloaded' });
      await page.locator('.playroom-content > section').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${id}/${width}: horizontal overflow`);
      const undersized = await page.locator('button').evaluateAll(bs => bs.filter(b => {
        const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.width < 47 || r.height < 47);
      }).map(b => ({ label: b.getAttribute('aria-label') || b.textContent, width: b.getBoundingClientRect().width, height: b.getBoundingClientRect().height })));
      assert.deepEqual(undersized, [], `${id}/${width}: small tap targets`);
      await page.screenshot({ path: `${output}/${id}-${width}.png`, fullPage: true });
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  for (const id of ids) {
    await page.goto(`${base}/games/${id}/`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Слушни упатство', exact: true }).click();
    await page.waitForFunction(() => { const a = document.querySelector('audio[data-playroom-narration]'); return a && !a.paused && a.currentTime > .12 && a.duration > .2; });
    await page.getByRole('button', { name: 'Исклучи звук', exact: true }).click();
    assert.ok(await page.locator('audio[data-playroom-narration]').evaluate(a => a.paused));
    await page.getByRole('button', { name: 'Вклучи звук', exact: true }).click();
    if (id === 'counting-train') {
      await page.getByRole('button', { name: /Вагон 1:/ }).click();
      await page.waitForFunction(() => { const a = document.querySelector('audio[data-playroom-narration]'); return a.src.endsWith('/count-1.mp3') && a.currentTime > .1 && !a.paused; });
      for (let i = 0; i < 7; i++) await page.getByRole('button', { name: 'Додај еден вагон', exact: true }).click();
      assert.ok(await page.getByRole('button', { name: 'Додај еден вагон', exact: true }).isDisabled());
      await page.getByRole('button', { name: /Вагон 10:/ }).click();
      await page.locator('.ct-go').click();
      assert.ok(await page.locator('.counting-train').evaluate(el => el.classList.contains('ct-travelling')));
    } else if (id === 'puppet-theatre') {
      await page.locator('.pt-picker').first().locator('button').nth(1).click();
      await page.locator('.pt-play').click();
      await page.waitForFunction(() => { const a = document.querySelector('audio[data-playroom-narration]'); return a.src.includes('/story-1-') && !a.paused && a.currentTime > .1; });
      await page.waitForTimeout(5650);
      assert.equal(await page.locator('.pt-scene-card[aria-pressed=true] .pt-scene-number').textContent(), '2');
      await page.locator('.pt-play').click();
      assert.ok(await page.locator('audio[data-playroom-narration]').evaluate(a => a.paused));
    } else if (id === 'rolling-playground') {
      const toy = page.locator('.rolling-toy');
      const before = Number(await toy.getAttribute('data-position'));
      await page.getByRole('button', { name: 'Турни надесно', exact: true }).click();
      await page.waitForFunction(before => Number(document.querySelector('.rolling-toy').dataset.position) > before + 1, before);
      await page.getByRole('button', { name: 'Мраз', exact: true }).click();
      assert.ok(await page.locator('.surface-ice').count());
    } else {
      await page.locator('.home-room').first().locator('button').first().click();
    }
    await page.screenshot({ path: `${output}/${id}-played.png`, fullPage: true });
    await page.getByRole('button', { name: 'Слушни упатство', exact: true }).click();
    const audio = await page.locator('audio[data-playroom-narration]').elementHandle();
    await page.locator('.playroom-back').click();
    assert.ok(await audio.evaluate(a => a.paused), `${id}: narration must stop on leaving`);
    await page.locator('.games-catalog-card').first().waitFor();
    assert.equal(await page.locator('.games-catalog-card').count(), 4);
  }
  const recordings = (await readdir('public/audio/firstgrade-play')).filter(f => f.endsWith('.mp3'));
  assert.equal(recordings.length, 50);
  const bad = await page.evaluate(async ({ base, recordings }) => {
    const context = new OfflineAudioContext(1, 1, 24000);
    const failures = [];
    for (const file of recordings) {
      const response = await fetch(`${base}/audio/firstgrade-play/${file}`);
      const audio = await context.decodeAudioData(await response.arrayBuffer());
      let peak = 0;
      for (const sample of audio.getChannelData(0)) peak = Math.max(peak, Math.abs(sample));
      if (audio.duration < .15 || peak < .001) failures.push(file);
    }
    return failures;
  }, { base, recordings });
  assert.deepEqual(bad, []);
  assert.deepEqual(errors, []);
  assert.deepEqual([...new Set(failed)], []);
  console.log('Four first-grade games passed phone/desktop layout, play, narration, mute/navigation and all 50 recording decode checks. Screenshots: ' + output);
} finally { await browser.close(); }
