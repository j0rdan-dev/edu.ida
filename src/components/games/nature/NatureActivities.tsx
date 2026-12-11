import { useState } from "react";
import { Check, Droplets, Eye, Leaf, RotateCcw, Sun, Wind } from "lucide-react";
import type { NatureTopicId } from "@/data/natureExplorer";
import { LifeStageDiagram, PlantDiagram, PlantGroupDiagram, ResponsivePlantDiagram, Specimen, SpineDiagram } from "./NatureArtwork";
import BreathingDiagram, { type BreathingAnimal } from "./BreathingDiagram";
import MovementDuck, { type DuckMovement } from "./MovementDuck";

type ActivityProps = { onDiscover: () => void };
type Option = { label: string; correct?: boolean; explanation?: string };

function Question({ question, options, ready = true, onDiscover, illustrations }: ActivityProps & { question: string; options: Option[]; ready?: boolean; illustrations?: string[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const correct = selected !== null && options[selected].correct;
  return <div className="nature-question">
    <span className="nature-kicker">ТВОЕТО ОТКРИТИЕ</span><h3>{question}</h3>
    {!ready && <p className="nature-muted">Прво испробај ги сите означени делови од истражувањето.</p>}
    <div className={`nature-choices${illustrations ? " nature-picture-choices" : ""}`}>{options.map((option, i) => <button type="button" key={option.label} disabled={!ready || !!correct} className={selected === i ? (correct ? "is-correct" : "is-retry") : ""} onClick={() => { setSelected(i); if (option.correct) onDiscover(); }}>{illustrations && <span className="nature-choice-specimen" aria-hidden="true">{illustrations[i]}</span>}<span>{option.label}</span>{selected === i && correct && <Check aria-hidden="true" />}</button>)}</div>
    <p role="status" className={`nature-feedback${correct ? " is-correct" : ""}`}>{selected !== null ? options[selected].explanation || (correct ? "Точно! Го откри правилото. Станицата е освоена." : "Погледни го приказот уште еднаш и обиди се повторно.") : "Набљудувај, испробај, па провери ја твојата идеја."}</p>
  </div>;
}

function useVisited<T extends string = string>(initial: string[] = []) {
  const [visited, setVisited] = useState<string[]>(initial);
  const visit = (id: string) => setVisited(previous => previous.includes(id) ? previous : [...previous, id]);
  return { visited, visit };
}

function Properties({ onDiscover }: ActivityProps) {
  const processes = [
    { label: "Дишење", icon: "🫧", rabbit: "Зема кислород од воздухот преку белите дробови.", plant: "Дише: зема кислород и ослободува јаглерод диоксид. Тоа се случува и дење и ноќе." },
    { label: "Движење", icon: "🐾", rabbit: "Оди, трча и скока со четирите нозе.", plant: "Го насочува растот кон светлината, а цветот се отвора и затвора." },
    { label: "Исхрана", icon: "🥕", rabbit: "Јаде трева, лисја и други делови од растенија.", plant: "Во зелените листови создава храна со помош на светлина, вода и јаглерод диоксид." },
    { label: "Осетливост", icon: "👁️", rabbit: "Со сетилата ја забележува опасноста и бега.", plant: "Реагира на светлината: цветот се отвора на светло и се затвора во темно." },
    { label: "Размножување", icon: "🥚", rabbit: "Раѓа младенчиња, кои потоа растат.", plant: "Создава семиња од кои може да израснат нови глуварчиња." },
    { label: "Растење", icon: "📏", rabbit: "Од мало зајаче расте во возрасен зајак.", plant: "Од мало растение расте во глуварче со развиен корен, листови и цвет." },
  ];
  const [index, setIndex] = useState(0);
  const { visited, visit } = useVisited(["Дишење"]);
  return <><div className="nature-processes">{processes.map((p, i) => <button type="button" key={p.label} aria-pressed={index === i} onClick={() => { setIndex(i); visit(p.label); }}><span aria-hidden="true">{p.icon}</span>{p.label}{visited.includes(p.label) && <Check aria-label="Истражено" />}</button>)}</div>
    <div className="nature-comparison"><div className="nature-observation"><Specimen emoji="🐇" label="Зајак" large /><h3>Зајак</h3><p>{processes[index].rabbit}</p></div><div className="nature-observation"><div className="nature-small-plant"><PlantDiagram flower /></div><h3>Глуварче</h3><p>{processes[index].plant}</p></div></div>
    <Question question="Кои од овие суштества ги имаат шесте животни процеси?" ready={visited.length === 6} options={[{ label: "Само зајакот" }, { label: "И зајакот и глуварчето", correct: true }, { label: "Само глуварчето" }]} onDiscover={onDiscover} /></>;
}

function Breathing({ onDiscover }: ActivityProps) {
  const [animal, setAnimal] = useState<BreathingAnimal>("rabbit");
  const [show, setShow] = useState(false);
  const [breathe, setBreathe] = useState(false);
  const { visited, visit } = useVisited<string>();
  const choices = [{ id: "rabbit", label: "Зајак", emoji: "🐇" }, { id: "fish", label: "Пастрмка", emoji: "🐟" }, { id: "dolphin", label: "Делфин", emoji: "🐬" }] as const;
  return <><div className="nature-tabs" aria-label="Животно за набљудување">{choices.map(a => <button type="button" key={a.id} aria-pressed={animal === a.id} onClick={() => { setAnimal(a.id); if (show) visit(a.id); }}><span aria-hidden="true">{a.emoji}</span>{a.label}{visited.includes(a.id) && <Check aria-hidden="true" />}</button>)}</div>
    <div className={`nature-diagram nature-habitat-${animal === "rabbit" ? "land" : "water"}`}>
      <span className="nature-scene-label">{animal === "rabbit" ? "ВО ВОЗДУХОТ" : "ВО ВОДАТА"}</span>
      <BreathingDiagram animal={animal} show={show} breathe={breathe} />
    </div>
    <div className="nature-tools"><button type="button" aria-pressed={show} onClick={() => { setShow(!show); if (show) setBreathe(false); else visit(animal); }}><Eye aria-hidden="true" />{show ? "Скриј го органот" : "Покажи го органот"}</button><button type="button" aria-pressed={breathe} onClick={() => { setBreathe(!breathe); if (!breathe) { setShow(true); visit(animal); } }}><Wind aria-hidden="true" />{breathe ? "Запри го приказот" : "Следи го здивот"}</button></div>
    <p className="nature-caption">{animal === "fish" ? "Водата влегува низ устата и поминува преку жабрите. Растворениот кислород преминува во телото на рибата." : animal === "dolphin" ? "Делфинот живее во вода, но е цицач. Излегува на површина и вдишува воздух преку дишниот отвор на врвот на главата. Воздухот стигнува до белите дробови." : "Зајакот вдишува воздух со кислород преку носот. Во белите дробови кислородот преминува во крвта."}</p>
    <Question question="Делфинот живее во вода. Со што дише?" ready={visited.length === 3} options={[{ label: "Со жабри" }, { label: "Со бели дробови", correct: true, explanation: "Точно! Живеалиштето само по себе не го одредува органот за дишење. Делфинот дише воздух со бели дробови." }]} onDiscover={onDiscover} /></>;
}

function AnimalMovement({ onDiscover }: ActivityProps) {
  const [mode, setMode] = useState<DuckMovement | "penguin">("walk");
  const [distance, setDistance] = useState(15);
  const { visited, visit } = useVisited(["walk"]);
  return <><div className="nature-tabs">{([{ id: "walk", label: "Одење", icon: "🐾" }, { id: "fly", label: "Летање", icon: "🪽" }, { id: "swim", label: "Пливање", icon: "🌊" }, { id: "penguin", label: "Пингвин", icon: "🐧" }] as const).map(m => <button type="button" key={m.id} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); visit(m.id); }}><span aria-hidden="true">{m.icon}</span>{m.label}</button>)}</div>
    <div className={`nature-movement-scene is-${mode}`}><span className="nature-sun" aria-hidden="true">☀️</span><div className="nature-hills" /><div className="nature-water" /><div className="nature-moving-animal" style={{ left: `calc(${8 + distance * .84}% - ${distance / 100} * var(--nature-moving-width))` }}>{mode === "penguin" ? <Specimen emoji="🐧" label="Пингвин" large /> : <MovementDuck mode={mode} />}</div><span className="nature-ground-label">{mode === "fly" ? "КРИЛЈА" : mode === "swim" || mode === "penguin" ? "ПЛИВАЊЕ" : "НОЗЕ"}</span></div>
    <label className="nature-slider">Придвижи го животното<input type="range" min="0" max="100" value={distance} onChange={e => setDistance(Number(e.target.value))} /></label>
    <p className="nature-caption">{mode === "penguin" ? "Пингвинот е птица што не лета. Неговите крилја му помагаат да плива. И нојот е птица што не лета: тој трча со силни нозе." : mode === "fly" ? "Патката лета со крилја. И лилјакот лета, но тој е цицач!" : mode === "swim" ? "Патката плива со нозете со пловни кожички. Рибите пливаат со помош на перките и движењата на телото." : "Патката оди со две нозе. Зајакот скока, змијата лази, а полжавот ползи."}</p>
    <Question question="Кои движења ги забележа кај патката?" ready={visited.length === 4} options={[{ label: "Само летање" }, { label: "Одење, летање и пливање", correct: true }, { label: "Само пливање" }]} onDiscover={onDiscover} /></>;
}

