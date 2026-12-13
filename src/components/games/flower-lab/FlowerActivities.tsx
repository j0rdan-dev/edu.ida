import { useState, type ReactNode } from "react";
import { cycleStages, dispersalDistance, flowerParts, flowerTopics, germinationReady, germinationStages, innerParts, resourceShare, type FlowerTopicId, type GerminationConditions } from "@/data/flowerLab";
import { FertilizationScene, FlowerAnatomyScene, FlowerPurposeScene, PollinationScene, PollinatorStudyScene, PollenRouteScene } from "./FlowerScenes";
import { AnimalDispersalScene, CycleScene, FruitFormationScene, GerminationScene, SeedInsideScene, SpaceScene, TravelScene } from "./SeedScenes";
import { FlowerChoices as Choices, FlowerSlider as Slider, FlowerToggle as Toggle, FlowerWorkbench } from "./FlowerUI";

type ActivityProps = { onDiscover: () => void };
const add = <T,>(values: T[], value: T) => values.includes(value) ? values : [...values, value];
function Lab({ topic, children, explanation, ...props }: {
  topic: FlowerTopicId; scene: ReactNode; children: ReactNode; feedback: string; ready: boolean; onDiscover: () => void; count?: string; task?: string; explanation?: ReactNode;
}) {
  const info = flowerTopics.find(item => item.id === topic)!;
  return <FlowerWorkbench {...props} task={props.task ?? info.task} explanation={explanation ?? info.explanation} note={info.note}>{children}</FlowerWorkbench>;
}

function Purpose({ onDiscover }: ActivityProps) {
  const [kind, setKind] = useState<"apple" | "tulip" | "grass" | "cluster">("apple"), [stage, setStage] = useState(1), [seen, setSeen] = useState(["apple"]), [fruitSeen, setFruitSeen] = useState(false);
  const stages = ["Пупка", "Цвет", "Плод со семиња"];
  return <Lab topic="purpose" scene={<FlowerPurposeScene kind={kind} stage={stage} />} feedback={stage === 2 ? "По успешно опрашување и оплодување, се создаваат плод и семиња." : kind === "cluster" ? "Соцветие е група од многу ситни цветови. Секој од нив има своја улога." : kind === "grass" ? "И тревите имаат цветови. Цветот не мора да е голем и шарен." : "Цветот е орган за размножување. Неговата приказна продолжува со семиња."} ready={seen.length === 4 && fruitSeen} count={`${seen.length} / 4`} task="Погледни ги четирите примери и барем еден плод со семиња." onDiscover={onDiscover}>
    <Choices label="Кој цвет ќе го разгледаш?" value={kind} items={[{ id: "apple", name: "Јаболкница" }, { id: "tulip", name: "Лале" }, { id: "grass", name: "Трева" }, { id: "cluster", name: "Соцветие" }]} onChange={id => { setKind(id); setSeen(old => add(old, id)); }} />
    <Slider label="Од пупка до плод" value={stage} max={2} display={stages[stage]} onChange={value => { setStage(value); if (value === 2) setFruitSeen(true); }} />
  </Lab>;
}

function Anatomy({ onDiscover, inside = false }: ActivityProps & { inside?: boolean }) {
  const parts = inside ? innerParts : flowerParts;
  const [part, setPart] = useState<string>(parts[0].id), [seen, setSeen] = useState<string[]>([parts[0].id]);
  const selected = parts.find(item => item.id === part)!;
  const choose = (id: string) => { setPart(id); setSeen(old => add(old, id)); };
  return <Lab topic={inside ? "inside" : "parts"} scene={<FlowerAnatomyScene part={part} inside={inside} onSelect={choose} />} feedback={`${selected.name}: ${selected.role}`} ready={seen.length === parts.length} count={`${seen.length} / ${parts.length}`} task="Допрете дел од цветот или изберете копче. Споредете ги улогите на сите шест дела." onDiscover={onDiscover}>
    <Choices label={inside ? "Внатрешни делови на цветот" : "Делови на цветот"} items={parts} value={part} onChange={choose} />
  </Lab>;
}

