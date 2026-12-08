// Render the site's own fonts, vector doodles and game artwork into shareable PNGs.
// No running app, network services or image-generation credentials are needed.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { BookOpen, Check, Gamepad2, Heart, Lightbulb, Pencil, Sparkles, Trophy } from "lucide-react";

const root = fileURLToPath(new URL("../", import.meta.url));
const server = await createServer({
  root, configFile: false, appType: "custom", logLevel: "error",
  server: { middlewareMode: true, watch: null, hmr: false },
});
let catalog;
let social;
try {
  catalog = await server.ssrLoadModule("/src/data/educationalGames.ts");
  social = await server.ssrLoadModule("/src/lib/socialImages.ts");
} finally {
  await server.close();
}

const { socialImages, gameSocialImagePath, SOCIAL_IMAGE_WIDTH: width, SOCIAL_IMAGE_HEIGHT: height } = social;
const escape = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dataUrl = async (path, mime) => `data:${mime};base64,${(await readFile(path)).toString("base64")}`;
const fontUrl = async name => dataUrl(join(root, "public/fonts/games", name), name.endsWith("ttf") ? "font/ttf" : "font/woff2");
const [pangolin, nunitoLatin, nunitoCyrillic] = await Promise.all([
  fontUrl("pangolin-regular.ttf"), fontUrl("nunito-latin-variable.woff2"), fontUrl("nunito-cyrillic-variable.woff2"),
]);
const icon = (component, size = 100) => renderToStaticMarkup(createElement(component, { width: size, height: size, strokeWidth: 1.7 }));

const cards = [
  { key: "home", title: ["Мали чекори.", "Големи откритија."], description: ["Квизови, игри и учебници", "за љубопитни деца."], label: "Ајде да учиме!", theme: "home", tags: ["Квизови", "Игри", "Учебници"] },
  { key: "about", title: ["Учиме заедно.", "Растеме заедно."], description: ["Создадено со љубов за децата", "и нивните големи откритија."], label: "За нас", theme: "about", tags: ["Љубопитност", "Игра", "Знаење"] },
  { key: "quiz", title: ["Размисли.", "Пробај. Научи!"], description: ["Интерактивни квизови", "за мали истражувачи."], label: "Квизови и тестови", theme: "quiz", tags: ["Избери тема", "Решавај", "Научи"] },
  { key: "textbooks", title: ["Отвори книга.", "Откриј нов свет!"], description: ["Учебници за учење, вежбање", "и уште многу откритија."], label: "Учебници", theme: "textbooks", tags: ["Читај", "Истражувај", "Учи"] },
  { key: "results", title: ["Секој обид е", "чекор напред!"], description: ["Погледни што научи", "и продолжи со нови сили."], label: "Резултати од квиз", theme: "results", tags: ["Провери", "Повтори", "Напредувај"] },
  { key: "games", title: ["Играј. Истражувај.", "Откривај!"], description: ["Образовни игри за деца", "полни со мали авантури."], label: "Учење преку игра", theme: "games", tags: ["Играј", "Пробај", "Откриј"] },
  { key: "default", title: ["Учењето е", "авантура!"], description: ["Место за игра, љубопитност", "и нови знаења."], label: "Добредојде во EDU.IDA", theme: "home", tags: ["Квизови", "Игри", "Учебници"] },
];

for (const game of catalog.educationalGames) {
  const imagePath = catalog.gameImagePath(game);
  const mime = extname(imagePath) === ".svg" ? "image/svg+xml" : "image/jpeg";
  cards.push({
    key: `game-${game.id}`, path: gameSocialImagePath(game), title: [game.name],
    description: [game.description], label: "Образовна игра", theme: "game",
    tags: [game.subject, `${game.gradeLevels.join(" и ")} одделение`],
    artwork: await dataUrl(join(root, "public", imagePath), mime),
    shortTitle: game.shortTitle,
  });
}

function star(x, y, scale = 1, color = "#ffe391", rotation = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})"><path d="m0-28 9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3Z" fill="${color}" stroke="#b88734" stroke-width="2.5" stroke-linejoin="round"/></g>`;
}

