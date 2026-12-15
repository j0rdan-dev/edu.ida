import type { ReactNode } from "react";
import { ArrowRight, BookmarkPlus, Check } from "lucide-react";
import { brakingModel, carRecords, cartModel, everydayExamples, fmt, forceQuestions, forceTopics, forceWords, gearRatio, journeyRecords, leverEffort, machineParts, newForceExperiment, pullForce, rampEffort, sampleDistance, screwDepth, type ForceExperiment, type ForceTopicId } from "@/data/forcePark";
import { ForceFrame } from "./ForceArt";
import MotionScenes from "./MotionScenes";
import MachineScenes from "./MachineScenes";
import { ForceChoices, ForceEnlarge, ForceMore, ForceSelect, ForceSlider } from "./ForceUI";
import { forcePlaybackFrame, useForcePlayback } from "./forcePlayback";

const choices = (items: readonly (readonly [string, string])[]) => items.map(([id, name]) => ({ id, name }));
const graphChoices = choices([["track", "Патека"], ["graph", "Графикон"]]);
const directions = choices([["left", "Лево"], ["straight", "Право"], ["right", "Десно"]]);
const machineIds: ForceTopicId[] = ["lever", "pulley", "ramp", "wedge", "gears", "wheel", "screw", "compound", "everyday"];
export default function ForceActivity({ id, state, onChange, discovered, onDiscover, playing = false, onPauseAnimation }: { id: ForceTopicId; state: ForceExperiment; onChange: (state: ForceExperiment) => void; discovered: boolean; onDiscover: () => void; playing?: boolean; onPauseAnimation?: () => void }) {
  const playback = useForcePlayback(id, state, playing, onChange);
  const topic = forceTopics.find(item => item.id === id)!;
  const { choice, mode, value, other, step, seen, records, answer } = state;
  const patch = (change: Partial<ForceExperiment>, mark: string) => { onPauseAnimation?.(); onChange({ ...state, ...change, seen: seen.includes(mark) ? seen : [...seen, mark] }); };
  const choose = (choice: string) => patch({ choice }, `choice:${choice}`);
  const slide = (value: number) => patch({ value }, `value:${value}`);
  const slideOther = (other: number) => patch({ other }, `other:${other}`);
  let controls: ReactNode, feedback: string = topic.idea, sceneTopic = id, sceneState = state;
  let onSelect: ((id: string) => void) | undefined;
  if (id === "position") {
    controls = <ForceChoices label="Положба на топката" value={choice} items={choices([["left", "Лево"], ["right", "Десно"], ["above", "Над"], ["below", "Под"]])} onChange={choose} />;
    onSelect = choose;
    feedback = `Топката е ${choice === "right" ? "десно од" : choice === "above" ? "над" : choice === "below" ? "под" : "лево од"} сандачето. Сандачето е нашата избрана споредба.`;
  } else if (id === "measure") {
    controls = <><div className="fp-slider-pair"><ForceSlider label="Прв маркер" value={value} max={10} display={`${value} cm`} onChange={slide} /><ForceSlider label="Втор маркер" value={other} max={10} display={`${other} cm`} onChange={slideOther} /></div></>;
    feedback = `Меѓу ${value} и ${other} има ${Math.abs(other - value)} cm на учебниот линијар. Ова не се сантиметрите на екранот.`;
  } else if (id === "observer") {
    controls = <><ForceChoices label="Гледна точка" value={choice} items={choices([["ground", "Од земјата"], ["cart", "Од количката"]])} onChange={choose} /><ForceSlider label="Движење на количката" value={value} display={`${value} чекори од патеката`} onChange={slide} /></>;
    feedback = choice === "cart" ? "Од количката дрвото изгледа како да оди наназад. На земјата дрвото останува на истото место." : "Количката ја менува положбата во однос на дрвото. Од земјата тоа го гледаме како движење.";
  } else if (id === "paths") {
    controls = <><ForceChoices label="Која патека?" value={choice} items={choices([["direct", "Директно · 50 m"], ["detour", "Преку агол · 70 m"]])} onChange={choose} /><ForceSlider label="Време на патувањето" value={value} display={`${fmt(value / 20)} min од 5 min`} onChange={slide} /></>;
    feedback = choice === "detour" ? "За 5 минути се поминуваат 70 m. Патеката е подолга, па просечната брзина е поголема." : "За 5 минути се поминуваат 50 m. Спореди со подолгата патека што трае исто време.";
  } else if (id === "sprint") {
    controls = <><ForceSlider label="Време во приказната" value={value} max={1000} display={`${fmt(value)} s`} onChange={slide} /><button className="fp-action" type="button" onClick={() => slide(value < 3 ? 3 : value < 1000 ? 1000 : 0)}>{value < 3 ? "Погледни по 3 секунди" : value < 1000 ? "Погледни по 1.000 секунди" : "Пушти од почеток"}<ArrowRight aria-hidden="true" /></button></>;
    feedback = `Леопард: ${fmt(Math.min(10, value * 10 / 3))} m. Желка: ${fmt(Math.min(10, value / 100))} m. Ова се зададени вредности од приказната.`;
  } else if (id === "race" || id === "journey") {
    const items = id === "race" ? carRecords : journeyRecords;
    controls = <><ForceChoices label="Приказ на податоците" value={choice} items={graphChoices} onChange={choose} /><ForceSlider step={.1} label="Изминато време" value={value} max={id === "race" ? 8 : 10} display={`${fmt(value)} ${id === "race" ? "s" : "min"}`} onChange={slide} /></>;
    feedback = items.map(item => `${item.name}: ${fmt(sampleDistance(item.points, value))} m`).join(" · ") + ".";
  } else if (id === "pushpull") {
    controls = <><ForceChoices label="Начин на дејствување" value={choice} items={choices([["push", "Туркање"], ["pull", "Влечење"]])} onChange={choose} /><div className="fp-slider-pair"><ForceSlider label="Големина на силата" value={value} max={4} display={`${value} N`} onChange={slide} /><ForceSlider step={.1} label="Време на дејствување" value={other} max={2} display={`${fmt(other)} s`} onChange={slideOther} /></div></>;
    const result = cartModel(value, other);
    feedback = `Иста количка, 2 kg: за ${fmt(other)} s поминува ${fmt(result.distance)} m. Брзината сега е ${fmt(result.speed)} m/s. Триењето е занемарено.`;
  } else if (id === "acceleration") {
    const result = brakingModel(choice, value);
    controls = <><ForceChoices label="Што прави силата?" value={choice} items={choices([["accelerate", "Забрзува"], ["coast", "Без вкупна сила"], ["brake", "Кочи"]])} onChange={choose} /><ForceSlider step={.1} label="Време од почетокот" value={value} max={4} display={`${fmt(value)} s`} onChange={slide} /></>;
    feedback = `Почетна брзина 2 m/s. По ${fmt(value)} s: ${fmt(result.speed)} m/s и ${fmt(result.distance)} m пат.${choice === "brake" && value >= 2 ? " Запре; не тргнува наназад." : ""}`;
  } else if (id === "direction") {
    controls = <><ForceChoices label="Каде ја подаваш топката?" value={choice} items={directions} onChange={choose} /><ForceSlider label="Следи ја топката" value={value} display={`${value} чекори од патеката`} onChange={slide} /></>;
    onSelect = choose;
    feedback = `Топката е насочена ${choice === "left" ? "налево" : choice === "right" ? "надесно" : "право"}. Одбивањето може да ја смени насоката на движење.`;
  } else if (id === "deform") {
    controls = <><ForceChoices label="Материјал за истражување" value={choice} items={choices([["clay", "Пластелин"], ["spring", "Пружина"]])} onChange={choose} /><ForceSlider label="Гмечење и тегнење" value={value} display={value < 50 ? "Гмечење" : value > 50 ? "Тегнење" : "Почетна форма"} onChange={slide} /></>;
    feedback = choice === "spring" ? "Во еластичната област пружината може да ја врати формата. Помести го лизгачот кон средината." : "Пластелинот ја менува формата и често ја задржува. „Од почеток“ враќа нов, почетен пример.";
  } else if (id === "friction") {
    controls = <><ForceChoices label="Задача со триење" value={choice} items={choices([["brake", "Сопирање"], ["shoe", "Одење"], ["sled", "Санка"]])} onChange={choose} /><ForceSlider label="Триење во примерот" value={value} max={3} display={["Многу мало", "Мало", "Средно", "Поголемо"][value]} onChange={slide} /></>;
    feedback = choice === "brake" ? "Поголемо триење може да помогне за пократко сопирање, при исти други услови." : choice === "shoe" ? "Зафатот со подлогата ни помага да се одбутнеме без да се лизнеме." : "Поголемо триење го отежнува влечењето на истата санка по подлогата.";
  } else if (id === "surface") {
    controls = <><ForceChoices label="Подлога за набљудување" value={choice} items={choices([["smooth", "Мазна"], ["wood", "Дрво"], ["rough", "Рапава"]])} onChange={choose} /><ForceSlider label="Заедничко време" value={value} display={`${fmt(value * .03)} s`} onChange={slide} /></>;
    feedback = "Исти пакети, исти наклони, исто време. Во овој модел помалото триење овозможува побрзо лизгање.";
  } else if (id === "load") {
    controls = <><ForceChoices label="Хоризонтална подлога" value={choice} items={choices([["smooth", "Помало триење"], ["rough", "Поголемо триење"]])} onChange={choose} /><ForceSlider label="Маса на товарот" min={1} max={3} value={value} display={`${value} kg`} onChange={slide} /></>;
    feedback = `За рамномерно лизгање: ${fmt(pullForce(value, choice))} N во моделот. Поголемиот товар повеќе ја истегнува истата пружина.`;
  } else if (id === "meter") {
    controls = <><ForceChoices label="Пример со шише" value={choice} items={choices([["empty", "Празно"], ["half", "Половина"], ["full", "Полно"]])} onChange={choice => patch({ choice, value: choice === "full" ? 5 : choice === "half" ? 3 : 1 }, `bottle:${choice}`)} /><ForceSlider label="Сила на динамометарот" value={value} max={10} display={`${value} N`} onChange={slide} /></>;
    feedback = `Покажувачот е на ${value} N. Прочитај ја скалата, па запиши. Табелата со твоите примери е во „Дознај повеќе“.`;
  } else if (id === "parachute") {
    controls = <><ForceChoices label="Што споредуваш?" value={choice} items={choices([["paper", "Два листа"], ["parachute", "Падобрани"]])} onChange={choose} /><div className="fp-slider-pair">{choice === "parachute" && <ForceSlider label="Ширина на падобранот" min={1} max={3} value={value} display={`${value * 10} cm · пример`} onChange={slide} />}<ForceSlider label="Следи го паѓањето" value={other} display={`${other} чекори од набљудувањето`} onChange={slideOther} /></div></>;
    feedback = choice === "paper" ? "Иста хартија, различна форма. Рамниот лист во овој пример паѓа побавно поради поголем отпор." : "Иста маса и височина. Поголемата изложена површина во овој пример го забавува паѓањето.";
  } else if (id === "streamline") {
    controls = <><ForceChoices label="Средина за движење" value={choice} items={choices([["air", "Воздух"], ["water", "Вода"]])} onChange={choose} /><ForceChoices label="Облик на телото" value={mode} items={choices([["blunt", "Тап"], ["sleek", "Издолжен"]])} onChange={mode => patch({ mode }, `shape:${mode}`)} /><ForceSlider label="Брзина во споредбата" min={1} max={3} value={value} display={["", "Мала", "Средна", "Поголема"][value]} onChange={slide} /></>;
    feedback = mode === "sleek" ? "Издолжен облик: помал отпор во моделот. Со поголема брзина отпорот расте." : "Тап облик: поголем отпор во моделот. Двете форми имаат иста челна површина.";
  } else if (id === "gravity") {
    controls = <ForceChoices label="Место на Земјата" value={choice} items={choices([["north", "Горе"], ["east", "Десно"], ["south", "Долу"], ["west", "Лево"]])} onChange={choose} />;
    onSelect = choose; feedback = "Од секое означено место стрелката покажува кон средиштето на Земјата. Тоа е локалната насока „надолу“.";
  } else if (id === "fall") {
    controls = <><ForceChoices label="Движење под гравитација" value={choice} items={choices([["drop", "Пушти"], ["throw", "Фрли нагоре"], ["ramp", "По наклон"]])} onChange={choose} /><ForceSlider label="Следи го движењето" value={value} display={`${fmt(value * .02)} s · модел`} onChange={slide} /></>;
    feedback = choice === "throw" ? "При качување гравитацијата ја забавува топката. И при паѓање стрелката останува надолу." : choice === "ramp" ? "Земјата го привлекува телото надолу. Наклонот го насочува неговото движење по патеката." : "Телото паѓа под дејство на гравитацијата. Во моделот го занемаруваме отпорот на воздухот.";
  } else if (id === "balance") {
    controls = <><ForceChoices label="Почетна состојба" value={choice} items={choices([["rest", "Мирува"], ["moving", "Се движи право"]])} onChange={choose} /><div className="fp-slider-pair"><ForceSlider label="Сила кон лево" value={value} max={6} display={`${value} N`} onChange={slide} /><ForceSlider label="Сила кон десно" value={other} max={6} display={`${other} N`} onChange={slideOther} /></div></>;
    feedback = value === other ? choice === "moving" ? "Вкупна сила 0 N: продолжува право со иста брзина. Урамнотежено не значи секогаш запрено." : "Вкупна сила 0 N: количката останува во мирување." : `Вкупна сила ${Math.abs(other - value)} N ${other > value ? "надесно" : "налево"}. Се менува движењето, а не само положбата.`;
  } else if (id === "lever") {
    controls = <><div className="fp-slider-pair"><ForceSlider label="Крак на силата" min={1} max={4} value={value} display={`${value} единици`} onChange={slide} /><ForceSlider label="Притисни го лостот" value={other} display={other === 0 ? "Подготвено" : "Притиснато"} onChange={slideOther} /></div></>;
    feedback = `Товар 6 N на крак 1: потребни се ${fmt(leverEffort(value))} N на крак ${value}. Подолгиот крак поминува подолг пат.`;
  } else if (id === "pulley") {
    controls = <ForceSlider label="Повлечи го јажето" value={value} display={`${fmt(value / 5)} cm надолу`} onChange={slide} />;
    feedback = `Јажето оди ${fmt(value / 5)} cm надолу; товарот исто толку нагоре. Идеална сила: 6 N за товар 6 N.`;
  } else if (id === "ramp") {
    controls = <><div className="fp-slider-pair"><ForceSlider label="Должина на рампата" min={2} max={6} value={value} display={`${value} m`} onChange={slide} /><ForceSlider label="Помести го товарот" value={other} display={`${fmt(other * value / 100)} m по рампата`} onChange={slideOther} /></div></>;
    feedback = `Иста височина 1 m, товар 10 N: по рампа од ${value} m се потребни ${fmt(rampEffort(value))} N без триење.`;
  } else if (id === "wedge") {
    controls = <><ForceChoices label="Облик на клинот" value={choice} items={choices([["thin", "Тесен"], ["wide", "Широк"]])} onChange={choose} /><ForceSlider label="Вметни го клинот" value={value} display={value === 0 ? "На почеток" : "Навлегува во материјалот"} onChange={slide} /></>;
    feedback = "Со навлегувањето на клинот страните се раздвојуваат. Стрелките ја покажуваат промената на насоката на дејствување.";
  } else if (id === "gears") {
    controls = <><ForceChoices label="Втор запчаник" value={choice} items={choices([["small", "6 заби"], ["equal", "12 заби"], ["large", "24 заби"]])} onChange={choose} /><ForceSlider label="Вртење на првиот" value={value} max={8} display={`${fmt(value / 8)} вртења`} onChange={slide} /></>;
    feedback = `Прв: ${fmt(value / 8)} вртења. Втор: ${fmt(value / 8 * gearRatio(choice))} во спротивна насока. Спореди ги означените заби.`;
  } else if (id === "wheel") {
    controls = <><ForceChoices label="Дел на количката" value={choice} items={choices([["wheel", "Тркало"], ["axle", "Оска"]])} onChange={choose} /><ForceSlider label="Пат на количката" value={value} display={`${value} чекори од патеката`} onChange={slide} /></>;
    onSelect = choose; feedback = choice === "axle" ? "Оската минува низ средината. Додека количката оди напред, тркалата се вртат околу неа." : "Ознаката на обрачот се врти во насоката на тркалање. Патот и вртењето се поврзани.";
  } else if (id === "screw") {
    controls = <><ForceChoices label="Навој на завртката" value={choice} items={choices([["fine", "Фин · 2 mm"], ["coarse", "Крупен · 4 mm"]])} onChange={choose} /><ForceSlider label="Број на вртења" value={value} max={8} display={`${value} вртења`} onChange={slide} /></>;
    feedback = `${value} вртења × ${choice === "coarse" ? 4 : 2} mm: завртката напредува ${screwDepth(choice, value)} mm во овој пример.`;
  } else if (id === "compound") {
    controls = <><ForceChoices label="Сложена машина" value={choice} items={choices([["bike", "Велосипед"], ["crane", "Кран"], ["scissors", "Ножици"]])} onChange={choice => patch({ choice, mode: machineParts[choice][0].id }, `machine:${choice}`)} /><ForceChoices label="Едноставен дел" value={mode} items={machineParts[choice]} onChange={mode => patch({ mode }, `part:${choice}:${mode}`)} /></>;
    onSelect = mode => patch({ mode }, `part:${choice}:${mode}`);
    feedback = machineParts[choice].find(part => part.id === mode)?.explanation || topic.idea;
  } else if (id === "everyday") {
    const examples = everydayExamples[choice];
    controls = <><ForceChoices label="Каде бараш машини?" value={choice} items={choices([["kitchen", "Кујна"], ["garden", "Градина"], ["sport", "Спорт"]])} onChange={choice => patch({ choice, value: 0 }, `place:${choice}`)} /><ForceChoices label="Предмет за разгледување" value={String(value)} items={examples.map((item, i) => ({ id: String(i), name: item.name }))} onChange={value => slide(Number(value))} /></>;
    feedback = examples[value].machines;
  } else if (id === "review") {
    const question = forceQuestions[step % forceQuestions.length];
    sceneTopic = question.scene; sceneState = newForceExperiment(sceneTopic);
    if (sceneTopic === "race") sceneState.value = 5;
    if (sceneTopic === "fall") { sceneState.choice = "throw"; sceneState.value = 40; }
    if (sceneTopic === "balance") sceneState.choice = "moving";
    controls = <><p className="fp-question"><span>{step % forceQuestions.length + 1} / {forceQuestions.length}</span>{question.question}</p><div className="fp-review-response"><ForceChoices label="Твоја претпоставка" value={answer === null ? "" : String(answer)} items={choices([["true", "✓ Точно"], ["false", "✕ Неточно"]])} onChange={id => patch({ answer: id === "true" }, `answer:${step}`)} /><button type="button" className="fp-action" aria-label="Друга проверка" onClick={() => patch({ step: step + 1, answer: null }, `question:${step + 1}`)}>Друга <ArrowRight aria-hidden="true" /></button></div></>;
    feedback = answer === null ? "Избери претпоставка. Можеш да провериш повторно и да продолжиш во секое време." : `${answer === question.answer ? "Точно забележа!" : "Погледни повторно."} ${question.why}`;
  } else {
    const word = forceWords[value]; sceneTopic = word.scene; sceneState = newForceExperiment(sceneTopic);
    if (word.name === "Влечење") sceneState.choice = "pull";
    if (word.name === "Неурамнотеженост на сили") sceneState.other = 5;
    if (word.scene === "race") sceneState.value = 5;
    if (word.scene === "observer") sceneState.value = 50;
    if (word.scene === "gears") sceneState.value = 2;
    controls = <ForceSelect label="Збор од речникот" value={String(value)} items={forceWords.map((word, i) => ({ id: String(i), name: word.name }))} onChange={value => slide(Number(value))} />;
    feedback = word.meaning;
  }
  if ((id === "review" || id === "glossary") && playback.started) sceneState = forcePlaybackFrame(sceneTopic, sceneState, playback.progress, playback.cycle);
  const scene = <ForceFrame label={`${forceTopics.find(item => item.id === sceneTopic)!.name}. ${feedback}`}>{machineIds.includes(sceneTopic) ? <MachineScenes topic={sceneTopic} state={sceneState} onSelect={onSelect} /> : <MotionScenes topic={sceneTopic} state={sceneState} onSelect={onSelect} />}</ForceFrame>;
  const record = () => { onPauseAnimation?.(); if (id === "meter") patch({ records: { ...records, [choice]: value } }, `record:${choice}:${value}`); onDiscover(); };
  return <div className={`fp-workbench${playing ? " fp-live-motion" : ""}`}><div className="fp-stage"><div className="fp-scene-viewport" data-restarting={playback.resetting}>{scene}</div><p className="fp-model-caption">Промени · набљудувај · објасни</p></div><div className="fp-controls">{controls}<div className="fp-feedback" role="status" aria-live={playing ? "off" : "polite"}><span aria-hidden="true">✦</span><p>{feedback}</p></div><div className="fp-discovery"><ForceEnlarge onOpen={onPauseAnimation}>{scene}</ForceEnlarge><ForceMore title={topic.name} onOpen={onPauseAnimation}><p>{topic.idea}</p><p>{topic.detail}</p>{(id === "race" || id === "journey") && <table><thead><tr><th>Пример</th>{(id === "race" ? [10, 20, 30] : [5, 10]).map(n => <th key={n}>{n} {id === "race" ? "m" : "min"}</th>)}</tr></thead><tbody>{(id === "race" ? carRecords : journeyRecords).map(item => <tr key={item.id}><td>{item.name}</td>{item.points.slice(1).map(([time, distance]) => <td key={time}>{id === "race" ? time : distance} {id === "race" ? "s" : "m"}</td>)}</tr>)}</tbody></table>}{id === "meter" && <table><thead><tr><th>Пример со шише</th><th>Мој учебен запис</th></tr></thead><tbody>{[["empty", "Празно"], ["half", "Половина"], ["full", "Полно"]].map(([id, name]) => <tr key={id}><td>{name}</td><td>{records[id] !== undefined ? `${records[id]} N` : "Допрва ќе запишеш"}</td></tr>)}</tbody></table>}<p className="fp-model-note">Учебен модел со поедноставени облици и забрзано прикажување. Само табелите за автомобилчињата и патниците ги користат зададените податоци од учебникот; другите бројки се објаснети примери, а не вистински мерења. Можеш да паузираш и да ги менуваш контролите рачно.</p><p>Печатени стр. {topic.pages} · Природни науки за III одделение</p></ForceMore><button className="fp-save" type="button" aria-label="Зачувај откритие" disabled={!seen.length || (discovered && id !== "meter")} onClick={record}>{discovered ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}<span>{id === "meter" ? "Запиши" : discovered ? "Зачувано" : "Зачувај"}</span></button></div></div></div>;
}
