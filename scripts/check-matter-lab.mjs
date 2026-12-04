// Start npm run dev first. Uses installed Chrome; previews stay in the OS temp directory.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.MATTER_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.MATTER_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-matter-previews");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: "reduce" });
  const errors = [];
  const failedAssets = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) failedAssets.push(`${response.status()} ${response.url()}`); });
  const button = name => page.getByRole("button", { name, exact: true });
  const click = name => button(name).click();
  const answer = name => page.locator(".matter-checkpoint").getByRole("button", { name, exact: true }).click();
  const topics = ["Три состојби, еден свет", "Погледни одблизу", "Од коцка до капка", "Невидливото патување", "Прочитај ја топлината", "Чоколадна работилница", "Која капка ќе остане?", "Една вода, три лица", "Патување околу планетата", "Облак во тегла"];
  async function openTopic(index) {
    await page.locator(".matter-overview-button").click();
    await page.locator(".matter-experiment-card").filter({ hasText: topics[index] }).click();
    await page.getByRole("heading", { level: 1, name: topics[index], exact: true }).waitFor();
  }
  async function fit(context) {
    const layout = await page.evaluate(() => ({
      width: innerWidth, doc: document.documentElement.scrollWidth,
      small: [...document.querySelectorAll(".matter-lab button, .matter-lab select, .matter-lab input, .matter-lab summary")]
        .filter(el => el.getClientRects().length)
        .map(el => ({ name: el.textContent || el.getAttribute("aria-label"), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }))
        .filter(el => el.w < 43.9 || el.h < 43.9),
    }));
    assert.ok(layout.doc <= layout.width + 1, `${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.small, [], `${context}: small touch targets`);
  }
  await page.goto(`${base}/games/matter-lab/`);
  await page.locator(".matter-hero").waitFor();
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });

  await openTopic(0);
  await click("Течна");
  assert.equal(await button("Следен примерок").count(), 0, "Incorrect classifications cannot advance");
  for (const [index, state] of ["Цврста", "Течна", "Гасовита", "Течна", "Цврста", "Гасовита", "Цврста", "Цврста"].entries()) {
    await click(state);
    if (index < 7) await click("Следен примерок");
  }

  await openTopic(1);
  assert.equal(await button("Волуменот").isDisabled(), true);
  await click("Смени го садот: широк");
  await click("Течна"); await click("Смени го садот: тесен");
  await click("Гасовита"); await click("Смени го садот: широк");
  assert.equal(await page.locator(".matter-particle").count(), 24);
  assert.equal(await page.locator(".matter-particle").first().evaluate(el => getComputedStyle(el).animationName), "none", "Reduced motion is respected");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await page.locator(".matter-particle").first().evaluate(el => getComputedStyle(el).animationName), "matter-gas-drift", "Particle animation is active");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.screenshot({ path: join(output, "particles-desktop.png"), fullPage: true });
  await button("Волуменот").focus(); await page.keyboard.press("Enter");

  await openTopic(2);
  for (let i = 0; i < 3; i++) await click("Загреј");
  assert.equal(await button("Мрзнење").isDisabled(), true, "The experiment requires reversing the change");
  for (let i = 0; i < 3; i++) await click("Олади");
  await answer("Мрзнење");

  await openTopic(3);
  await click("Набљудувај ја промената");
  await page.locator(".matter-tabs").getByRole("button", { name: "Кондензација", exact: true }).click();
  await click("Набљудувај ја промената");
  assert.equal(await page.locator(".matter-checkpoint").getByRole("button", { name: "Кондензација", exact: true }).isDisabled(), true);
  await page.getByRole("switch", { name: "Олади ја чашата" }).click();
  await click("Набљудувај ја промената");
  await answer("Кондензација");

  await openTopic(4);
  await click("Провери ја температурата");
  assert.equal(await button("Следно мерење").count(), 0, "Wrong thermometer reading requires another try");
  for (const [index, temperature] of [0,100,35].entries()) {
    await page.getByRole("slider", { name: "Температура", exact: true }).fill(String(temperature));
    await click("Провери ја температурата");
    if (index < 2) await click("Следно мерење");
  }

  await openTopic(5);
  await click("Топла бања · 40 °C");
  for (let i = 0; i < 3; i++) await click("Набљудувај го чоколадото");
  await click("Олади · 20 °C");
  for (let i = 0; i < 3; i++) await click("Набљудувај го чоколадото");
  await answer("Повторно стана цврсто");

  await openTopic(6);
  for (const name of ["Топлина", "Допирна површина", "Струење на воздух"]) {
    await page.locator(".matter-factor-tabs").getByRole("button", { name: new RegExp(`^${name}`) }).click();
    await page.getByRole("switch").click();
    for (let i = 0; i < 3; i++) await click("Спореди истовремено");
  }
  await page.screenshot({ path: join(output, "comparison-desktop.png"), fullPage: true });
  await answer("Повеќе топлина, поголема површина и ветер");

  await openTopic(7);
  for (const name of ["Мраз", "Топење / мрзнење", "Течна вода", "Вриење", "Водна пара"]) {
    await page.locator(".matter-temperature-presets").getByRole("button", { name: new RegExp(name) }).click();
    if (name === "Вриење") {
      assert.equal(await page.locator(".matter-boiling-bubble").count(), 5, "Boiling retains liquid with bubbles");
      assert.equal(await page.locator(".matter-vapor-dot").count(), 5, "Boiling releases modeled invisible vapor");
      await page.screenshot({ path: join(output, "boiling-desktop.png"), fullPage: true });
    }
  }
  assert.equal(await page.locator(".matter-boiling-bubble").count(), 0, "The gas-only model is distinct from boiling");
  await answer("Не, тоа е истата вода во друга состојба");

  await openTopic(8);
  for (const name of ["Испарување", "Кондензација", "Врнежи", "Враќање"]) {
    await page.locator(".matter-cycle-controls").getByRole("button", { name: new RegExp(`^${name}`) }).click();
  }
  await page.screenshot({ path: join(output, "water-cycle-desktop.png"), fullPage: true });
  await answer("Се враќа преку копното и реките и повторно кружи");

  await openTopic(9);
  await page.getByRole("switch", { name: "Затопли ја водата" }).click();
  await click("Набљудувај ја теглата"); await click("Набљудувај ја теглата");
  assert.equal(await button("Од водната пара што кондензирала").isDisabled(), true);
  await page.getByRole("switch", { name: "Стави мраз над капакот" }).click();
  for (let i = 0; i < 3; i++) await click("Набљудувај ја теглата");
  await answer("Од водната пара што кондензирала");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu-ida-matter-lab-v1")));
  assert.equal(saved.completed.length, 10, "Every experiment must earn its discovery");
  await page.reload();
  await click("Продолжи во лабораторијата");
  assert.equal(await page.locator(".matter-discovery.is-earned").count(), 1, "Discoveries survive reload");

  for (const [width,height] of [[320,568], [390,844], [768,1024], [1366,900], [844,390]]) {
    await page.setViewportSize({ width,height });
    await page.locator(".matter-overview-button").click();
    await fit(`overview ${width}x${height}`);
    for (let i = 0; i < topics.length; i++) {
      await openTopic(i);
      await fit(`${i + 1} ${width}x${height}`);
    }
    await page.screenshot({ path: join(output, `mini-cycle-${width}.png`), fullPage: true });
  }
  await page.goto(`${base}/games/`);
  const catalogCard = page.getByRole("link", { name: "Играј: Лабораторија на промените" });
  await catalogCard.waitFor();
  assert.equal(await catalogCard.getByText("Завршена", { exact: true }).count(), 1);
  assert.deepEqual(errors, [], "No application errors");
  assert.deepEqual(failedAssets, [], "All local assets load");
  console.log(`Passed: all 10 experiments, retries, persistence, catalog and 5 responsive sizes. Previews: ${output}`);
} finally {
  await browser.close();
}