function PlantMovement({ onDiscover }: ActivityProps) {
  const [mode, setMode] = useState("light");
  const [light, setLight] = useState(0);
  const [closed, setClosed] = useState(false);
  const { visited, visit } = useVisited(["light"]);
  return <><div className="nature-tabs">{[{ id: "light", label: "Кон светлина" }, { id: "climb", label: "Ползавец" }, { id: "trap", label: "Муволовка" }, { id: "flower", label: "Глуварче" }].map(m => <button type="button" key={m.id} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); setClosed(false); visit(m.id); }}>{m.label}</button>)}</div>
    <div className="nature-diagram nature-plant-lab">
      {mode === "light" ? <><span className="nature-light-source" style={{ left: `${50 + light * 32}%` }} aria-hidden="true">☀️</span><PlantDiagram bend={light} /></> : mode === "climb" ? <svg viewBox="0 0 400 330" role="img" aria-label="Ползавец се обвиткува околу потпора"><path d="M245 300V30" stroke="hsl(30 35% 55%)" strokeWidth="12" /><path d="M200 300q-40-35 35-65t0-65 0-65 0-65" fill="none" stroke="hsl(147 43% 39%)" strokeWidth="7" />{[70,140,210].map(y => <path key={y} d={`M220 ${y}q-70-60-65-16 5 26 65 16`} fill="hsl(107 38% 50%)" />)}<path d="M70 300h260" stroke="hsl(30 35% 55%)" strokeWidth="8" /></svg> : <div className={`nature-responsive-plant${closed ? " is-closed" : ""}`}><ResponsivePlantDiagram flytrap={mode === "trap"} closed={closed} /><span>{closed ? (mode === "trap" ? "Листовите се затворени" : "Цветот е затворен") : (mode === "trap" ? "Листовите се отворени" : "Цветот е отворен")}</span></div>}
    </div>
    {mode === "light" ? <label className="nature-slider">Положба на сонцето · лево / десно<input type="range" min="-1" max="1" step=".1" value={light} onChange={e => setLight(Number(e.target.value))} /></label> : mode !== "climb" && <div className="nature-tools"><button type="button" aria-pressed={closed} onClick={() => setClosed(!closed)}>{mode === "trap" ? (closed ? "Ослободи го листот" : "Допри го листот") : (closed ? "Вклучи светлина" : "Премини во ноќ")}</button></div>}
    <p className="nature-caption">{mode === "light" ? "Промената е забрзана на приказот. Во природата стеблото постепено расте кон светлината, а коренот расте надолу." : mode === "climb" ? "Ползавецот постепено се обвиткува околу потпората додека расте." : mode === "trap" ? "Муволовката реагира на допир: нејзините листови можат брзо да се затворат околу инсект. Приказот е поедноставен модел." : "Глуварчето го отвора цветот на светлина, а во темно го затвора. Приказот е поедноставен модел."}</p>
    <Question question="Како младото стебло реагира на светлина?" ready={visited.length === 4} options={[{ label: "Расте кон светлината", correct: true }, { label: "Не реагира" }, { label: "Го извлекува коренот од почвата" }]} onDiscover={onDiscover} /></>;
}

