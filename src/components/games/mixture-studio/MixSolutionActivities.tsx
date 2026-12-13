import { useState } from "react";
import type { MixTopicId } from "@/data/mixtureStudio";
import { MixWorkbench as Workbench, MixChoices as Choices, MixRange as Range, MixToggle as Toggle } from "./MixUI";
import {
  MatterScene, ComponentsScene, ProportionsScene, MixtureTypesScene, DissolvingScene, SolubilityScene, CapacityScene, SupersaturationScene, RateScene,
  componentCases, mixtureNames, solubilityNames, dissolutionFraction,
  type MatterKind, type ComponentCase, type MixtureKind, type SolutionPart, type SolubilityKind, type SupersaturationStage, type RateFactor, type RateChoice,
} from "./MixSolutionScenes";

type Props = { onDiscover: () => void };
const add = <T,>(items: T[], value: T) => items.includes(value) ? items : [...items, value];

function Matter({ onDiscover }: Props) {
  const [kind, setKind] = useState<MatterKind>("rock"), [seen, setSeen] = useState<MatterKind[]>(["rock"]);
  const choose = (value: MatterKind) => { setKind(value); setSeen(old => add(old, value)); };
  const feedback: Record<MatterKind, string> = {
    rock: "Каменот има маса и зафаќа простор. Допри ги и другите примери.",
    water: "Водата има маса и зафаќа простор, иако го менува обликот според садот.",
    air: "И невидливиот воздух има маса и зафаќа простор — го исполнува балонот.",
    light: "Светлината е електромагнетна енергија. Не е материјална состојка како водата, каменот или воздухот.",
  };
  return <Workbench topic="matter" scene={<MatterScene kind={kind} onSelect={choose} />} feedback={feedback[kind]} ready={seen.length === 4} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices<MatterKind> label="Испитај пример · допри го и на сликата" value={kind} onChange={choose} items={[{ id: "rock", name: "Камен" }, { id: "water", name: "Вода" }, { id: "air", name: "Воздух" }, { id: "light", name: "Светлина" }]} />
  </Workbench>;
}

function Components({ onDiscover }: Props) {
  const [kind, setKind] = useState<ComponentCase>("dry"), [amount, setAmount] = useState(1), [seen, setSeen] = useState<ComponentCase[]>([]), c = componentCases[kind];
  const record = (k: ComponentCase, n: number) => { if (n === 2) setSeen(old => add(old, k)); };
  const choose = (value: ComponentCase) => { setKind(value); record(value, amount); };
  const set = (value: number) => { setAmount(value); record(kind, value); };
  return <Workbench topic="components" scene={<ComponentsScene kind={kind} amount={amount} onAmount={set} />} feedback={amount === 1 ? `Сега има само ${c.first.toLowerCase()}. Додај втора состојка за да направиш смеса.` : `${c.first} + ${c.second.toLowerCase()}: ${c.states}. Секоја состојка е компонента на смесата.`} ready={seen.length === 4} count={`${seen.length} / 4 смеси`} onDiscover={onDiscover}>
    <Choices<ComponentCase> label="Состојби на состојките" value={kind} onChange={choose} items={[{ id: "dry", name: "Ориз + сол" }, { id: "liquid", name: "Вода + оцет" }, { id: "air", name: "Азот + кислород" }, { id: "sparkling", name: "Вода + гас" }]} />
    <Range label="Број состојки" value={amount} min={1} max={2} display={amount === 1 ? "Една состојка" : "Две: смеса"} onChange={set} />
  </Workbench>;
}

function Proportions({ onDiscover }: Props) {
  const [rice, setRice] = useState(3), [beans, setBeans] = useState(3), [seen, setSeen] = useState<string[]>(["equal"]);
  const record = (r: number, b: number) => setSeen(old => add(old, r > b ? "rice" : r < b ? "beans" : "equal"));
  const changeRice = (value: number) => { setRice(value); record(value, beans); }, changeBeans = (value: number) => { setBeans(value); record(rice, value); };
  return <Workbench topic="proportions" scene={<ProportionsScene rice={rice} beans={beans} onRice={() => changeRice(rice === 8 ? 1 : rice + 1)} onBeans={() => changeBeans(beans === 8 ? 1 : beans + 1)} />} feedback={rice === beans ? "Еднакви делови ориз и грав. Промени еден лизгач и спореди го составот." : `Во смесата има повеќе ${rice > beans ? "ориз" : "грав"}. Компонентите се исти, но нивниот однос е променет.`} ready={seen.length === 3} count={`${seen.length} / 3 односи`} onDiscover={onDiscover}>
    <Range label="Делови ориз" value={rice} min={1} max={8} display={`${rice}`} onChange={changeRice} />
    <Range label="Делови грав" value={beans} min={1} max={8} display={`${beans}`} onChange={changeBeans} />
  </Workbench>;
}