function Insects({ onDiscover }: ActivityProps) {
  const [transfer, setTransfer] = useState(0);
  return <Lab topic="insects" scene={<PollinationScene mode="insects" transfer={transfer} strength={0} />} feedback={transfer >= 95 ? "Поленот стигна на устенцето на друг цвет од истиот вид. Тоа е опрашување!" : transfer < 30 ? "Пчелата го посетува цветот. Полен се закачува на нејзиното тело." : "Пчелата носи полен додека патува кон следниот цвет."} ready={transfer >= 95} task="Следи ја пчелата сè до устенцето на другиот цвет." onDiscover={onDiscover}>
    <Slider label="Патувањето на пчелата" value={transfer} display={transfer < 30 ? "Зема полен" : transfer < 95 ? "Патува" : "Го пренесува поленот"} onChange={setTransfer} />
    <button type="button" className="fl-action" onClick={() => setTransfer(old => old < 30 ? 35 : 100)}>{transfer < 30 ? "Земи полен" : "Посети го другиот цвет"}</button>
  </Lab>;
}

function Wind({ onDiscover }: ActivityProps) {
  const [strength, setStrength] = useState(45), [transfer, setTransfer] = useState(0), [seen, setSeen] = useState<string[]>([]);
  return <Lab topic="wind" scene={<PollinationScene mode="wind" strength={strength} transfer={transfer} />} feedback={strength === 0 ? "Воздухот мирува. Во овој модел поленот не патува без ветер." : transfer >= 95 ? "Едно зрно стигна до устенцето. Многу други зрна не стигнуваат до цвет." : "Лесниот, сув полен се носи со ветерот. Следи едно зрно до устенцето."} ready={seen.includes("calm") && seen.includes("arrival")} count={`${seen.length} / 2`} task="Спореди мирен воздух со ветер, па следи едно зрно до устенцето." onDiscover={onDiscover}>
    <Slider label="Јачина на ветерот" value={strength} display={strength === 0 ? "Мирен воздух" : strength < 50 ? "Слаб ветер" : "Посилен ветер"} onChange={value => { setStrength(value); if (value === 0) { setTransfer(0); setSeen(old => add(old, "calm")); } }} />
    <Slider label="Следи едно поленово зрно" value={transfer} disabled={strength === 0} display={strength === 0 ? "Вклучи ветер" : transfer >= 95 ? "На устенцето" : "На пат"} onChange={value => { setTransfer(value); if (value >= 95) setSeen(old => add(old, "arrival")); }} />
  </Lab>;
}

function Routes({ onDiscover }: ActivityProps) {
  const [route, setRoute] = useState<"self" | "cross" | "other">("self"), [transfer, setTransfer] = useState(0), [seen, setSeen] = useState<string[]>([]);
  const move = (value: number) => { setTransfer(value); if (value === 100) setSeen(old => add(old, route)); };
  return <Lab topic="routes" scene={<PollenRouteScene route={route} transfer={transfer} />} feedback={transfer < 100 ? "Помести го зрното од прашничката кеса до устенцето." : route === "other" ? "Различен вид: во овој пример поленот е некомпатибилен и не води до оплодување." : route === "self" ? "Самоопрашување: поленот стигна на устенцето на истиот цвет." : "Вкрстено опрашување: поленот стигна на друго растение од истиот вид."} ready={seen.length === 3} count={`${seen.length} / 3`} task="Испробај ги трите патишта и спореди ги резултатите." onDiscover={onDiscover}>
    <Choices label="Пат на поленот" value={route} items={[{ id: "self", name: "Истиот цвет" }, { id: "cross", name: "Друг цвет · ист вид" }, { id: "other", name: "Друг вид растение" }]} onChange={id => { setRoute(id); setTransfer(0); }} />
    <Slider label="Пренеси полен" value={transfer} display={transfer === 100 ? "Пристигна" : "На пат"} onChange={move} />
  </Lab>;
}