function PlantLab({ germination = false, onDiscover }: ActivityProps & { germination?: boolean }) {
  const [water, setWater] = useState(false);
  const [air, setAir] = useState(false);
  const [light, setLight] = useState(false);
  const [temperature, setTemperature] = useState(8);
  const [day, setDay] = useState(0);
  const [message, setMessage] = useState("");
  const good = water && air && (germination ? temperature >= 15 && temperature <= 30 : light);
  const switches = [{ label: "Вода", active: water, set: setWater, icon: Droplets }, { label: germination ? "Воздух" : "Јаглерод диоксид", active: air, set: setAir, icon: Wind }, ...germination ? [] : [{ label: "Светлина", active: light, set: setLight, icon: Sun }]];
  return <><div className="nature-lab-layout"><div className="nature-lab-controls">{switches.map(s => <button type="button" key={s.label} role="switch" aria-checked={s.active} onClick={() => { s.set(!s.active); setMessage(""); }}><s.icon aria-hidden="true" /><span>{s.label}</span><b>{s.active ? "Има" : "Нема"}</b><i aria-hidden="true" /></button>)}
    {germination && <label className="nature-temperature">Топлина <output>{temperature} °C</output><input type="range" min="5" max="45" value={temperature} onChange={e => { setTemperature(Number(e.target.value)); setMessage(""); }} /><small>За ова семе: соодветно е 15–30 °C</small></label>}</div><div className={`nature-diagram nature-plant-lab${good ? " has-energy" : ""}`}>
      {germination ? <PlantDiagram stage={day} /> : <PlantDiagram food={good} flower={good} />}
      <span className="nature-lab-output">{germination ? ["Семе", "’Ртење", "Никнување", "Младо растение"][day] : good ? "СЕ СОЗДАВА ХРАНА + КИСЛОРОД" : "ШТО МУ НЕДОСТИГА?"}</span>
      {!germination && <div className="nature-energy-icons" aria-hidden="true"><span className={water ? "is-on" : ""}>💧</span><span className={light ? "is-on" : ""}>☀️</span><span className={air ? "is-on" : ""}>CO₂</span></div>}
    </div></div>
    {germination && <div className="nature-tools"><button type="button" disabled={day === 3} onClick={() => { if (good) { setDay(Math.min(3, day + 1)); setMessage("Условите се соодветни. Семето преминува во следната фаза."); } else setMessage(!water ? "Без вода семето не започнува да ’рти. Додај вода." : !air ? "На семето му треба кислород од воздухот за да ’рти." : "Премногу е студено или жешко за ова семе. Намести соодветна топлина."); }}>Набљудувај го растот</button><button type="button" onClick={() => { setDay(0); setMessage(""); }}><RotateCcw aria-hidden="true" />Ново семе</button></div>}
    <p role="status" className="nature-caption">{message || (germination ? "Ова е забрзан модел, не часовник. Испробај различни услови. За ’ртење не се неопходни ниту почва ниту светлина; младото растение со листови потоа има потреба од светлина." : good ? "Листовите создаваат храна и ослободуваат кислород. Водата пристигнува преку коренот, а јаглерод диоксидот од воздухот. Животните јадат готова храна." : "Вклучи ги трите потребни услови и набљудувај што се менува во листовите.")}</p>
    <Question question={germination ? "Кои услови го разбудија семето?" : "Од каде растението ја добива храната?"} ready={germination ? day === 3 : good} options={germination ? [{ label: "Само светлина" }, { label: "Вода, соодветна топлина и воздух", correct: true }, { label: "Готова храна од почвата" }] : [{ label: "Зема готова храна од почвата" }, { label: "Ја создава во зелените делови", correct: true }, { label: "Јаде други растенија" }]} onDiscover={onDiscover} /></>;
}

