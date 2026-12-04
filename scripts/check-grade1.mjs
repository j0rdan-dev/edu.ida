// Run npm run dev first. Uses local Chrome; writes review sheets under .tmp.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base=process.env.GRADE1_TEST_URL||'http://127.0.0.1:5181';
const output='.tmp/grade1-review.local';
const quick=process.argv.includes('--quick');
await mkdir(output,{recursive:true});
const subjects=[['matematika','matematika-1'],['makedonski','makedonski-jazik-1'],['prirodni','prirodni-nauki-1'],['opstestvo','opstestvo-1']];
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||'chrome'});
try {
  const page=await browser.newPage({viewport:{width:360,height:640},reducedMotion:'reduce'});
  const errors=[],failed=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)failed.push(response.status()+' '+response.url());});
  let quizzes=0;
  for(const [name,subject]of subjects) {
    const {categories}=await import(`./grade1/${name}.mjs`);
    for(const category of categories) {
      const path=`/grade/grade1/subject/${subject}/category/${category.id}-1`;
      await page.goto(base+path,{waitUntil:'domcontentloaded'});
      await page.getByRole('button',{name:/Со понудени одговори/}).click();
      await page.getByText('Прашање 1 од 10',{exact:true}).waitFor();
      const pictures=page.locator('button img');
      assert.equal(await pictures.count(),4);
      await page.locator('img[src*="/illustrations/grade1/"]').first().evaluate(img=>img.decode());
      await pictures.evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+'/'+category.id+': horizontal overflow');
      const dimensions=await page.locator('button').filter({has:page.locator('img')}).evaluateAll(buttons=>buttons.map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height})));
      assert.ok(dimensions.every(d=>d.w>=44&&d.h>=44));
      assert.ok(await page.locator('.question-navigation').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1),name+'/'+category.id+': question navigation is below the phone viewport');
      if(quizzes===0) await page.screenshot({path:`${output}/phone-quiz.png`,fullPage:true});
      if(quizzes===0&&!quick) {
        await page.screenshot({path:`${output}/phone-quiz.png`,fullPage:true});
        const data=JSON.parse(await readFile(`public/data/grade1/${name}-${category.id}.json`,'utf8'));
        for(let index=0;index<10;index++) {
          await page.getByText(`Прашање ${index+1} од 10`,{exact:true}).waitFor();
          const src=await page.locator('img[src*="/illustrations/grade1/"]').first().getAttribute('src');
          const prompt=await page.locator('h2').last().textContent();
          const question=data.Questions.find(q=>src.endsWith(q.image)&&q.Question===prompt);
          assert.ok(question,'Could not find rendered question');
          await page.locator(`button:has(img[src$="${question.optionImages[question.CorrectAnswer]}"])`).click();
          assert.equal(await page.getByRole('button',{name:'Продолжи',exact:true}).count(),0);
        }
        await page.getByText('100%',{exact:true}).waitFor();
        await page.screenshot({path:`${output}/phone-results.png`,fullPage:true});
        await page.getByRole('button',{name:'Рестарт',exact:true}).click();
        await page.getByText('Прашање 1 од 10',{exact:true}).waitFor();
      }
      await page.goto(base+path+'/quiz?mode=paper',{waitUntil:'domcontentloaded'});
      await page.getByText('Прашање 1 од 10',{exact:true}).waitFor();
      assert.equal(await page.locator('button img').count(),0);
      await page.getByRole('button',{name:'Наредно прашање',exact:true}).click();
      await page.getByText('Прашање 2 од 10',{exact:true}).waitFor();
      // A contact sheet samples every fifth question and all four answer pictures.
      const data=JSON.parse(await readFile(`public/data/grade1/${name}-${category.id}.json`,'utf8'));
      const review=await browser.newPage({viewport:{width:1100,height:1200}});
      await review.setContent(`<html lang="mk"><head><style>body{font-family:Arial;margin:20px;background:#eef2ff}.row{background:white;padding:12px;margin-bottom:16px;border-radius:14px}.prompt{font-size:20px;font-weight:bold}.main{width:520px;display:block;margin:auto}.choices{display:flex}.choice{width:25%;text-align:center}.choice img{width:100%}.correct{outline:3px solid #16a34a;border-radius:8px}</style></head><body>${data.Questions.filter((q,i)=>i%5===0).map(q=>`<div class="row"><p class="prompt">${q.Question}</p><img class="main" src="${base}/${q.image}"><div class="choices">${['OptionA','OptionB','OptionC','OptionD'].map(k=>`<div class="choice ${k===q.CorrectAnswer?'correct':''}"><img src="${base}/${q.optionImages[k]}"><div>${q[k]}</div></div>`).join('')}</div></div>`).join('')}</body></html>`);
      await review.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      await review.screenshot({path:`${output}/${name}-${category.id}.png`,fullPage:true});
      await review.close();
      quizzes++;
    }
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual([...new Set(failed)],[]);
  console.log(`Checked ${quizzes} quizzes in both modes at phone width${quick?'':'; completed and restarted a full 10-question quiz'}. Review sheets: ${output}`);
} finally { await browser.close(); }
