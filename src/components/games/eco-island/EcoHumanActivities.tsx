import { useState } from "react";
import { foodChains, type EcoTopicId } from "@/data/ecoIsland";
import { EcoChoices as Choices, EcoRange as Range, EcoToggle as Toggle, EcoWorkbench as Lab } from "./EcoUI";
import { AirScene, ConnectionsScene, EnergyScene, FoodChainScene, GreenhouseScene, HabitatChangeScene, RunoffScene, SavingScene, WasteScene } from "./EcoHumanScenes";

type Props = { onDiscover: () => void };
const add = <T,>(list: T[], item: T) => list.includes(item) ? list : [...list, item];

function HabitatChange({ onDiscover }: Props) {
  const [mode, setMode] = useState<"forest" | "clearing" | "restore">("forest"), [cut, setCut] = useState(5), [years, setYears] = useState(false), [seen, setSeen] = useState(["forest"]);
  const choose = (id: typeof mode) => { setMode(id); setSeen(old => add(old, id)); };
  return <Lab topic="habitat-change" scene={<HabitatChangeScene mode={mode} cut={cut} years={years} onSelect={choose} />} feedback={mode === "forest" ? "Дрвјата даваат храна и засолниште на многу организми." : mode === "clearing" ? "Со сечата се губат засолништа. Животните можат да останат без дом." : years ? "Младите дрвја пораснаа со време и грижа. Обновувањето е долг процес." : "Младите садници се почеток. За нова шума требаат време и грижа."} ready={seen.length === 3 && years} count={`${seen.length} / 3`} onDiscover={onDiscover}>
    <Choices label="Што се случува со шумата?" value={mode} items={[{ id: "forest", name: "Шума" }, { id: "clearing", name: "Сеча" }, { id: "restore", name: "Обновување" }]} onChange={choose} />
    {mode === "clearing" && <Range label="Исечени дрвја во моделот" value={cut} max={8} display={`${cut} од 8`} onChange={setCut} />}
    {mode === "restore" && <Choices label="Време за обновување" value={years ? "later" : "now"} items={[{ id: "now", name: "Денес" }, { id: "later", name: "По многу години" }]} onChange={id => setYears(id === "later")} />}
  </Lab>;
}

function Greenhouse({ onDiscover }: Props) {
  const [level, setLevel] = useState(30), [focus, setFocus] = useState<"sun" | "ground" | "gases">("sun"), [seen, setSeen] = useState(["sun"]), [extremes, setExtremes] = useState<string[]>([]);
  const choose = (id: typeof focus) => { setFocus(id); setSeen(old => add(old, id)); };
  return <Lab topic="greenhouse" scene={<GreenhouseScene level={level} focus={focus} onSelect={choose} />} feedback={focus === "sun" ? "Сонцето ја загрева површината на Земјата." : focus === "ground" ? "Загреаната површина испушта топлинско зрачење." : "Стакленичките гасови враќаат дел од топлината. Дел заминува во вселената."} ready={seen.length === 3 && extremes.length === 2} count={`${seen.length} / 3`} onDiscover={onDiscover}>
    <Choices label="Следи ја енергијата" value={focus} items={[{ id: "sun", name: "Сонце" }, { id: "ground", name: "Земја" }, { id: "gases", name: "Гасови" }]} onChange={choose} />
    <Range label="Количество стакленички гасови" value={level} display={level < 35 ? "Помалку" : level < 70 ? "Повеќе" : "Уште повеќе"} onChange={value => { setLevel(value); if (value < 10 || value > 90) setExtremes(old => add(old, value < 10 ? "low" : "high")); }} />
  </Lab>;
}