type SortCard = { name: string; emoji: string; group: string; fact: string; food?: string; clue?: string };
function SortActivity({ cards, groups, onDiscover, xray = false }: ActivityProps & { cards: SortCard[]; groups: string[]; xray?: boolean }) {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [correct, setCorrect] = useState(false);
  const [show, setShow] = useState(false);
  const card = cards[index];
  return <><div className="nature-sort-progress"><span>ПРИМЕРОК {index + 1} / {cards.length}</span><div>{cards.map((c, i) => <i key={c.name} className={i < index || (i === index && correct) ? "is-done" : i === index ? "is-current" : ""} />)}</div></div>
    <div className={`nature-specimen-stage${show ? " is-xray" : ""}`}><Specimen emoji={card.emoji} label={card.name} large />{show && <div className="nature-xray-overlay" aria-hidden="true">{card.group === "’Рбетници" ? <SpineDiagram /> : "∅"}</div>}<h3>{card.name}</h3>{card.clue && <p className="nature-specimen-clue">{card.clue}</p>}{card.food && <p className="nature-food-label">На менито: {card.food}</p>}{xray && <button type="button" className="nature-xray-toggle" aria-pressed={show} onClick={() => setShow(!show)}><Eye aria-hidden="true" />{show ? "Обичен поглед" : "Рендгенски поглед"}</button>}{show && <p>{card.group === "’Рбетници" ? "Има ’рбетен столб во телото." : "Нема ’рбетен столб."} Рендгенскиот приказ е симболичен.</p>}</div>
    <h3 className="nature-sort-question">Во која група припаѓа {card.name.toLocaleLowerCase("mk")}?</h3><div className="nature-sort-options">{groups.map(group => <button type="button" key={group} disabled={correct} className={correct && group === card.group ? "is-correct" : ""} onClick={() => { if (group === card.group) { setCorrect(true); setFeedback(card.fact); if (index === cards.length - 1) onDiscover(); } else setFeedback(`Обиди се повторно. ${card.food ? `Погледни ја храната: ${card.food}.` : xray ? "Провери дали има ’рбетен столб со рендгенскиот поглед." : "Размисли за градбата, размножувањето и покривката на телото."}`); }}>{group}{correct && group === card.group && <Check aria-hidden="true" />}</button>)}</div>
    <p className={`nature-feedback${correct ? " is-correct" : ""}`} role="status">{feedback || "Разгледај го примерокот, па избери група."}</p>
    {correct && <div className="nature-tools">{index < cards.length - 1 ? <button type="button" onClick={() => { setIndex(index + 1); setCorrect(false); setFeedback(""); }}>Следен примерок</button> : <><span className="nature-success"><Check aria-hidden="true" />Сите примероци се подредени!</span><button type="button" onClick={() => { setIndex(0); setCorrect(false); setFeedback(""); }}>Подреди повторно</button></>}</div>}
  </>;
}