function Observation({ onDiscover }: ActivityProps) {
  const [night, setNight] = useState(false), [prediction, setPrediction] = useState("1"), [minutes, setMinutes] = useState(0), [visits, setVisits] = useState([0, 0, 0]), [seen, setSeen] = useState<string[]>([]);
  const observe = () => {
    const examples = night ? [[1, 1, 4], [0, 2, 3], [1, 0, 5]] : [[3, 4, 1], [2, 3, 2], [4, 2, 1]];
    setVisits(old => old.map((count, i) => count + examples[minutes % 3][i])); setMinutes(old => old + 1); setSeen(old => add(old, night ? "night" : "day"));
  };
  const biggest = visits.indexOf(Math.max(...visits)) + 1;
  return <Lab topic="observation" scene={<PollinatorStudyScene night={night} visits={visits} />} feedback={minutes ? `${minutes} моделски минути. Цвет ${biggest} засега има најмногу посети. Претпоставката беше: цвет ${prediction}.` : "Предвиди кој цвет ќе има најмногу посети. Потоа набљудувај еднакви временски интервали."} ready={seen.length === 2} count={`${seen.length} / 2`} task="Набљудувај барем еден моделски интервал дење и еден ноќе. Броевите се пример, не вистинско мерење." onDiscover={onDiscover}>
    <Choices label="Време за набљудување" value={night ? "night" : "day"} items={[{ id: "day", name: "Дење" }, { id: "night", name: "Ноќе" }]} onChange={id => { setNight(id === "night"); setMinutes(0); setVisits([0, 0, 0]); }} />
    <Choices label="Твојата претпоставка" value={prediction} items={[{ id: "1", name: "Цвет 1" }, { id: "2", name: "Цвет 2" }, { id: "3", name: "Цвет 3" }]} onChange={setPrediction} />
    <button type="button" className="fl-action" onClick={observe}>Набљудувај 1 минута</button>
  </Lab>;
}

function Fertilization({ onDiscover }: ActivityProps) {
  const [step, setStep] = useState(0), [seen, setSeen] = useState([0]);
  const details = ["Поленот стигнува на устенцето. Ова е опрашување, а не оплодување.", "Поленовата цевка расте низ столпчето кон семеновиот зачеток.", "Во семеновиот зачеток, машка полова клетка се спојува со јајце-клетката. Тоа е оплодување.", "Оплодениот семенов зачеток се развива во семе. Плодницата се развива во плод."];
  return <Lab topic="fertilization" scene={<FertilizationScene step={step} />} feedback={details[step]} ready={seen.length === 4} count={`${seen.length} / 4`} task="Погледни ги сите четири чекори и разликувај опрашување од оплодување." onDiscover={onDiscover}>
    <Slider label="Чекори до оплодување" value={step} max={3} display={`${step + 1} / 4`} onChange={value => { setStep(value); setSeen(old => add(old, value)); }} />
    <button type="button" className="fl-action" onClick={() => { const next = (step + 1) % 4; setStep(next); setSeen(old => add(old, next)); }}>Следен чекор</button>
  </Lab>;
}

function Fruit({ onDiscover }: ActivityProps) {
  const [fruit, setFruit] = useState<"pepper" | "tomato" | "pea">("tomato"), [stage, setStage] = useState(0), [cutaway, setCutaway] = useState(false), [seen, setSeen] = useState<string[]>([]);
  const move = (value: number) => { setStage(value); if (value === 3) { setCutaway(true); setSeen(old => add(old, fruit)); } };
  return <Lab topic="fruit" scene={<FruitFormationScene fruit={fruit} stage={stage} cutaway={cutaway && stage >= 2} />} feedback={stage === 0 ? "Во цветот има плодница со семенови зачетоци." : stage === 1 ? "По оплодувањето плодницата расте, а венечните ливчиња свенуваат." : "Плодница → плод. Семенови зачетоци → семиња. Откриј ги семињата внатре!"} ready={seen.length === 3} count={`${seen.length} / 3`} task="Отвори зрел плод со семиња кај домат, пиперка и грашок." onDiscover={onDiscover}>
    <Choices label="Кој плод ќе порасне?" value={fruit} items={[{ id: "tomato", name: "Домат" }, { id: "pepper", name: "Пиперка" }, { id: "pea", name: "Грашок" }]} onChange={id => { setFruit(id); setStage(0); setCutaway(false); }} />
    <Slider label="Созревање на плодот" value={stage} max={3} display={["Цвет", "Расте плодницата", "Зрел плод", "Внатре во плодот"][stage]} onChange={move} />
  </Lab>;
}

