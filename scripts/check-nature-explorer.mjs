// Start npm run dev first. Uses installed Chrome and saves previews in the OS temp directory.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.NATURE_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.NATURE_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-nature-previews");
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
  const workbench = () => page.locator(".nature-workbench-content");
  const topics = ["Што значи да си жив?", "Еден здив, два света", "Секој на свој начин", "И растенијата се движат", "Малата фабрика за храна", "Кој што јаде?", "Природни суперсетила", "Од јајце до пеперутка", "Разбуди го семето", "Патувањето на едно семе", "Погледни под површината", "Детектив со клуч", "Пет групи ’рбетници", "Кој ѝ припаѓа на групата?", "Тајните на растителното дрво"];

  async function openTopic(index) {
    await page.locator(".nature-map-button").click();
    await page.locator(".nature-topic-card").filter({ hasText: topics[index] }).click();
    await page.getByRole("heading", { level: 1, name: topics[index], exact: true }).waitFor();
  }
  async function sort(answers) {
    for (let i = 0; i < answers.length; i++) {
      await click(answers[i]);
      if (i < answers.length - 1) await click("Следен примерок");
    }
  }
  async function fit(context) {
    const layout = await page.evaluate(() => ({
      width: innerWidth, doc: document.documentElement.scrollWidth,
      small: [...document.querySelectorAll(".nature-explorer button, .nature-explorer select, .nature-explorer input")]
        .filter(el => el.getClientRects().length)
        .map(el => ({ name: el.textContent || el.getAttribute("aria-label"), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }))
        .filter(el => el.w < 43.9 || el.h < 43.9),
    }));
    assert.ok(layout.doc <= layout.width + 1, `${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.small, [], `${context}: small touch targets`);
  }

  await page.goto(`${base}/games/living-world/`);
  await page.getByRole("heading", { level: 1, name: "Тајните на живиот свет." }).waitFor();
  await page.screenshot({ path: join(output, "overview-desktop.png"), fullPage: true });
  await openTopic(0);
  assert.equal(await button("И зајакот и глуварчето").isDisabled(), true);
  for (const name of ["Движење", "Исхрана", "Осетливост", "Размножување", "Растење"]) await workbench().getByRole("button", { name: new RegExp(`^${name}`) }).click();
  await click("Само зајакот");
  assert.equal(await page.locator(".nature-discovery.is-earned").count(), 0);
  await click("И зајакот и глуварчето");

  await openTopic(1);
  await click("Покажи го органот");
  await workbench().getByRole("button", { name: /Пастрмка/ }).click();
  await workbench().getByRole("button", { name: /Делфин/ }).click();
  await click("Со бели дробови");
  await openTopic(2);
  for (const name of ["Летање", "Пливање", "Пингвин"]) await workbench().getByRole("button", { name: new RegExp(name) }).click();
  await click("Одење, летање и пливање");
  await openTopic(3);
  for (const name of ["Ползавец", "Муволовка", "Глуварче"]) await click(name);
  await click("Премини во ноќ");
  await click("Расте кон светлината");
  await openTopic(4);
  for (const name of [/Вода/, /Јаглерод диоксид/, /Светлина/]) await page.getByRole("switch", { name }).click();
  await click("Ја создава во зелените делови");
  await openTopic(5);
  await sort(["Тревојади", "Месојади", "Сештојади", "Тревојади", "Сештојади"]);
  await openTopic(6);
  for (const name of ["Мирис", "Вкус", "Допир", "Слух", "Вид"]) {
    await workbench().locator(".nature-tabs").getByRole("button", { name, exact: true }).click();
    await click(`Испрати дразба: ${name.toLocaleLowerCase("mk")}`);
  }
  await workbench().locator(".nature-question").getByRole("button", { name: "Слух", exact: true }).click();
  await openTopic(7);
  await click("Возрасна пеперутка"); await workbench().locator(".nature-tabs").getByRole("button", { name: "Жаба", exact: true }).click(); await click("Возрасна жаба");
  await workbench().locator(".nature-tabs").getByRole("button", { name: "Овца", exact: true }).click();
  await workbench().locator(".nature-question").getByRole("button", { name: "Овца", exact: true }).click();
  await openTopic(8);
  await click("Набљудувај го растот");
  assert.equal(await page.locator(".nature-discovery.is-earned").count(), 0);
  await page.getByRole("switch", { name: /Вода/ }).click();
  await page.getByRole("switch", { name: /Воздух/ }).click();
  await page.getByRole("slider").fill("22");
  for (let i = 0; i < 3; i++) await click("Набљудувај го растот");
  await click("Вода, соодветна топлина и воздух");
  await openTopic(9);
  for (const name of ["Младо растение", "Возрасно растение", "Опрашување", "Оплодување и плод", "Расејување"]) await click(name);
  await click("Опрашување"); await click("Помогни ѝ на пчелата: пренеси полен"); await click("Полен");
  await openTopic(10);
  await click("Рендгенски поглед");
  await sort(["Безрбетници", "’Рбетници", "Безрбетници", "’Рбетници", "Безрбетници"]);
  await openTopic(11);
  const keyAnswers = [["Да","Да"], ["Да","Не"], ["Не","Да"], ["Не","Не"]];
  for (let i = 0; i < keyAnswers.length; i++) {
    for (const answer of keyAnswers[i]) await click(answer);
    if (i < keyAnswers.length - 1) await click("Следно животно");
  }
  await openTopic(12);
  await sort(["Риби", "Водоземци", "Влечуги", "Птици", "Цицачи", "Цицачи"]);
  await openTopic(13);
  assert.equal(await button("Разгледај следна група").isDisabled(), true);
  await click("Пчела"); await click("Разгледај следна група");
  await click("Тигар"); await click("Разгледај следна група"); await click("Пајак");
  await openTopic(14);
  for (const name of ["Папрати", "Голосемени", "Скриеносемени"]) await click(name);
  await click("Подреди ги растенијата");
  await sort(["Бессемени", "Семени", "Бессемени", "Семени"]);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu-ida-living-world-v1")));
  assert.equal(saved.completed.length, 15, "Every lesson must earn its discovery");
  await page.reload();
  await click("Продолжи со истражување");
  assert.equal(await page.locator(".nature-discovery.is-earned").count(), 1, "Completed discovery survives reload");

  for (const [width, height] of [[320,568], [390,844], [768,1024], [1366,900], [844,390]]) {
    await page.setViewportSize({ width, height });
    await page.locator(".nature-map-button").click();
    await fit(`map ${width}x${height}`);
    for (let i = 0; i < topics.length; i++) {
      await openTopic(i);
      await fit(`${i + 1} ${width}x${height}`);
    }
    await page.screenshot({ path: join(output, `plants-${width}.png`), fullPage: true });
  }
  await page.goto(`${base}/games/`);
  await page.getByRole("link", { name: "Играј: Тајните на живиот свет" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Играј: Тајните на живиот свет" }).getByText("Завршена", { exact: true }).count(), 1);
  assert.deepEqual(errors, [], "No application errors");
  assert.deepEqual(failedAssets, [], "All local assets load");
  console.log(`Passed: all 15 discoveries, retries, persistence, catalog, and 5 responsive sizes. Previews: ${output}`);
} finally {
  await browser.close();
}