const diets: SortCard[] = [
  { name: "Зајак", emoji: "🐇", food: "трева, морков, листови", group: "Тревојади", fact: "Зајакот јаде растителна храна. Тој е тревојад." },
  { name: "Лав", emoji: "🦁", food: "месо од други животни", group: "Месојади", fact: "Лавот јаде други животни. Тој е месојад." },
  { name: "Кафеава мечка", emoji: "🐻", food: "плодови, корења, риби, инсекти", group: "Сештојади", fact: "Кафеавата мечка јаде и растителна и животинска храна. Таа е сештојад." },
  { name: "Срна", emoji: "🦌", food: "трева, листови, млади гранчиња", group: "Тревојади", fact: "Срната е тревојад: јаде делови од растенија." },
  { name: "Еж", emoji: "🦔", food: "инсекти, црви и понекогаш плодови", group: "Сештојади", fact: "Ежот главно јаде мали животни, но може да јаде и растителна храна. Во оваа поделба е сештојад." },
];
const backbones: SortCard[] = [
  { name: "Полжав", emoji: "🐌", group: "Безрбетници", fact: "Школката е надворешна заштита. Полжавот нема ’рбетен столб." },
  { name: "Жаба", emoji: "🐸", group: "’Рбетници", fact: "Жабата има внатрешен скелет со ’рбетен столб." },
  { name: "Пеперутка", emoji: "🦋", group: "Безрбетници", fact: "Пеперутката е инсект. Има надворешна обвивка, но нема ’рбет." },
  { name: "Змија", emoji: "🐍", group: "’Рбетници", fact: "Змијата нема нозе, но има ’рбетен столб! Нозете не се услов за ’рбетник." },
  { name: "Дождовен црв", emoji: "🪱", group: "Безрбетници", fact: "Дождовниот црв има меко тело без ’рбетен столб." },
];
const animalGroups: SortCard[] = [
  { name: "Крап", emoji: "🐟", group: "Риби", clue: "Има перки и жабри. Живее во вода.", fact: "Крапот е риба: има перки и жабри и живее во вода." },
  { name: "Жаба", emoji: "🐸", group: "Водоземци", clue: "Има влажна кожа. Животот го започнува во вода како полноглавец.", fact: "Жабата е водоземец: животот го започнува во вода и има влажна кожа." },
  { name: "Желка", emoji: "🐢", group: "Влечуги", clue: "Има лушпеста кожа и оклоп. Дише со бели дробови.", fact: "Желката е влечуга. Дише со бели дробови и има лушпеста кожа и оклоп." },
  { name: "Пингвин", emoji: "🐧", group: "Птици", clue: "Телото е покриено со пердуви. Има крилја и несе јајца.", fact: "Пингвинот има пердуви и несе јајца. Тој е птица, иако не лета." },
  { name: "Лилјак", emoji: "🦇", group: "Цицачи", clue: "Има влакна и ги храни младенчињата со млеко.", fact: "Лилјакот има влакна и ги храни младенчињата со млеко. Тој е цицач што лета." },
  { name: "Делфин", emoji: "🐬", group: "Цицачи", clue: "Раѓа младенчиња и ги храни со млеко. Дише воздух.", fact: "Делфинот раѓа младенчиња, ги храни со млеко и дише со бели дробови. Тој е цицач." },
];

function Senses({ onDiscover }: ActivityProps) {
  const senses = [
    { id: "smell", label: "Мирис", emoji: "🐻‍❄️", animal: "Поларна мечка", stimulus: "Мирис во воздухот", fact: "Со многу развиеното сетило за мирис ја наоѓа храната." },
    { id: "taste", label: "Вкус", emoji: "🐟", animal: "Сом", stimulus: "Материи растворени во водата", fact: "Има рецептори за вкус и на мустаќите и на површината на телото." },
    { id: "touch", label: "Допир", emoji: "🐾", animal: "Крт", stimulus: "Допир и вибрации", fact: "Чувствителното лице и влакната му помагаат да ја истражува темната почва." },
    { id: "hearing", label: "Слух", emoji: "🦉", animal: "Був", stimulus: "Звучни бранови", fact: "Со многу развиениот слух го забележува движењето на пленот и ноќе." },
    { id: "sight", label: "Вид", emoji: "🦅", animal: "Орел", stimulus: "Светлина", fact: "Со остриот вид го забележува пленот од голема далечина." },
  ];
  const [index, setIndex] = useState(0);
  const [signal, setSignal] = useState(false);
  const { visited, visit } = useVisited<string>();
  const sense = senses[index];
  return <><div className="nature-tabs">{senses.map((s, i) => <button type="button" key={s.id} aria-pressed={i === index} onClick={() => { setIndex(i); setSignal(false); }}>{s.label}{visited.includes(s.id) && <Check aria-hidden="true" />}</button>)}</div>
    <div className={`nature-sense-scene${signal ? " is-signaling" : ""}`}><div className="nature-signal-rings" aria-hidden="true"><i /><i /><i /></div><Specimen emoji={sense.emoji} label={sense.animal} large /><h3>{sense.animal}</h3><p>{signal ? sense.fact : "Испрати дразба за да ја видиш врската со сетилото."}</p><span className="nature-stimulus">{sense.stimulus}</span></div>
    <div className="nature-tools"><button type="button" onClick={() => { setSignal(!signal); visit(sense.id); }}>{signal ? "Запри ја дразбата" : `Испрати дразба: ${sense.label.toLocaleLowerCase("mk")}`}</button></div><p className="nature-caption">Ова се примери за особено развиени сетила. Животните користат повеќе сетила заедно.</p>
    <Question question="Бувот слуша шушкање во темнината. Кое сетило му помага?" ready={visited.length === 5} options={[{ label: "Вкус" }, { label: "Слух", correct: true }, { label: "Мирис" }]} onDiscover={onDiscover} /></>;
}