function MixtureTypes({ onDiscover }: Props) {
  const [kind, setKind] = useState<MixtureKind>("saltwater"), [detail, setDetail] = useState(false), [seen, setSeen] = useState<MixtureKind[]>([]);
  const choose = (value: MixtureKind) => { setKind(value); if (detail) setSeen(old => add(old, value)); };
  const feedback: Record<MixtureKind, string> = {
    saltwater: "Солената вода е хомогена. Обичен оптички микроскоп не ги покажува растворените јони; точките се модел.",
    oilwater: "Маслото и водата образуваат различни слоеви: хетерогена смеса.",
    granite: "Гранитот содржи зрна од различни минерали: хетерогена смеса.",
    milk: "Млекото изгледа еднолично, но ситни капки маст се распрснати во него: хетерогена смеса.",
    brass: "Месингот е цврста хомогена смеса од бакар и цинк. Не се сите цврсти смеси хетерогени.",
    air: "Чистиот воздух е хомогена смеса од гасови. Правот или капките би додале посебни честички.",
  };
  return <Workbench topic="mixture-types" scene={<MixtureTypesScene kind={kind} detail={detail} onSelect={choose} />} feedback={detail ? feedback[kind] : "Избери смеса, па вклучи „Поглед одблиску“. Рамномерен изглед не е секогаш доволен за заклучок."} ready={seen.length === 6} count={`${seen.length} / 6 одблиску`} onDiscover={onDiscover}>
    <Choices<MixtureKind> label="Смеса за набљудување" value={kind} onChange={choose} items={(Object.keys(mixtureNames) as MixtureKind[]).map(id => ({ id, name: mixtureNames[id] }))} columns={3} />
    <Toggle label="Поглед одблиску" checked={detail} onChange={value => { setDetail(value); if (value) setSeen(old => add(old, kind)); }} />
  </Workbench>;
}

function Dissolving({ onDiscover }: Props) {
  const [step, setStep] = useState(0), [part, setPart] = useState<SolutionPart>("solvent"), [seen, setSeen] = useState<SolutionPart[]>(["solvent"]), [finished, setFinished] = useState(false);
  const choose = (value: SolutionPart) => { setPart(value); setSeen(old => add(old, value)); };
  const explanation: Record<SolutionPart, string> = { solvent: "Водата е растворувачот: во неа се распрснува шеќерот.", solute: "Шеќерот е растворената супстанца. Неговите честички остануваат присутни.", solution: "Шеќер + вода даваат раствор кога шеќерот е рамномерно распрснат." };
  return <Workbench topic="dissolving" scene={<DissolvingScene step={step} part={part} onSelect={choose} />} feedback={`${explanation[part]} ${step < 100 ? "Помести го лизгачот за растворање." : "Растворањето не е топење."}`} ready={finished && seen.length === 3} count={`${seen.length} / 3 поими`} onDiscover={onDiscover}>
    <Choices<SolutionPart> label="Допри или избери поим" value={part} onChange={choose} items={[{ id: "solvent", name: "Растворувач" }, { id: "solute", name: "Шеќер" }, { id: "solution", name: "Раствор" }]} />
    <Range label="Растворање" value={step} display={`${step}% од процесот`} onChange={value => { setStep(value); if (value === 100) setFinished(true); }} />
  </Workbench>;
}

