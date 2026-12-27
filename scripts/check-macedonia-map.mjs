// Start the app first. A static preview avoids development reloads during a full sweep.
import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const base = process.env.MACEDONIA_TEST_URL || 'http://127.0.0.1:8092';
const output = process.env.MACEDONIA_SCREENSHOT_DIR || join(tmpdir(), 'edu-ida-macedonia-map-previews');
const sizes = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
const key = 'edu-ida-macedonia-map-v1', failures = [], layouts = [], errors = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
page.setDefaultTimeout(6000);
const watchErrors = target => {
  target.on('pageerror', error => errors.push(error.message));
  target.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
};
watchErrors(page);
const click = name => page.getByRole('button', { name, exact: true }).click();
const layer = name => page.getByRole('radio', { name, exact: true }).check();
const map = () => page.locator('.mk-geography-svg');
const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const note = () => page.getByRole('complementary', { name: 'За избраното место', exact: true });
const mission = () => page.getByRole('complementary', { name: 'Цел на патувањето', exact: true });
const state = async () => ({ view: await map().getAttribute('viewBox'), relief: await page.locator('.mk-map-canvas').getAttribute('data-map-relief'), selected: await map().locator('[role=button][aria-pressed=true]').evaluateAll(elements => elements.map(element => element.getAttribute('aria-label'))), layer: await page.getByRole('radio', { checked: true }).inputValue(), labels: await page.getByRole('button', { name: 'Прикажи имиња', exact: true }).getAttribute('aria-pressed'), progress: await stored() });
const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const persist = async () => {
  await writeFile(join(output, 'layouts.json'), JSON.stringify(layouts, null, 2));
  await writeFile(join(output, 'failures.json'), JSON.stringify({ errors, failures }, null, 2));
};
async function verify(context, action) {
  try { await action(); }
  catch (error) { failures.push({ context, error: error.stack || String(error) }); await page.screenshot({ path: join(output, `${context.replace(/[^a-z0-9-]/gi, '-')}-failure.png`), fullPage: true }).catch(() => {}); await page.keyboard.press('Escape').catch(() => {}); }
  await persist();
}
async function searchSelect(id) {
  await click('Пребарај места'); await page.getByRole('combobox', { name: 'Избери место', exact: true }).selectOption(id);
  await expect(page.getByRole('dialog')).toHaveCount(0); await settle();
}
async function closePlace() { const close = page.getByRole('button', { name: 'Затвори го местото', exact: true }); if (await close.count()) { await close.click(); await settle(); } }
async function fit(context, wholeCountry = false) {
  await settle();
  const layout = await page.evaluate(() => {
    const root = document.querySelector('.mk-game'), svg = root.querySelector('.mk-geography-svg');
    const rect = element => element.getBoundingClientRect().toJSON();
    const htmlTargets = [...root.querySelectorAll('button,a,input:not([type=radio]),select,.mk-layer')].filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden').map(element => ({ name: element.getAttribute('aria-label') || element.textContent.trim(), rect: rect(element) }));
    const pointTargets = [...svg.querySelectorAll('[role=button]')].filter(element => element.querySelector('circle')).map(element => ({ name: element.getAttribute('aria-label'), rect: rect(element) }));
    const selected = svg.querySelector('[role=button][aria-pressed=true] circle'); let selectedPoint = null;
    if (selected) { const point = svg.createSVGPoint(); point.x = Number(selected.getAttribute('cx')); point.y = Number(selected.getAttribute('cy')); const screen = point.matrixTransform(selected.getScreenCTM()); selectedPoint = { x: screen.x, y: screen.y }; }
    return { width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight, map: rect(svg), country: rect(svg.querySelector('[data-country-surface]')), htmlTargets, pointTargets, selectedPoint, overlays: [...root.querySelectorAll('.mk-field-note,.mk-mission,.mk-map-tools,.mk-floating-layers,.mk-map-zoom')].filter(element => element.getClientRects().length).map(element => ({ name: element.className, rect: rect(element) })), panels: [...root.querySelectorAll('.mk-field-note,.mk-mission')].filter(element => element.getClientRects().length).map(rect), clipped: [...root.querySelectorAll('.mk-field-note>p,.mk-mission>p')].filter(element => element.getClientRects().length).some(element => element.scrollHeight > element.clientHeight + 1) };
  });
  const issues = [];
  if (layout.docWidth > layout.width + 1) issues.push(`horizontal overflow: ${layout.docWidth}`);
  if (layout.docHeight > layout.height + 1) issues.push(`document scrolling: ${layout.docHeight - layout.height}px`);
  if (layout.map.height < layout.height * .9 || layout.map.width < layout.width * .95) issues.push('map does not occupy the viewport');
  if (layout.clipped) issues.push('clipped place or mission feedback');
  for (const target of [...layout.htmlTargets, ...layout.pointTargets]) {
    if (target.rect.width < 43.8 || target.rect.height < 43.8) issues.push(`small target ${target.name}: ${target.rect.width.toFixed(1)}×${target.rect.height.toFixed(1)}`);
    if (layout.htmlTargets.includes(target) && (target.rect.left < -.5 || target.rect.right > layout.width + .5 || target.rect.top < -.5 || target.rect.bottom > layout.height + .5)) issues.push(`control outside viewport: ${target.name}`);
  }
  for (const panel of layout.panels) if (panel.left < -.5 || panel.right > layout.width + .5 || panel.top < -.5 || panel.bottom > layout.height + .5) issues.push('place or mission panel outside viewport');
  if (layout.selectedPoint) for (const overlay of layout.overlays) if (layout.selectedPoint.x >= overlay.rect.left && layout.selectedPoint.x <= overlay.rect.right && layout.selectedPoint.y >= overlay.rect.top && layout.selectedPoint.y <= overlay.rect.bottom) issues.push(`selected marker covered by ${overlay.name}`);
  if (wholeCountry && (layout.country.left < 10 || layout.country.right > layout.width - 10 || layout.country.top < 10 || layout.country.bottom > layout.height - 10)) issues.push('whole country contour does not fit its 12px margin');
  for (const path of await map().locator('[role=button] > path:first-child').all()) { assert.equal(await path.getAttribute('stroke-width'), '44'); assert.equal(await path.getAttribute('vector-effect'), 'non-scaling-stroke'); }
  layouts.push({ context, width: layout.width, height: layout.height, map: layout.map, country: layout.country, issues });
  assert.deepEqual(issues, [], context);
}
async function inspect(context, screenshot = false) {
  const original = page.viewportSize();
  for (const [width, height] of sizes) { await page.setViewportSize({ width, height }); await verify(`${context}-${width}x${height}`, () => fit(context)); if (screenshot && (width === 320 || height === 390)) await page.screenshot({ path: join(output, `${context}-${width}x${height}.png`), fullPage: true }); }
  await page.setViewportSize(original); await settle();
}
async function tapPlace(name) {
  const target = map().getByRole('button', { name: `На картата: ${name}`, exact: true });
  const points = await target.evaluate(element => {
    const svg = element.ownerSVGElement, circle = element.querySelector('circle'), path = element.querySelector('path');
    const screen = point => { const p = svg.createSVGPoint(); p.x = point.x; p.y = point.y; const result = p.matrixTransform(svg.getScreenCTM()); return { x: result.x, y: result.y }; };
    if (circle) {
      const x = Number(circle.getAttribute('cx')), y = Number(circle.getAttribute('cy'));
      const core = [...svg.querySelectorAll('[data-map-core][transform]')].find(candidate => { const match = candidate.getAttribute('transform').match(/translate\(([^)]+)\)/); if (!match) return false; const [a, b] = match[1].split(/[ ,]+/).map(Number); return Math.abs(a - x) < .01 && Math.abs(b - y) < .01; });
      const box = core?.getBoundingClientRect();
      return [...(box ? [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] : []), screen({ x, y })];
    }
    return [.4, .6, .25, .75, .1, .9].map(fraction => screen(path.getPointAtLength(path.getTotalLength() * fraction)));
  });
  const point = await page.evaluate(points => points.find(point => {
    const hit = document.elementFromPoint(point.x, point.y);
    return point.x >= 0 && point.y >= 0 && point.x <= innerWidth && point.y <= innerHeight && hit && !hit.closest('.mk-map-tools,.mk-floating-layers,.mk-map-zoom,.mk-field-note,.mk-mission');
  }), points);
  assert.ok(point, `${name}: an illustrated point must be visible and uncovered`);
  await page.mouse.click(point.x, point.y);
  await expect(note().getByRole('heading', { name, exact: true })).toBeVisible();
}