function Seed({ onDiscover }: ActivityProps) {
  const [part, setPart] = useState("coat"), [open, setOpen] = useState(false), [seen, setSeen] = useState<string[]>([]);
  const roles: Record<string, string> = { coat: "Семената обвивка го заштитува ембрионот.", food: "Во двата семени листа на гравот има резервна храна за почетниот раст.", embryo: "Ембрионот има почетоци на коренче, стебленце и ливчиња. Тој ќе стане ново растение." };
  const choose = (id: string) => { setPart(id); if (open) setSeen(old => add(old, id)); };
  return <Lab topic="seed" scene={<SeedInsideScene part={part} open={open} onSelect={id => { setPart(id); setOpen(true); setSeen(old => add(old, id)); }} />} feedback={open ? roles[part] : "Допрете го семето за да го отворите, па допрете дел внатре."} ready={seen.length === 3} count={`${seen.length} / 3`} task="Отвори го семето и истражи ги неговите три главни дела." onDiscover={onDiscover}>
    <Toggle label="Отвори го семето" checked={open} onChange={value => { setOpen(value); if (value) setSeen(old => add(old, part)); }} />
    <Choices label="Делови на семето" value={part} items={[{ id: "coat", name: "Обвивка" }, { id: "food", name: "Резервна храна" }, { id: "embryo", name: "Ембрион" }]} onChange={choose} />
  </Lab>;
}

function Space({ onDiscover }: ActivityProps) {
  const [count, setCount] = useState(6), [spread, setSpread] = useState(false), [seen, setSeen] = useState(["close"]);
  return <Lab topic="space" scene={<SpaceScene count={count} spread={spread} />} feedback={spread ? "Истиот број семиња е на повеќе места. Така младите растенија помалку си пречат." : "Збиените растенија ги делат водата, светлината, просторот и минералните материи."} ready={seen.length === 2} count={`${seen.length} / 2`} task="Спореди го истиот број семиња збиени и распространети." explanation={<><p>{flowerTopics.find(item => item.id === "space")!.explanation}</p><p>Показател во моделот: {resourceShare(count, spread)} од 100 релативни делови. Ова е споредба, а не измерена количина.</p></>} onDiscover={onDiscover}>
    <Choices label="Распоред на семињата" value={spread ? "spread" : "close"} items={[{ id: "close", name: "Збиени" }, { id: "spread", name: "Распространети" }]} onChange={id => { setSpread(id === "spread"); setSeen(old => add(old, id)); }} />
    <Slider label="Број на млади растенија" value={count} min={3} max={9} display={`${count} растенија`} onChange={setCount} />
  </Lab>;
}

function Animals({ onDiscover }: ActivityProps) {
  const [method, setMethod] = useState<"eat" | "hook" | "bury">("eat"), [step, setStep] = useState(0), [seen, setSeen] = useState<string[]>([]);
  const names = ["Покрај растението", "Преземање", "Патување", "На ново место"];
  return <Lab topic="animals" scene={<AnimalDispersalScene method={method} step={step} />} feedback={method === "eat" ? "Некои семиња од изедените плодови го преживуваат варењето и излегуваат со изметот." : method === "hook" ? "Кукичките се закачуваат за крзно или облека, па подоцна се откачуваат подалеку." : "Животното носи и закопува семе. Ако остане неизедено, во добри услови може да изрти."} ready={seen.length === 3} count={`${seen.length} / 3`} task="Следи ги трите начини сè до оставањето на семето на ново место." onDiscover={onDiscover}>
    <Choices label="Животински превоз" value={method} items={[{ id: "eat", name: "Изеден плод" }, { id: "hook", name: "Кукички" }, { id: "bury", name: "Закопување" }]} onChange={id => { setMethod(id); setStep(0); }} />
    <Slider label="Патувањето на семето" value={step} max={3} display={names[step]} onChange={value => { setStep(value); if (value === 3) setSeen(old => add(old, method)); }} />
  </Lab>;
}