function Solubility({ onDiscover }: Props) {
  const [kind, setKind] = useState<SolubilityKind>("salt"), [step, setStep] = useState(0), [seen, setSeen] = useState<SolubilityKind[]>([]);
  const choose = (value: SolubilityKind) => { if (kind !== value) { setKind(value); setStep(0); } };
  const results: Record<SolubilityKind, string> = { salt: "Солта се раствора во водата. Таа останува во растворот.", sugar: "Шеќерот се раствора; повеќе не гледаме зрна со голо око.", chalk: "Кредата не се раствора во овој модел. По мешањето честичките се таложат.", oil: "Маслото не прави раствор со водата. По мешањето повторно се одвојува слој.", vinegar: "Оцетот е воден раствор на оцетна киселина. Тој се меша рамномерно со водата." };
  return <Workbench topic="solubility" scene={<SolubilityScene kind={kind} step={step} onSelect={choose} />} feedback={step === 100 ? results[kind] : `Испитај ${solubilityNames[kind].toLowerCase()} во вода: помести го процесот до „По чекање“.`} ready={seen.length === 5} count={`${seen.length} / 5 проби`} onDiscover={onDiscover}>
    <Choices<SolubilityKind> label="Што ќе додадеш во водата?" value={kind} onChange={choose} items={(Object.keys(solubilityNames) as SolubilityKind[]).map(id => ({ id, name: solubilityNames[id] }))} />
    <Range label="Мешање и чекање" value={step} display={step === 0 ? "Пред мешање" : step === 100 ? "По чекање" : "Мешај → почекај"} onChange={value => { setStep(value); if (value === 100) setSeen(old => add(old, kind)); }} />
  </Workbench>;
}

function Saturation({ onDiscover }: Props) {
  const [total, setTotal] = useState(2), [seen, setSeen] = useState<string[]>(["unsaturated"]), state = total < 6 ? "unsaturated" : total === 6 ? "saturated" : "excess";
  const labels = { unsaturated: "Незаситен раствор", saturated: "Заситен раствор", excess: "Заситен раствор + вишок" };
  return <Workbench topic="saturation" scene={<CapacityScene total={total} capacity={6} label={labels[state]} />} feedback={total < 6 ? "При истата температура има место за уште шеќер. Пронајди го капацитетот од 6 моделни делови." : total === 6 ? "Сите 6 делови се растворени. Растворот е заситен и може да биде бистар." : `${total - 6} делови остануваат на дното. Течноста е заситена; вишокот цврст шеќер не ја прави презаситена.`} ready={seen.length === 3} count={`${seen.length} / 3 состојби`} onDiscover={onDiscover}>
    <Range label="Додаден шеќер · моделни делови" value={total} min={0} max={12} display={`${total} / капацитет 6`} onChange={value => { setTotal(value); setSeen(old => add(old, value < 6 ? "unsaturated" : value === 6 ? "saturated" : "excess")); }} />
  </Workbench>;
}

type TemperatureKind = "cold" | "room" | "warm";
function Temperature({ onDiscover }: Props) {
  const [temperature, setTemperature] = useState<TemperatureKind>("cold"), [seen, setSeen] = useState<TemperatureKind[]>(["cold"]), capacity = { cold: 3, room: 6, warm: 9 }[temperature];
  const choose = (value: TemperatureKind) => { setTemperature(value); setSeen(old => add(old, value)); };
  return <Workbench topic="temperature" scene={<CapacityScene total={8} capacity={capacity} temperature={temperature} onSelectTemperature={choose} label={`Шеќер: капацитет ${capacity} моделни делови`} />} feedback={`Од истите 8 делови шеќер се раствораат ${Math.min(8, capacity)}. За овој пример потопла вода има поголем капацитет; ова не е правило за секоја супстанца.`} ready={seen.length === 3} count={`${seen.length} / 3 температури`} onDiscover={onDiscover}>
    <Choices<TemperatureKind> label="Температура · спореди краен капацитет" value={temperature} onChange={choose} items={[{ id: "cold", name: "Ладна" }, { id: "room", name: "Собна" }, { id: "warm", name: "Топла" }]} />
  </Workbench>;
}