const butterflyStages = [{ label: "Јајце", emoji: "🥚", fact: "Пеперутката положува јајца на растение." }, { label: "Гасеница (ларва)", emoji: "🐛", fact: "Од јајцето се изведува гасеница. Таа се храни и расте." }, { label: "Кукла", emoji: "🟤", fact: "Во куклата се одвива голема преобразба на телото." }, { label: "Возрасна пеперутка", emoji: "🦋", fact: "Возрасната пеперутка се размножува и повторно полага јајца." }];
const frogStages = [{ label: "Јајца", emoji: "🫧", fact: "Жабата полага јајца во вода." }, { label: "Полноглавец", emoji: "💧", fact: "Полноглавецот има опашка и дише со жабри." }, { label: "Полноглавец со нозе", emoji: "🐾", fact: "Постепено се развиваат задни, па предни нозе." }, { label: "Жаба со опашка", emoji: "🐸", fact: "Младата жаба сè уште има опашка, која постепено се намалува." }, { label: "Возрасна жаба", emoji: "🐸", fact: "Возрасната жаба нема опашка. Дише со бели дробови и преку влажната кожа." }];
function Reproduction({ onDiscover }: ActivityProps) {
  const [animal, setAnimal] = useState("butterfly");
  const [step, setStep] = useState(0);
  const { visited, visit } = useVisited<string>();
  const stages = animal === "frog" ? frogStages : butterflyStages;
  return <><div className="nature-tabs">{[{ id: "butterfly", label: "Пеперутка" }, { id: "frog", label: "Жаба" }, { id: "sheep", label: "Овца" }].map(a => <button type="button" key={a.id} aria-pressed={animal === a.id} onClick={() => { setAnimal(a.id); setStep(0); if (a.id === "sheep") visit(a.id); }}>{a.label}{visited.includes(a.id) && <Check aria-hidden="true" />}</button>)}</div>
    {animal === "sheep" ? <div className="nature-birth"><Specimen emoji="🐑" label="Овца" large /><span aria-hidden="true">＋</span><Specimen emoji="🐑" label="Јагне" /><h3>Овцата раѓа јагне</h3><p>Јагнето цица млеко од мајката, расте и станува овца или овен. Кокошката, жабата и пеперутката, пак, полагаат јајца.</p></div> : <><div className="nature-life-stage"><LifeStageDiagram frog={animal === "frog"} step={step} /><span className="nature-kicker">ФАЗА {step + 1} / {stages.length}</span><h3>{stages[step].label}</h3><p>{stages[step].fact}</p>{animal === "frog" && step >= 2 && step < 4 && <span className="nature-frog-tail" aria-hidden="true">{step === 2 ? "опашка + нозе" : "опашката се намалува"}</span>}</div><div className="nature-cycle-track">{stages.map((s, i) => <button type="button" key={s.label} aria-pressed={i === step} onClick={() => { setStep(i); if (i === stages.length - 1) visit(animal); }}><span aria-hidden="true">{s.emoji}</span>{s.label}</button>)}</div><div className="nature-tools"><button type="button" onClick={() => { const next = (step + 1) % stages.length; setStep(next); if (next === stages.length - 1) visit(animal); }}>{step === stages.length - 1 ? "Циклусот почнува повторно" : "Следна фаза"}</button></div></>}
    <Question question="Кое животно раѓа младенче што цица млеко?" ready={visited.length === 3} options={[{ label: "Пеперутка" }, { label: "Овца", correct: true }, { label: "Жаба" }]} onDiscover={onDiscover} /></>;
}

function FlowerCycle({ onDiscover }: ActivityProps) {
  const stages = [{ label: "Семе", emoji: "🫘", text: "Семето содржи зачеток на ново растение." }, { label: "Младо растение", emoji: "🌱", text: "Кога условите се добри, семето ’рти и растението расте." }, { label: "Возрасно растение", emoji: "🌳", text: "Возрасното растение развива цветови." }, { label: "Опрашување", emoji: "🐝", text: "Поленот се пренесува до толчникот на цветот. Инсектите или ветерот можат да помогнат." }, { label: "Оплодување и плод", emoji: "🍎", text: "По опрашувањето може да дојде до оплодување. Се развиваат семиња, а околу нив плод." }, { label: "Расејување", emoji: "🌬️", text: "Семињата се расејуваат со ветер, вода или животни. Од нив може да израснат нови растенија." }];
  const [step, setStep] = useState(0);
  const [pollinated, setPollinated] = useState(false);
  const { visited, visit } = useVisited(["Семе"]);
  return <><div className="nature-flower-cycle"><div className={`nature-cycle-center${pollinated ? " is-pollinated" : ""}`}>{step === 3 ? <><span className="nature-pollen-bee" aria-hidden="true">🐝</span><Specimen emoji="🌸" label="Цвет што прима полен" large /></> : <Specimen emoji={stages[step].emoji} label={stages[step].label} large />}<h3>{stages[step].label}</h3><p>{stages[step].text}</p></div><div className="nature-cycle-track">{stages.map((s, i) => <button type="button" key={s.label} aria-pressed={step === i} onClick={() => { setStep(i); visit(s.label); }}><span aria-hidden="true">{s.emoji}</span>{s.label}</button>)}</div></div>
    {step === 3 && <div className="nature-tools"><button type="button" aria-pressed={pollinated} onClick={() => setPollinated(!pollinated)}>{pollinated ? "Поленот е пренесен · испробај повторно" : "Помогни ѝ на пчелата: пренеси полен"}</button></div>}
    <Question question="Што се пренесува при опрашување?" ready={visited.length === 6 && pollinated} options={[{ label: "Полен", correct: true, explanation: "Точно! Опрашување е пренесување полен. Оплодувањето е следен, различен процес; потоа можат да се развијат семиња и плод." }, { label: "Готов плод" }, { label: "Корен" }]} onDiscover={onDiscover} /></>;
}