function Travel({ onDiscover }: ActivityProps) {
  const [mode, setMode] = useState<"wind" | "water" | "burst">("wind"), [force, setForce] = useState(50), [released, setReleased] = useState(false), [run, setRun] = useState(0), [shape, setShape] = useState<"parachute" | "wing">("parachute"), [seen, setSeen] = useState<string[]>([]);
  const release = () => { setReleased(true); setRun(old => old + 1); setSeen(old => add(old, mode)); };
  return <Lab topic="travel" scene={<TravelScene mode={mode} force={force} released={released} shape={shape} run={run} />} feedback={mode === "wind" ? "Ветерот носи семиња и плодови со крилца или влакненца." : mode === "water" ? "Пловечкиот кокосов плод го носи семето до ново место." : force < 60 ? "Мешунката сè уште е зелена. Зрелата и сува мешунка може да се распукне." : "Зрелата мешунка се суши и при распукување ги исфрла семињата."} ready={seen.length === 3} count={`${seen.length} / 3`} task="Испробај ветер, вода и распукување. За мешунката најпрво зголеми го сушењето." explanation={<><p>{flowerTopics.find(item => item.id === "travel")!.explanation}</p><p>Релативна патека во избраниот модел: {dispersalDistance(mode, force)} од 100. Не споредуваме вистински растојанија меѓу трите начини.</p></>} onDiscover={onDiscover}>
    <Choices label="Начин на расејување" value={mode} items={[{ id: "wind", name: "Ветер" }, { id: "water", name: "Вода" }, { id: "burst", name: "Мешунка" }]} onChange={id => { setMode(id); setReleased(false); setForce(50); }} />
    <Slider label={mode === "wind" ? "Јачина на ветерот" : mode === "water" ? "Јачина на водното движење" : "Сушење на зрелата мешунка"} value={force} display={mode === "burst" ? force >= 60 ? "Сува и зрела" : "Уште се суши" : force === 0 ? "Мирување" : force < 60 ? "Послабо" : "Посилно"} onChange={value => { setForce(value); setReleased(false); }} />
    {mode === "wind" && <Choices<"parachute" | "wing"> label="Летачка форма" value={shape} items={[{ id: "parachute", name: "Падобранче" }, { id: "wing", name: "Крилце" }]} onChange={id => { setShape(id); setReleased(false); }} />}<button type="button" className="fl-action" disabled={mode === "burst" ? force < 60 : force === 0} onClick={release}>{mode === "burst" ? "Распукни ја мешунката" : released ? "Повтори го патувањето" : "Пушти го семето"}</button>
  </Lab>;
}

function Conditions({ onDiscover }: ActivityProps) {
  const [conditions, setConditions] = useState<GerminationConditions>({ water: true, oxygen: true, warmth: false }), [light, setLight] = useState(true), [stage, setStage] = useState(0), [seen, setSeen] = useState<string[]>([]), [attempted, setAttempted] = useState(false);
  const ready = germinationReady(conditions);
  const change = (key: keyof GerminationConditions, value: boolean) => { setConditions(old => ({ ...old, [key]: value })); setStage(0); setAttempted(false); };
  const advance = () => { setAttempted(true); if (ready) setStage(old => Math.min(5, old + 1)); setSeen(old => add(old, ready ? "ready" : "blocked")); };
  const missing = !conditions.water ? "вода" : !conditions.oxygen ? "кислород" : "соодветна топлина";
  return <Lab topic="conditions" scene={<GerminationScene stage={stage} {...conditions} light={light} />} feedback={!ready ? `${attempted ? "Семето не започна да ’рти. " : ""}Недостига ${missing}. Промени само еден услов и спореди.` : !light ? "Гравчето може да почне да ’рти и во темно. За подоцнежен раст на зеленото растение е потребна светлина." : stage ? "Условите се поволни: семето набабрува, обвивката се отвора, па се појавува коренче." : "Вода, кислород и соодветна топлина: обиди се да го разбудиш семето."} ready={seen.length === 2 && stage >= 3} count={`${seen.length} / 2`} task="Испробај недостиг на еден услов, па поволни услови до појавата на коренче. Можеш да пробаш и во темно." onDiscover={onDiscover}>
    <div className="fl-condition-grid"><Toggle label="Вода" checked={conditions.water} onChange={value => change("water", value)} /><Toggle label="Кислород" checked={conditions.oxygen} onChange={value => change("oxygen", value)} /><Toggle label="Соодветна топлина" checked={conditions.warmth} onChange={value => change("warmth", value)} /><Toggle label="Светлина" checked={light} onChange={setLight} /></div>
    <button type="button" className="fl-action" onClick={advance}>Набљудувај раст</button>
  </Lab>;
}

