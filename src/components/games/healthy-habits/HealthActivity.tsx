import { Check, ArrowRight, BookmarkPlus } from "lucide-react";
import type { ReactNode } from "react";
import { foods, habitItems, handSteps, healthQuestions, healthTopics, healthWords, infectionRoutes, newHealthExperiment, sleepHours, sugarLabels, sugarMass, symptomExamples, weekDays, type HealthExperiment, type HealthTopicId } from "@/data/healthyHabits";
import HealthScene from "./HealthScenes";
import { HealthButtons, HealthChoices, HealthEnlarge, HealthMore, HealthSelect, HealthSlider } from "./HealthUI";

export default function HealthActivity({ id, state, onChange, discovered, onDiscover }: { id: HealthTopicId; state: HealthExperiment; onChange: (state: HealthExperiment) => void; discovered: boolean; onDiscover: () => void }) {
  const topic = healthTopics.find(item => item.id === id)!;
  const { choice, second, value, step, selected, seen, journal, answer } = state;
  const patch = (change: Partial<HealthExperiment>, mark: string) => onChange({ ...state, ...change, seen: seen.includes(mark) ? seen : [...seen, mark] });
  const choose = (choice: string) => patch({ choice }, `choice:${choice}`);
  const slide = (value: number) => patch({ value }, `value:${value}`);
  const toggle = (id: string) => patch({ selected: selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id] }, `tap:${id}`);
  const advance = () => patch({ step: step + 1 }, `step:${step + 1}`);
  let controls: ReactNode, feedback = topic.idea as string, sceneTopic = id, sceneState = state;
  let selectScene: ((id: string) => void) | undefined;
  if (id === "habits") {
    controls = <HealthButtons label="Добри навики" selected={selected} items={habitItems} onChange={toggle} />;
    selectScene = toggle; feedback = selected.length ? `${selected.length} навики ја разубавуваат градината. Храната, водата, движењето, хигиената и одморот се надополнуваат.` : "Допри навика во градината или на копчињата. Што ќе расцвета?";
  } else if (id === "diary") {
    const fields = [{ id: "water", name: "Вода" }, { id: "sleep", name: "Сон" }, { id: "food", name: "Оброци" }, { id: "move", name: "Игра" }, { id: "nature", name: "Природа" }];
    const maximum = choice === "sleep" ? 12 : choice === "food" ? 5 : choice === "water" ? 10 : 90;
    controls = <><HealthSelect label="Запис во примерот" value={choice} items={fields} onChange={field => patch({ choice: field, value: Number(journal[field] ?? ({ water: 4, sleep: 10, food: 4, move: 30, nature: 45 }[field])) }, `field:${field}`)} /><HealthSlider label="Промени го записот" value={value} max={maximum} display={`${value} ${choice === "sleep" ? "часа" : choice === "water" ? "чаши" : choice === "food" ? "оброци" : "минути"}`} onChange={value => patch({ value, journal: { ...journal, [choice]: value } }, `diary:${choice}:${value}`)} /></>;
    feedback = "Ова е измислен ден. Записите помагаат да забележиме навики; потребите се различни за секого.";
  } else if (id === "symptoms") {
    controls = <HealthChoices label="Пример од учебникот" value={choice} items={symptomExamples} onChange={choose} />;
    feedback = "Забележуваш ли исти симптоми? По слика не утврдуваме болест. Кога се чувствуваш лошо, кажи на возрасен.";
  } else if (id === "microbes") {
    controls = <HealthChoices label="Под микроскоп" value={choice} items={[{ id: "virus", name: "Вирус" }, { id: "bacteria", name: "Бактерија" }, { id: "helpful", name: "Корисни бактерии" }]} onChange={choose} />;
    feedback = choice === "virus" ? "Вирусот се размножува со помош на клетка на домаќин. Приказот е силно зголемен." : choice === "helpful" ? "Многу бактерии се корисни! Некои помагаат при создавање јогурт." : "Бактериите се едноклеточни организми. Некои можат да предизвикаат болести.";
  } else if (id === "routes") {
    controls = <><HealthSelect label="Начин на пренесување" value={choice} items={infectionRoutes} onChange={choice => patch({ choice, step: 0 }, `choice:${choice}`)} /><button className="hh-action" type="button" onClick={advance}>Следи ја патеката <ArrowRight aria-hidden="true" /></button></>;
    feedback = choice === "animals" ? "Некои инфекции се пренесуваат од животни. По контакт ги миеме рацете; за каснување кажуваме на возрасен." : "Различни причинители патуваат по различни патеки. Не секој допир води до болест.";
  } else if (id === "air") {
    controls = <><HealthChoices label="Мерка за заштита" value={choice} items={[{ id: "elbow", name: "Свиткан лакт" }, { id: "window", name: "Проветрување" }, { id: "distance", name: "Растојание" }, { id: "mask", name: "Маска" }]} onChange={choose} /><button className="hh-action" type="button" onClick={advance}>Пушти честички <ArrowRight aria-hidden="true" /></button></>;
    feedback = choice === "window" ? "Проветрувањето внесува почист воздух. Следи ги честичките кон прозорецот." : choice === "elbow" ? "Свитканиот лакт или марамчето помагаат да се задржат капките при кашлање и кивање." : choice === "mask" ? "Добро поставената маска може да биде дополнителна заштита кога е потребна." : "Поголемо растојание може да го намали изложувањето. Заштитните навики се надополнуваат.";
  } else if (id === "hands") {
    controls = <><HealthSelect label="Чекор при миење" value={String(value)} items={handSteps.map((name, i) => ({ id: String(i), name: `${i + 1} · ${name}` }))} onChange={value => slide(Number(value))} /><button className="hh-action" type="button" onClick={() => slide((value + 1) % handSteps.length)}>Следен чекор <ArrowRight aria-hidden="true" /></button></>;
    selectScene = id => slide(Number(id));
    feedback = value < 2 ? "Намокри со чиста вода и нанеси сапун. Затвори ја чешмата додека триеш." : value < 6 ? "Триј ги сите делови, најмалку 20 секунди. Не заборавај меѓу прстите и околу ноктите." : value === 6 ? "Добро исплакни со чиста проточна вода. Нечистотијата се однесува со водата." : "Исуши со чиста крпа или соодветна сушалка. Рацете се подготвени за оброк.";
  } else if (id === "pepper") {
    controls = <><HealthSlider label="Додавање сапун во моделот" value={value} display={value === 0 ? "Без сапун" : "Со сапун"} onChange={slide} /><button className="hh-action" type="button" onClick={() => slide(Math.min(100, value + 25))}>Додај капка сапун <span aria-hidden="true">💧</span></button></>;
    feedback = value === 0 ? "Предвиди: каде ќе одат зрнцата кога сапунот ќе ја допре водата?" : "Зрнцата се носат кон работ. Сапунот ја менува површинската напнатост; пиперот не е жив микроб.";
  } else if (id === "doctor") {
    controls = <HealthSlider label="Патот до помош" value={value} max={3} display={`${value + 1} / 4`} onChange={slide} />;
    feedback = ["Кажи му на возрасен како се чувствуваш и што те боли.", "Лекарот прашува, прегледува и одлучува каква помош е потребна.", "Во аптека фармацевтот дава лекови и објаснува правилна употреба.", "Лекови земаме со одговорен возрасен според стручното упатство."][value];
  } else if (id === "vaccines") {
    controls = <HealthChoices label="Чекор на одбраната" value={String(value)} items={[{ id: "0", name: "Учи" }, { id: "1", name: "Памети" }, { id: "2", name: "Препознава" }]} onChange={value => slide(Number(value))} />;
    feedback = ["Вакцината ѝ помага на одбраната да научи да препознава одреден причинител.", "Останува имунолошка меморија — телото го памети наученото.", "При подоцнежна средба, одбраната може побрзо да одговори. Заштитата не е совршена."][value];
  } else if (id === "outbreak") {
    controls = <><HealthChoices label="Обем на ширење" value={choice} items={[{ id: "local", name: "Една област" }, { id: "global", name: "Повеќе континенти" }]} onChange={choose} /><HealthSlider label="Означени места во примерот" value={value} max={5} display={`${value + 1} места`} onChange={slide} /></>;
    feedback = choice === "global" ? "Пандемија: епидемија проширена низ многу земји или континенти. Ова е измислена карта." : "Епидемија: зголемена појава на болест во одредена област. Картата не покажува вистински случаи.";
  } else if (id === "hygiene") {
    controls = <HealthChoices label="Лична нега" value={choice} items={[{ id: "bath", name: "Капење" }, { id: "hair", name: "Коса" }, { id: "clothes", name: "Облека" }, { id: "cough", name: "Кашлање" }]} onChange={choose} />;
    feedback = "Секојдневната нега вклучува чисто тело, коса, облека и грижа да не пренесуваме нечистотија на другите.";
  } else if (id === "room") {
    controls = <><HealthChoices label="Кој простор?" value={choice} items={[{ id: "home", name: "Дом" }, { id: "class", name: "Училница" }]} onChange={choose} /><HealthButtons label="Грижа за просторот" selected={selected} items={[{ id: "window", name: "Проветри" }, { id: "desk", name: "Избриши" }, { id: "bin", name: "Собери отпад" }]} onChange={toggle} /></>;
    selectScene = toggle; feedback = selected.length === 3 ? "Уреден простор: собран отпад, избришана клупа и проветрена соба. И натаму е потребна редовна грижа." : "Пробај да собереш отпад, да ја избришеш клупата и да проветриш со возрасен.";
  } else if (id === "water") {
    controls = <><HealthChoices label="Кога ни треба вода?" value={choice} items={[{ id: "rest", name: "Во текот на денот" }, { id: "heat", name: "На топло" }, { id: "play", name: "По игра" }]} onChange={choose} /><button className="hh-action" type="button" onClick={() => slide((value + 1) % 4)}>Наполни чиста чаша <span aria-hidden="true">💧</span></button></>;
    feedback = choice === "rest" ? "Пиеме безбедна вода и користиме чиста чаша. Изгледот сам не докажува дека водата е безбедна." : "При топлина и активна игра обично ни треба повеќе вода. Потребите не се исти за секое дете.";
  } else if (id === "food") {
    controls = <HealthChoices label="Подготовка на храна" value={String(value)} items={[{ id: "0", name: "Пред подготовка" }, { id: "1", name: "Измиј" }, { id: "2", name: "Спакувај" }, { id: "3", name: "Чувај" }]} onChange={value => slide(Number(value))} />;
    feedback = ["Прво измиј ги рацете. За подготовка на храна ти помага возрасен.", "Свежото овошје и зеленчук ги миеме со чиста проточна вода.", "Храната ја пакуваме соодветно за да ја заштитиме од нечистотија.", "Ладењето го забавува расипувањето, но не ја поправа веќе расипаната храна."][value];
  } else if (id === "plate") {
    controls = <HealthButtons label="Групи храна" selected={selected} items={foods} onChange={toggle} />;
    selectScene = toggle; feedback = selected.length > 1 ? `${selected.length} групи во чинијата. Разновидната храна ни носи различни хранливи материи.` : "Една група не обезбедува сè. Додај различни намирници за шарен пример.";
  } else if (id === "nutrients") {
    controls = <HealthChoices label="Улога на хранливите материи" value={choice} items={[{ id: "energy", name: "Енергија" }, { id: "vitamins", name: "Витамини" }, { id: "protein", name: "Раст" }, { id: "bones", name: "Коски" }]} onChange={choose} />;
    feedback = choice === "bones" ? "Калциумот и витаминот Д се важни за коските. Различни намирници можат да обезбедат калциум." : choice === "protein" ? "Белковините помагаат при раст и обновување. Ги има и во грав, јајца, риба и други намирници." : choice === "vitamins" ? "Овошјето и зеленчукот обезбедуваат витамини и други корисни состојки." : "Храната обезбедува енергија за работа, игра и раст. Разновидноста е важна.";
  } else if (id === "move") {
    controls = <><HealthSelect label="Ден во неделниот план" value={second} items={weekDays.map((name, i) => ({ id: String(i), name }))} onChange={second => patch({ second, choice: String(journal[`day:${second}`] || "walk") }, `day:${second}`)} /><HealthChoices label="Активност во примерот" value={choice} items={[{ id: "walk", name: "Пешачење" }, { id: "dance", name: "Танцување" }, { id: "play", name: "Игра" }]} onChange={choice => patch({ choice, step: step + 1 }, `choice:${choice}`)} /></>;
    feedback = `${weekDays[Number(second)]}: ${choice === "dance" ? "танцување" : choice === "play" ? "игра" : "пешачење"}. Запиши го примерот, па избери друг ден. Секое движење може да се приспособи.`;
  } else if (id === "sleep") {
    const wake = Number(journal.wake ?? 7);
    controls = <><HealthSlider label="Легнување" value={value} min={18} max={23} display={`${value}:00`} onChange={slide} /><HealthSlider label="Станување" value={wake} min={6} max={9} display={`${wake}:00`} onChange={wake => patch({ journal: { ...journal, wake } }, `wake:${wake}`)} /></>;
    feedback = `Од ${value}:00 до ${wake}:00 има ${sleepHours(value, wake)} часа преку полноќ. Општата препорака за 6–12 години е 9–12 часа сон.`;
  } else if (id === "teeth") {
    controls = <><HealthChoices label="Површина на забите" value={choice} items={[{ id: "outside", name: "Надвор" }, { id: "inside", name: "Внатре" }, { id: "chew", name: "Џвакање" }]} onChange={choose} /><button className="hh-action" type="button" onClick={() => patch({ step: step + 1, selected: selected.includes(choice) ? selected : [...selected, choice] }, `brush:${choice}`)}>Помини со четката <span aria-hidden="true">🪥</span></button></>;
    selectScene = choose; feedback = `${selected.length} / 3 површини во моделот. Во вистинска нега: околу 2 минути, најмалку 2 пати дневно и редовни контроли.`;
  } else if (id === "sugar") {
    const item = sugarLabels.find(item => item.id === choice)!;
    controls = <><HealthChoices label="Измислена етикета" value={choice} items={sugarLabels} onChange={choose} /><HealthSlider label="Количина производ" min={1} max={2} value={value} display={`${value * 50} g`} onChange={slide} /></>;
    feedback = `Во ${value * 50} g од примерот има ${sugarMass(item.per100, value * 50)} g шеќер. Споредувај иста количина производ.`;
  } else if (id === "review") {
    const question = healthQuestions[step % healthQuestions.length];
    sceneTopic = question.scene; sceneState = newHealthExperiment(sceneTopic);
    controls = <><p className="hh-question"><span>{step % healthQuestions.length + 1} / {healthQuestions.length}</span>{question.question}</p><div className="hh-review-response"><HealthChoices label="Твоја претпоставка" value={answer === null ? "" : String(answer)} items={[{ id: "true", name: "✓ Точно" }, { id: "false", name: "✕ Неточно" }]} onChange={id => patch({ answer: id === "true" }, `answer:${step % healthQuestions.length}`)} /><button className="hh-action" type="button" aria-label="Друга проверка" onClick={() => patch({ step: step + 1, answer: null }, "next-question")}>Друга <ArrowRight aria-hidden="true" /></button></div></>;
    feedback = answer === null ? "Избери претпоставка. Можеш да провериш повторно и да продолжиш во секое време." : `${answer === question.answer ? "Точно забележа!" : "Погледни повторно."} ${question.why}`;
  } else {
    const word = healthWords[value]; sceneTopic = word.scene; sceneState = newHealthExperiment(word.scene);
    if (word.name === "Бактерии") sceneState.choice = "bacteria";
    if (word.name === "Пандемија") { sceneState.choice = "global"; sceneState.value = 5; }
    if (word.name === "Рахитис") sceneState.choice = "bones";
    if (word.name === "Аптека") sceneState.value = 2;
    if (word.name === "Лекарски преглед") sceneState.value = 1;
    if (word.name === "Лекови") sceneState.value = 3;
    if (word.scene === "plate") sceneState.selected = foods.map(food => food.id);
    if (word.scene === "habits") sceneState.selected = habitItems.map(habit => habit.id);
    if (word.scene === "room") sceneState.selected = ["window", "desk", "bin"];
    controls = <HealthSelect label="Збор од речникот" value={String(value)} items={healthWords.map((word, i) => ({ id: String(i), name: word.name }))} onChange={value => slide(Number(value))} />;
    feedback = word.meaning;
  }
  const ready = seen.length > 0;
  const scene = <HealthScene topic={sceneTopic} state={sceneState} onSelect={selectScene} />;
  const record = () => { if (id === "move") patch({ journal: { ...journal, [`day:${second}`]: choice } }, `record:${second}`); onDiscover(); };
  return <div className="hh-workbench"><div className="hh-stage"><div className="hh-scene-viewport">{scene}</div><p className="hh-model-caption">Пробај · набљудувај · откриј</p></div><div className="hh-controls">{controls}<div className="hh-feedback" role="status"><span aria-hidden="true">✦</span><p>{feedback}</p></div><div className="hh-discovery"><HealthEnlarge>{scene}</HealthEnlarge><HealthMore title={topic.name}><p>{topic.idea}</p><p>{topic.detail}</p>{id === "move" && <><h3>Мојот пример за неделата</h3><table><thead><tr><th>Ден</th><th>Активност</th></tr></thead><tbody>{weekDays.map((day, i) => <tr key={day}><td>{day}</td><td>{journal[`day:${i}`] === "dance" ? "Танцување" : journal[`day:${i}`] === "play" ? "Игра" : journal[`day:${i}`] ? "Пешачење" : "Допрва ќе одбереш"}</td></tr>)}</tbody></table></>}<p className="hh-model-note">Учебна илустрација со поедноставени облици, бои и забрзани процеси. Честичките, стрелките и бројките во примерите служат за споредување; не се мерење на нечие здравје.</p><p>Испробај ја контролата и зачувај откритие кога ќе посакаш. Сите станици остануваат отворени.</p><p>Природни науки · III одделение · печатени стр. {topic.pages}</p></HealthMore><button className="hh-save" type="button" aria-label="Зачувај откритие" disabled={!ready || (discovered && id !== "move")} onClick={record}>{discovered ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}<span>{id === "move" ? "Запиши" : discovered ? "Зачувано" : "Зачувај"}</span></button></div></div></div>;
}