function IdentificationKey({ onDiscover }: ActivityProps) {
  const animals = [{ name: "Коњ", emoji: "🐎", legs: true, second: true, clue: "Четири нозе, тело покриено со влакна.", group: "’Рбетник" }, { name: "Славеј", emoji: "🐦", legs: true, second: false, clue: "Две нозе, крилја и пердуви.", group: "’Рбетник" }, { name: "Дождовен црв", emoji: "🪱", legs: false, second: true, clue: "Нема нозе. Телото е составено од прстени.", group: "Безрбетник" }, { name: "Полжав", emoji: "🐌", legs: false, second: false, clue: "Нема нозе и нема тело од прстени. Има меко тело и школка.", group: "Безрбетник" }];
  const [index, setIndex] = useState(0);
  const [branch, setBranch] = useState<boolean | null>(null);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("");
  const animal = animals[index];
  const choose = (answer: boolean) => {
    if (branch === null) { if (answer !== animal.legs) { setMessage(`Погледни: ${animal.clue}`); return; } setBranch(answer); setMessage("Следи ја избраната гранка до следното прашање."); }
    else if (answer !== animal.second) setMessage(`Обиди се повторно. ${animal.clue}`);
    else { setSolved(true); setMessage(`Го следеше клучот: ${animal.name} · ${animal.group}.`); if (index === animals.length - 1) onDiscover(); }
  };
  return <><div className="nature-key-specimen"><Specimen emoji={animal.emoji} label={animal.name} /><div><span className="nature-kicker">ИСТРАЖИ {index + 1} / 4</span><h3>{animal.name}</h3><p>{animal.clue}</p></div></div><div className="nature-key-tree"><div className={`nature-key-node${branch !== null ? " is-past" : ""}`}>Дали има нозе?</div><div className="nature-key-branches" aria-hidden="true"><span className={branch === true ? "is-followed" : ""}>Да</span><span className={branch === false ? "is-followed" : ""}>Не</span></div>{branch !== null && <div className="nature-key-node">{branch ? "Дали има повеќе од две нозе?" : "Дали телото е од прстени?"}</div>}{solved && <div className="nature-key-result"><Check aria-hidden="true" />{animal.name}<small>{animal.group}</small></div>}</div>
    {!solved && <div className="nature-choices nature-key-answers"><button type="button" onClick={() => choose(true)}>Да</button><button type="button" onClick={() => choose(false)}>Не</button></div>}
    <p role="status" className={`nature-feedback${solved ? " is-correct" : ""}`}>{message || "Започни од горното прашање и следи ја точната гранка."}</p>
    {solved && index < animals.length - 1 && <div className="nature-tools"><button type="button" onClick={() => { setIndex(index + 1); setBranch(null); setSolved(false); setMessage(""); }}>Следно животно</button></div>}
    <p className="nature-caption">Овој мал клуч ги разликува само овие четири животни. За да одредиме дали животно е ’рбетник, проверуваме дали има ’рбетен столб.</p></>;
}

function Representatives({ onDiscover }: ActivityProps) {
  const rounds = [{ group: "Безрбетници", choices: [{ name: "Пчела", emoji: "🐝", correct: true }, { name: "Гулаб", emoji: "🕊️" }, { name: "Жаба", emoji: "🐸" }], fact: "Пчелата е инсект и нема ’рбет." }, { group: "’Рбетници", choices: [{ name: "Морска ѕвезда", emoji: "⭐" }, { name: "Тигар", emoji: "🐅", correct: true }, { name: "Полжав", emoji: "🐌" }], fact: "Тигарот е цицач и има ’рбетен столб." }, { group: "Безрбетници", choices: [{ name: "Змија", emoji: "🐍" }, { name: "Риба", emoji: "🐟" }, { name: "Пајак", emoji: "🕷️", correct: true }], fact: "Пајакот нема ’рбет. Тој има осум нозе и надворешна обвивка." }];
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const round = rounds[index];
  return <><div className="nature-collection-label"><Leaf aria-hidden="true" /><span>ЗБИРКА НА ПРИРОДОНАУЧНИКОТ · {index + 1} / 3</span></div><p className="nature-picture-hint">Допри животно за да го избереш.</p><Question key={index} question={`Кој е претставник на групата „${round.group}“?`} illustrations={round.choices.map(c => c.emoji)} options={round.choices.map(c => ({ label: c.name, correct: !!c.correct, explanation: c.correct ? round.fact : "Провери: дали ова животно има ’рбет? Обиди се повторно." }))} onDiscover={() => { setSolved(true); if (index === rounds.length - 1) onDiscover(); }} /><div className="nature-tools">{index < rounds.length - 1 && <button type="button" disabled={!solved} onClick={() => { setIndex(index + 1); setSolved(false); }}>Разгледај следна група</button>}</div></>;
}

