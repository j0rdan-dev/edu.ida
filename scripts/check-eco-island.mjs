// Start the development server first; this check uses locally installed Chrome.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.ECO_ISLAND_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.ECO_ISLAND_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-eco-previews");
const storageKey = "edu-ida-eco-island-v1";
const otherStorageKey = "edu-ida-flower-lab-v1";
const otherProgress = JSON.stringify({ active: "seed", completed: ["seed"] });
const ids = ["environment", "aquatic", "terrestrial", "competition", "adaptations", "camouflage", "dormancy", "migration", "symbiosis", "predator", "habitat-change", "greenhouse", "waste", "energy", "saving", "air", "runoff", "connections", "food-chains"];
const viewports = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "no-preference", hasTouch: true });
  const errors = [], failed = [], layouts = [];
  function watch(target) {
    target.on("pageerror", error => errors.push(error.message));
    target.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    target.on("requestfailed", request => { if (request.url().startsWith(base) && !request.failure()?.errorText.includes("ERR_ABORTED")) failed.push(`${request.failure()?.errorText} ${request.url()}`); });
  }
  watch(page);
  const click = name => page.getByRole("button", { name, exact: true }).first().click();
  const choice = (group, name) => page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name, exact: true }).check();
  const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
  const scene = () => page.locator(".eco-scene-viewport svg");
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
  async function open(id) {
    await page.locator("#eco-topic-select").selectOption(id);
    await expect(page.locator("#eco-topic-select")).toHaveValue(id);
    await page.getByRole("heading", { level: 1 }).waitFor();
  }
  async function record() {
    const id = await page.locator("#eco-topic-select").inputValue();
    await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeEnabled();
    await click("Зачувај откритие");
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).completed.includes(id), { key: storageKey, id });
  }
  async function fit(context, { vertical = true } = {}) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const layout = await page.evaluate(() => {
      const root = document.querySelector(".eco-active") || document.querySelector(".eco-game");
      const diagram = root.querySelector(".eco-scene-viewport")?.getBoundingClientRect();
      const nav = root.querySelector(".eco-pagination")?.getBoundingClientRect();
      const feedback = root.querySelector(".eco-feedback>p");
      const targets = [...root.querySelectorAll("button,select,input,a")]
        .filter(element => element.getClientRects().length && !element.closest("svg"))
        .map(element => element.type === "radio" ? element.closest("label") || element : element);
      return {
        width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
        scene: diagram ? { top: diagram.top, bottom: diagram.bottom, height: diagram.height } : null,
        pagination: nav ? { top: nav.top, bottom: nav.bottom } : null,
        feedbackClipped: !!feedback && feedback.scrollHeight > feedback.clientHeight + 1,
        sceneTargets: [...root.querySelectorAll(".eco-scene-viewport .eco-touch-area")].map(element => { const box = element.getBoundingClientRect(); return { width: box.width, height: box.height }; }),
        controls: [...new Set(targets)].map(element => { const box = element.getBoundingClientRect(); return { name: element.getAttribute("aria-label") || element.textContent, width: box.width, height: box.height, top: box.top, bottom: box.bottom }; }),
      };
    });
    assert.ok(layout.docWidth <= layout.width + 1, `${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.controls.filter(target => target.width < 43.9 || target.height < 43.9), [], `${context}: touch targets smaller than 44px`);
    assert.deepEqual(layout.sceneTargets.filter(target => target.width < 43.9 || target.height < 43.9), [], `${context}: diagram touch targets smaller than 44px`);
    if (!vertical) return;
    assert.equal(layout.feedbackClipped, false, `${context}: immediate feedback is clipped`);
    const allowance = layout.width <= 320 || layout.height <= 420 ? 100 : 16;
    layouts.push({ context, overflow: Math.max(0, layout.docHeight - layout.height) });
    assert.ok(layout.docHeight <= layout.height + allowance, `${context}: exceeds ${allowance}px scroll budget ${JSON.stringify(layout)}`);
    assert.ok(layout.scene && layout.scene.height >= 120, `${context}: model missing or too small ${JSON.stringify(layout)}`);
    assert.ok(layout.scene.top <= Math.min(220, layout.height * .36), `${context}: model starts too far down ${JSON.stringify(layout)}`);
    assert.ok(layout.scene.bottom <= layout.height - 40, `${context}: complete model outside first viewport ${JSON.stringify(layout)}`);
    assert.ok(layout.pagination && layout.pagination.bottom <= layout.height + 1, `${context}: navigation requires scrolling ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.controls.filter(target => target.top < -1 || target.bottom > layout.height + allowance + 1), [], `${context}: controls outside vertical budget`);
  }
  async function modes(context) {
    const visited = new Set();
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      const groups = await page.locator(".eco-controls [role='radiogroup']").evaluateAll(elements => elements.map(element => ({
        name: element.getAttribute("aria-label"), items: [...element.querySelectorAll("input[type=radio]")].map(input => ({ value: input.value, name: input.closest("label")?.textContent.trim() })),
      })));
      for (const group of groups) {
        assert.ok(group.name, `${context}: unnamed choice group`);
        for (const item of group.items) {
          const key = `${group.name}::${item.value}`;
          if (visited.has(key)) continue;
          const radio = page.getByRole("radiogroup", { name: group.name, exact: true }).getByRole("radio", { name: item.name, exact: true });
          if (!await radio.isVisible().catch(() => false)) break;
          visited.add(key); changed = true;
          await radio.check();
          await expect(radio).toBeChecked();
          await fit(`${context} ${group.name}: ${item.name}`);
          await toggles(`${context} ${group.name}: ${item.name}`);
        }
      }
      if (!changed) break;
    }
  }
  async function toggles(context) {
    const labels = await page.locator(".eco-controls button[aria-pressed]").evaluateAll(elements => elements.map(element => element.getAttribute("aria-label") || element.textContent.replace(/^[✓+]\s*/, "").trim()));
    for (const name of labels) {
      const toggle = page.getByRole("button", { name, exact: true });
      if (!await toggle.isVisible().catch(() => false)) continue;
      for (let state = 0; state < 2; state++) {
        await toggle.click();
        await fit(`${context} ${name}: ${await toggle.getAttribute("aria-pressed")}`);
      }
    }
  }
  async function optionalReading(width, height) {
    const before = await saved();
    const diagram = await scene().getAttribute("aria-label");
    const opener = page.getByRole("button", { name: "Дознај повеќе", exact: true }).first();
    assert.ok((await opener.textContent()).includes("Дознај повеќе"), "Info action must retain its visible text label");
    await opener.click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    const box = await dialog.boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, `${width}: reading dialog outside viewport`);
    await page.keyboard.press("Tab");
    assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true, "Dialog must contain keyboard focus");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await expect(opener).toBeFocused();
    assert.deepEqual(await saved(), before, "Reading must not record completion");
    assert.equal(await scene().getAttribute("aria-label"), diagram, "Reading must preserve experiment state");
    await opener.click();
    await page.getByRole("button", { name: "Затвори", exact: true }).click();
    await expect(opener).toBeFocused();
  }

  await page.goto(`${base}/games/eco-island/`);
  await page.getByRole("heading", { level: 1, name: /Екоостров/ }).waitFor();
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: otherStorageKey, value: otherProgress });
  assert.equal(await page.locator(".eco-topic-card").count(), ids.length);
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });
  await page.locator(".eco-topic-card").last().click();
  assert.deepEqual(await page.locator("#eco-topic-select option").evaluateAll(options => options.map(option => option.value)), ids);
  for (const id of [...ids].reverse()) await open(id);
  assert.deepEqual((await saved()).completed, [], "Every topic must be open before earning a discovery");

  await page.waitForFunction(() => Number(document.querySelector("[data-scene-time]")?.getAttribute("data-scene-time")) > .15);
  await click("Пауза на анимациите");

  await open("environment");
  await scene().getByRole("button", { name: "Избери популација елени", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Популација", exact: true })).toBeChecked();
  for (const name of ["Единка", "Популација", "Заедница", "Екосистем"]) await choice("Од единка до екосистем", name);
  await expect(scene().getByRole("button", { name: "Избери екосистем со вода и почва", exact: true })).toHaveAttribute("aria-pressed", "true");
  await record();
  await open("aquatic");
  await scene().getByRole("button", { name: "Избери водно дно", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Дно", exact: true })).toBeChecked();
  for (const name of ["Море", "Езеро", "Река"]) await choice("Водно живеалиште", name);
  for (const name of ["Крајбрежје", "Отворена вода", "Дно"]) await choice("Зона во водата · допри ја и на сликата", name);
  await record();
  await open("terrestrial");
  await scene().getByRole("button", { name: "Избери полноглавец во вода", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Полноглавец", exact: true })).toBeChecked();
  for (const name of ["Пролет", "Лето", "Зима"]) await choice("Годишно време", name);
  for (const name of ["Јајца", "Полноглавец", "Возрасна жаба"]) await choice("Живот на жабата · допри ја сликата", name);
  await record();
  await open("competition");
  await slider("Број гасеници", 6); await slider("Достапни листови", 4);
  await expect(page.locator(".eco-feedback>p")).toContainText("посилна");
  await slider("Достапни листови", 24);
  await expect(page.locator(".eco-feedback>p")).toContainText("послаба"); await record();
  await open("adaptations");
  await scene().getByRole("button", { name: "Избери жирафа", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Жирафа", exact: true })).toBeChecked();
  for (const name of ["Кактус", "Жирафа", "Пеперутка"]) {
    await choice("Истражи приспособување", name); await click("Откриј ја особината");
    await expect(page.getByRole("button", { name: "Откриј ја особината", exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await record();
  await open("camouflage");
  await scene().getByRole("button", { name: "Допри го зајакот за споредба на крзното", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Бело", exact: true })).toBeChecked();
  for (const season of ["Летна ливада", "Зимски снег"]) {
    await choice("Подлога", season);
    for (const coat of ["Кафеаво", "Бело"]) await choice("Спореди сезонско крзно", coat);
  }
  await expect(page.locator(".eco-feedback>p")).toContainText("помалку се истакнува"); await record();
  await open("dormancy");
  for (const [animal, harsh] of [["Еж · зимски сон", "Студ и недостиг од храна"], ["Полжав · летен сон", "Жештина и суша"]]) {
    await choice("Кој начин на мирување?", animal);
    const toggle = page.getByRole("button", { name: harsh, exact: true });
    if (await toggle.getAttribute("aria-pressed") === "true") await toggle.click();
    await toggle.click();
  }
  await expect(page.locator(".eco-feedback>p")).toContainText("естивира"); await record();
  await open("migration");
  for (const name of ["Есен · кон југ", "Пролет · кон север"]) { await choice("Сезонско патување", name); await slider("Следи ја преселбата", 100); }
  await expect(page.locator(".eco-feedback>p")).toContainText("гнездат"); await record();
  await open("symbiosis");
  await scene().getByRole("button", { name: "Пример: крлеж и домаќин", exact: true }).tap();
  await expect(page.getByRole("radio", { name: "Крлеж + елен", exact: true })).toBeChecked();
  for (const name of ["Пчела + цвет", "Мравки + дрво", "Крлеж + елен"]) { await choice("Однос меѓу два вида", name); await slider("Следи го односот", 100); }
  await expect(page.locator(".eco-feedback>p")).toContainText("паразитизам"); await record();
  await open("predator");
  await slider("Следи ја потерата", 100); await click("Додај засолниште од грмушки"); await slider("Следи ја потерата", 100);
  await expect(page.locator(".eco-feedback>p")).toContainText("избегне"); await record();
  await open("habitat-change");
  await choice("Што се случува со шумата?", "Сеча"); await slider("Исечени дрвја во моделот", 8);
  await expect(page.locator(".eco-feedback>p")).toContainText("без дом");
  await choice("Што се случува со шумата?", "Обновување"); await choice("Време за обновување", "По многу години");
  await expect(page.locator(".eco-feedback>p")).toContainText("долг процес"); await record();
  await open("greenhouse");
  for (const name of ["Сонце", "Земја", "Гасови"]) await choice("Следи ја енергијата", name);
  await slider("Количество стакленички гасови", 0); await slider("Количество стакленички гасови", 100);
  await expect(page.locator(".eco-feedback>p")).toContainText("Дел заминува во вселената"); await record();
  await open("waste");
  await click("Додај во табелата"); await click("Додај во табелата");
  await choice("Што ќе изброиш?", "Тегла"); await click("Додај во табелата");
  await click("Употреби го предметот повторно"); await click("Запиши повторна употреба");
  await expect(page.locator(".eco-feedback>p")).toContainText("не влегува во денешниот отпад"); await record();
  await open("energy");
  await click("Поволни услови"); await expect(page.getByRole("button", { name: "Користи енергија", exact: true })).toBeDisabled();
  await click("Поволни услови"); await click("Користи енергија");
  await choice("Извор на енергија", "Јаглен");
  for (let use = 0; use < 5; use++) await click("Користи енергија");
  await expect(page.getByRole("button", { name: "Користи енергија", exact: true })).toBeDisabled();
  await expect(page.locator(".eco-feedback>p")).toContainText("не се обновува за неколку години"); await record();
  await open("saving");
  for (const name of ["Поправи ја чешмата", "Пократко туширање", "Собирај дождовница"]) await click(name);
  await choice("Кој ресурс ќе го чуваш?", "Енергија");
  for (const name of ["Исклучи непотребно светло", "Ефикасна светилка", "Пешачи или вози велосипед"]) await click(name);
  await expect(page.locator(".eco-feedback>p")).toContainText("намали непотребното трошење"); await record();
  await open("air");
  await choice("Извор на загадување", "Фабрика"); await choice("Кого го следиш?", "Растенија");
  await click("Почиста технологија"); await expect(page.locator(".eco-feedback>p")).toContainText("и луѓето и растенијата"); await record();
  await open("runoff");
  for (let step = 0; step < 3; step++) await click("Следи го патот");
  await expect(page.locator(".eco-feedback>p")).toContainText("во храната на животните");
  await click("Спречи нов отпад"); await expect(page.locator(".eco-feedback>p")).toContainText("Постојното загадување бара чистење и време");
  for (let step = 0; step < 3; step++) await click("Чистење и време");
  await expect(page.locator(".eco-feedback>p")).toContainText("постепено да се обновува"); await record();
  await open("connections");
  for (const name of ["Засолниште", "Опрашување", "Разградување", "Соработка"]) await choice("Врски во градината", name);
  await expect(page.locator(".eco-feedback>p")).toContainText("мравки од ист вид"); await record();
  await open("food-chains");
  for (const [name, organisms] of [["Во градината", ["Спанаќ", "Гасеница", "Птица"]], ["На ливадата", ["Трева", "Овца"]], ["На полето", ["Жито", "Глушец", "Був"]]]) {
    await choice("Кој синџир ќе го составиш?", name);
    for (const [index, organism] of organisms.entries()) { await choice("Избери место", ["Прво", "Второ", "Трето"][index]); await choice("Избери организам", organism); }
    await expect(page.locator(".eco-feedback>p")).toContainText("кон организмот што ја јаде");
  }
  await record();
  assert.equal((await saved()).completed.length, ids.length);
  await click("Од почеток");
  await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeDisabled();
  assert.equal((await saved()).completed.length, ids.length, "Reset must preserve earned discoveries");
  const paused = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), paused);
  await click("Продолжи ги анимациите");
  await page.waitForTimeout(180);
  assert.notEqual(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), paused);
  await click("Пауза на анимациите");

  // Exercise all topic choices and the causal extremes of each slider after
  // verifying meaningful scientific outcomes and discoveries above.
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await click("Картата на островот");
    await fit(`${width}×${height} overview`, { vertical: false });
    await page.locator(".eco-topic-card").first().click();
    for (const id of ids) {
      await open(id);
      await fit(`${width}×${height} ${id}`);
      await modes(`${width}×${height} ${id}`);
      await toggles(`${width}×${height} ${id}`);
      const sliders = await page.locator(".eco-controls input[type='range']").evaluateAll(elements => elements.map(element => ({ name: element.getAttribute("aria-label"), min: element.min || "0", max: element.max || "100" })));
      for (const range of sliders) {
        assert.ok(range.name, `${id}: range needs a stable accessible name`);
        for (const value of [range.min, range.max]) {
          const target = page.getByRole("slider", { name: range.name, exact: true });
          if (!await target.isEnabled().catch(() => false)) break;
          await target.fill(value);
          await expect(target).toHaveValue(value);
          await fit(`${width}×${height} ${id} ${range.name}: ${value}`);
        }
      }
      if (["environment", "camouflage", "greenhouse", "waste", "food-chains"].includes(id)) {
        await page.screenshot({ path: join(output, `${id}-${width}x${height}.png`), fullPage: true });
      }
    }
    await optionalReading(width, height);
    await fit(`${width}×${height} after optional reading`);
    if (width === 390) {
      await click("Зголеми приказ");
      const enlarged = page.getByRole("region", { name: "Зголемен приказ со лизгање", exact: true });
      await enlarged.waitFor();
      assert.ok(await enlarged.evaluate(element => element.scrollWidth > element.clientWidth), "Enlarged model should support panning");
      await enlarged.focus(); await page.keyboard.press("ArrowRight");
      await click("Намали приказ");
      await expect(page.getByRole("button", { name: "Зголеми приказ", exact: true })).toBeFocused();
    }
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Рачен приказ", exact: true })).toBeDisabled();
  const still = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), still);
  const keyboardRadio = page.locator(".eco-controls input[type=radio]").first();
  if (await keyboardRadio.count()) {
    await keyboardRadio.focus();
    await page.keyboard.press("ArrowRight");
    const focus = page.locator(".eco-controls input[type=radio]:focus");
    await expect(focus).toBeChecked();
  }
  const last = await page.locator("#eco-topic-select").inputValue();
  await page.reload();
  await page.getByRole("button", { name: "Продолжи со истражување", exact: true }).waitFor();
  await click("Продолжи со истражување");
  assert.equal(await page.locator("#eco-topic-select").inputValue(), last);
  assert.equal((await saved()).completed.length, ids.length);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), otherStorageKey), otherProgress, "Another game's discoveries must remain unchanged");
  await page.goto(`${base}/games/?grade=5`);
  const catalog = page.getByRole("link", { name: "Играј: Екоостров", exact: true });
  await catalog.waitFor();
  await expect(catalog.getByText("Завршена", { exact: true })).toBeVisible();

  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(blocked);
  await blocked.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", { value() { throw new Error("Storage unavailable"); } });
    Object.defineProperty(Storage.prototype, "setItem", { value() { throw new Error("Storage unavailable"); } });
  });
  await blocked.goto(`${base}/games/eco-island/`);
  await blocked.getByRole("button", { name: "Истражи го островот", exact: true }).click();
  await blocked.locator("#eco-topic-select").selectOption("food-chains");
  await expect(blocked.locator("#eco-topic-select")).toHaveValue("food-chains");
  await blocked.close();
  assert.deepEqual(errors, [], "Uncaught browser errors");
  assert.deepEqual(failed, [], "Failed local resources");
  console.log(`All ${ids.length} freely accessible topics completed and their radio modes passed ${layouts.length} viewport checks. Maximum document overflow: ${Math.max(...layouts.map(item => item.overflow))}px. Diagram taps, motion, keyboard choices, reading dialogs, enlargement, independent storage, resume and catalog completion passed. Screenshots: ${output}`);
} finally { await browser.close(); }
