import { Check, NotebookPen, ArrowRight } from "lucide-react";
import { animals, bodyQuestions, bodyTopics, boneParts, glossary, organs, type BodyTopicId, type BodyExperiment } from "@/data/bodyExplorer";
import { bodyMovements, bodyMovement } from "@/data/bodyMovement";
import { BodyScene } from "./BodyScenes";
import { BodyChoices, BodyEnlarge, BodyMore, BodySelect, BodySlider, BodyVisual } from "./BodyUI";
import type { ReactNode } from "react";

const moves = bodyMovements.map(item => ({ id: item.id, name: `${item.emoji} ${item.name}` }));
const parts = [{ id: "palm", name: "Дланка" }, { id: "thigh", name: "Бут" }, { id: "shin", name: "Потколеница" }];
const people = [{ id: "child", name: "Пример А" }, { id: "adult", name: "Пример Б" }];
export default function BodyActivity({ id, state, onChange, discovered, onDiscover, playing = true }: { id: BodyTopicId; state: BodyExperiment; onChange: (state: BodyExperiment) => void; discovered: boolean; onDiscover: () => void; playing?: boolean }) {
  const topic = bodyTopics.find(item => item.id === id)!;
  const { choice, second, value, step, seen, answer } = state;
  const patch = (change: Partial<BodyExperiment>, mark?: string) => onChange({ ...state, ...change, seen: mark && !seen.includes(mark) ? [...seen, mark] : seen });
  const choose = (choice: string) => patch({ choice }, `choice:${choice}`);
  const chooseSecond = (second: string) => patch({ second }, `second:${second}`);
  const slide = (value: number) => patch({ value }, `value:${value}`);
  const advance = () => patch({ step: step + 1 }, `step:${step + 1}`);
  let controls: ReactNode, feedback = topic.idea as string, ready = seen.length > 0;
  let sceneId = id, sceneChoice = choice, sceneValue = value;
  const sceneSecond = second, sceneStep = step;
  if (id === "xray") {
    controls = <BodySlider label="Рендгенска лента" value={value} display={`${value}%`} onChange={slide} />;
    feedback = value < 30 ? "Под кожата се кријат тврдите коски. Повлечи надесно за да ги откриеш." : value < 75 ? "Коските се поврзани. Заедно му даваат потпора на телото." : "Го откри скелетот! Черепот и ребрата помагаат да се заштитат органите.";
  } else if (id === "animals") {
    const animal = animals.find(item => item.id === choice)!;
    controls = <BodySelect label="Избери животно" value={choice} items={animals.map(item => ({ id: item.id, name: `${item.emoji} ${item.name}` }))} onChange={choose} />;
    feedback = `${animal.name}: ${animal.inside ? "има" : "нема"} внатрешен коскен скелет. ${animal.support}`;
  } else if (id === "movement") {
    controls = <><BodyChoices label="Вид движење" value={choice} items={moves} onChange={choose} /><button className="be-action" type="button" onClick={advance}>Направи чекор <ArrowRight aria-hidden="true" /></button></>;
    feedback = choice === "fly" ? "И птицата и пеперугата летаат. Само птицата има внатрешен коскен скелет." : choice === "swim" ? "Рибата плива во вода. И човекот може да плива!" : choice === "crawl" ? "Црвот и полжавот ползат иако немаат внатрешен коскен скелет." : `${bodyMovement(choice).name} се среќава кај движењето на копно.`;
    ready = step > 0;
  } else if (id === "growth") {
    controls = <BodySlider label="Период на раст" value={value} max={2} display={["Бебе", "Дете", "Возрасен"][value]} onChange={slide} />;
    feedback = ["Бебето има околу 300 коски според учебникот. Некои подоцна се спојуваат.", "Со растењето растат и коските. Не растеме сите со иста брзина.", "Возрасниот човек обично има 206 коски. Поголемо тело не значи повеќе коски."][value];
  } else if (id === "bones") {
    const part = boneParts.find(item => item.id === choice)!;
    controls = <BodySelect label="Дел од скелетот" value={choice} items={boneParts} onChange={choose} />;
    feedback = `${part.region} · ${part.text}`;
  } else if (id === "joints") {
    controls = <><BodyChoices label="Зглоб" value={choice} items={[{ id: "elbow", name: "Лакт" }, { id: "knee", name: "Колено" }, { id: "hip", name: "Колк" }]} onChange={choose} /><BodySlider label="Свиткување" value={value} display={value > 65 ? "Свиткано" : value < 25 ? "Исправено" : "Меѓуположба"} onChange={slide} /></>;
    feedback = choice === "hip" ? "Колкот го поврзува бутот со карлицата. Тој овозможува движење во повеќе насоки." : `${choice === "elbow" ? "Лактот" : "Коленото"} ги поврзува коските. Мускулите ги движат околу зглобот.`;
  } else if (id === "measure") {
    controls = <><BodySelect label="Пример и дел од телото" value={second + ":" + choice} items={people.flatMap(person => parts.map(part => ({ id: person.id + ":" + part.id, name: person.name + " · " + part.name })))} onChange={id => { const [person, part] = id.split(":"); patch({ second: person, choice: part, value: state.records.find(item => item.person === person && item.part === part)?.value ?? (person === "child" ? { palm: 12, thigh: 27, shin: 25 } : { palm: 18, thigh: 42, shin: 39 })[part] ?? 12 }, "measurement:" + id); }} /><BodySlider label="Должина на примерот" value={value} max={50} display={value + " cm"} onChange={slide} /></>;
    feedback = `${parts.find(item => item.id === choice)!.name}: ${value} cm од 0. ${state.records.length ? `${state.records.length} мерења во табелата.` : "Запиши мерење, па спореди со друг пример."}`;
    ready = seen.length > 0;
  } else if (id === "compare") {
    controls = <><BodyChoices label="Спореди со" value={choice} items={[{ id: "dolphin", name: "Делфин" }, { id: "bird", name: "Птица" }, { id: "cat", name: "Мачка" }]} onChange={choose} /><BodyChoices label="Заеднички дел" value={second} items={boneParts.slice(0, 3)} onChange={chooseSecond} /></>;
    feedback = `${boneParts.find(item => item.id === second)!.name} имаат и човекот и ${choice === "dolphin" ? "делфинот" : choice === "bird" ? "птицата" : "мачката"}. Обликот и пропорциите се различни.`;
  } else if (id === "layers") {
    controls = <><BodyChoices label="Приказ на телото" value={choice} items={[{ id: "skin", name: "Кожа" }, { id: "muscle", name: "Мускули" }, { id: "bones", name: "Скелет" }]} onChange={choose} /><BodyChoices label="Активност на телото" value={second} items={[{ id: "walk", name: "Одење" }, { id: "jump", name: "Скокање" }, { id: "smile", name: "Смеење" }]} onChange={chooseSecond} /></>;
    feedback = second === "smile" ? "Мускулите на лицето помагаат да се насмееш, да џвакаш и да трепкаш." : "Кожата покрива. Скелетот дава потпора. Мускулите ги движат коските.";
  } else if (id === "muscles") {
    controls = <><BodySlider label="Свиткување на раката" value={value} display={value < 25 ? "Исправена" : value > 65 ? "Свиткана" : "Меѓуположба"} onChange={slide} /><div className="be-muscle-key"><span>● Бицепс</span><span>● Трицепс</span></div></>;
    feedback = value > 50 ? "Свиткување: бицепсот се скратува, трицепсот се издолжува." : "Исправање: трицепсот се скратува, бицепсот се издолжува.";
    ready = seen.some(item => item.startsWith("value:") && Number(item.slice(6)) >= 70) && seen.some(item => item.startsWith("value:") && Number(item.slice(6)) <= 30);
  } else if (id === "organs") {
    controls = <BodyChoices label="Витален орган" value={choice} items={organs} onChange={choose} />;
    feedback = organs.find(item => item.id === choice)!.text;
  } else if (id === "heart") {
    controls = <button className="be-action" type="button" onClick={advance}>Еден отчукувачки чекор <span aria-hidden="true">♥</span></button>;
    feedback = step % 2 ? "Срцето се стега и ја истиснува крвта. Следи ги жолтите точки по патеката." : "Срцето се опушта и повторно се полни со крв. Притисни за следен чекор.";
    ready = step >= 2;
  } else if (id === "lungs") {
    controls = <BodySlider label="Воздух во моделот" value={value} display={value > 50 ? "Вдишување" : "Издишување"} onChange={slide} />;
    feedback = value > 50 ? "Воздухот влегува. Дробовите се шират, а дијафрагмата се спушта." : "Воздухот излегува. Дробовите се намалуваат, но дел од воздухот останува.";
  } else if (id === "brain") {
    controls = <><BodyChoices label="Задача на мозокот" value={choice} items={[{ id: "think", name: "Мислам" }, { id: "speak", name: "Зборувам" }, { id: "move", name: "Се движам" }]} onChange={choose} /><button className="be-action" type="button" onClick={advance}>Испрати порака <ArrowRight aria-hidden="true" /></button></>;
    feedback = choice === "think" ? "Мозокот помага да размислуваш и да паметиш. Пробај да се сетиш на три органи!" : choice === "speak" ? "Мозокот ја координира работата на деловите со кои зборуваме." : "Мозокот испраќа пораки преку нервите до мускулите.";
    ready = step > 0;
  } else if (id === "stomach") {
    controls = <BodySlider label="Патот на залакот" value={value} max={3} display={["1 · Уста", "2 · Хранопровод", "3 · Желудник", "4 · Мешање"][value]} onChange={slide} />;
    feedback = ["Прво ја џвакаме храната во устата.", "По голтањето залакот минува низ хранопроводот.", "Залакот стигнува во желудникот, орган сличен на ќесе.", "Желудникот ја меша храната со сокови. Варењето продолжува во цревата."][value];
  } else if (id === "kidneys") {
    controls = <button type="button" className="be-action" onClick={advance}>Следи го прочистувањето <ArrowRight aria-hidden="true" /></button>;
    feedback = ["Крвта пристигнува до двата бубрега. Црвените кругови се крвни клетки.", "Се издвојуваат отпадни материи и вишок вода. Крвните клетки остануваат во крвта.", "Создадената урина оди до мочниот меур. Прочистената крв продолжува да кружи."][step % 3];
    ready = step >= 2;
  } else if (id === "review") {
    const question = bodyQuestions[step % bodyQuestions.length];
    sceneId = question.scene; sceneChoice = sceneId === "animals" ? "snail" : sceneId === "bones" ? "hand" : ""; sceneValue = sceneId === "growth" ? 2 : sceneId === "muscles" ? 85 : 0;
    controls = <><p className="be-question"><span>{step % bodyQuestions.length + 1} / {bodyQuestions.length}</span>{question.text}</p><div className="be-review-response"><BodyChoices label="Твојата претпоставка" value={answer === null ? "" : String(answer)} items={[{ id: "true", name: "✓ Точно" }, { id: "false", name: "✕ Неточно" }]} onChange={id => patch({ answer: id === "true" }, "answer:" + step % bodyQuestions.length)} /><button className="be-action" type="button" aria-label="Друга проверка" onClick={() => patch({ step: step + 1, answer: null })}>Друга <ArrowRight aria-hidden="true" /></button></div></>;
    feedback = answer === null ? "Што предвидуваш? Избери одговор и спореди со моделот." : `${answer === question.answer ? "Точно забележа!" : "Погледни повторно."} ${question.why}`;
    ready = seen.some(item => item.startsWith("answer:"));
  } else {
    const term = glossary[step % glossary.length]; sceneId = term.scene; sceneChoice = term.name === "Мозок" ? "think" : ""; sceneValue = term.name === "Трицепс" ? 0 : 85;
    controls = <BodySelect label="Збор од речникот" value={String(step)} items={glossary.map((term, i) => ({ id: String(i), name: term.name }))} onChange={id => patch({ step: Number(id) }, `term:${id}`)} />;
    feedback = term.text;
  }
  const scene = <BodyScene topic={sceneId} choice={sceneChoice} second={sceneSecond} value={sceneValue} step={sceneStep} playing={playing} onSelect={id === "bones" || id === "organs" ? choose : undefined} />;
  return <div className="be-workbench"><div className="be-stage"><BodyVisual>{scene}</BodyVisual><p className="be-model-caption">{id === "measure" ? "Учебен пример · сантиметри" : "Истражувај со допир, избор или лизгач"}</p></div><div className="be-controls">{controls}<div className="be-feedback" role="status"><span aria-hidden="true">✦</span><p>{feedback}</p></div><div className="be-discovery"><BodyEnlarge>{scene}</BodyEnlarge><BodyMore title={topic.name}><p>{topic.idea}</p><p>{topic.detail}</p>{id === "measure" && <><h3>Мојата мерна табела</h3>{state.records.length ? <table><thead><tr><th>Пример</th><th>Дел</th><th>cm</th></tr></thead><tbody>{state.records.map(item => <tr key={item.person + ":" + item.part}><td>{people.find(person => person.id === item.person)!.name}</td><td>{parts.find(part => part.id === item.part)!.name}</td><td>{item.value}</td></tr>)}</tbody></table> : <p>Смени го примерот или должината, па притисни „Запиши“.</p>}<p>Спореди ист дел кај двата примера. Кој е подолг?</p></>}<p className="be-model-note">Поедноставен учебен модел. Боите, пропорциите и брзината се за полесно набљудување. Не се лични мерења или медицински снимки.</p><p><strong>За твојот дневник:</strong> {id === "muscles" ? "Свиткај над 70%, па исправи под 30%." : id === "measure" ? "Смени пример или должина и запиши мерење. Табелата останува додека играта е отворена." : id === "heart" || id === "kidneys" ? "Направи најмалку два чекора." : "Испробај ги контролите и забележи што се менува."}</p><p>Природни науки · 3 одделение · печатени стр. {topic.pages}</p></BodyMore><button className="be-save" type="button" aria-label="Зачувај откритие" disabled={!ready || (discovered && id !== "measure")} onClick={() => { if (id === "measure") patch({ records: [...state.records.filter(item => item.person !== second || item.part !== choice), { person: second, part: choice, value }] }, "record:" + second + ":" + choice); onDiscover(); }}>{discovered ? <Check aria-hidden="true" /> : <NotebookPen aria-hidden="true" />}<span>{id === "measure" ? "Запиши" : discovered ? "Зачувано" : "Зачувај"}</span></button></div></div></div>;
}
