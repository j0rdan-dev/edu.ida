// Start npm run dev first. The checks use locally installed Chrome.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.FLOWER_LAB_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.FLOWER_LAB_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-flower-previews");
const storageKey = "edu-ida-flower-lab-v1";
const ids = ["purpose", "parts", "inside", "insects", "wind", "routes", "observation", "fertilization", "fruit", "seed", "space", "animals", "travel", "conditions", "germination", "cycle"];
const viewports = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "no-preference", hasTouch: true });
  const errors = [], failed = [], layouts = [];
  const watch = target => {
    target.on("pageerror", error => errors.push(error.message));
    target.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    target.on("requestfailed", request => { if (request.url().startsWith(base) && !request.failure()?.errorText.includes("ERR_ABORTED")) failed.push(`${request.failure()?.errorText} ${request.url()}`); });
  };
  watch(page);
  async function activate(scope, name) {
    const radio = scope.getByRole("radio", { name, exact: typeof name === "string" });
    if (await radio.count()) { await radio.first().check(); return; }
    for (const button of await scope.getByRole("button", { name, exact: typeof name === "string" }).all()) {
      if (await button.isVisible()) { await button.click(); return; }
    }
    for (const select of await scope.locator("select:visible").all()) {
      const options = await select.locator("option").evaluateAll(items => items.map(item => ({ value: item.value, label: item.label })));
      const option = options.find(item => typeof name === "string" ? item.label === name : name.test(item.label));
      if (option) { await select.selectOption(option.value); return; }
    }
    assert.fail(`No visible button or select option named ${String(name)}`);
  }
  const click = name => activate(page, name);
  const choice = (group, name) => activate(page.getByRole("radiogroup", { name: group, exact: true }), name);
  const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
  const scene = () => page.locator(".fl-scene-viewport svg");
  const expectScene = async expression => assert.match(await scene().getAttribute("aria-label"), expression);
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
  async function open(id) {
    await page.locator("#fl-topic-select").selectOption(id);
    await page.waitForFunction(id => document.querySelector("#fl-topic-select")?.value === id, id);
    await page.getByRole("heading", { level: 1 }).waitFor();
  }
  async function record() {
    const id = await page.locator("#fl-topic-select").inputValue();
    await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeEnabled();
    await click("Зачувај откритие");
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).completed.includes(id), { key: storageKey, id });
  }
  async function fit(context, { vertical = true } = {}) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const layout = await page.evaluate(() => {
      const root = document.querySelector(".fl-active") || document.querySelector(".fl-game");
      const scene = root.querySelector(".fl-scene-viewport")?.getBoundingClientRect();
      const nav = root.querySelector(".fl-pagination") || [...root.querySelectorAll("nav")].find(element => element.querySelector("button"));
      const pagination = nav?.getBoundingClientRect();
      const feedback = root.querySelector(".fl-feedback>p");
      const controls = [...root.querySelectorAll("button,select,input,a")].filter(element => element.getClientRects().length);
      return {
        width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
        scene: scene ? { top: scene.top, bottom: scene.bottom, height: scene.height } : null,
        pagination: pagination ? { top: pagination.top, bottom: pagination.bottom } : null,
        feedbackTruncated: !!feedback && feedback.scrollHeight > feedback.clientHeight + 1,
        controls: controls.map(element => { const box = element.getBoundingClientRect(); return { name: element.getAttribute("aria-label") || element.textContent, width: box.width, height: box.height, top: box.top, bottom: box.bottom }; }),
      };
    });
    assert.ok(layout.docWidth <= layout.width + 1, `${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.controls.filter(control => control.width < 43.9 || control.height < 43.9), [], `${context}: touch targets smaller than 44px`);
    if (!vertical) return;
    assert.equal(layout.feedbackTruncated, false, `${context}: immediate feedback is clipped`);
    const allowance = layout.width <= 320 || layout.height <= 420 ? 100 : 16;
    layouts.push({ context, overflow: Math.max(0, layout.docHeight - layout.height) });
    assert.ok(layout.docHeight <= layout.height + allowance, `${context}: exceeds ${allowance}px scroll budget ${JSON.stringify(layout)}`);
    assert.ok(layout.scene && layout.scene.height >= 120, `${context}: model missing or too small ${JSON.stringify(layout)}`);
    assert.ok(layout.scene.top <= Math.min(220, layout.height * .36), `${context}: model starts too far down ${JSON.stringify(layout)}`);
    assert.ok(layout.scene.bottom <= layout.height - 40, `${context}: complete model outside first viewport ${JSON.stringify(layout)}`);
    assert.ok(layout.pagination && layout.pagination.bottom <= layout.height + 1, `${context}: navigation requires scrolling ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.controls.filter(control => control.top < -1 || control.bottom > layout.height + allowance + 1), [], `${context}: controls outside vertical budget`);
  }
  // Exercise every labelled mode without depending on whether its control is a select or buttons.
  async function modes(context) {
    const visited = new Set();
    for (let pass = 0; pass < 3; pass++) {
      const selects = await page.locator(".fl-controls select:visible").evaluateAll(elements => elements.map(element => ({
        name: element.getAttribute("aria-label") || [...(element.labels || [])].map(label => label.textContent).join(" ").trim(),
        options: [...element.options].filter(option => !option.disabled).map(option => ({ value: option.value, name: option.label })),
      })));
      let changed = false;
      for (const select of selects) {
        assert.ok(select.name, `${context}: unlabelled activity select`);
        for (const option of select.options) {
          const key = `${select.name}::${option.value}`;
          if (visited.has(key)) continue;
          const control = page.getByRole("combobox", { name: select.name, exact: true });
          if (!await control.isVisible().catch(() => false)) break;
          visited.add(key); changed = true;
          await control.selectOption(option.value);
          await fit(`${context} ${select.name}: ${option.name}`);
        }
      }
      const groups = await page.locator(".fl-controls [role='radiogroup']:visible").evaluateAll(elements => elements
        .filter(element => !element.querySelector("select"))
        .map(element => ({ name: element.getAttribute("aria-label"), buttons: [...element.querySelectorAll("label")].map(label => label.textContent.trim()) })));
      for (const group of groups) {
        assert.ok(group.name, `${context}: unlabelled activity choice group`);
        for (const name of group.buttons) {
          const key = `${group.name}::${name}`;
          if (visited.has(key)) continue;
          const control = page.getByRole("radiogroup", { name: group.name, exact: true }).getByRole("radio", { name, exact: true });
          if (!await control.isVisible().catch(() => false)) break;
          visited.add(key); changed = true;
          await control.check();
          await fit(`${context} ${group.name}: ${name}`);
        }
      }
      if (!changed) break;
    }
  }

  await page.goto(`${base}/games/flower-lab/`);
  await page.getByRole("heading", { level: 1, name: /Цветна лабораторија/ }).waitFor();
  assert.equal(await page.locator(".fl-topic-card").count(), ids.length);
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });
  await page.locator(".fl-topic-card").last().click();
  assert.deepEqual(await page.locator("#fl-topic-select option").evaluateAll(options => options.map(option => option.value)), ids);
  for (const id of [...ids].reverse()) await open(id);
  assert.deepEqual((await saved()).completed, [], "All topics must be open before earning any discoveries");

  // Detailed topic interaction and discovery sequences are kept together below.
  // Each action must change a visible model, rather than only a score.
  await open("purpose");
  await page.waitForFunction(() => Number(document.querySelector("[data-scene-time]")?.getAttribute("data-scene-time")) > .15);
  await click("Пауза на анимациите");
  const paused = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(220);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), paused);
  await click("Продолжи ги анимациите");
  await page.waitForTimeout(160);
  assert.notEqual(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), paused);
  await click("Пауза на анимациите");

  for (const name of ["Јаболкница", "Лале", "Трева", "Соцветие"]) {
    await choice("Кој цвет ќе го разгледаш?", name);
    await expectScene(new RegExp(name));
  }
  await slider("Од пупка до плод", 2); await expectScene(/семиња/); await record();
  await open("parts");
  await page.locator('.fl-scene-viewport [data-flower-part="sepals"] path').first().tap();
  await expect(page.getByRole("radio", { name: "Чашкини ливчиња", exact: true })).toBeChecked();
  for (const name of ["Венечни ливчиња", "Чашкини ливчиња", "Прашник", "Толчник", "Цветна дршка", "Цветна ложа"]) {
    await choice("Делови на цветот", name); await expectScene(new RegExp(name));
  }
  await record();
  await open("inside");
  await page.locator('.fl-scene-viewport [data-flower-part="ovule"]').first().tap();
  await expect(page.getByRole("radio", { name: "Семенов зачеток", exact: true })).toBeChecked();
  for (const name of ["Устенце", "Столпче", "Плодница", "Семенов зачеток", "Прашничка кеса", "Прашнички конец"]) {
    await choice("Внатрешни делови на цветот", name); await expectScene(new RegExp(name));
  }
  await record();
  await page.screenshot({ path: join(output, "flower-anatomy-desktop.png"), fullPage: true });
  await open("insects");
  await click("Земи полен"); await expectScene(/Пренос 35/);
  await click("Посети го другиот цвет"); await expectScene(/Пренос 100/); await record();
  await open("wind");
  await slider("Јачина на ветерот", 0);
  await expect(page.getByRole("slider", { name: "Следи едно поленово зрно", exact: true })).toBeDisabled();
  await expectScene(/јачина 0/);
  await slider("Јачина на ветерот", 75); await slider("Следи едно поленово зрно", 100);
  await expectScene(/Пренос 100.*јачина 75/); await record();
  await open("routes");
  for (const [name, label] of [["Истиот цвет", /Самоопрашување/], ["Друг цвет · ист вид", /Вкрстено опрашување/], ["Друг вид растение", /некомпатибилен/]]) {
    await choice("Пат на поленот", name); await slider("Пренеси полен", 100);
    await expectScene(label);
    assert.equal(await page.locator("[data-pollen-transfer]").getAttribute("data-pollen-transfer"), "100");
  }
  await record();
  await open("observation");
  await click("Набљудувај 1 минута"); await expectScene(/Дневно.*3, 4, 1/);
  await choice("Време за набљудување", "Ноќе"); await click("Набљудувај 1 минута");
  await expectScene(/Ноќно.*1, 1, 4/); await record();
  await open("fertilization");
  for (const value of [1, 2, 3]) await slider("Чекори до оплодување", value);
  await expectScene(/Семенов зачеток → семе/); await record();
  await open("fruit");
  for (const name of ["Домат", "Пиперка", "Грашок"]) {
    await choice("Кој плод ќе порасне?", name); await slider("Созревање на плодот", 3);
    assert.ok(await page.locator("[data-fruit-seed]").count() > 0, `${name}: ripe fruit should reveal seeds`);
  }
  await record();
  await open("seed");
  assert.equal(await page.locator("[data-seed-embryo]").count(), 0);
  await click("Отвори го семето");
  assert.equal(await page.locator("[data-seed-embryo]").count(), 1);
  for (const name of ["Обвивка", "Резервна храна", "Ембрион"]) await choice("Делови на семето", name);
  await expectScene(/ембрион/i); await record();
  await open("space");
  const crowded = await scene().getAttribute("aria-label");
  await choice("Распоред на семињата", "Распространети");
  await expectScene(/6 млади растенија, распространети/);
  assert.notEqual(await scene().getAttribute("aria-label"), crowded); await record();
  await open("animals");
  for (const name of ["Изеден плод", "Кукички", "Закопување"]) {
    await choice("Животински превоз", name); await slider("Патувањето на семето", 3); await expectScene(/чекор 4/);
  }
  await record();
  await open("travel");
  await click("Пушти го семето"); await expectScene(/падобранче на ветер.*семето патува/);
  await choice("Летачка форма", "Крилце"); await expectScene(/крилце на ветер/);
  await choice("Начин на расејување", "Вода"); await click("Пушти го семето"); await expectScene(/кокосов плод на вода.*семето патува/);
  await choice("Начин на расејување", "Мешунка");
  await expect(page.getByRole("button", { name: "Распукни ја мешунката", exact: true })).toBeDisabled();
  await slider("Сушење на зрелата мешунка", 80); await click("Распукни ја мешунката");
  await expectScene(/распукување зрела мешунка.*семето патува/); await record();
  await open("conditions");
  await click("Набљудувај раст");
  assert.equal(await page.locator("[data-growing-root]").count(), 0);
  await click("Соодветна топлина");
  for (let step = 0; step < 3; step++) await click("Набљудувај раст");
  assert.equal(await page.locator("[data-growing-root]").count(), 1);
  await click("Светлина"); await expectScene(/темно/); await record();
  await open("germination");
  await slider("Чекор на ’ртење", 3);
  assert.equal(await page.locator("[data-growing-root]").count(), 1);
  assert.equal(await page.locator("[data-growing-shoot]").count(), 0, "Root should appear before shoot");
  for (const value of [1, 2, 3, 4, 5, 6, 7]) await slider("Чекор на ’ртење", value);
  assert.equal(await page.locator("[data-growing-shoot]").count(), 1); await record();
  await open("cycle");
  for (const value of [1, 2, 3, 4, 5]) await slider("Фаза на животниот циклус", value);
  for (const name of ["Грав · една сезона", "Дрво · повеќе години", "Лале · повеќе години"]) await choice("Животен век на растението", name);
  await click("Крај на сезоната"); await expectScene(/Растението останува живо/);
  await click("Следна пролет"); await expectScene(/Истото растение расте повторно/); await record();
  assert.equal((await saved()).completed.length, ids.length);
  await click("Од почеток");
  await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeDisabled();
  assert.equal((await saved()).completed.length, ids.length, "Reset should preserve earned discoveries");
  await page.reload(); await page.getByRole("button", { name: "Продолжи со истражување", exact: true }).waitFor(); await click("Продолжи со истражување");
  assert.equal(await page.locator("#fl-topic-select").inputValue(), "cycle");
  assert.equal((await saved()).completed.length, ids.length);
  await click("Пауза на анимациите");

  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await click("Картата на градината");
    await fit(`${width}×${height} overview`, { vertical: false });
    await page.locator(".fl-topic-card").first().click();
    for (const id of ids) {
      await open(id);
      await fit(`${width}×${height} ${id}`);
      await modes(`${width}×${height} ${id}`);
    }
    await open("wind"); await slider("Јачина на ветерот", 0); await fit(`${width}×${height} calm pollen`);
    await slider("Јачина на ветерот", 100); await slider("Следи едно поленово зрно", 100); await fit(`${width}×${height} pollen arrival`);
    await open("routes"); await choice("Пат на поленот", "Друг вид растение"); await slider("Пренеси полен", 100); await fit(`${width}×${height} incompatible pollen feedback`);
    await open("observation");
    for (let minute = 0; minute < 12; minute++) await click("Набљудувај 1 минута");
    await fit(`${width}×${height} long observation count`);
    await choice("Време за набљудување", "Ноќе"); await click("Набљудувај 1 минута"); await fit(`${width}×${height} night observation`);
    await open("fruit"); await slider("Созревање на плодот", 3); await fit(`${width}×${height} fruit cutaway`);
    await open("seed"); await click("Отвори го семето"); await choice("Делови на семето", "Ембрион"); await fit(`${width}×${height} seed cutaway`);
    await open("space"); await slider("Број на млади растенија", 9); await choice("Распоред на семињата", "Распространети"); await fit(`${width}×${height} nine dispersed seedlings`);
    await open("animals"); await choice("Животински превоз", "Закопување"); await slider("Патувањето на семето", 3); await fit(`${width}×${height} animal arrival`);
    await open("travel"); await click("Пушти го семето"); await fit(`${width}×${height} released parachute`);
    await choice("Начин на расејување", "Мешунка"); await slider("Сушење на зрелата мешунка", 80); await click("Распукни ја мешунката"); await fit(`${width}×${height} released seeds`);
    await open("conditions"); await click("Набљудувај раст"); await fit(`${width}×${height} blocked germination`);
    await click("Вода"); await click("Набљудувај раст"); await expectScene(/без вода/); await fit(`${width}×${height} without water`);
    await click("Вода"); await click("Кислород"); await click("Набљудувај раст"); await expectScene(/без кислород/); await fit(`${width}×${height} without oxygen`); await click("Кислород");
    await click("Соодветна топлина"); await click("Светлина");
    for (let step = 0; step < 3; step++) await click("Набљудувај раст");
    await fit(`${width}×${height} germinating in darkness with save enabled`);
    await open("cycle"); await choice("Животен век на растението", "Грав · една сезона");
    await click("Крај на сезоната"); await click("Следна пролет"); await fit(`${width}×${height} new annual generation`);
    await choice("Животен век на растението", "Лале · повеќе години"); await click("Крај на сезоната"); await fit(`${width}×${height} dormant perennial`);
    await click("Следна пролет"); await fit(`${width}×${height} perennial next spring`);
    await open("germination");
    const activeSlider = page.getByRole("slider").first();
    if (await activeSlider.count()) {
      const maximum = await activeSlider.getAttribute("max");
      await activeSlider.fill(maximum || "7");
      await fit(`${width}×${height} fully grown seedling`);
    }
    const beforeReading = await saved();
    const opener = page.getByRole("button", { name: "Дознај повеќе", exact: true }).first();
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Што открива моделот?", exact: true });
    await dialog.waitFor();
    const box = await dialog.boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, `${width}: reading dialog outside viewport`);
    await page.keyboard.press("Tab");
    assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true, "Dialog must contain keyboard focus");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await expect(opener).toBeFocused();
    assert.deepEqual(await saved(), beforeReading, "Optional reading must not record completion");
    if (await activeSlider.count()) assert.equal(await activeSlider.inputValue(), await activeSlider.getAttribute("max"));
    await fit(`${width}×${height} after optional reading`);
    await opener.click(); await page.getByRole("button", { name: "Затвори", exact: true }).click(); await expect(opener).toBeFocused();
    await page.screenshot({ path: join(output, `germination-${width}x${height}.png`), fullPage: true });
    if (width === 390) {
      await open("inside");
      await click("Зголеми приказ");
      const enlarged = page.getByRole("region", { name: "Зголемен приказ со лизгање", exact: true });
      await enlarged.waitFor();
      assert.ok(await enlarged.evaluate(element => element.scrollWidth > element.clientWidth), "Enlarged detail should be pannable");
      await enlarged.focus(); await page.keyboard.press("ArrowRight");
      await fit("390 enlarged flower", { vertical: false });
      await click("Намали приказ");
      await page.screenshot({ path: join(output, "flower-inside-mobile.png"), fullPage: true });
    }
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Рачен приказ", exact: true })).toBeDisabled();
  await open("germination");
  const keyboardSlider = page.getByRole("slider").first();
  await keyboardSlider.fill(await keyboardSlider.getAttribute("min") || "0");
  await keyboardSlider.focus();
  const value = Number(await keyboardSlider.inputValue());
  await page.keyboard.press("ArrowRight");
  assert.ok(Number(await keyboardSlider.inputValue()) > value, "Keyboard changes the model in reduced-motion mode");
  const still = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), still);
  const last = await page.locator("#fl-topic-select").inputValue();
  await page.reload();
  await page.getByRole("button", { name: "Продолжи со истражување", exact: true }).waitFor(); await click("Продолжи со истражување");
  assert.equal(await page.locator("#fl-topic-select").inputValue(), last);
  await page.goto(`${base}/games/?grade=5`);
  const catalog = page.getByRole("link", { name: "Играј: Цветна лабораторија", exact: true });
  await catalog.waitFor();
  await expect(catalog.getByText("Завршена", { exact: true })).toBeVisible();

  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(blocked);
  await blocked.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", { value() { throw new Error("Storage unavailable"); } });
    Object.defineProperty(Storage.prototype, "setItem", { value() { throw new Error("Storage unavailable"); } });
  });
  await blocked.goto(`${base}/games/flower-lab/`);
  await blocked.getByRole("button", { name: "Влези во градината", exact: true }).click();
  await blocked.locator("#fl-topic-select").selectOption("cycle");
  assert.equal(await blocked.locator("#fl-topic-select").inputValue(), "cycle");
  await blocked.close();

  assert.deepEqual(errors, [], "Uncaught browser errors");
  assert.deepEqual(failed, [], "Failed local resources");
  console.log(`All ${ids.length} topics completed and their selectable modes passed ${layouts.length} viewport checks. Maximum document overflow: ${Math.max(...layouts.map(item => item.overflow))}px. Free navigation, model feedback, reset, motion, keyboard controls, optional reading, enlargement, storage, resume and catalog completion passed. Screenshots: ${output}`);
} finally { await browser.close(); }
