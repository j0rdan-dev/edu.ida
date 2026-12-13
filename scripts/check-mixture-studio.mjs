// Start the development server first; this check uses locally installed Chrome.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.MIXTURE_STUDIO_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.MIXTURE_STUDIO_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-mixture-previews");
const storageKey = "edu-ida-mixture-studio-v1";
const otherStorageKey = "edu-ida-flower-lab-v1";
const otherProgress = JSON.stringify({ active: "seed", completed: ["seed"] });
const ids = ["matter", "components", "proportions", "mixture-types", "dissolving", "solubility", "saturation", "temperature", "supersaturation", "rate-stirring", "rate-temperature", "rate-size", "sieving", "decantation", "filtration", "sand-filter", "crystallization", "magnet", "separation-lab"];
const viewports = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "no-preference", hasTouch: true });
  const errors = [], failed = [], layouts = [], textOverflow = new Map();
  function watch(target) {
    target.on("pageerror", error => errors.push(error.message));
    target.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    target.on("requestfailed", request => { if (request.url().startsWith(base) && !request.failure()?.errorText.includes("ERR_ABORTED")) failed.push(`${request.failure()?.errorText} ${request.url()}`); });
  }
  watch(page);
  const click = name => page.getByRole("button", { name, exact: true }).first().click();
  const choice = (group, name) => page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name, exact: true }).check();
  const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
  const scene = () => page.locator(".mix-scene-viewport svg");
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
  const experiment = () => page.locator(".mix-controls").evaluate(root => ({
    inputs: [...root.querySelectorAll("input,select")].map(input => ({ label: input.getAttribute("aria-label") || input.name, value: input.value, checked: input.checked })),
    toggles: [...root.querySelectorAll("button[aria-pressed]")].map(button => ({ label: button.textContent.trim(), pressed: button.getAttribute("aria-pressed") })),
    feedback: root.querySelector(".mix-feedback>p")?.textContent,
  }));
  async function open(id) {
    await page.locator("#mix-topic-select").selectOption(id);
    await expect(page.locator("#mix-topic-select")).toHaveValue(id);
    await page.getByRole("heading", { level: 1 }).waitFor();
  }
  async function record() {
    const id = await page.locator("#mix-topic-select").inputValue();
    await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeEnabled();
    await click("Зачувај откритие");
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).completed.includes(id), { key: storageKey, id });
  }
  async function completeSolutions() {
    await open("matter");
    const air = scene().getByRole("button", { name: "Избери воздух", exact: true });
    await air.tap(); await expect(page.getByRole("radio", { name: "Воздух", exact: true })).toBeChecked();
    await expect(air).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".mix-feedback>p")).toContainText("балонот");
    await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeDisabled();
    await choice("Испитај пример · допри го и на сликата", "Вода");
    await expect(air).toHaveAttribute("aria-pressed", "false");
    await expect(scene().getByRole("button", { name: "Избери вода", exact: true })).toHaveAttribute("aria-pressed", "true");
    for (const name of ["Камен", "Вода", "Воздух", "Светлина"]) await choice("Испитај пример · допри го и на сликата", name);
    await expect(page.locator(".mix-feedback>p")).toContainText("енергија"); await record();
    await open("components");
    await slider("Број состојки", 2);
    for (const name of ["Ориз + сол", "Вода + оцет", "Азот + кислород", "Вода + гас"]) await choice("Состојби на состојките", name);
    await expect(page.locator(".mix-feedback>p")).toContainText("компонента"); await record();
    await open("proportions");
    await scene().getByRole("button", { name: "Додај дел ориз", exact: true }).tap();
    await expect(page.getByRole("slider", { name: "Делови ориз", exact: true })).toHaveValue("4");
    await slider("Делови грав", 5); await expect(page.locator(".mix-feedback>p")).toContainText("повеќе грав"); await record();
    await open("mixture-types");
    await scene().getByRole("button", { name: "Избери Млеко", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Млеко", exact: true })).toBeChecked();
    await click("Поглед одблиску");
    for (const name of ["Сол + вода", "Масло + вода", "Гранит", "Млеко", "Месинг", "Воздух"]) await choice("Смеса за набљудување", name);
    await expect(page.locator(".mix-feedback>p")).toContainText("хомогена"); await record();
    await open("dissolving");
    await scene().getByRole("button", { name: "Избери шеќер", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Шеќер", exact: true })).toBeChecked();
    await slider("Растворање", 100);
    for (const name of ["Растворувач", "Шеќер", "Раствор"]) await choice("Допри или избери поим", name);
    await expect(scene().getByRole("button", { name: "Избери раствор", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".mix-feedback>p")).toContainText("не е топење"); await record();
    await open("solubility");
    await scene().getByRole("button", { name: "Избери Масло", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Масло", exact: true })).toBeChecked();
    await slider("Мешање и чекање", 100); await expect(page.locator(".mix-feedback>p")).toContainText("одвојува слој");
    for (const name of ["Сол", "Шеќер", "Креда", "Масло", "Оцет"]) { await choice("Што ќе додадеш во водата?", name); await slider("Мешање и чекање", 100); }
    await record();
    await open("saturation");
    await slider("Додаден шеќер · моделни делови", 6); await expect(page.locator(".mix-feedback>p")).toContainText("заситен и може да биде бистар");
    await slider("Додаден шеќер · моделни делови", 8); await expect(page.locator(".mix-feedback>p")).toContainText("не ја прави презаситена"); await record();
    await open("temperature");
    await scene().getByRole("button", { name: "Избери топла вода", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Топла", exact: true })).toBeChecked();
    for (const name of ["Ладна", "Собна", "Топла"]) await choice("Температура · спореди краен капацитет", name);
    await expect(page.locator(".mix-feedback>p")).toContainText("не е правило за секоја супстанца"); await record();
    await open("supersaturation");
    for (const name of ["Подготви", "Загреј", "Излади", "Семенце"]) await choice("Фази на контролираниот модел", name);
    await expect(page.locator(".mix-feedback>p")).toContainText("Водата не испари"); await record();
    for (const [id, group, names] of [["rate-stirring", "Мешање во десниот сад", ["Без мешање", "Бавно мешање", "Брзо мешање"]], ["rate-temperature", "Температура во десниот сад", ["Ладна", "Млака", "Топла"]], ["rate-size", "Шеќер во десниот сад", ["Коцка", "Зрна", "Прав"]]]) {
      await open(id); await slider("Време во моделот · чекори", 5);
      for (const name of names) await choice(group, name);
      await expect(page.locator(".mix-feedback>p")).toContainText("Десно е растворено");
      await slider("Време во моделот · чекори", 10);
      await expect(page.locator(".mix-feedback>p")).toContainText("истото количество шеќер"); await record();
    }
  }
  async function completeEveryTopic() {
    await completeSolutions();
    await open("sieving");
    await scene().getByRole("button", { name: "Избери отвор 1", exact: true }).tap();
    await expect(page.getByRole("slider", { name: "Големина на отворите", exact: true })).toHaveValue("1");
    await slider("Просејување", 100);
    await slider("Големина на отворите", 3); await slider("Просејување", 100);
    await record();
    await open("decantation");
    await slider("Внимателно одлевање", 100);
    await expect(page.locator(".mix-feedback>p")).not.toBeEmpty();
    await scene().getByRole("button", { name: "Остави песокот да се исталожи", exact: true }).tap();
    await expect(page.getByRole("slider", { name: "Таложење", exact: true })).toHaveValue("100");
    await slider("Внимателно одлевање", 75);
    await expect(page.locator(".mix-feedback>p")).toContainText("малку вода");
    await record();
    await open("filtration");
    await scene().getByRole("button", { name: "Избери филтрат", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Филтрат", exact: true })).toBeChecked();
    await choice("Делови на филтрирањето", "Хартија");
    await expect(scene().getByRole("button", { name: "Избери филтерна хартија", exact: true })).toHaveAttribute("aria-pressed", "true");
    for (const sample of ["Песок", "Сол", "Песок + сол"]) {
      await choice("Смеса за филтрирање", sample); await slider("Протекување", 100);
      for (const part of ["Хартија", "Остаток", "Филтрат"]) await choice("Делови на филтрирањето", part);
    }
    await expect(page.locator(".mix-feedback>p")).toContainText("растворената сол поминала");
    await record();
    await open("sand-filter");
    await slider("Протекување низ слоевите", 100); await click("Фин песочен слој");
    await slider("Протекување низ слоевите", 100); await click("Провери скриено");
    await expect(page.locator(".mix-feedback>p")).toContainText("не се пие");
    await expect(page.locator(".mix-feedback>p")).toContainText("микроорганизми");
    await record();
    await open("crystallization");
    await slider("Преостаната вода", 50); await slider("Преостаната вода", 0);
    await expect(page.locator(".mix-feedback>p")).toContainText("8 модел-делови сол останаа");
    await record();
    await open("magnet");
    await expect(page.getByRole("button", { name: "Однеси го железото", exact: true })).toBeDisabled();
    await scene().getByRole("button", { name: "Приближи го магнетот", exact: true }).tap();
    await expect(page.getByRole("slider", { name: "Приближи го магнетот", exact: true })).toHaveValue("100");
    await click("Однеси го железото");
    await record();
    await open("separation-lab");
    await scene().getByRole("button", { name: "Избери постапка магнет", exact: true }).tap();
    await expect(page.getByRole("radio", { name: "Магнет", exact: true })).toBeChecked();
    await choice("Постапка", "Вода");
    await expect(scene().getByRole("button", { name: "Избери постапка вода", exact: true })).toHaveAttribute("aria-pressed", "true");
    for (const [recipe, steps] of [["Сол + песок", ["Вода", "Филтер", "Испарување"]], ["Железо + шеќер", ["Магнет", "Вода", "Филтер", "Испарување"]], ["Грав + вода", ["Сито"]]]) {
      await choice("Смеса за раздвојување", recipe);
      // The wrong tool gives useful feedback and keeps the mixture intact.
      await choice("Постапка", "Одлевање"); await click("Примени постапка");
      for (const method of steps) { await choice("Постапка", method); await click("Примени постапка"); }
      await expect(page.locator(".mix-feedback>p")).not.toBeEmpty();
    }
    await record();
  }
  async function fit(context, { vertical = true } = {}) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const layout = await page.evaluate(() => {
      const root = document.querySelector(".mix-active") || document.querySelector(".mix-game");
      const diagram = root.querySelector(".mix-scene-viewport")?.getBoundingClientRect();
      const nav = root.querySelector(".mix-pagination")?.getBoundingClientRect();
      const feedback = root.querySelector(".mix-feedback>p");
      const targets = [...root.querySelectorAll("button,select,input,a")]
        .filter(element => element.getClientRects().length && !element.closest("svg"))
        .map(element => element.type === "radio" ? element.closest("label") || element : element);
      return {
        width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
        scene: diagram ? { top: diagram.top, bottom: diagram.bottom, height: diagram.height } : null,
        pagination: nav ? { top: nav.top, bottom: nav.bottom } : null,
        feedbackClipped: !!feedback && feedback.scrollHeight > feedback.clientHeight + 1,
        textOverflow: [...root.querySelectorAll(".mix-scene-viewport svg text")].map(text => {
          const box = text.getBBox(); return { text: text.textContent, x: box.x, y: box.y, width: box.width, height: box.height };
        }).filter(box => box.x < -.5 || box.y < -.5 || box.x + box.width > 800.5 || box.y + box.height > 450.5),
        swipeRows: [...root.querySelectorAll(".mix-choices")].filter(row => row.scrollWidth > row.clientWidth + 1).map(row => {
          const bounds = row.getBoundingClientRect(), selected = row.querySelector("input:checked")?.closest("label")?.getBoundingClientRect();
          const cue = row.closest(".mix-choice-wrap")?.querySelector(".mix-swipe");
          return { group: row.getAttribute("aria-label"), cueVisible: !!cue?.getClientRects().length, selectedVisible: !!selected && selected.left >= bounds.left - 1 && selected.right <= bounds.right + 1, row: [bounds.left, bounds.right], selected: selected ? [selected.left, selected.right] : null, scrollLeft: row.scrollLeft };
        }),
        sceneTargets: [...root.querySelectorAll(".mix-scene-viewport .mix-touch-area")].map(element => { const box = element.getBoundingClientRect(); return { width: box.width, height: box.height }; }),
        controls: [...new Set(targets)].map(element => { const box = element.getBoundingClientRect(); return { name: element.getAttribute("aria-label") || element.textContent, width: box.width, height: box.height, top: box.top, bottom: box.bottom }; }),
      };
    });
    for (const box of layout.textOverflow) textOverflow.set(JSON.stringify(box), { context, ...box });
    assert.ok(layout.docWidth <= layout.width + 1, `${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.controls.filter(target => target.width < 43.9 || target.height < 43.9), [], `${context}: touch targets smaller than 44px`);
    assert.deepEqual(layout.sceneTargets.filter(target => target.width < 43.9 || target.height < 43.9), [], `${context}: diagram touch targets smaller than 44px`);
    assert.deepEqual(layout.swipeRows.filter(row => !row.cueVisible || !row.selectedVisible), [], `${context}: swipe choices need a visible cue and selected option`);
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
      const groups = await page.locator(".mix-controls [role='radiogroup']").evaluateAll(elements => elements.map(element => ({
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
    const labels = await page.locator(".mix-controls button[aria-pressed]").evaluateAll(elements => elements.map(element => element.getAttribute("aria-label") || element.textContent.replace(/^[✓+]\s*/, "").trim()));
    for (const name of labels) {
      const toggle = page.getByRole("button", { name, exact: true });
      if (!await toggle.isVisible().catch(() => false)) continue;
      for (let state = 0; state < 2; state++) {
        await toggle.click();
        await fit(`${context} ${name}: ${await toggle.getAttribute("aria-pressed")}`);
      }
    }
  }
  async function criticalStates(context, id) {
    if (id === "solubility") {
      for (const name of ["Сол", "Шеќер", "Креда", "Масло", "Оцет"]) {
        await choice("Што ќе додадеш во водата?", name); await slider("Мешање и чекање", 100);
        await fit(`${context} finished ${name}`);
      }
    }
    if (id === "saturation") for (const value of [6, 12]) {
      await slider("Додаден шеќер · моделни делови", value); await fit(`${context} capacity ${value}`);
    }
    if (id.startsWith("rate-")) {
      const group = page.locator(".mix-controls [role='radiogroup']").first();
      const names = await group.getByRole("radio").evaluateAll(inputs => inputs.map(input => input.closest("label").textContent.trim()));
      for (const name of names) {
        await group.getByRole("radio", { name, exact: true }).check();
        await slider("Време во моделот · чекори", 5); await fit(`${context} intermediate ${name}`);
        await slider("Време во моделот · чекори", 10); await fit(`${context} final ${name}`);
      }
    }
    if (id === "decantation") {
      await slider("Таложење", 0); await slider("Внимателно одлевање", 100); await fit(`${context} cloudy pouring`);
      await slider("Таложење", 100); await slider("Внимателно одлевање", 75); await fit(`${context} careful pouring`);
      await slider("Внимателно одлевање", 100); await fit(`${context} disturbed sediment`);
    }
    if (id === "filtration") {
      for (const name of ["Песок", "Сол", "Песок + сол"]) {
        await choice("Смеса за филтрирање", name); await slider("Протекување", 100);
        for (const part of ["Хартија", "Остаток", "Филтрат"]) {
          await choice("Делови на филтрирањето", part); await fit(`${context} finished ${name}: ${part}`);
        }
      }
    }
    if (id === "sand-filter") {
      for (let fine = 0; fine < 2; fine++) {
        await click("Фин песочен слој"); await slider("Протекување низ слоевите", 100);
        for (let hidden = 0; hidden < 2; hidden++) { await click("Провери скриено"); await fit(`${context} fine ${fine}, hidden ${hidden}`); }
      }
    }
    if (id === "separation-lab") {
      for (const [recipe, wrong, steps] of [["Сол + песок", "Одлевање", ["Вода", "Филтер", "Испарување"]], ["Железо + шеќер", "Вода", ["Магнет", "Вода", "Филтер", "Испарување"]], ["Грав + вода", "Одлевање", ["Сито"]]]) {
        await choice("Смеса за раздвојување", recipe);
        await choice("Постапка", wrong); await click("Примени постапка"); await fit(`${context} ${recipe}: wrong ${wrong}`);
        for (const method of steps) {
          await choice("Постапка", method); await click("Примени постапка"); await fit(`${context} ${recipe}: ${method}`);
        }
        await click("Примени постапка"); await fit(`${context} ${recipe}: complete`);
      }
    }
  }
  async function diagramChoice(context, id) {
    const pairs = {
      matter: ["Избери светлина", "Светлина"],
      "mixture-types": ["Избери Воздух", "Воздух"],
      solubility: ["Избери Оцет", "Оцет"],
      supersaturation: ["Фаза Додај семенце", "Семенце"],
      "separation-lab": ["Избери постапка магнет", "Магнет"],
    };
    const pair = pairs[id]; if (!pair) return;
    const hotspot = scene().getByRole("button", { name: pair[0], exact: true });
    await hotspot.tap(); await expect(hotspot).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".mix-controls").getByRole("radio", { name: pair[1], exact: true })).toBeChecked();
    await fit(`${context} diagram selected ${pair[1]}`);
  }
  async function optionalReading(width, height) {
    const before = await saved();
    const beforeExperiment = await experiment();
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
    assert.deepEqual(await experiment(), beforeExperiment, "Reading must preserve controls and immediate feedback");
    assert.equal(await scene().getAttribute("aria-label"), diagram, "Reading must preserve experiment state");
    await opener.click();
    await page.getByRole("button", { name: "Затвори", exact: true }).click();
    await expect(opener).toBeFocused();
  }

  await page.goto(`${base}/games/mixture-studio/`);
  await page.getByRole("heading", { level: 1, name: /Мешалница/ }).waitFor();
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: otherStorageKey, value: otherProgress });
  assert.equal(await page.locator(".mix-topic-card").count(), ids.length);
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });
  await page.locator(".mix-topic-card").last().click();
  assert.deepEqual(await page.locator("#mix-topic-select option").evaluateAll(options => options.map(option => option.value)), ids);
  for (const id of [...ids].reverse()) await open(id);
  assert.deepEqual((await saved()).completed, [], "Every topic must be open before earning a discovery");

  await page.waitForFunction(() => Number(document.querySelector("[data-scene-time]")?.getAttribute("data-scene-time")) > .15);
  await click("Пауза на анимациите");

  await completeEveryTopic();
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
    await click("Картата на работилницата");
    await fit(`${width}×${height} overview`, { vertical: false });
    await page.locator(".mix-topic-card").first().click();
    for (const id of ids) {
      await open(id);
      await fit(`${width}×${height} ${id}`);
      await modes(`${width}×${height} ${id}`);
      await toggles(`${width}×${height} ${id}`);
      const sliders = await page.locator(".mix-controls input[type='range']").evaluateAll(elements => elements.map(element => ({ name: element.getAttribute("aria-label"), min: element.min || "0", max: element.max || "100" })));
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
      await criticalStates(`${width}×${height} ${id}`, id);
      await diagramChoice(`${width}×${height} ${id}`, id);
      await page.screenshot({ path: join(output, `${id}-${width}x${height}.png`), fullPage: true });
    }
    await optionalReading(width, height);
    await fit(`${width}×${height} after optional reading`);
    if (width === 390) {
      const beforeEnlargement = await experiment(), beforeEnlargedProgress = await saved();
      await click("Зголеми приказ");
      const enlarged = page.getByRole("region", { name: "Зголемен приказ со лизгање", exact: true });
      await enlarged.waitFor();
      assert.ok(await enlarged.evaluate(element => element.scrollWidth > element.clientWidth), "Enlarged model should support panning");
      await enlarged.focus(); await page.keyboard.press("ArrowRight");
      await click("Намали приказ");
      await expect(page.getByRole("button", { name: "Зголеми приказ", exact: true })).toBeFocused();
      assert.deepEqual(await experiment(), beforeEnlargement, "Enlargement must preserve the experiment");
      assert.deepEqual(await saved(), beforeEnlargedProgress, "Enlargement must preserve discoveries");
    }
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Рачен приказ", exact: true })).toBeDisabled();
  const still = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), still);
  const keyboardRadio = page.locator(".mix-controls input[type=radio]").first();
  if (await keyboardRadio.count()) {
    await keyboardRadio.focus();
    await page.keyboard.press("ArrowRight");
    const focus = page.locator(".mix-controls input[type=radio]:focus");
    await expect(focus).toBeChecked();
    assert.ok(await focus.evaluate(input => parseFloat(getComputedStyle(input.closest("label")).outlineWidth) >= 2), "Keyboard choices need a visible focus outline");
  }
  const last = await page.locator("#mix-topic-select").inputValue();
  await page.reload();
  await page.getByRole("button", { name: "Продолжи со истражување", exact: true }).waitFor();
  await click("Продолжи со истражување");
  assert.equal(await page.locator("#mix-topic-select").inputValue(), last);
  assert.equal((await saved()).completed.length, ids.length);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), otherStorageKey), otherProgress, "Another game's discoveries must remain unchanged");
  await page.goto(`${base}/games/?grade=5`);
  const catalog = page.getByRole("link", { name: "Играј: Мешалница", exact: true });
  await catalog.waitFor();
  await expect(catalog.getByText("Завршена", { exact: true })).toBeVisible();

  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(blocked);
  await blocked.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", { value() { throw new Error("Storage unavailable"); } });
    Object.defineProperty(Storage.prototype, "setItem", { value() { throw new Error("Storage unavailable"); } });
  });
  await blocked.goto(`${base}/games/mixture-studio/`);
  await blocked.getByRole("button", { name: "Отвори ја мешалницата", exact: true }).click();
  await blocked.locator("#mix-topic-select").selectOption("separation-lab");
  await expect(blocked.locator("#mix-topic-select")).toHaveValue("separation-lab");
  await blocked.close();
  assert.deepEqual(errors, [], "Uncaught browser errors");
  assert.deepEqual(failed, [], "Failed local resources");
  assert.deepEqual([...textOverflow.values()], [], "Diagram text outside the SVG viewBox");
  console.log(`All ${ids.length} freely accessible topics completed and their radio modes passed ${layouts.length} viewport checks. Maximum document overflow: ${Math.max(...layouts.map(item => item.overflow))}px. Diagram taps, motion, keyboard choices, reading dialogs, enlargement, independent storage, resume and catalog completion passed. Screenshots: ${output}`);
} finally { await browser.close(); }