function Supersaturation({ onDiscover }: Props) {
  const [stage, setStage] = useState<SupersaturationStage>("prepare"), [seen, setSeen] = useState<SupersaturationStage[]>(["prepare"]);
  const choose = (value: SupersaturationStage) => { setStage(value); setSeen(old => add(old, value)); };
  const feedback: Record<SupersaturationStage, string> = { prepare: "Почни со ладна вода: 4 од 8 делови се растворени, а 4 се на дното. Избери „Загреј“.", hot: "Во топлата вода сите 8 делови се растворени. Сега излади внимателно, без вознемирување.", cool: "Во контролирани услови 8 делови привремено остануваат растворени над ладниот капацитет 4: презаситен раствор.", seed: "Мало кристално семенце поттикнува кристализација: 4 делови стануваат кристали, а 4 остануваат растворени. Водата не испари." };
  return <Workbench topic="supersaturation" scene={<SupersaturationScene stage={stage} onSelect={choose} />} feedback={feedback[stage]} ready={seen.length === 4} count={`${seen.length} / 4 фази`} onDiscover={onDiscover}>
    <Choices<SupersaturationStage> label="Фази на контролираниот модел" value={stage} onChange={choose} items={[{ id: "prepare", name: "Подготви" }, { id: "hot", name: "Загреј" }, { id: "cool", name: "Излади" }, { id: "seed", name: "Семенце" }]} />
  </Workbench>;
}

function Rate({ factor, onDiscover }: Props & { factor: RateFactor }) {
  const [choice, setChoice] = useState<RateChoice>("slow"), [step, setStep] = useState(0), [seen, setSeen] = useState<RateChoice[]>([]), [finished, setFinished] = useState(false);
  const speed = choice === "fast" ? 2.5 : choice === "middle" ? 1.6 : 1;
  const record = (c: RateChoice, s: number) => { if (s > 0 && s < 10) setSeen(old => add(old, c)); if (s === 10) setFinished(true); };
  const choose = (value: RateChoice) => { setChoice(value); record(value, step); };
  const names = factor === "stirring" ? ["Без мешање", "Бавно мешање", "Брзо мешање"] : factor === "temperature" ? ["Ладна", "Млака", "Топла"] : ["Коцка", "Зрна", "Прав"];
  const variable = factor === "stirring" ? "Само мешањето се менува." : factor === "temperature" ? "Само температурата се менува." : "Само големината на парчињата се менува.";
  const result = step === 0 ? "Придвижи го времето во моделот и спореди два сада." : step === 10 ? "Крај: истото количество шеќер се раствори во двата сада." : choice === "slow" ? "Условите се исти: растворањето напредува еднакво." : `Десно е растворено ${Math.round(dissolutionFraction(step, speed) * 100)}%, лево ${Math.round(dissolutionFraction(step, 1) * 100)}%.`;
  return <Workbench topic={`rate-${factor}`} scene={<RateScene factor={factor} choice={choice} step={step} onSelect={choose} />} feedback={`${variable} ${result}`} ready={seen.length === 3 && finished} count={`${seen.length} / 3 споредби`} onDiscover={onDiscover}>
    <Choices<RateChoice> label={factor === "stirring" ? "Мешање во десниот сад" : factor === "temperature" ? "Температура во десниот сад" : "Шеќер во десниот сад"} value={choice} onChange={choose} items={(["slow", "middle", "fast"] as const).map((id, i) => ({ id, name: names[i] }))} />
    <Range label="Време во моделот · чекори" value={step} min={0} max={10} display={`${step} / 10`} onChange={value => { setStep(value); record(choice, value); }} />
  </Workbench>;
}

export default function MixSolutionActivity({ topic, onDiscover }: Props & { topic: MixTopicId }) {
  switch (topic) {
    case "matter": return <Matter onDiscover={onDiscover} />;
    case "components": return <Components onDiscover={onDiscover} />;
    case "proportions": return <Proportions onDiscover={onDiscover} />;
    case "mixture-types": return <MixtureTypes onDiscover={onDiscover} />;
    case "dissolving": return <Dissolving onDiscover={onDiscover} />;
    case "solubility": return <Solubility onDiscover={onDiscover} />;
    case "saturation": return <Saturation onDiscover={onDiscover} />;
    case "temperature": return <Temperature onDiscover={onDiscover} />;
    case "supersaturation": return <Supersaturation onDiscover={onDiscover} />;
    case "rate-stirring": return <Rate factor="stirring" onDiscover={onDiscover} />;
    case "rate-temperature": return <Rate factor="temperature" onDiscover={onDiscover} />;
    case "rate-size": return <Rate factor="size" onDiscover={onDiscover} />;
    default: return null;
  }
}