type Material = "paper" | "glass" | "plastic";
function Waste({ onDiscover }: Props) {
  const [material, setMaterial] = useState<Material>("paper"), [counts, setCounts] = useState<Record<Material, number>>({ paper: 0, glass: 0, plastic: 0 }), [reuse, setReuse] = useState(false), [reused, setReused] = useState(0);
  const total = counts.paper + counts.glass + counts.plastic;
  const countItem = () => { if (reuse) setReused(old => old + 1); else setCounts(old => ({ ...old, [material]: old[material] + 1 })); };
  return <Lab topic="waste" scene={<WasteScene material={material} counts={counts} reused={reused} reuse={reuse} onSelect={setMaterial} />} feedback={reuse ? "Предметот се користи повторно и не влегува во денешниот отпад." : total ? "Графиконот ги покажува твоите броења. Кој отпад го има најмногу?" : "Избери предмет, изброј го и набљудувај како расте графиконот."} ready={total >= 3 && reused > 0 && Object.values(counts).filter(value => value > 0).length >= 2} count={`${total} отпад · ${reused} повторно`} onDiscover={onDiscover}>
    <Choices<Material> label="Што ќе изброиш?" value={material} items={[{ id: "paper", name: "Хартија" }, { id: "glass", name: "Тегла" }, { id: "plastic", name: "Шише" }]} onChange={setMaterial} />
    <Toggle label="Употреби го предметот повторно" checked={reuse} onChange={setReuse} />
    <button className="eco-button" type="button" onClick={countItem}>{reuse ? "Запиши повторна употреба" : "Додај во табелата"}</button>
  </Lab>;
}

type Source = "sun" | "wind" | "water" | "geothermal" | "coal" | "oil" | "gas";
function Energy({ onDiscover }: Props) {
  const [source, setSource] = useState<Source>("sun"), [stocks, setStocks] = useState({ coal: 5, oil: 5, gas: 5 }), [uses, setUses] = useState(0), [available, setAvailable] = useState(true), [seen, setSeen] = useState<string[]>([]);
  const renewable = source !== "coal" && source !== "oil" && source !== "gas", stock = renewable ? 5 : stocks[source];
  const choose = (id: Source) => { setSource(id); setAvailable(true); };
  const use = () => { if (renewable && available) { setUses(old => old + 1); setSeen(old => add(old, "renewable")); } else if (!renewable && stock > 0) { setUses(old => old + 1); setStocks(old => ({ ...old, [source]: stock - 1 })); if (stock === 1) setSeen(old => add(old, "finite")); } };
  return <Lab topic="energy" scene={<EnergyScene source={source} stock={stock} uses={uses} available={available} onSelect={choose} />} feedback={!renewable ? stock ? "Фосилното гориво се троши. Ново се создава многу побавно од нашето користење." : "Овој примерок гориво е потрошен. Тој не се обновува за неколку години." : available ? "Изворот се обновува. Производството зависи и од условите и опремата." : source === "geothermal" ? "Земјината топлина е тука, но опремата сега не ја користи." : "Изворот е обновлив, но сега нема поволни услови за производство."} ready={seen.length === 2} count={`${seen.length} / 2`} onDiscover={onDiscover}>
    <Choices label="Извор на енергија" value={source} items={[{ id: "sun", name: "Сонце" }, { id: "wind", name: "Ветер" }, { id: "water", name: "Вода" }, { id: "geothermal", name: "Земјина топлина" }, { id: "coal", name: "Јаглен" }, { id: "oil", name: "Нафта" }, { id: "gas", name: "Гас" }]} onChange={choose} columns={3} />
    {renewable && <Toggle label={source === "geothermal" ? "Опремата работи" : "Поволни услови"} checked={available} onChange={setAvailable} />}
    <button className="eco-button" type="button" disabled={renewable ? !available : stock === 0} onClick={use}>Користи енергија</button>
  </Lab>;
}