function PlantGroups({ onDiscover }: ActivityProps) {
  const groups = [{ name: "Мовови", emoji: "🌱", example: "Мов", detail: "Немаат семки и немаат вистински корен. Создаваат спори и најчесто живеат на влажни места." }, { name: "Папрати", emoji: "🌿", example: "Папрат", detail: "Немаат семки. Имаат корен, стебло и листови; се размножуваат со спори." }, { name: "Голосемени", emoji: "🌲", example: "Бор", detail: "Имаат семиња на лушпите на шишарките. Семињата не се затворени во плод." }, { name: "Скриеносемени", emoji: "🍎", example: "Јаболкница", detail: "Имаат цветови, а семињата се наоѓаат во плод. Тука припаѓаат и дабот, гравот и грашокот." }];
  const [index, setIndex] = useState(0);
  const { visited, visit } = useVisited(["Мовови"]);
  const [sorting, setSorting] = useState(false);
  const cards = [{ name: "Папрат", emoji: "🌿", group: "Бессемени", fact: "Папратот се размножува со спори и нема семки." }, { name: "Бор", emoji: "🌲", group: "Семени", fact: "Борот е голосемено растение: семињата се на лушпите на шишарките." }, { name: "Мов", emoji: "🌱", group: "Бессемени", fact: "Мовот е бессемено растение и создава спори." }, { name: "Јаболкница", emoji: "🍎", group: "Семени", fact: "Јаболкницата е скриеносемена: семињата се во плодот." }];
  if (sorting) return <><div className="nature-tools"><button type="button" onClick={() => setSorting(false)}><Leaf aria-hidden="true" />Врати се на растителното дрво</button></div><SortActivity cards={cards} groups={["Бессемени", "Семени"]} onDiscover={onDiscover} /></>;
  return <><div className="nature-plant-tree"><div className="nature-key-node">РАСТЕНИЈА</div><div className="nature-tree-labels"><span>Бессемени · спори</span><span>Семени · семиња</span></div><div className="nature-plant-branches">{groups.map((g, i) => <button type="button" key={g.name} aria-pressed={index === i} onClick={() => { setIndex(i); visit(g.name); }}><span aria-hidden="true">{g.emoji}</span>{g.name}{visited.includes(g.name) && <Check aria-hidden="true" />}</button>)}</div></div><div className="nature-plant-detail"><PlantGroupDiagram kind={index} /><div><h3>{groups[index].example}</h3><p>{groups[index].detail}</p></div><span className="nature-seed-symbol" aria-hidden="true">{index < 2 ? "· · ·" : index === 2 ? "🌰" : "🍎"}</span></div><div className="nature-tools"><button type="button" disabled={visited.length !== 4} onClick={() => setSorting(true)}>{visited.length === 4 ? "Подреди ги растенијата" : `Истражи ги групите: ${visited.length} / 4`}</button></div></>;
}

export default function NatureActivity({ topic, onDiscover }: ActivityProps & { topic: NatureTopicId }) {
  switch (topic) {
    case "properties": return <Properties onDiscover={onDiscover} />;
    case "breathing": return <Breathing onDiscover={onDiscover} />;
    case "animal-movement": return <AnimalMovement onDiscover={onDiscover} />;
    case "plant-movement": return <PlantMovement onDiscover={onDiscover} />;
    case "nutrition": return <PlantLab onDiscover={onDiscover} />;
    case "diets": return <SortActivity cards={diets} groups={["Тревојади", "Месојади", "Сештојади"]} onDiscover={onDiscover} />;
    case "senses": return <Senses onDiscover={onDiscover} />;
    case "reproduction": return <Reproduction onDiscover={onDiscover} />;
    case "germination": return <PlantLab germination onDiscover={onDiscover} />;
    case "flower-cycle": return <FlowerCycle onDiscover={onDiscover} />;
    case "backbones": return <SortActivity cards={backbones} groups={["Безрбетници", "’Рбетници"]} xray onDiscover={onDiscover} />;
    case "shared-traits": return <IdentificationKey onDiscover={onDiscover} />;
    case "animal-groups": return <SortActivity cards={animalGroups} groups={["Риби", "Водоземци", "Влечуги", "Птици", "Цицачи"]} onDiscover={onDiscover} />;
    case "representatives": return <Representatives onDiscover={onDiscover} />;
    case "plant-groups": return <PlantGroups onDiscover={onDiscover} />;
  }
}
