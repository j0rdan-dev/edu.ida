// Start Vite first; SPACE_TEST_URL can select another local port.
import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const base = process.env.SPACE_TEST_URL || 'http://127.0.0.1:8092';
const output = process.env.SPACE_SCREENSHOT_DIR || join(tmpdir(), 'edu-ida-space-observatory-previews');
const key = 'edu-ida-space-observatory-v1';
const sizes = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
page.setDefaultTimeout(6000);
const failures = [], errors = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
page.on('requestfailed', request => { if (request.url().startsWith(base) && !request.failure()?.errorText.includes('ERR_ABORTED')) errors.push(`${request.failure()?.errorText} ${request.url()}`); });
const click = name => page.getByRole('button', { name, exact: true }).click();
const open = id => page.getByRole('combobox', { name: 'Избери тема', exact: true }).selectOption(id);
const choose = name => page.getByRole('radio', { name, exact: true }).check();
const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const snapshot = () => page.locator('.so-workbench').evaluate(root => ({
  scene: root.querySelector('.so-visual')?.innerHTML,
  inputs: [...root.querySelectorAll('.so-controls input,.so-controls select')].map(el => ({ value: el.value, checked: el.checked })),
  toggles: [...root.querySelectorAll('.so-controls button[aria-pressed]')].map(el => ({ name: el.textContent, pressed: el.getAttribute('aria-pressed') })),
  feedback: [...root.querySelectorAll('[role=status]')].map(el => el.textContent),
}));
const persist = async () => {
  await writeFile(join(output, 'layouts.json'), JSON.stringify(layouts, null, 2));
  await writeFile(join(output, 'failures.json'), JSON.stringify({ errors, failures }, null, 2));
};
async function pause() {
  const button = page.getByRole('button', { name: 'Пауза', exact: true });
  if (await button.count()) await button.click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function verify(context, action) {
  try { await action(); }
  catch (error) {
    failures.push({ context, error: error.stack || String(error) });
    await page.screenshot({ path: join(output, `${context.replace(/[^a-z0-9-]/gi, '-')}-failure.png`), fullPage: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
  }
}
async function fit(context) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const layout = await page.locator('.so-activity').evaluate(root => {
    const scene = root.querySelector('.so-visual').getBoundingClientRect();
    const nav = document.querySelector('.so-nav').getBoundingClientRect();
    const targets = [...root.querySelectorAll('button,input:not([type=radio]),select,[role=button],label:has(input[type=radio])'), ...document.querySelectorAll('.so-nav button')]
      .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
      .map(el => ({ name: el.getAttribute('aria-label') || el.textContent.trim(), rect: el.getBoundingClientRect().toJSON() }));
    const more = [...root.querySelectorAll('button')].find(el => el.textContent.trim() === 'Дознај повеќе');
    return { width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
      scene: scene.toJSON(), nav: nav.toJSON(), targets, more: more ? { text: more.textContent.trim(), rect: more.getBoundingClientRect().toJSON() } : null };
  });
  const issues = [], scroll = Math.max(0, layout.docHeight - layout.height);
  const budget = layout.width <= 320 || layout.height <= 420 ? 100 : 16;
  if (layout.docWidth > layout.width + 1) issues.push(`horizontal overflow: ${layout.docWidth}`);
  if (scroll > budget) issues.push(`${scroll}px scroll exceeds ${budget}px`);
  if (!layout.more || layout.more.rect.width < 90) issues.push('missing or unreadable more-info action');
  if (layout.scene.top >= Math.min(225, layout.height * .37)) issues.push(`model begins at ${layout.scene.top}px`);
  if (layout.scene.height < 180) issues.push(`model is only ${layout.scene.height}px high`);
  for (const target of layout.targets) {
    if (target.rect.width < 43.9 || target.rect.height < 43.9) issues.push(`small target ${target.name}: ${target.rect.width.toFixed(1)}×${target.rect.height.toFixed(1)}`);
    if (target.rect.left < -1 || target.rect.right > layout.width + 1) issues.push(`target outside viewport width: ${target.name}`);
    if (target.rect.top < layout.nav.top && target.rect.bottom > layout.nav.top + 1 && !/Следна тема|Претходна тема/.test(target.name) && target.rect.bottom - layout.nav.top > scroll + 1) issues.push(`footer covers ${target.name}`);
  }
  layouts.push({ context, width: layout.width, height: layout.height, scroll, scene: layout.scene, issues });
  assert.deepEqual(issues, [], context);
}
async function inspect(context, screenshot = false) {
  const original = page.viewportSize();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await verify(`${context}-${width}x${height}`, () => fit(context));
    if (screenshot && (width === 320 || width === 390 || height === 390)) await page.screenshot({ path: join(output, `${context}-${width}x${height}.png`), fullPage: true });
  }
  await page.setViewportSize(original);
}

try {
  await page.goto(`${base}/games/space-observatory/`);
  await page.getByRole('button', { name: 'Започни истражување', exact: true }).waitFor();
  for (const [width, height] of sizes) { await page.setViewportSize({ width, height }); await page.screenshot({ path: join(output, `overview-${width}x${height}.png`), fullPage: true }); }
  await page.setViewportSize({ width: 390, height: 844 }); await click('Започни истражување'); await pause();
  const topics = await page.getByRole('combobox', { name: 'Избери тема', exact: true }).locator('option').evaluateAll(els => els.map(el => ({ id: el.value, name: el.textContent })));
  assert.equal(topics.length, 16);
  for (const topic of topics) await verify(`${topic.id}-baseline-panels`, async () => {
    await open(topic.id); await expect(page.locator('.so-experiment')).toHaveAttribute('data-topic', topic.id);
    await inspect(`${topic.id}-initial`, true);
    const before = await snapshot(), more = page.getByRole('button', { name: 'Дознај повеќе', exact: true });
    await more.click(); await expect(page.getByRole('dialog')).toBeVisible();
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); assert.ok(await page.getByRole('dialog').evaluate(el => el.contains(document.activeElement))); }
    await page.keyboard.press('Escape'); await expect(more).toBeFocused(); assert.deepEqual(await snapshot(), before);
    assert.deepEqual((await stored()).completed, []);
  });
  // Every native selection, mode and slider endpoint is exercised at all five sizes.
  for (const topic of topics) await verify(`${topic.id}-all-controls`, async () => {
    await open(topic.id); let mode = 0;
    const selects = await page.locator('.so-controls select').evaluateAll(els => els.map((el, index) => ({ index, values: [...el.options].map(option => option.value) })));
    for (const select of selects) for (const value of select.values) { await page.locator('.so-controls select').nth(select.index).selectOption(value); await pause(); await inspect(`${topic.id}-select-${mode++}`); }
    const radios = await page.locator('.so-controls input[type=radio]').evaluateAll(els => els.map(el => ({ name: el.labels?.[0]?.textContent.trim() })));
    for (const radio of radios) { await choose(radio.name); await pause(); await inspect(`${topic.id}-choice-${mode++}`); }
    for (const slider of await page.locator('.so-controls input[type=range]').all()) for (const endpoint of ['min', 'max']) { await slider.fill(await slider.getAttribute(endpoint)); await pause(); await inspect(`${topic.id}-range-${mode++}`); }
    const targets = await page.locator('.so-visual [role=button]').all();
    for (let i = 0; i < targets.length; i++) {
      if (topic.id === 'solar-system') {
        // Planet glyphs sit above all hit rectangles so a visible planet remains tappable.
        const box = await targets[i].boundingBox(), name = (await targets[i].getAttribute('aria-label')).replace('На моделот: ', '');
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page.getByRole('combobox', { name: 'Следи планета', exact: true }).locator('option:checked')).toHaveText(name);
      } else await targets[i].click();
      await pause(); await inspect(`${topic.id}-diagram-${mode++}`);
    }
    assert.deepEqual((await stored()).completed, [], 'exploring must never automatically record completion');
    await persist();
  });
  await verify('diagram-choice-keyboard-sync', async () => {
    await open('universe'); await click('На моделот: Месечина');
    await expect(page.getByRole('radio', { name: 'Месечина', exact: true })).toBeChecked();
    await choose('Сонце'); await expect(page.getByRole('button', { name: 'На моделот: Сонце', exact: true })).toHaveAttribute('aria-pressed', 'true');
    const earth = page.getByRole('button', { name: 'На моделот: Земја', exact: true }); await earth.focus(); await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'Земја', exact: true })).toBeChecked();
    await page.getByRole('radio', { name: 'Сонце', exact: true }).focus(); await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Земја', exact: true })).toBeChecked();
    await open('moon-phases'); await choose('Полна'); await expect(page.getByRole('slider', { name: 'Патека низ фазите', exact: true })).toHaveValue('50');
    await page.getByRole('slider', { name: 'Патека низ фазите', exact: true }).fill('25');
    await expect(page.getByRole('radio', { name: 'Прва четврт', exact: true })).toBeChecked();
  });
  await verify('solar-visible-planet-taps-at-different-times', async () => {
    await open('solar-system');
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      for (const value of [0, 25, 50, 75, 100]) {
        await page.getByRole('slider', { name: 'Време во моделот', exact: true }).fill(String(value));
        for (const target of await page.locator('.so-visual [role=button]').all()) {
          const box = await target.boundingBox(), name = (await target.getAttribute('aria-label')).replace('На моделот: ', '');
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          await expect(page.getByRole('combobox', { name: 'Следи планета', exact: true }).locator('option:checked')).toHaveText(name);
        }
        await fit(`solar-time-${value}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
  });
  await verify('enlarged-model-dialog', async () => {
    await open('moon-phases'); const range = page.locator('.so-controls input[type=range]'); await range.fill('50');
    const baseWidth = await page.locator('.so-scene-viewport > svg').evaluate(element => element.getBoundingClientRect().width);
    const before = await snapshot(), zoom = page.getByRole('button', { name: 'Зголеми модел', exact: true });
    await zoom.click(); await expect(page.getByRole('dialog')).toBeVisible();
    const dialog = page.getByRole('dialog'), region = dialog.getByRole('region', { name: 'Зголемен модел со поместување', exact: true });
    const enlarged = dialog.getByRole('img'); await expect(enlarged).toBeVisible();
    const size = await enlarged.boundingBox(); assert.ok(size.width >= 640 && size.width > baseWidth);
    for (const target of await enlarged.locator('[role=button]').all()) {
      const rectangle = await target.boundingBox(); assert.ok(rectangle.width >= 44 && rectangle.height >= 44, 'enlarged diagram touch targets');
    }
    await region.focus(); await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); assert.ok(await dialog.evaluate(element => element.contains(document.activeElement))); }
    await page.keyboard.press('Escape'); await expect(zoom).toBeFocused(); assert.deepEqual(await snapshot(), before);
  });
  for (const id of ['solar-system', 'satellites', 'moon-motion', 'moon-phases', 'lunar-eclipse', 'comet', 'meteor']) await verify(`${id}-animation-and-manual-pause`, async () => {
    await open(id); await click('Продолжи');
    const moving = await snapshot(); await page.waitForTimeout(220); assert.notDeepEqual(await snapshot(), moving);
    await page.locator('.so-controls input[type=range]').fill('50');
    await expect(page.locator('.so-page')).toHaveAttribute('data-motion', 'paused');
    const paused = await snapshot(); await page.waitForTimeout(220); assert.deepEqual(await snapshot(), paused);
  });
  await verify('reduced-motion-manual-controls', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.so-page')).toHaveAttribute('data-motion', 'paused');
    await open('moon-phases'); await page.locator('.so-controls input[type=range]').fill('75');
    await expect(page.locator('.so-controls input[type=range]')).toHaveValue('75');
    assert.deepEqual((await stored()).completed, []);
    await inspect('moon-phases-reduced', true);
  });
  // Save is explicit and remains a record, while replay only resets the current model.
  for (const topic of topics) await verify(`${topic.id}-saved-replay`, async () => {
    await open(topic.id); await click('Ресетирај модел');
    const ranges = page.locator('.so-controls input[type=range]'), selects = page.locator('.so-controls select'), radios = page.locator('.so-controls input[type=radio]');
    if (await ranges.count()) await ranges.first().fill(String((Number(await ranges.first().inputValue()) + 25) % 101));
    else if (await selects.count()) {
      const select = selects.first(), values = await select.locator('option').evaluateAll(els => els.map(el => el.value));
      await select.selectOption(values.find(value => value !== '') === await select.inputValue() ? values[1] : values[0]);
    } else if (await radios.count()) {
      const target = page.locator('.so-controls input[type=radio]:not(:checked)');
      if (await target.count()) await target.first().check(); else await radios.first().check();
    }
    const save = page.getByRole('button', { name: 'Зачувај откритие', exact: true });
    await expect(save).toBeEnabled(); await save.click();
    await expect(page.getByRole('button', { name: 'Зачувано откритие', exact: true })).toBeDisabled();
    const before = (await stored()).completed; assert.ok(before.includes(topic.id));
    await inspect(`${topic.id}-completed`); await click('Ресетирај модел');
    assert.deepEqual((await stored()).completed, before); await inspect(`${topic.id}-reset`);
  });
  // Independent progress and recovery from reload or unavailable storage.
  await verify('reload-and-blocked-storage', async () => {
    const before = await stored(); await page.reload();
    await expect(page.getByRole('button', { name: /Започни истражување|Продолжи/ }).first()).toBeVisible();
    assert.deepEqual(await stored(), before); assert.equal(before.completed.length, topics.length);
    const blocked = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await blocked.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
    await blocked.goto(`${base}/games/space-observatory/`); await blocked.getByRole('button', { name: 'Започни истражување', exact: true }).click();
    await blocked.getByRole('combobox', { name: 'Избери тема', exact: true }).selectOption('moon-phases');
    await blocked.locator('.so-controls input[type=range]').fill('50');
    await expect(blocked.locator('.so-page')).toContainText('Зачувувањето не е достапно');
    await blocked.getByRole('combobox', { name: 'Избери тема', exact: true }).selectOption('comet');
    await expect(blocked.locator('.so-experiment')).toHaveAttribute('data-topic', 'comet'); await blocked.close();
  });
  await persist();
  console.log(JSON.stringify({ topics: topics.length, layoutStates: layouts.length, maxScroll: Math.max(...layouts.map(layout => layout.scroll)), failures: failures.length, errors, screenshots: output }, null, 2));
  assert.deepEqual(errors, [], 'browser/network errors'); assert.deepEqual(failures, [], 'browser failures; inspect failures.json');
} finally { await persist(); await browser.close(); }