function illustration(theme) {
  const symbols = {
    home: [BookOpen, Pencil, Lightbulb], about: [Heart, BookOpen, Sparkles],
    quiz: [Pencil, Check, Lightbulb], textbooks: [BookOpen, Pencil, Sparkles],
    results: [Trophy, Check, Sparkles], games: [Gamepad2, Lightbulb, Sparkles],
  };
  const [main, small, top] = symbols[theme];
  const tile = (cls, component, content = "") => `<div class="tile ${cls}">${icon(component, cls === "main-tile" ? 132 : 66)}${content}</div>`;
  const captions = { home: "А Б В", about: "Заедно!", quiz: "1 + 2 = ?", textbooks: "А Б В", results: "Браво!", games: "Ајде!" };
  return `<div class="illustration">
    <svg class="art-backdrop" viewBox="0 0 470 410"><path d="M54 91Q114 17 235 43t166 105q64 135-33 199T121 356Q-4 281 54 91Z" fill="#ede4fa"/>
      <path d="M33 216q-18 109 95 151m224-308q71 20 85 81" stroke="#c6b5df" stroke-width="2" fill="none" stroke-dasharray="6 9" stroke-linecap="round"/>
      ${star(394, 276, .7, "#ffdda6", 18)}${star(65, 99, .62, "#ffedac", -12)}
      <path d="m402 93 8-17m5 29 19-5M43 304l-15 9m16-26-18-4" fill="none" stroke="#77ada0" stroke-width="4" stroke-linecap="round"/>
    </svg>
    ${tile("top-tile", top)}
    ${tile("main-tile", main, `<span>${captions[theme]}</span>`)}
    ${tile("small-tile", small)}
    <div class="letter-card">${theme === "quiz" || theme === "results" ? "✓" : "Аа"}</div>
    <svg class="art-squiggle" viewBox="0 0 130 46"><path d="M6 24q20-35 39-2t39 0q15-26 38-6" stroke="#789f94" stroke-width="4" stroke-linecap="round" fill="none"/></svg>
  </div>`;
}

function renderCard(card) {
  return `<!doctype html><html lang="mk"><head><meta charset="utf-8"><style>
    @font-face {font-family:Pangolin;src:url('${pangolin}')}
    @font-face {font-family:Nunito;font-weight:400 900;src:url('${nunitoLatin}');unicode-range:U+0000-00FF,U+2000-206F,U+2190-21FF}
    @font-face {font-family:Nunito;font-weight:400 900;src:url('${nunitoCyrillic}');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
    *{box-sizing:border-box}body{margin:0;color:#2d3653;font-family:Nunito,sans-serif}
    .card{position:relative;width:${width}px;height:${height}px;overflow:hidden;background-color:#fffaf0;background-image:radial-gradient(#cfc0a580 .85px,transparent .85px);background-size:22px 22px}
    .frame{position:absolute;inset:25px;border:2px solid #d6c7df;border-radius:25px 34px 29px 31px / 33px 25px 35px 25px}
    .brand{position:absolute;left:76px;top:54px;font:49px Pangolin;color:#6b2fc5;transform:rotate(-3deg);isolation:isolate;letter-spacing:1px}
    .brand:after{content:'';position:absolute;left:-4px;right:-5px;bottom:2px;height:14px;background:#ffe18b;border-radius:50% 25% 45% 30%;z-index:-1;transform:rotate(1deg)}
    .label{position:absolute;right:76px;top:67px;padding:9px 20px;background:#eee5fa;border:1.5px solid #ae93cb;border-radius:15px 12px 16px 13px;transform:rotate(2deg);color:#633998;font-size:20px;font-weight:800}
    .copy{position:absolute;left:76px;top:194px;width:602px}
    h1{font:63px/1.1 Pangolin;color:#6b2fc5;letter-spacing:-.5px;margin:0 0 24px;width:100%}
    h1 span{display:block;width:max-content;max-width:100%}
    .description{font-size:25px;line-height:1.48;font-weight:650;margin:0;max-width:555px}
    .description span{display:block}
    .tags{position:absolute;left:76px;bottom:75px;display:flex;gap:12px;max-width:1050px}
    .tag{font-size:18px;font-weight:800;padding:8px 16px;border:1.5px solid #ba9c58;background:#fff0c0;border-radius:11px 15px 12px 14px;box-shadow:2px 3px #ead8aa;transform:rotate(-2deg)}
    .tag:nth-child(2){background:#ddf3e9;border-color:#82b39e;box-shadow:2px 3px #c3dfd1;transform:rotate(1.5deg)}
    .tag:nth-child(3){background:#e7effc;border-color:#8caacd;box-shadow:2px 3px #ccdcef;transform:rotate(-1deg)}
    .site{position:absolute;bottom:39px;right:76px;font-size:17px;font-weight:800;color:#736480;letter-spacing:.5px}
    .doodles{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .illustration{position:absolute;left:683px;top:150px;width:444px;height:390px}
    .art-backdrop{position:absolute;inset:0;width:100%;height:100%}
    .tile{position:absolute;display:flex;align-items:center;justify-content:center;border:2.5px solid;border-radius:23px 31px 22px 29px / 29px 22px 31px 23px}
    .tile svg{flex-shrink:0}
    .main-tile{left:69px;top:85px;width:245px;height:236px;background:#fff0bb;color:#795121;border-color:#b8934b;box-shadow:6px 8px #deca8d;transform:rotate(-8deg);flex-direction:column;gap:6px}
    .main-tile span{font:35px Pangolin}
    .top-tile{right:8px;top:17px;width:116px;height:116px;background:#def2e8;color:#3d7d67;border-color:#80b19c;box-shadow:4px 5px #b8dacc;transform:rotate(10deg)}
    .small-tile{right:4px;bottom:37px;width:123px;height:122px;background:#e8dafa;color:#7448ab;border-color:#a58ac2;box-shadow:4px 5px #d1bce6;transform:rotate(8deg)}
    .letter-card{position:absolute;left:22px;bottom:13px;width:95px;height:91px;display:grid;place-items:center;background:#ffe3dc;border:2px solid #cf9a91;color:#a65d52;font:44px Pangolin;box-shadow:3px 4px #efc3b9;border-radius:14px 19px 13px 18px;transform:rotate(7deg)}
    .art-squiggle{position:absolute;left:176px;bottom:-8px;width:130px;height:46px;transform:rotate(-6deg)}
    .game .copy{top:190px;width:563px}
    .game h1{font-size:60px;line-height:1.15;margin-bottom:22px}
    .game .description{font-size:25px;max-width:535px}
    .game-art{position:absolute;left:692px;top:181px;width:427px;height:295px;transform:rotate(4deg);background:#fffdf7;border:2px solid #a98bc9;border-radius:22px 29px 21px 27px;padding:10px;box-shadow:6px 7px #ddcfee}
    .game-art:before{content:'';position:absolute;left:148px;top:-19px;width:108px;height:32px;background:#ffe69acc;border:1px solid #ddc16b66;transform:rotate(-7deg);z-index:1}
    .game-art img{display:block;width:100%;height:100%;object-fit:cover;border-radius:15px 21px 15px 20px}
    .game-caption{position:absolute;right:97px;top:506px;font:27px Pangolin;color:#74608e;transform:rotate(-3deg);max-width:405px;text-align:center}
  </style></head><body><article class="card ${card.theme === "game" ? "game" : ""}">
    <div class="frame"></div>
    <svg class="doodles" viewBox="0 0 1200 630" fill="none">
      ${star(631, 119, .54, "#ffe391", 15)}
      <path d="M364 106q12-24 25 0t25 0m-50 9q12-24 25 0t25 0" stroke="#c1aed8" stroke-width="2.5" stroke-linecap="round"/>
      <path d="m50 408 9 5m-6-18 7 3m1075 142 10-7m-6 21 12-5" stroke="#c8b0db" stroke-width="3" stroke-linecap="round"/>
      <path d="M457 567q22-21 43-2t40 0" stroke="#a8cabb" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    <div class="brand">EDU.IDA</div><div class="label">${escape(card.label)}</div>
    <div class="copy"><h1>${card.title.map(line => `<span>${escape(line)}</span>`).join("")}</h1>
      <p class="description">${card.description.map(line => `<span>${escape(line)}</span>`).join("")}</p></div>
    ${card.artwork ? `<div class="game-art"><img src="${card.artwork}" alt=""></div><div class="game-caption">${escape(card.shortTitle)}</div>` : illustration(card.theme)}
    <div class="tags">${card.tags.map(tag => `<span class="tag">${escape(tag)}</span>`).join("")}</div>
    <div class="site">edu.ida.mk</div>
  </article></body></html>`;
}