function Germination({ onDiscover }: ActivityProps) {
  const [stage, setStage] = useState(0), [seen, setSeen] = useState([0]);
  const move = (value: number) => { setStage(value); setSeen(old => add(old, value)); };
  return <Lab topic="germination" scene={<GerminationScene stage={stage} />} feedback={germinationStages[stage].detail} ready={seen.length === 8} count={`${seen.length} / 8`} task="Погледни ги сите осум чекори и забележи што расте прво." onDiscover={onDiscover}>
    <Slider label="Чекор на ’ртење" value={stage} max={7} display={`${stage + 1} / 8 · ${germinationStages[stage].name}`} onChange={move} />
    <div className="fl-inline"><button className="fl-plain" type="button" onClick={() => move(Math.max(0, stage - 1))}>Претходен чекор</button><button className="fl-action" type="button" onClick={() => move((stage + 1) % 8)}>Следен чекор</button></div>
  </Lab>;
}

function Cycle({ onDiscover }: ActivityProps) {
  const [plant, setPlant] = useState<"bean" | "tree" | "tulip">("bean"), [step, setStep] = useState(0), [season, setSeason] = useState<"growing" | "winter" | "spring">("growing"), [seen, setSeen] = useState([0]), [plants, setPlants] = useState(["bean"]);
  const move = (value: number) => { setStep(value); setSeason("growing"); setSeen(old => add(old, value)); };
  const feedback = season === "winter" ? plant === "bean" ? "Едногодишниот грав го заврши животот. Остануваат семињата за новата генерација." : plant === "tulip" ? "Надземните делови на лалето можат да изумрат, а луковицата останува жива." : "Повеќегодишното дрво останува живо и во сезоната на мирување." : season === "spring" ? plant === "bean" ? "Од семе расте НОВО растение. Старото едногодишно растение не оживеа." : "ИСТОТО повеќегодишно растение расте повторно. И лалето е повеќегодишно, иако не е дрво." : cycleStages[step].detail;
  return <Lab topic="cycle" scene={<CycleScene plant={plant} step={step} nextYear={season === "spring"} winter={season === "winter"} onStep={move} />} feedback={feedback} ready={seen.length === 6 && plants.length === 3 && season === "spring"} count={`${seen.length} / 6`} task="Допрете број во кругот или движете го лизгачот. Посетете ги шесте фази и трите примери, па следната пролет." onDiscover={onDiscover}>
    <Choices label="Животен век на растението" value={plant} items={[{ id: "bean", name: "Грав · една сезона" }, { id: "tree", name: "Дрво · повеќе години" }, { id: "tulip", name: "Лале · повеќе години" }]} onChange={id => { setPlant(id); setSeason("growing"); setPlants(old => add(old, id)); }} />
    <Slider label="Фаза на животниот циклус" value={step} max={5} display={`${step + 1} / 6 · ${cycleStages[step].name}`} onChange={move} />
    <button className="fl-action" type="button" onClick={() => { setStep(5); setSeen(old => add(old, 5)); setSeason(old => old === "growing" ? "winter" : old === "winter" ? "spring" : "growing"); }}>{season === "growing" ? "Крај на сезоната" : season === "winter" ? "Следна пролет" : "Врати ги фазите"}</button>
  </Lab>;
}

export default function FlowerActivity({ topic, onDiscover }: { topic: FlowerTopicId; onDiscover: () => void }) {
  if (topic === "parts" || topic === "inside") return <Anatomy inside={topic === "inside"} onDiscover={onDiscover} />;
  const activities = { purpose: Purpose, insects: Insects, wind: Wind, routes: Routes, observation: Observation, fertilization: Fertilization, fruit: Fruit, seed: Seed, space: Space, animals: Animals, travel: Travel, conditions: Conditions, germination: Germination, cycle: Cycle };
  const Activity = activities[topic];
  return <Activity onDiscover={onDiscover} />;
}
