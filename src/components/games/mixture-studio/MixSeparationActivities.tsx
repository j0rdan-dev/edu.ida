import { useState } from "react";
import { crystallizationBalance, decantBalance, sieveResult, type MixTopicId } from "@/data/mixtureStudio";
import { MixChoices, MixRange, MixToggle, MixWorkbench } from "./MixUI";
import { CrystallizationScene, DecantScene, FiltrationScene, MagnetScene, SandFilterScene, SeparationScene, SievingScene } from "./MixSeparationScenes";

function useSeen<T extends string | number>(initial: T) {
  const [seen, setSeen] = useState<T[]>([initial]);
  return [seen, (value: T) => setSeen(old => old.includes(value) ? old : [...old, value])] as const;
}
type Props = { topic: MixTopicId; onDiscover: () => void };
function Sieve({ onDiscover }: Props) {
  const [aperture, setAperture] = useState(2), [progress, setProgress] = useState(0), [seen, mark] = useSeen<number>(2), result = sieveResult(aperture);
  const change = (value: number) => { setAperture(value); mark(value); setProgress(0); };
  const feedback = progress < 80 ? "Помести го просејувањето: помалите зрна паѓаат, поголемите остануваат. Промени ги и отворите." : `${result.passed} зрна поминаа, ${result.retained} останаа. Низ овој отвор поминуваат само потесните зрна.`;
  return <MixWorkbench topic="sieving" scene={<SievingScene aperture={aperture} progress={progress} onAperture={change} />} feedback={feedback} ready={seen.length >= 2 && progress >= 80} count={`${seen.length} отвори`} onDiscover={onDiscover}><MixRange label="Големина на отворите" value={aperture} onChange={change} min={1} max={4} display={`${aperture} · модел`} /><MixRange label="Просејување" value={progress} onChange={setProgress} display={`${progress}%`} /></MixWorkbench>;
}
function Decant({ onDiscover }: Props) {
  const [settling, setSettling] = useState(0), [pouring, setPouring] = useState(0), [cloudy, setCloudy] = useState(false), balance = decantBalance(settling, pouring);
  const pour = (value: number) => { setPouring(value); if (settling < 50 && value > 0) setCloudy(true); };
  const feedback = pouring === 0 ? "Прво пробај одлевање без чекање. Потоа врати, остави песокот да се наталожи и одлеј внимателно." : settling < 50 ? "Ситниот песок уште лебди: дел преминува со водата. Почекај да се наталожи." : pouring > 80 ? "Премногу навалување го вознемирува талогот. И по одлевање малку вода останува со песокот." : "Бистрата вода се одлева над талогот. Песокот и малку вода остануваат во првиот сад.";
  return <MixWorkbench topic="decantation" scene={<DecantScene settling={settling} pouring={pouring} onSettle={() => { setSettling(settling >= 80 ? 0 : 100); setPouring(0); }} />} feedback={feedback} ready={cloudy && settling >= 80 && pouring >= 70} count={`Остануваат ${Math.round(balance.retainedWater)} делови вода`} onDiscover={onDiscover}><MixRange label="Таложење" value={settling} onChange={value => { setSettling(value); setPouring(0); }} display={settling >= 80 ? "Наталожено" : "Чекање"} /><MixRange label="Внимателно одлевање" value={pouring} onChange={pour} display={`${pouring}%`} /></MixWorkbench>;
}
type Sample = "sand" | "salt" | "both";
type FilterPart = "paper" | "residue" | "filtrate";
function Filter({ onDiscover }: Props) {
  const [sample, setSample] = useState<Sample>("sand"), [progress, setProgress] = useState(0), [part, setPart] = useState<FilterPart>("paper"), [processed, mark] = useSeen<Sample>("sand");
  const run = (value: number) => { setProgress(value); if (value >= 80) mark(sample); };
  const partText = part === "paper" ? "Хартијата задржува нерастворени зрна." : part === "residue" ? sample === "salt" ? "Нема песок за да остане на хартијата." : "Песокот останува како остаток на хартијата." : sample === "sand" ? "Филтратот е водата што поминала низ филтерот." : "Филтратот е солен раствор: растворената сол поминала со водата.";
  return <MixWorkbench topic="filtration" scene={<FiltrationScene sample={sample} progress={progress} part={part} onPart={setPart} />} feedback={`${partText} ${progress < 80 ? "Протечи ја смесата низ филтерот." : sample === "both" ? "Песокот и солта завршија на различни места!" : "Спореди и со другата смеса."}`} ready={processed.includes("both") && processed.includes("salt") && progress >= 80} onDiscover={onDiscover}><MixChoices<Sample> label="Смеса за филтрирање" items={[{ id: "sand", name: "Песок" }, { id: "salt", name: "Сол" }, { id: "both", name: "Песок + сол" }]} value={sample} onChange={value => { setSample(value); setProgress(0); }} columns={3} /><MixRange label="Протекување" value={progress} onChange={run} display={`${progress}%`} /><MixChoices<FilterPart> label="Делови на филтрирањето" items={[{ id: "paper", name: "Хартија" }, { id: "residue", name: "Остаток" }, { id: "filtrate", name: "Филтрат" }]} value={part} onChange={setPart} columns={3} /></MixWorkbench>;
}
function SandFilter({ onDiscover }: Props) {
  const [fine, setFine] = useState(true), [progress, setProgress] = useState(0), [hidden, setHidden] = useState(false), [processed, setProcessed] = useState<boolean[]>([]);
  const run = (value: number) => { setProgress(value); if (value >= 80) setProcessed(old => old.includes(fine) ? old : [...old, fine]); };
  const feedback = "Оваа вода не се пие. " + (hidden ? "И во бистра вода може да останат микроорганизми и растворени материи." : progress < 80 ? "Пушти ја водата низ слоевите и спореди со и без фин песок." : fine ? "Финиот песок задржува повеќе видливи честички. Бистро не значи безбедно за пиење." : "Крупните отвори пропуштаат повеќе ситни честички.");
  return <MixWorkbench topic="sand-filter" scene={<SandFilterScene fine={fine} progress={progress} hidden={hidden} onFine={value => { setFine(value); setProgress(0); }} />} feedback={feedback} ready={processed.length === 2 && hidden} onDiscover={onDiscover}><div className="mix-inline"><MixToggle label="Фин песочен слој" checked={fine} onChange={value => { setFine(value); setProgress(0); }} /><MixToggle label="Провери скриено" checked={hidden} onChange={setHidden} /></div><MixRange label="Протекување низ слоевите" value={progress} onChange={run} display={`${progress}%`} /></MixWorkbench>;
}
function Crystals({ onDiscover }: Props) {
  const [water, setWater] = useState(100), [seen, mark] = useSeen<number>(100), balance = crystallizationBalance(water);
  const change = (value: number) => { setWater(value); if (value <= 50) mark(50); if (value === 0) mark(0); };
  const feedback = water === 0 ? "Водата испари. Сите 8 модел-делови сол останаа како кристали." : balance.crystals > 0 ? "Веќе се создаваат кристали, иако уште има вода. Испарува водата, солта останува." : "Намалувај ја водата. Растворот се концентрира; солта не испарува со неа.";
  return <MixWorkbench topic="crystallization" scene={<CrystallizationScene water={water} onWater={change} />} feedback={feedback} ready={seen.includes(50) && seen.includes(0)} count={`${balance.dissolved.toFixed(1)} растворени + ${balance.crystals.toFixed(1)} кристални = 8`} onDiscover={onDiscover}><MixRange label="Преостаната вода" value={water} onChange={change} display={`${water}% · модел`} /><div className="mix-inline"><button className="mix-secondary" type="button" onClick={() => change(50)}>Испари половина</button><button className="mix-secondary" type="button" onClick={() => change(0)}>Испари ја водата</button></div></MixWorkbench>;
}
function Magnet({ onDiscover }: Props) {
  const [position, setPosition] = useState(0), [collected, setCollected] = useState(false);
  const move = (value: number) => { setPosition(value); setCollected(false); };
  const feedback = collected ? "Железото е во посебен сад. Песокот и бакарот останаа: магнетот не ги привлекува сите метали." : position >= 70 ? "Железните зрна се на магнетот. Однеси ги во другиот сад." : "Приближи го магнетот до песокот, железото и бакарот. Кои зрна ќе се поместат?";
  return <MixWorkbench topic="magnet" scene={<MagnetScene position={position} collected={collected} onMove={() => move(position >= 70 ? 0 : 100)} />} feedback={feedback} ready={collected} onDiscover={onDiscover}><MixRange label="Приближи го магнетот" value={position} onChange={move} display={position >= 70 ? "Блиску" : "Далеку"} /><button className="mix-button" type="button" disabled={position < 70 || collected} onClick={() => setCollected(true)}>Однеси го железото</button></MixWorkbench>;
}
type Recipe = "sand-salt" | "iron-sugar" | "beans";
const methods = [{ id: "water", name: "Вода" }, { id: "sieve", name: "Сито" }, { id: "decant", name: "Одлевање" }, { id: "filter", name: "Филтер" }, { id: "evaporate", name: "Испарување" }, { id: "magnet", name: "Магнет" }] as const;
type Method = typeof methods[number]["id"];
const recipes: Record<Recipe, readonly Method[]> = { "sand-salt": ["water", "filter", "evaporate"], "iron-sugar": ["magnet", "water", "filter", "evaporate"], beans: ["sieve"] };
const hints: Record<Recipe, readonly string[]> = {
  "sand-salt": ["Сува сол и песок. Што ќе ја раствори само солта?", "Солта е растворена, песокот не е. Како да го задржиш песокот?", "Песокот е на филтерот, солта е во водата. Како да добиеш кристали?", "Песокот и кристалите сол се во посебни садови!"],
  "iron-sugar": ["Железо, шеќер и креда. Прво извлечи го железото.", "Железото е одвоено. Што ќе го раствори шеќерот?", "Кредата не е растворена. Задржи ја, а пушти го шеќерниот раствор.", "Кредата е одвоена, шеќерот е во водата. Што ќе ја отстрани водата?", "Железото, кредата и шеќерните кристали се одвоени!"],
  beans: ["Кои отвори пропуштаат вода, а задржуваат грав?", "Водата помина, гравот остана во цедалката!"],
};
function Separation({ onDiscover }: Props) {
  const [recipe, setRecipe] = useState<Recipe>("sand-salt"), [method, setMethod] = useState<Method>("water"), [step, setStep] = useState(0), [last, setLast] = useState<Method | null>(null), [message, setMessage] = useState("");
  const complete = step === recipes[recipe].length;
  const apply = () => {
    setLast(method);
    if (complete) { setMessage("Смесата е разделена. Можеш да пробаш друг пример. "); return; }
    if (recipes[recipe][step] === method) { setStep(old => old + 1); setMessage(""); return; }
    const wet = recipe === "beans" || step >= (recipe === "iron-sugar" ? 2 : 1);
    setMessage(method === "decant" ? recipe === "beans" ? "Одлевањето вади дел од водата. Испробај цедалка. " : !wet ? "Сувата смеса нема течност за одлевање. " : "Одлевањето не ја вади растворената сол или шеќер од водата. " : method === "water" && recipe === "iron-sugar" && step === 0 ? "Водата го раствора шеќерот. Прво издвој го железото. " : method === "filter" && !wet ? "Прво е потребна течност за филтрирање. " : method === "magnet" ? "Тука нема слободно железо за магнетот. " : "Овој модел следи еден можен редослед. Погледни го следниот чекор. ");
  };
  return <MixWorkbench topic="separation-lab" scene={<SeparationScene recipe={recipe} step={step} lastMethod={last} selectedMethod={method} onMethod={value => { if (methods.some(item => item.id === value)) setMethod(value as Method); }} />} feedback={`${message}${hints[recipe][step]}`} ready={complete} count={`${step} / ${recipes[recipe].length} чекори`} onDiscover={onDiscover}><MixChoices<Recipe> label="Смеса за раздвојување" items={[{ id: "sand-salt", name: "Сол + песок" }, { id: "iron-sugar", name: "Железо + шеќер" }, { id: "beans", name: "Грав + вода" }]} value={recipe} onChange={value => { setRecipe(value); setStep(0); setLast(null); setMessage(""); }} columns={3} /><MixChoices<Method> label="Постапка" items={methods} value={method} onChange={setMethod} columns={3} /><button className="mix-button" type="button" onClick={apply}>Примени постапка</button></MixWorkbench>;
}
export default function MixSeparationActivity(props: Props) {
  switch (props.topic) {
    case "sieving": return <Sieve {...props} />;
    case "decantation": return <Decant {...props} />;
    case "filtration": return <Filter {...props} />;
    case "sand-filter": return <SandFilter {...props} />;
    case "crystallization": return <Crystals {...props} />;
    case "magnet": return <Magnet {...props} />;
    default: return <Separation {...props} />;
  }
}