const previewDirectory = join(root, ".tmp/social-previews.local");
await mkdir(previewDirectory, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const previews = [];
  for (const card of cards) {
    await page.setContent(renderCard(card), { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
      // Long catalog titles wrap naturally; reduce their size only when needed.
      const heading = document.querySelector("h1");
      while ((heading.scrollWidth > heading.clientWidth || heading.offsetHeight > 145) && parseFloat(getComputedStyle(heading).fontSize) > 45) {
        heading.style.fontSize = `${parseFloat(getComputedStyle(heading).fontSize) - 1}px`;
      }
    });
    const layout = await page.evaluate(() => {
      const bounds = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
      return { copy: bounds(".copy"), tags: bounds(".tags"), heading: bounds("h1") };
    });
    assert.ok(layout.copy.bottom < layout.tags.top - 15, `Text overlaps tags: ${card.key}`);
    assert.ok(layout.heading.right < 680, `Text overlaps artwork: ${card.key}`);
    const outputPath = join(root, "public", card.path || socialImages[card.key]);
    await mkdir(dirname(outputPath), { recursive: true });
    const png = await page.screenshot({ path: outputPath, type: "png", animations: "disabled" });
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
    assert.ok(png.length < 1_000_000, `Oversized preview: ${card.key}`);
    previews.push({ key: card.key, url: `data:image/png;base64,${png.toString("base64")}` });
    console.log(`${card.key}: ${width}×${height}, ${Math.round(png.length / 1024)} KB`);
  }
  const sheet = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#e9e4ef;font:18px sans-serif;display:grid;grid-template-columns:repeat(3,400px);gap:20px}figure{margin:0}img{display:block;width:400px;height:210px}figcaption{padding:8px 0;color:#493264}</style></head><body>${previews.map(preview => `<figure><img src="${preview.url}"><figcaption>${escape(preview.key)}</figcaption></figure>`).join("")}</body></html>`;
  await writeFile(join(previewDirectory, "contact-sheet.html"), sheet);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.setContent(sheet, { waitUntil: "load" });
  await page.screenshot({ path: join(previewDirectory, "contact-sheet.png"), fullPage: true });
} finally {
  await browser.close();
}
