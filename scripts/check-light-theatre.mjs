// Start the development server first; this check uses locally installed Chrome.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { writeFileSync } from "node:fs";

const base = process.env.LIGHT_THEATRE_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.LIGHT_THEATRE_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-light-previews");
const storageKey = "edu-ida-light-theatre-v1";
const otherStorageKey = "edu-ida-flower-lab-v1";
const otherProgress = JSON.stringify({ active: "seed", completed: ["seed"] });
const ids = ["sources", "seeing", "straight-rays", "prism", "rainbow", "surfaces", "object-colors", "reflection-law", "mirror-image", "mirror-message", "mirror-pair", "periscope", "mirror-uses", "shadows", "shadow-puppets", "transmission", "shadow-screen", "shadow-source", "shadow-sharpness", "illuminance", "source-comparison", "dark-adaptation"];
const viewports = [[320, 568], [390, 844], [768, 1024], [844, 390], [1366, 768]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "no-preference", hasTouch: true });
  const errors = [], failed = [], layouts = [], textOverflow = new Map(), layoutFailures = [];
  writeFileSync(join(output, "layout-failures.json"), "[]");
  function watch(target) {
    target.on("pageerror", error => errors.push(error.message));
    target.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    target.on("requestfailed", request => { if (request.url().startsWith(base) && !request.failure()?.errorText.includes("ERR_ABORTED")) failed.push(`${request.failure()?.errorText} ${request.url()}`); });
  }
  watch(page);
  const click = name => page.getByRole("button", { name, exact: true }).first().click();
  const choice = (group, name) => page.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name, exact: true }).check();
  const slider = (name, value) => page.getByRole("slider", { name, exact: true }).fill(String(value));
  const scene = () => page.locator(".light-scene-viewport svg");
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
  const experiment = () => page.locator(".light-controls").evaluate(root => ({
    inputs: [...root.querySelectorAll("input,select")].map(input => ({ label: input.getAttribute("aria-label") || input.name, value: input.value, checked: input.checked })),
    toggles: [...root.querySelectorAll("button[aria-pressed]")].map(button => ({ label: button.textContent.trim(), pressed: button.getAttribute("aria-pressed") })),
    feedback: root.querySelector(".light-feedback>p")?.textContent,
  }));
  async function open(id) {
    await page.locator("#light-topic-select").selectOption(id);
    await expect(page.locator("#light-topic-select")).toHaveValue(id);
    await page.getByRole("heading", { level: 1 }).waitFor();
  }
  async function record() {
    const id = await page.locator("#light-topic-select").inputValue();
    await expect(page.getByRole("button", { name: "Зачувај откритие", exact: true })).toBeEnabled();
    const viewport = page.viewportSize();
    await fit(`${viewport.width}×${viewport.height} ${id} discovery ready`);
    await click("Зачувај откритие");
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).completed.includes(id), { key: storageKey, id });
    await fit(`${viewport.width}×${viewport.height} ${id} discovery saved`);
    await page.screenshot({ path: join(output, `${id}-${viewport.width}x${viewport.height}-discovered.png`), fullPage: true });
  }
  // The completion flows below exercise causal model states, not only rendering.

  const feedback = () => page.locator(".light-feedback>p");
  const tap = name => scene().getByRole("button", { name, exact: true }).tap();
  async function completeRays() {
    await open("sources");
    await tap("Избери: Светулка");
    await expect(page.getByRole("radio", { name: "Светулка", exact: true })).toBeChecked();
    await expect(scene().locator("[data-source]")).toHaveAttribute("data-source", "firefly");
    for (const name of ["Сонце", "Светулка", "Светилка", "Месечина"]) await choice("Извор или осветлено тело · допри на сцената", name);
    await click("Сончева светлина до Месечината");
    await expect(scene().locator("[data-source]")).toHaveAttribute("data-illuminated", "false");
    await expect(feedback()).toContainText("одбиен зрак"); await record();
    await open("seeing");
    await tap("Вклучи ја светилката");
    await expect(page.getByRole("button", { name: "Светилката е вклучена", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(scene().locator("[data-object-visible]")).toHaveAttribute("data-object-visible", "true");
    await click("Препрека пред окото");
    await expect(scene().locator("[data-object-visible]")).toHaveAttribute("data-object-visible", "false");
    await expect(feedback()).toContainText("ја запира светлината"); await record();
    await open("straight-rays");
    await tap("Помести го средниот картон");
    await expect(page.getByRole("slider", { name: "Поместување на средниот отвор", exact: true })).toHaveValue("100");
    await expect(scene().locator("[data-ray-blocked]")).toHaveAttribute("data-ray-blocked", "true");
    await choice("Испитај праволиниско простирање", "Црево");
    await slider("Свиткување на цревото", 0);
    await expect(scene().locator("[data-ray-blocked]")).toHaveAttribute("data-ray-blocked", "false"); await record();
    await open("prism");
    await tap("Вметни ја призмата");
    await expect(page.getByRole("button", { name: "Призма во снопот", exact: true })).toHaveAttribute("aria-pressed", "true");
    for (const name of ["Бела", "Црвена", "Сина"]) await choice("Светлина што влегува во призмата", name);
    await expect(scene().locator("[data-source-color]")).toHaveAttribute("data-source-color", "blue");
    await expect(feedback()).toContainText("не ги создава боите"); await record();
    await open("rainbow");
    await tap("Премести го Сонцето пред набљудувачот");
    await expect(page.getByRole("button", { name: "Сонцето е зад набљудувачот", exact: true })).toHaveAttribute("aria-pressed", "false");
    await expect(scene().locator("[data-rainbow-visible]")).toHaveAttribute("data-rainbow-visible", "false");
    await choice("Поглед кон виножитото", "Во капката");
    await expect(feedback()).toContainText("при влез"); await record();
    await open("surfaces");
    for (const name of ["Огледало", "Хартија", "Дрво", "Црна ткаенина"]) await choice("Исти упадни зраци · друга површина", name);
    await tap("Испитај: Хартија");
    await expect(page.getByRole("radio", { name: "Хартија", exact: true })).toBeChecked();
    await click("Покажи ситни нерамнини");
    await expect(scene().locator("[data-surface-detail]")).toHaveAttribute("data-surface-detail", "true"); await record();
    await open("object-colors");
    await choice("Боја на осветлувањето", "Црвена");
    await tap("Осветли: Зелен лист");
    await expect(page.getByRole("radio", { name: "Зелен лист", exact: true })).toBeChecked();
    await expect(feedback()).toContainText("многу темно");
    await choice("Предмет · допри го и на сцената", "Црна шапка");
    await expect(scene().locator("[data-object-color]")).toHaveAttribute("data-object-color", "black"); await record();
    await open("reflection-law");
    await tap("Намести упаден агол 25 степени");
    await expect(page.getByRole("slider", { name: "Упаден агол · од нормалата", exact: true })).toHaveValue("25");
    for (const angle of [25, 65, 0]) {
      await slider("Упаден агол · од нормалата", angle);
      await expect(scene().locator("[data-reflection-angle]")).toHaveAttribute("data-reflection-angle", String(angle));
    }
    await expect(feedback()).toContainText("истиот пат"); await record();
  }
  async function completeMirrors() {
    await open("mirror-image");
    await tap("Помести ја свеќата поблиску или подалеку");
    await expect(page.getByRole("slider", { name: "Растојание до огледалото", exact: true })).toHaveValue("24");
    await slider("Растојание до огледалото", 8);
    await expect(scene()).toHaveAttribute("aria-label", /на 8 cm/); await record();
    await open("mirror-message");
    await tap("Допри го предметот за следен пример");
    await expect(page.getByRole("radio", { name: "Рака", exact: true })).toBeChecked();
    await choice("Предмет", "Брза помош");
    await expect(feedback()).toContainText("правилно"); await record();
    await open("mirror-pair");
    await tap("Избери второ огледало");
    await expect(page.getByRole("radio", { name: "Второ", exact: true })).toBeChecked();
    await choice("Поставување", "Поставено");
    await expect(scene()).toHaveAttribute("aria-label", /3 огледални лика/);
    await choice("Избери огледало", "Прво");
    await expect(scene().getByRole("button", { name: "Избери прво огледало", exact: true })).toHaveAttribute("aria-pressed", "true"); await record();
    await open("periscope");
    await choice("Насока", "Завртено");
    await expect(feedback()).toContainText("нагоре");
    await choice("Насока", "45°");
    await tap("Избери долно огледало");
    await expect(page.getByRole("radio", { name: "Долно", exact: true })).toBeChecked();
    await choice("Насока", "Завртено");
    await expect(feedback()).toContainText("налево"); await record();
    await open("mirror-uses");
    const uses = [
      ["Фризер", "Две", "Постави или тргни го задното огледало"],
      ["Возило", "Со огледало", "Постави или тргни го ретровизорот"],
      ["Свијок", "Испакнато", "Допри го безбедносното огледало за да го поставиш или тргнеш"],
      ["Продавница", "Испакнато", "Допри го безбедносното огледало за да го поставиш или тргнеш"],
      ["Стоматолог", "Со огледало", "Постави или тргни го стоматолошкото огледало"],
    ];
    for (const [use, mode, target] of uses) {
      await choice("Примена", use); await tap(target);
      await expect(page.getByRole("radiogroup", { name: "Огледало", exact: true }).getByRole("radio", { name: mode, exact: true })).toBeChecked();
    }
    await record();
  }
  async function completeShadows() {
    await open("shadows");
    await tap("Сонце оддесно");
    await expect(page.getByRole("radio", { name: "Оддесно", exact: true })).toBeChecked();
    for (const value of [20, 75]) await slider("Висина на Сонцето", value);
    await expect(scene()).toHaveAttribute("aria-label", /сенка на спротивната страна/); await record();
    await open("shadow-puppets");
    await tap("Избери крокодил");
    await expect(page.getByRole("radio", { name: "Крокодил", exact: true })).toBeChecked();
    await choice("Кукла на сцената", "Птица");
    for (const value of [260, 430]) await slider("Положба на куклата", value);
    await click("Отвор за окото");
    await expect(scene()).toHaveAttribute("aria-label", /отворите пропуштаат светлина/); await record();
    await open("transmission");
    const materials = await page.getByRole("radiogroup", { name: "Материјал во светлинскиот сноп", exact: true }).getByRole("radio").evaluateAll(inputs => inputs.map(input => input.closest("label").textContent.trim()));
    for (const name of materials) await choice("Материјал во светлинскиот сноп", name);
    await tap("Испитај дрво");
    await expect(page.getByRole("radio", { name: "Дрво", exact: true })).toBeChecked();
    await expect(scene()).toHaveAttribute("aria-label", /0 проценти/);
    await slider("Број слоеви", 2); await record();
    for (const [id, range, target] of [["shadow-screen", "Растојание предмет–екран", "Помести го екранот"], ["shadow-source", "Растојание извор–предмет", "Помести ја ламбата"]]) {
      await open(id);
      await tap(target);
      await expect(page.getByRole("slider", { name: range, exact: true })).toHaveValue("20");
      for (const value of [20, 60, 100]) {
        await slider(range, value); await click("Запиши мерење");
        await expect(page.getByRole("button", { name: "Запиши мерење", exact: true })).toBeDisabled();
      }
      await expect(scene()).toHaveAttribute("aria-label", /сенка/); await record();
    }
    await open("shadow-sharpness");
    await tap("Извор мал");
    await expect(page.getByRole("radio", { name: "Мал", exact: true })).toBeChecked();
    await choice("Големина на изворот", "Широк");
    await expect(feedback()).toContainText("нема место"); await record();
    await open("illuminance");
    await tap("Помести го луксметарот");
    await expect(page.getByRole("slider", { name: "Растојание до луксметарот", exact: true })).toHaveValue("2");
    await expect(feedback()).toContainText("25.0 lx");
    await slider("Растојание до луксметарот", 4);
    await expect(feedback()).toContainText("6.3 lx"); await record();
    await open("source-comparison");
    for (const [name, value] of [["Свеќа", "3.0"], ["Ламба", "15.0"], ["ЛЕД", "20.0"]]) {
      await choice("Избран примерок", name); await click("Запиши осветленост");
      await expect(scene()).toHaveAttribute("aria-label", new RegExp(`${value} лукси`));
    }
    await choice("Растојанија", "Различни");
    await tap("Избери примерок свеќа");
    await expect(page.getByRole("radio", { name: "Свеќа", exact: true })).toBeChecked();
    await click("Запиши осветленост");
    await expect(feedback()).toContainText("не е фер"); await record();
    await open("dark-adaptation");
    await slider("Приспособување на окото", 100);
    await expect(feedback()).toContainText("не чекала минути");
    await tap("Премини во целосна темнина");
    await expect(page.getByRole("radio", { name: "Нема", exact: true })).toBeChecked();
    await expect(feedback()).toContainText("нема светлина"); await record();
  }
  async function completeEveryTopic() {
    await completeRays();
    await completeMirrors();
    await completeShadows();
  }

  async function fit(context, { vertical = true } = {}) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const layout = await page.evaluate(() => {
      const root = document.querySelector(".light-active") || document.querySelector(".light-game");
      const diagram = root.querySelector(".light-scene-viewport")?.getBoundingClientRect();
      const nav = root.querySelector(".light-pagination")?.getBoundingClientRect();
      const feedback = root.querySelector(".light-feedback>p");
      const targets = [...root.querySelectorAll("button,select,input,a")]
        .filter(element => element.getClientRects().length && !element.closest("svg"))
        .map(element => element.type === "radio" ? element.closest("label") || element : element);
      return {
        width: innerWidth, height: innerHeight, docWidth: document.documentElement.scrollWidth, docHeight: document.documentElement.scrollHeight,
        scene: diagram ? { top: diagram.top, bottom: diagram.bottom, height: diagram.height } : null,
        pagination: nav ? { top: nav.top, bottom: nav.bottom } : null,
        feedbackClipped: !!feedback && feedback.scrollHeight > feedback.clientHeight + 1,
        textOverflow: [...root.querySelectorAll(".light-scene-viewport svg text")].map(text => {
          const box = text.getBBox(), svg = text.ownerSVGElement;
          const matrix = svg.getScreenCTM().inverse().multiply(text.getScreenCTM());
          const points = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
          const xs = points.map(point => point.x), ys = points.map(point => point.y);
          return { text: text.textContent, x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
        }).filter(box => box.x < -.5 || box.y < -.5 || box.x + box.width > 800.5 || box.y + box.height > 450.5),
        swipeRows: [...root.querySelectorAll(".light-choices")].filter(row => row.scrollWidth > row.clientWidth + 1).map(row => {
          const bounds = row.getBoundingClientRect(), selected = row.querySelector("input:checked")?.closest("label")?.getBoundingClientRect();
          const cue = row.closest(".light-choice-wrap")?.querySelector(".light-swipe");
          return { group: row.getAttribute("aria-label"), cueVisible: !!cue?.getClientRects().length, selectedVisible: !!selected && selected.left >= bounds.left - 1 && selected.right <= bounds.right + 1, row: [bounds.left, bounds.right], selected: selected ? [selected.left, selected.right] : null, scrollLeft: row.scrollLeft };
        }),
        sceneTargets: [...root.querySelectorAll(".light-scene-viewport .light-touch-area")].map(element => { const box = element.getBoundingClientRect(); return { width: box.width, height: box.height }; }),
        controls: [...new Set(targets)].map(element => { const box = element.getBoundingClientRect(); return { name: element.getAttribute("aria-label") || element.textContent, width: box.width, height: box.height, top: box.top, bottom: box.bottom }; }),
      };
    });
    for (const box of layout.textOverflow) textOverflow.set(JSON.stringify(box), { context, ...box });
    try {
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
    } catch (error) {
      if (!process.env.LIGHT_THEATRE_COLLECT_LAYOUTS) throw error;
      layoutFailures.push({ context, message: error.message.split(" {")[0], layout });
      writeFileSync(join(output, "layout-failures.json"), JSON.stringify(layoutFailures, null, 2));
    }
  }
  async function modes(context) {
    const visited = new Set();
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      const groups = await page.locator(".light-controls [role='radiogroup']").evaluateAll(elements => elements.map(element => ({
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
    const labels = await page.locator(".light-controls button[aria-pressed]").evaluateAll(elements => elements.map(element => element.getAttribute("aria-label") || element.textContent.replace(/^[✓+]\s*/, "").trim()));
    for (const name of labels) {
      const toggle = page.getByRole("button", { name, exact: true });
      if (!await toggle.isVisible().catch(() => false)) continue;
      for (let state = 0; state < 2; state++) {
        await toggle.click();
        await fit(`${context} ${name}: ${await toggle.getAttribute("aria-pressed")}`);
      }
    }
  }
  // Topic-specific causal checks are defined with their discovery flows above.

  async function criticalStates(context, id) {
    if (id === "seeing") {
      await click("Од почеток");
      await click("Светилката е вклучена"); await fit(`${context} illuminated`);
      await click("Препрека пред окото"); await fit(`${context} blocked light`);
      await click("Светилката е вклучена"); await fit(`${context} dark`);
    }
    if (id === "object-colors") {
      for (const light of ["Бела", "Црвена", "Зелена", "Сина"]) for (const object of ["Црвен цвет", "Зелен лист", "Бел лист", "Црна шапка"]) {
        await choice("Боја на осветлувањето", light);
        await choice("Предмет · допри го и на сцената", object);
        await fit(`${context} ${light} on ${object}`);
      }
    }
    if (id === "mirror-pair") {
      for (const first of ["Поставено", "Тргнато"]) for (const second of ["Поставено", "Тргнато"]) {
        await choice("Избери огледало", "Прво"); await choice("Поставување", first);
        await choice("Избери огледало", "Второ"); await choice("Поставување", second);
        await fit(`${context} first ${first} second ${second}`);
      }
    }
    if (id === "periscope") {
      for (const upper of ["45°", "Завртено"]) for (const lower of ["45°", "Завртено"]) {
        await choice("Избери огледало", "Горно"); await choice("Насока", upper);
        await choice("Избери огледало", "Долно"); await choice("Насока", lower);
        await fit(`${context} upper ${upper} lower ${lower}`);
      }
    }
    if (id === "mirror-uses") {
      for (const use of ["Фризер", "Возило", "Свијок", "Продавница", "Стоматолог"]) {
        await choice("Примена", use);
        const modes = await page.getByRole("radiogroup", { name: "Огледало", exact: true }).getByRole("radio").evaluateAll(inputs => inputs.map(input => input.closest("label").textContent.trim()));
        for (const mode of modes) { await choice("Огледало", mode); await fit(`${context} ${use} ${mode}`); }
      }
    }
    if (id === "shadow-puppets") {
      for (const name of ["Зајак", "Крокодил", "Птица"]) for (const position of [260, 430]) {
        await choice("Кукла на сцената", name); await slider("Положба на куклата", position);
        await fit(`${context} ${name} at ${position}`);
      }
    }
    if (id === "transmission") {
      const group = page.getByRole("radiogroup", { name: "Материјал во светлинскиот сноп", exact: true });
      const materials = await group.getByRole("radio").evaluateAll(inputs => inputs.map(input => input.closest("label").textContent.trim()));
      for (const name of materials) for (const layers of [1, 3]) {
        await choice("Материјал во светлинскиот сноп", name); await slider("Број слоеви", layers);
        await fit(`${context} ${name} ${layers} layers`);
      }
    }
    if (id === "shadow-screen" || id === "shadow-source") {
      for (const distance of [20, 60, 100]) {
        await slider(id === "shadow-screen" ? "Растојание предмет–екран" : "Растојание извор–предмет", distance);
        const record = page.getByRole("button", { name: "Запиши мерење", exact: true });
        if (await record.isEnabled()) await record.click();
        await fit(`${context} graph at ${distance}`);
      }
    }
    if (id === "source-comparison") {
      for (const mode of ["Исти", "Различни"]) for (const sample of ["Свеќа", "Ламба", "ЛЕД"]) {
        await choice("Растојанија", mode); await choice("Избран примерок", sample); await click("Запиши осветленост");
        await fit(`${context} ${mode} ${sample} recorded`);
      }
    }
    if (id === "dark-adaptation") {
      for (const light of ["Слаба", "Нема"]) for (const value of [0, 100]) {
        await choice("Светлина во тунелот", light); await slider("Приспособување на окото", value);
        await fit(`${context} ${light} ${value}%`);
      }
    }
  }
  async function diagramChoice(context, id) {
    const pairs = {
      sources: ["Избери: Светулка", "Светулка"], surfaces: ["Испитај: Хартија", "Хартија"],
      "object-colors": ["Осветли: Зелен лист", "Зелен лист"],
      "mirror-pair": ["Избери прво огледало", "Прво"], periscope: ["Избери горно огледало", "Горно"],
      shadows: ["Сонце одлево", "Одлево"], "shadow-puppets": ["Избери зајак", "Зајак"],
      transmission: ["Испитај дрво", "Дрво"], "shadow-sharpness": ["Извор точка", "Точка"],
      "source-comparison": ["Избери примерок свеќа", "Свеќа"],
    };
    const pair = pairs[id]; if (!pair) return;
    const hotspot = scene().getByRole("button", { name: pair[0], exact: true });
    await hotspot.tap(); await expect(hotspot).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".light-controls").getByRole("radio", { name: pair[1], exact: true })).toBeChecked();
    await fit(`${context} diagram selected ${pair[1]}`);
  }

  async function optionalReading(width, height) {
    const before = await saved();
    const beforeExperiment = await experiment();
    const diagram = await scene().getAttribute("aria-label");
    const opener = page.getByRole("button", { name: "Дознај повеќе", exact: true }).first();
    assert.ok((await opener.textContent()).includes("Дознај повеќе"), "Info action must retain its visible text label");
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Зошто се случува ова?", exact: true });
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

  await page.goto(`${base}/games/light-theatre/`);
  await page.getByRole("heading", { level: 1, name: /Светлосен театар/ }).waitFor();
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: otherStorageKey, value: otherProgress });
  assert.equal(await page.locator(".light-topic-card").count(), ids.length);
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });
  await page.locator(".light-topic-card").last().click();
  assert.deepEqual(await page.locator("#light-topic-select option").evaluateAll(options => options.map(option => option.value)), ids);
  await click("Претходно истражување");
  await expect(page.locator("#light-topic-select")).toHaveValue("source-comparison");
  await click("Следно истражување");
  await expect(page.locator("#light-topic-select")).toHaveValue("dark-adaptation");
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
    await click("Картата на театарот");
    await fit(`${width}×${height} overview`, { vertical: false });
    await page.locator(".light-topic-card").first().click();
    await completeEveryTopic();
    for (const id of ids) {
      await open(id);
      await fit(`${width}×${height} ${id}`);
      await modes(`${width}×${height} ${id}`);
      await toggles(`${width}×${height} ${id}`);
      const sliders = await page.locator(".light-controls input[type='range']").evaluateAll(elements => elements.map(element => ({ name: element.getAttribute("aria-label"), min: element.min || "0", max: element.max || "100" })));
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
    console.log(`Checked all ${ids.length} topics and discovered states at ${width}×${height}; ${layouts.length} layouts so far.`);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Рачен приказ", exact: true })).toBeDisabled();
  const still = await page.locator("[data-scene-time]").first().getAttribute("data-scene-time");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("[data-scene-time]").first().getAttribute("data-scene-time"), still);
  await open("mirror-message");
  const keyboardRadio = page.locator(".light-controls input[type=radio]").first();
  if (await keyboardRadio.count()) {
    await keyboardRadio.focus();
    await page.keyboard.press("ArrowRight");
    const focus = page.locator(".light-controls input[type=radio]:focus");
    await expect(focus).toBeChecked();
    assert.ok(await focus.evaluate(input => parseFloat(getComputedStyle(input.closest("label")).outlineWidth) >= 2), "Keyboard choices need a visible focus outline");
  }
  const keyboardFigure = scene().getByRole("button", { name: "Допри го предметот за следен пример", exact: true });
  await keyboardFigure.focus(); await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: "Порака", exact: true })).toBeChecked();
  await page.keyboard.press("Space");
  await expect(page.getByRole("radio", { name: "Брза помош", exact: true })).toBeChecked();
  const last = await page.locator("#light-topic-select").inputValue();
  await page.reload();
  await page.getByRole("button", { name: "Продолжи со истражување", exact: true }).waitFor();
  await click("Продолжи со истражување");
  assert.equal(await page.locator("#light-topic-select").inputValue(), last);
  assert.equal((await saved()).completed.length, ids.length);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), otherStorageKey), otherProgress, "Another game's discoveries must remain unchanged");
  await page.goto(`${base}/games/?grade=5`);
  const catalog = page.getByRole("link", { name: "Играј: Светлосен театар", exact: true });
  await catalog.waitFor();
  await expect(catalog.getByText("Завршена", { exact: true })).toBeVisible();

  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(blocked);
  await blocked.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", { value() { throw new Error("Storage unavailable"); } });
    Object.defineProperty(Storage.prototype, "setItem", { value() { throw new Error("Storage unavailable"); } });
  });
  await blocked.goto(`${base}/games/light-theatre/`);
  await blocked.getByRole("button", { name: "Подигни ја завесата", exact: true }).click();
  await blocked.locator("#light-topic-select").selectOption("dark-adaptation");
  await expect(blocked.locator("#light-topic-select")).toHaveValue("dark-adaptation");
  await blocked.close();
  writeFileSync(join(output, "layout-summary.json"), JSON.stringify({ checks: layouts.length, maximumOverflow: Math.max(...layouts.map(item => item.overflow)), layouts, layoutFailures, textOverflow: [...textOverflow.values()] }, null, 2));
  assert.deepEqual(errors, [], "Uncaught browser errors");
  assert.deepEqual(failed, [], "Failed local resources");
  assert.deepEqual([...textOverflow.values()], [], "Diagram text outside the SVG viewBox");
  assert.deepEqual(layoutFailures, [], "Collected layout failures; see screenshot output/layout-failures.json");
  console.log(`All ${ids.length} freely accessible topics completed and their radio modes passed ${layouts.length} viewport checks. Maximum document overflow: ${Math.max(...layouts.map(item => item.overflow))}px. Diagram taps, motion, keyboard choices, reading dialogs, enlargement, independent storage, resume and catalog completion passed. Screenshots: ${output}`);
} finally { await browser.close(); }