function Saving({ onDiscover }: Props) {
  const [mode, setMode] = useState<"water" | "energy">("water"), [actions, setActions] = useState([false, false, false, false, false, false]);
  const offset = mode === "water" ? 0 : 3, current = actions.slice(offset, offset + 3);
  const labels = mode === "water" ? ["Поправи ја чешмата", "Пократко туширање", "Собирај дождовница"] : ["Исклучи непотребно светло", "Ефикасна светилка", "Пешачи или вози велосипед"];
  const toggle = (index: number) => setActions(old => old.map((value, i) => i === offset + index ? !value : value));
  return <Lab topic="saving" scene={<SavingScene mode={mode} actions={current} onToggle={toggle} />} feedback={current.every(Boolean) ? "Трите навики помагаат да се намали непотребното трошење ресурси." : mode === "water" ? "Допрете ја чешмата, тушот или бурето. Споредете ја потрошувачката." : "Допрете ги светилките или превозот. Малите навики прават разлика."} ready={actions.every(Boolean)} count={`${actions.filter(Boolean).length} / 6`} onDiscover={onDiscover}>
    <Choices<"water" | "energy"> label="Кој ресурс ќе го чуваш?" value={mode} items={[{ id: "water", name: "Вода" }, { id: "energy", name: "Енергија" }]} onChange={setMode} />
    <div className="eco-toggle-grid">{labels.map((label, i) => <Toggle key={`${mode}-${i}`} label={label} checked={current[i]} onChange={() => toggle(i)} />)}</div>
  </Lab>;
}

function Air({ onDiscover }: Props) {
  const [source, setSource] = useState<"traffic" | "factory">("traffic"), [clean, setClean] = useState(false), [target, setTarget] = useState<"people" | "plants">("people"), [seen, setSeen] = useState(["traffic", "people"]);
  const choose = (id: typeof target) => { setTarget(id); setSeen(old => add(old, id)); };
  return <Lab topic="air" scene={<AirScene source={source} clean={clean} target={target} onSelect={choose} />} feedback={clean ? "Помалку загадување од изворот помага да се заштитат и луѓето и растенијата." : target === "people" ? "Загадениот воздух може да им наштети на органите за дишење." : "Загадувањето може да ги оштети листовите и растот на растенијата."} ready={seen.length === 4 && clean} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices label="Извор на загадување" value={source} items={[{ id: "traffic", name: "Сообраќај" }, { id: "factory", name: "Фабрика" }]} onChange={id => { setSource(id); setSeen(old => add(old, id)); }} />
    <Choices label="Кого го следиш?" value={target} items={[{ id: "people", name: "Луѓе" }, { id: "plants", name: "Растенија" }]} onChange={choose} />
    <Toggle label={source === "traffic" ? "Почист превоз" : "Почиста технологија"} checked={clean} onChange={setClean} />
  </Lab>;
}

function Runoff({ onDiscover }: Props) {
  const [stage, setStage] = useState(0), [stopped, setStopped] = useState(false), [recovery, setRecovery] = useState(0), [focus, setFocus] = useState<"soil" | "water" | "food">("soil"), [seen, setSeen] = useState<string[]>([]);
  const next = () => { if (stopped) setRecovery(old => Math.min(3, old + 1)); else { setStage(old => Math.min(3, old + 1)); setSeen(old => add(old, String(Math.min(3, stage + 1)))); } };
  return <Lab topic="runoff" scene={<RunoffScene stage={stage} stopped={stopped} recovery={recovery} focus={focus} onSelect={setFocus} />} feedback={stopped ? recovery === 3 ? "Со спречен извор, чистење и време, средината може постепено да се обновува." : "Новиот отпад е спречен. Постојното загадување бара чистење и време." : stage === 0 ? "Отпадот на почвата може со дождот да стигне до други места." : stage < 3 ? "Водата може да пренесе загадувачи низ почвата и до водните живеалишта." : "Некои загадувачи можат да стигнат во растенијата и во храната на животните."} ready={seen.length === 3 && stopped && recovery === 3} count={`${seen.length} / 3`} onDiscover={onDiscover}>
    <Choices<"soil" | "water" | "food"> label="Следи ја поврзаноста" value={focus} items={[{ id: "soil", name: "Почва" }, { id: "water", name: "Вода" }, { id: "food", name: "Храна" }]} onChange={setFocus} />
    <Toggle label="Спречи нов отпад" checked={stopped} onChange={value => { setStopped(value); if (!value) setRecovery(0); }} />
    <button className="eco-button" type="button" disabled={stopped ? recovery === 3 : stage === 3} onClick={next}>{stopped ? "Чистење и време" : "Следи го патот"}</button>
  </Lab>;
}