try {
  await page.goto(`${base}/games/macedonia-map/`); await expect(page.getByRole('button', { name: 'Пребарај места', exact: true })).toBeVisible();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height }); await page.reload(); await expect(page.getByRole('button', { name: 'Пребарај места', exact: true })).toBeVisible();
    await verify(`initial-${width}x${height}`, () => fit('initial')); await page.screenshot({ path: join(output, `initial-${width}x${height}.png`), fullPage: true });
    await click('Цела карта'); await verify(`whole-country-${width}x${height}`, () => fit('whole-country', true));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await verify('keyboard-wheel-drag-pinch-without-selection', async () => {
    await click('Цела карта');
    const initial = await state();
    await map().focus(); await page.keyboard.press('='); await expect(page.locator('.mk-map-canvas')).toHaveAttribute('data-map-zoom', '1.500');
    const zoomed = await map().getAttribute('viewBox'); await page.keyboard.press('ArrowRight'); assert.notEqual(await map().getAttribute('viewBox'), zoomed);
    await page.keyboard.press('0'); assert.deepEqual(await state(), initial);
    const box = await map().boundingBox(), x = box.x + box.width * .65, y = box.y + box.height * .5;
    await page.mouse.move(x, y); await page.mouse.wheel(0, -400); await expect.poll(() => page.locator('.mk-map-canvas').getAttribute('data-map-zoom')).not.toBe('1.000');
    const beforeDrag = await map().getAttribute('viewBox'); await page.mouse.down(); await page.mouse.move(x - 80, y + 45, { steps: 6 }); await page.mouse.up(); assert.notEqual(await map().getAttribute('viewBox'), beforeDrag);
    assert.deepEqual((await stored()), { visited: [], found: [] }); await expect(note()).toHaveCount(0); await click('Цела карта');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x: x - 30, y }, { id: 2, x: x + 30, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: x - 65, y }, { id: 2, x: x + 65, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
    assert.ok(Number(await page.locator('.mk-map-canvas').getAttribute('data-map-zoom')) > 1.5); assert.deepEqual(await stored(), { visited: [], found: [] }); await click('Цела карта');
  });
  const groups = [];
  for (const [name, count] of [['Градови', 16], ['Планини', 12], ['Реки', 8], ['Котлини', 10]]) await verify(`filter-${count}`, async () => {
    await layer(name); await expect(map().getByRole('button')).toHaveCount(count); await inspect(`filter-${count}`);
    await click('Пребарај места'); const features = await page.getByRole('combobox', { name: 'Избери место', exact: true }).locator('option').evaluateAll(options => options.filter(option => option.value).map(option => ({ id: option.value, name: option.textContent })));
    assert.equal(features.length, count); groups.push({ name, features }); await page.keyboard.press('Escape');
  });
  assert.equal(groups.flatMap(group => group.features).length, 46);
  for (const [width, height] of [[320, 568], [1366, 768]]) await verify(`click-map-names-${width}x${height}`, async () => {
    await page.setViewportSize({ width, height });
    for (const group of groups) {
      await closePlace(); await layer(group.name); await click('Цела карта'); await settle();
      const label = map().locator('[data-map-label]').first();
      await expect(label).toBeVisible();
      const id = await label.getAttribute('data-map-label'), feature = group.features.find(item => item.id === id);
      await label.locator('rect').click({ position: { x: 8, y: 2 } });
      await expect(note().getByRole('heading', { name: feature.name, exact: true })).toBeVisible();
      await expect(map().getByRole('button', { name: `На картата: ${feature.name}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
      await map().locator(`[data-map-label="${id}"] text`).click();
      await expect(note().getByRole('heading', { name: feature.name, exact: true })).toBeVisible();
    }
    await closePlace(); await click('Цела карта');
    const label = map().locator('[data-map-label]').first(), box = await label.boundingBox();
    const before = await stored();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 40, { steps: 6 }); await page.mouse.up();
    await expect(note()).toHaveCount(0); assert.deepEqual(await stored(), before);
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const group of groups) for (const feature of group.features) await verify(`place-${feature.id}`, async () => {
    await layer(group.name); await searchSelect(feature.id); await expect(note().getByRole('heading', { name: feature.name, exact: true })).toBeVisible();
    await expect(map().getByRole('button', { name: `На картата: ${feature.name}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await inspect(`place-${feature.id}`, ['korab', 'vardar', 'strumica-city'].includes(feature.id));
    const before = await state(), more = page.getByRole('button', { name: 'Дознај повеќе', exact: true }); await more.click();
    await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(more).toBeFocused(); assert.deepEqual(await state(), before);
    await closePlace(); await tapPlace(feature.name); assert.deepEqual((await stored()).found, []);
  });
  await verify('labels-relief-help-dialog-state', async () => {
    await layer('Сè'); await searchSelect('skopje'); await click('Приближи ја картата'); await click('Прикажи 3D релјеф');
    await expect(page.locator('.mk-map-canvas')).toHaveAttribute('data-map-relief', 'false');
    await click('Прикажи имиња'); await expect(page.getByRole('button', { name: 'Прикажи имиња', exact: true })).toHaveAttribute('aria-pressed', 'false');
    const before = await state(), help = page.getByRole('button', { name: 'За картата и изворите', exact: true }); await help.click();
    for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); assert.ok(await page.getByRole('dialog').evaluate(element => element.contains(document.activeElement))); }
    await page.keyboard.press('Escape'); await expect(help).toBeFocused(); assert.deepEqual(await state(), before); await closePlace(); await click('Цела карта');
  });
  await verify('related-geography-jump', async () => {
    await layer('Планини'); await searchSelect('korab'); await click('Дознај повеќе');
    await page.getByRole('dialog').getByRole('button', { name: 'Радика', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0); await expect(note().getByRole('heading', { name: 'Радика', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Сè', exact: true })).toBeChecked(); assert.deepEqual((await stored()).found, []); await closePlace();
  });
  await verify('optional-find-wrong-hint-correct-and-free-return', async () => {
    await click('Пронајди'); await expect(page.getByRole('button', { name: 'Прикажи имиња', exact: true })).toBeDisabled(); await expect(page.locator('[data-map-label]')).toHaveCount(0);
    const target = (await mission().locator('strong').textContent()).replace(/^Пронајди (?:го градот|ја реката|ја планината|ја котлината) /, '').replace(/\.$/, '');
    const wrongButton = await map().getByRole('button').evaluateAll((elements, target) => elements.find(element => element.getAttribute('aria-label') !== `На картата: ${target}`)?.getAttribute('aria-label'), target);
    assert.ok(wrongButton); await page.getByRole('button', { name: wrongButton, exact: true }).focus(); await page.keyboard.press('Enter');
    await expect(mission().getByRole('status')).toContainText('пробај повторно'); assert.deepEqual((await stored()).found, []);
    await click('Насока'); await inspect('find-hint', true); await page.getByRole('button', { name: `На картата: ${target}`, exact: true }).focus(); await page.keyboard.press('Enter');
    await expect(mission().getByRole('status')).toContainText('Точно!'); assert.equal((await stored()).found.length, 1); await inspect('find-correct');
    await click('Нова цел'); await inspect('find-next'); await click('Истражувај'); await layer('Сè'); await expect(map().getByRole('button')).toHaveCount(46);
  });
  await verify('search-case-empty-results-and-dialog-focus', async () => {
    const search = page.getByRole('button', { name: 'Пребарај места', exact: true }); await search.click();
    await page.getByRole('searchbox', { name: 'Пребарај место', exact: true }).fill('КОРАБ'); await expect(page.getByRole('combobox', { name: 'Избери место', exact: true }).locator('option')).toHaveCount(2);
    await page.getByRole('searchbox', { name: 'Пребарај место', exact: true }).fill('непостоечко место'); await expect(page.getByRole('dialog').getByRole('status')).toContainText('Нема места');
    await page.keyboard.press('Escape'); await expect(search).toBeFocused();
  });
  await verify('progress-reload-and-unavailable-storage', async () => {
    const before = await stored(); assert.equal(before.visited.length, 46); await page.reload(); await expect(page.getByRole('button', { name: 'Пребарај места', exact: true })).toBeVisible(); assert.deepEqual(await stored(), before);
    const blocked = await browser.newPage({ viewport: { width: 320, height: 568 } }); watchErrors(blocked); await blocked.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
    await blocked.goto(`${base}/games/macedonia-map/`); await blocked.getByRole('button', { name: 'Пребарај места', exact: true }).click(); await blocked.getByRole('combobox', { name: 'Избери место', exact: true }).selectOption('skopje');
    await expect(blocked.getByRole('heading', { name: 'Скопје', exact: true })).toBeVisible(); await blocked.getByRole('button', { name: 'За картата и изворите', exact: true }).click(); await expect(blocked.getByRole('dialog')).toContainText('Зачувувањето не е достапно'); await blocked.close();
  });
  console.log(JSON.stringify({ places: 46, layoutStates: layouts.length, failures: failures.length, errors, screenshots: output }, null, 2));
  assert.deepEqual(errors, [], 'browser errors'); assert.deepEqual(failures, [], 'map browser failures; inspect failures.json');
} finally { await persist(); await browser.close(); }