function Connections({ onDiscover }: Props) {
  const [link, setLink] = useState<"shelter" | "pollination" | "decomposition" | "cooperation">("shelter"), [seen, setSeen] = useState(["shelter"]);
  const choose = (id: typeof link) => { setLink(id); setSeen(old => add(old, id)); };
  const facts = { shelter: "Дрвото ѝ дава засолниште на птицата. Живеалиштето е повеќе од храна.", pollination: "Пчелата наоѓа храна, а при посетите може да пренесе полен.", decomposition: "Разградувачите ги враќаат материите во средината. Растенијата сами создаваат храна.", cooperation: "Во колонијата, мравки од ист вид извршуваат различни задачи." };
  return <Lab topic="connections" scene={<ConnectionsScene link={link} onSelect={choose} />} feedback={facts[link]} ready={seen.length === 4} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices label="Врски во градината" value={link} items={[{ id: "shelter", name: "Засолниште" }, { id: "pollination", name: "Опрашување" }, { id: "decomposition", name: "Разградување" }, { id: "cooperation", name: "Соработка" }]} onChange={choose} />
  </Lab>;
}

function FoodChains({ onDiscover }: Props) {
  const [example, setExample] = useState<string>(foodChains[0].id), [assignment, setAssignment] = useState<(string | null)[]>([null, null, null]), [slot, setSlot] = useState(0), [seen, setSeen] = useState<string[]>([]);
  const chain = foodChains.find(item => item.id === example)!, correct = chain.organisms.every((item, i) => assignment[i] === item.id), complete = assignment.every(Boolean);
  const choose = (id: string) => { const next = assignment.map((value, i) => i === slot ? id : value === id ? null : value); setAssignment(next); if (chain.organisms.every((item, i) => next[i] === item.id)) setSeen(old => add(old, example)); };
  return <Lab topic="food-chains" scene={<FoodChainScene organisms={chain.organisms} assignment={assignment} slot={slot} correct={correct} onSelect={setSlot} />} feedback={correct ? "Стрелката води од храната кон организмот што ја јаде." : complete ? "Почни со растението. Стрелката води кон оној што го јаде." : "Допрете место во синџирот, па изберете организам за него."} ready={seen.length === foodChains.length} count={`${seen.length} / ${foodChains.length}`} onDiscover={onDiscover}>
    <Choices label="Кој синџир ќе го составиш?" value={example} items={foodChains.map(item => ({ id: item.id, name: item.name }))} onChange={id => { const next = foodChains.find(item => item.id === id)!; setExample(id); setAssignment(next.organisms.map(() => null)); setSlot(0); }} />
    <Choices label="Избери место" value={String(slot)} items={chain.organisms.map((_, i) => ({ id: String(i), name: ["Прво", "Второ", "Трето"][i] }))} onChange={id => setSlot(Number(id))} />
    <Choices label="Избери организам" value={assignment[slot] ?? ""} items={chain.organisms.map(item => ({ id: item.id, name: item.name }))} onChange={choose} />
  </Lab>;
}

export default function EcoHumanActivity({ topic, onDiscover }: { topic: EcoTopicId; onDiscover: () => void }) {
  switch (topic) { case "habitat-change": return <HabitatChange onDiscover={onDiscover} />; case "greenhouse": return <Greenhouse onDiscover={onDiscover} />; case "waste": return <Waste onDiscover={onDiscover} />; case "energy": return <Energy onDiscover={onDiscover} />; case "saving": return <Saving onDiscover={onDiscover} />; case "air": return <Air onDiscover={onDiscover} />; case "runoff": return <Runoff onDiscover={onDiscover} />; case "connections": return <Connections onDiscover={onDiscover} />; case "food-chains": return <FoodChains onDiscover={onDiscover} />; default: return null; }
}
