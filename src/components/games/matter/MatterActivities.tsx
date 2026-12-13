import { useState } from "react";
import { Check, Droplets, Flame, Minus, Plus, RotateCcw, Snowflake, Sun, Wind } from "lucide-react";
import type { MatterTopicId } from "@/data/matterLab";
import { evaporationRemaining, waterHeatingState, waterStateAtTemperature, type EvaporationFactor, type MatterState } from "@/data/matterModels";
import { ChocolateBath, ComparisonVessel, EvaporationScene, MaterialSample, MiniCycleJar, ParticleVessel, PhaseVessel, Thermometer, WaterCycleScene, stateLabels } from "./MatterArtwork";

type Props = { onComplete: () => void };
type Answer = { label: string; correct?: boolean; reason?: string };

function Checkpoint({ question, answers, ready = true, onComplete }: Props & { question: string; answers: Answer[]; ready?: boolean }) {
  const [choice, setChoice] = useState<number | null>(null);
  const solved = choice !== null && answers[choice].correct;
  return <section className="matter-checkpoint">
    <span className="matter-eyebrow">ПРОВЕРИ ГО ОТКРИТИЕТО</span><h3>{question}</h3>
    {!ready && <p className="matter-help">Прво заврши го истражувањето над задачата.</p>}
    <div className="matter-answers">{answers.map((answer,i) => <button type="button" key={answer.label} disabled={!ready || !!solved} className={choice === i ? solved ? "is-correct" : "is-retry" : ""} onClick={() => { setChoice(i); if (answer.correct) onComplete(); }}>{answer.label}{choice === i && solved && <Check aria-hidden="true" />}</button>)}</div>
    <p className={`matter-feedback${solved ? " is-correct" : ""}`} role="status">{choice === null ? "Испробај, набљудувај и избери го твојот заклучок." : answers[choice].reason || (solved ? "Точно! Твоето откритие е запишано." : "Погледни го моделот уште еднаш и обиди се повторно.")}</p>
  </section>;
}

function useObserved(initial: string[] = []) {
  const [observed, setObserved] = useState<string[]>(initial);
  const observe = (id: string) => setObserved(previous => previous.includes(id) ? previous : [...previous,id]);
  return { observed, observe };
}

function StateTabs({ state, onChange }: { state: MatterState; onChange: (state: MatterState) => void }) {
  return <div className="matter-state-tabs" aria-label="Агрегатна состојба">{(["solid","liquid","gas"] as const).map(id => <button type="button" key={id} aria-pressed={state === id} onClick={() => onChange(id)}><span className={`matter-state-symbol is-${id}`} aria-hidden="true"><i /><i /><i /><i /></span>{stateLabels[id]}</button>)}</div>;
}

const samples: { name: string; kind: string; state: MatterState; clue: string; fact: string }[] = [
  { name: "Камен", kind: "stone", state: "solid", clue: "Го преместуваме, а тој ја задржува својата форма.", fact: "Каменот е цврста материја со своја форма и волумен." },
  { name: "Млеко", kind: "milk", state: "liquid", clue: "Можеме да го преточиме во чаша или во шише.", fact: "Млекото е течност: ја добива формата на садот." },
  { name: "Воздух во балон", kind: "air", state: "gas", clue: "Размисли за воздухот внатре во балонот, не за гумената обвивка.", fact: "Воздухот во балонот е гас и го исполнува просторот внатре." },
  { name: "Масло", kind: "oil", state: "liquid", clue: "Тече и ја добива формата на садот.", fact: "Маслото е течност. Има свој волумен, но нема своја постојана форма." },
  { name: "Дрво", kind: "wood", state: "solid", clue: "Парчето дрво има своја форма и волумен.", fact: "Дрвото е цврста материја." },
  { name: "Јаглерод диоксид во меурче", kind: "bubbles", state: "gas", clue: "Класифицирај го гасот во означеното меурче, а не водата околу него.", fact: "Јаглерод диоксидот внатре во меурчето е гас." },
  { name: "Памук", kind: "cotton", state: "solid", clue: "Мек е, но неговите влакна не се ниту течност ниту гас.", fact: "Памукот е цврста материја. Цврста материја не мора да биде тврда." },
  { name: "Песок", kind: "sand", state: "solid", clue: "Се пресипува, но секое зрнце ја задржува својата форма.", fact: "Песокот е составен од цврсти зрнца. Пресипувањето не го прави течност." },
];

function States({ onComplete }: Props) {
  const [index,setIndex] = useState(0);
  const [solved,setSolved] = useState(false);
  const [message,setMessage] = useState("");
  const sample = samples[index];
  return <><div className="matter-sample-count"><span>ПРИМЕРОК {index + 1} / {samples.length}</span><div>{samples.map((s,i) => <i key={s.kind} className={i < index || i === index && solved ? "is-done" : ""} />)}</div></div>
    <div className={`matter-sample-stage${solved ? ` is-${sample.state}` : ""}`}><MaterialSample kind={sample.kind} /><h3>{sample.name}</h3><p>{sample.clue}</p></div>
    <h3 className="matter-activity-question">Во која состојба е овој примерок?</h3><div className="matter-sort-states">{(["solid","liquid","gas"] as const).map(state => <button type="button" key={state} disabled={solved} className={solved && sample.state === state ? "is-correct" : ""} onClick={() => { if (sample.state === state) { setSolved(true); setMessage(sample.fact); if (index === samples.length - 1) onComplete(); } else setMessage(`Обиди се повторно. ${sample.clue}`); }}><span className={`matter-state-symbol is-${state}`} aria-hidden="true"><i /><i /><i /><i /></span>{stateLabels[state]}{solved && sample.state === state && <Check aria-hidden="true" />}</button>)}</div>
    <p className={`matter-feedback${solved ? " is-correct" : ""}`} role="status">{message || "Набљудувај го примерокот и избери ја неговата состојба."}</p>
    {solved && index < samples.length - 1 && <div className="matter-action-row"><button type="button" className="matter-primary" onClick={() => { setIndex(index + 1); setSolved(false); setMessage(""); }}>Следен примерок</button></div>}
  </>;
}

function Particles({ onComplete }: Props) {
  const [state,setState] = useState<MatterState>("solid");
  const [wide,setWide] = useState(false);
  const { observed,observe } = useObserved(["solid-narrow"]);
  const descriptions = { solid: "Честичките се блиску една до друга и вибрираат околу своите места. Предметот ја задржува формата.", liquid: "Честичките се блиску, но можат да се движат една покрај друга. Течноста ја менува формата, но количината останува иста.", gas: "Честичките се подалеку и се движат низ достапниот простор. Гасот го исполнува целиот сад." };
  return <><StateTabs state={state} onChange={value => { setState(value); observe(`${value}-${wide ? "wide" : "narrow"}`); }} /><div className="matter-diagram matter-grid-paper"><span className="matter-model-label">ЗГОЛЕМЕН ПРИКАЗ · МОДЕЛ</span><ParticleVessel state={state} wide={wide} /></div>
    <div className="matter-action-row"><button type="button" className="matter-secondary" onClick={() => { setWide(!wide); observe(`${state}-${!wide ? "wide" : "narrow"}`); }}>Смени го садот: {wide ? "тесен" : "широк"}</button><span className="matter-observed-count">{observed.length} / 6 споредби</span></div>
    <div className="matter-readout"><div><span>ФОРМА</span><strong>{state === "solid" ? "Своја, постојана" : state === "liquid" ? "Како садот" : "Целиот простор"}</strong></div><div><span>ВОЛУМЕН</span><strong>{state === "gas" ? "Како достапниот простор" : "Останува ист"}</strong></div></div><p className="matter-explanation">{descriptions[state]}</p>
    <Checkpoint question="Што остана исто кај течноста кога го смени садот?" ready={observed.length === 6} answers={[{ label: "Формата" },{ label: "Волуменот",correct:true },{ label: "Висината во садот" }]} onComplete={onComplete} />
  </>;
}

function Melting({ onComplete }: Props) {
  const [energy,setEnergy] = useState(0);
  const [melted,setMelted] = useState(false);
  const [frozen,setFrozen] = useState(false);
  const model = waterHeatingState(energy);
  const update = (value: number) => { const next = Math.max(0,Math.min(100,value)); const phase = waterHeatingState(next); setEnergy(next); if (phase.liquidFraction === 1) setMelted(true); if (melted && phase.liquidFraction === 0) setFrozen(true); };
  return <><div className="matter-experiment-status"><span className="matter-phase-tag">{model.phase === "solid" ? "Цврста состојба" : model.phase === "melting" ? "Мраз + течна вода" : "Течна состојба"}</span><output>{model.temperature} <small>°C</small></output></div>
    <div className="matter-diagram matter-grid-paper"><PhaseVessel liquid={model.liquidFraction} /></div><div className="matter-heat-controls"><button type="button" disabled={energy === 0} className="matter-cool-button" onClick={() => update(energy - 20)}><Snowflake aria-hidden="true" />Олади</button><label>Додадена топлина<input aria-label="Додадена топлина" type="range" min="0" max="100" step="10" value={energy} onChange={e => update(Number(e.target.value))} /></label><button type="button" disabled={energy === 100} className="matter-heat-button" onClick={() => update(energy + 20)}><Flame aria-hidden="true" />Загреј</button></div>
    <div className="matter-checklist"><span className={melted ? "is-done" : ""}><Check aria-hidden="true" />Стопи го мразот</span><span className={frozen ? "is-done" : ""}><Check aria-hidden="true" />Замрзни го повторно</span></div>
    <p className="matter-explanation">{model.phase === "melting" ? "Се додава топлина, но температурата останува на 0 °C додека мразот се топи. Дел е мраз, а дел е течна вода." : "Загревањето додава топлина, а ладењето одзема топлина. Лизгачот ја менува додадената топлина во овој забрзан модел."}</p>
    <Checkpoint question="Како се нарекува преминувањето од течна вода во мраз?" ready={melted && frozen} answers={[{label:"Топење"},{label:"Мрзнење",correct:true},{label:"Испарување"}]} onComplete={onComplete} />
  </>;
}

function Evaporation({ onComplete }: Props) {
  const [condensation,setCondensation] = useState(false);
  const [cold,setCold] = useState(false);
  const [step,setStep] = useState(0);
  const [message,setMessage] = useState("");
  const { observed,observe } = useObserved();
  return <><div className="matter-tabs"><button type="button" aria-pressed={!condensation} onClick={() => { setCondensation(false); setStep(0); setMessage(""); }}>Испарување</button><button type="button" aria-pressed={condensation} onClick={() => { setCondensation(true); setStep(0); setMessage(""); }}>Кондензација</button></div>
    <div className="matter-diagram matter-grid-paper"><span className="matter-model-label">ТОЧКИТЕ ЈА ОЗНАЧУВААТ НЕВИДЛИВАТА ПАРА</span><EvaporationScene condensation={condensation} cold={cold} step={step} /></div>
    <div className="matter-action-row">{condensation && <button type="button" role="switch" aria-checked={cold} className="matter-secondary" onClick={() => setCold(!cold)}><Snowflake aria-hidden="true" />{cold ? "Студена чаша · 5 °C" : "Олади ја чашата"}</button>}<button type="button" className="matter-primary" disabled={step === 3} onClick={() => { if (condensation && !cold) { setMessage("Олади ја чашата за да се создадат видливи капки од водната пара во воздухот."); return; } setStep(step + 1); observe(condensation ? "condensation" : "evaporation"); setMessage(condensation ? "Капките се создаваат од водната пара во воздухот, на надворешната студена површина. Чашата не протекува." : "Од површината на водата излегува водна пара. Водата испарува и без да врие."); }}>Набљудувај ја промената</button></div>
    <p className="matter-explanation" role="status">{message || "Водната пара е невидлива. Во моделот ја означуваме со точки. Видливата бела магла се состои од ситни течни капки."}</p>
    <Checkpoint question="Која промена создаде течни капки од водна пара?" ready={observed.length === 2} answers={[{label:"Топење"},{label:"Испарување"},{label:"Кондензација",correct:true}]} onComplete={onComplete} />
  </>;
}

const thermometerTasks = [
  { title: "Намести ја температурата на мрзнење на водата.", target:0, fact:"Водата мрзне на 0 °C. Мразот се топи на истата температура." },
  { title: "Намести ја температурата на вриење на водата при нормални услови.", target:100, fact:"Водата врие околу 100 °C при нормален воздушен притисок." },
  { title: "Намести приближна температура на топење на чоколадото: 35 °C.", target:35, fact:"Околу 35 °C е приближна температура. Различни чоколади имаат различен состав и се топат на малку различни температури." },
];
function Temperature({ onComplete }: Props) {
  const [index,setIndex] = useState(0);
  const [temperature,setTemperature] = useState(20);
  const [solved,setSolved] = useState(false);
  const [message,setMessage] = useState("");
  const task = thermometerTasks[index];
  return <><div className="matter-temperature-task"><span className="matter-eyebrow">МЕРЕЊЕ {index + 1} / 3</span><h3>{task.title}</h3></div><div className="matter-thermometer-lab"><Thermometer temperature={temperature} /><div className="matter-thermometer-panel"><output>{temperature}<small>°C</small></output><label>Температура<input aria-label="Температура" type="range" min="-10" max="110" step="5" value={temperature} onChange={e => { setTemperature(Number(e.target.value)); setMessage(""); }} disabled={solved} /></label><div className="matter-stepper"><button type="button" aria-label="Намали за 5 степени" disabled={solved || temperature === -10} onClick={() => setTemperature(temperature - 5)}><Minus aria-hidden="true" /></button><span>5 °C</span><button type="button" aria-label="Зголеми за 5 степени" disabled={solved || temperature === 110} onClick={() => setTemperature(temperature + 5)}><Plus aria-hidden="true" /></button></div><button type="button" className="matter-primary" disabled={solved} onClick={() => { if (temperature === task.target) { setSolved(true); setMessage(task.fact); if (index === 2) onComplete(); } else setMessage("Провери ги ознаките на термометарот. Секое мало деление овде е 5 °C."); }}>Провери ја температурата</button></div></div>
    <p className={`matter-feedback${solved ? " is-correct" : ""}`} role="status">{message || "Поголемиот број на термометарот значи повисока температура."}</p>{solved && index < 2 && <div className="matter-action-row"><button type="button" className="matter-primary" onClick={() => { setIndex(index + 1); setTemperature(20); setSolved(false); setMessage(""); }}>Следно мерење</button></div>}
  </>;
}

function Chocolate({ onComplete }: Props) {
  const [temperature,setTemperature] = useState(20);
  const [melted,setMelted] = useState(0);
  const [wasMelted,setWasMelted] = useState(false);
  const [wasCooled,setWasCooled] = useState(false);
  const [message,setMessage] = useState("");
  return <><div className="matter-diagram matter-chocolate-paper"><ChocolateBath temperature={temperature} melted={melted} /></div><div className="matter-tabs"><button type="button" aria-pressed={temperature === 40} onClick={() => setTemperature(40)}><Flame aria-hidden="true" />Топла бања · 40 °C</button><button type="button" aria-pressed={temperature === 20} onClick={() => setTemperature(20)}><Snowflake aria-hidden="true" />Олади · 20 °C</button></div>
    <div className="matter-action-row"><button type="button" className="matter-primary" onClick={() => { if (temperature === 40) { const next = Math.min(3,melted + 1); setMelted(next); if (next === 3) setWasMelted(true); setMessage(next === 3 ? "Чоколадото е стопено. Сега олади го за повторно да стане цврсто." : "Топлата вода го загрева садот. Чоколадото постепено омекнува и се топи."); } else { const next = Math.max(0,melted - 1); setMelted(next); if (wasMelted && next === 0) setWasCooled(true); setMessage(next === 0 ? "Чоколадото е цврсто. При ладење течното чоколадо повторно се стврднува." : "При ладење чоколадото постепено се стврднува."); } }}>Набљудувај го чоколадото</button></div>
    <div className="matter-checklist"><span className={wasMelted ? "is-done" : ""}><Check aria-hidden="true" />Стопено чоколадо</span><span className={wasCooled ? "is-done" : ""}><Check aria-hidden="true" />Повторно цврсто</span></div><p className="matter-explanation" role="status">{message || "Водата и чоколадото не се мешаат. Топлината преминува од водата, преку садот, до чоколадото. Приказот е забрзан."}</p>
    <Checkpoint question="Што се случи со течното чоколадо при ладење?" ready={wasMelted && wasCooled} answers={[{label:"Повторно стана цврсто",correct:true},{label:"Стана гас"},{label:"Исчезна"}]} onComplete={onComplete} />
  </>;
}

const factorOptions = [{id:"heat",label:"Топлина",Icon:Sun},{id:"surface",label:"Допирна површина",Icon:Droplets},{id:"wind",label:"Струење на воздух",Icon:Wind}] as const;
function EvaporationRate({ onComplete }: Props) {
  const [factor,setFactor] = useState<EvaporationFactor>("heat");
  const [enhanced,setEnhanced] = useState(false);
  const [steps,setSteps] = useState(0);
  const { observed,observe } = useObserved();
  const amounts = evaporationRemaining(steps,enhanced);
  const enhancement = factor === "heat" ? "Загреј го садот Б" : factor === "surface" ? "Поширок сад Б" : "Вклучи ветер кај Б";
  return <><div className="matter-factor-tabs">{factorOptions.map(({id,label,Icon}) => <button type="button" key={id} aria-pressed={factor === id} onClick={() => { setFactor(id); setEnhanced(false); setSteps(0); }}><Icon aria-hidden="true" />{label}{observed.includes(id) && <Check aria-label="Испитано" />}</button>)}</div>
    <div className="matter-comparison">{(["a","b"] as const).map((side,i) => <div key={side} className="matter-comparison-card"><div className="matter-sample-heading"><span>{i === 0 ? "А" : "Б"}</span><strong>{i === 0 ? "Истите почетни услови" : enhanced ? "Еден изменет услов" : "Истите почетни услови"}</strong></div><ComparisonVessel amount={amounts[side]} enhanced={i === 1 && enhanced} factor={factor} /><div className="matter-amount-label"><span>Преостаната вода</span><strong>{amounts[side]}%</strong></div><meter min="0" max="100" value={amounts[side]} aria-label={`Преостаната вода во сад ${i === 0 ? "А" : "Б"}`} /></div>)}</div>
    <div className="matter-action-row"><button type="button" role="switch" aria-checked={enhanced} className="matter-secondary" onClick={() => { setEnhanced(!enhanced); setSteps(0); }}>{enhancement}{enhanced && <Check aria-hidden="true" />}</button><button type="button" className="matter-primary" disabled={steps === 3} onClick={() => { const next = steps + 1; setSteps(next); if (next === 3 && enhanced) observe(factor); }}>Спореди истовремено</button><span className="matter-observed-count">Набљудување {steps} / 3</span></div>
    <p className="matter-explanation">{enhanced ? factor === "heat" ? "Само садот Б е потопол. Количината вода, садовите и струењето на воздухот на почетокот се исти." : factor === "surface" ? "Во поширокиот сад водата е поплитка, но почетната количина е иста. Поголемата допирна површина го забрзува испарувањето." : "Само кај садот Б има струење на воздух. Садовите, почетната вода и температурата се исти." : "Без изменет услов водата испарува со иста брзина во двата сада. Вклучи една промена кај садот Б, па спореди."} Ова е забрзан споредбен модел.</p>
    <Checkpoint question="Кои услови го забрзаа испарувањето?" ready={observed.length === 3} answers={[{label:"Повеќе топлина, поголема површина и ветер",correct:true},{label:"Помала површина и помалку топлина"}]} onComplete={onComplete} />
  </>;
}

const waterPresets = [{value:-10,label:"Мраз"},{value:0,label:"Топење / мрзнење"},{value:20,label:"Течна вода"},{value:100,label:"Вриење"},{value:110,label:"Водна пара"}];
function WaterStates({ onComplete }: Props) {
  const [temperature,setTemperature] = useState(-10);
  const { observed,observe } = useObserved(["solid"]);
  const state = waterStateAtTemperature(temperature);
  const update = (value: number) => { setTemperature(value); observe(waterStateAtTemperature(value)); };
  const label = state === "solid" ? "Мраз" : state === "melting" ? "Мраз и течна вода можат да постојат заедно" : state === "liquid" ? "Течна вода" : state === "boiling" ? "Водата врие и преминува во пара" : "Водна пара · невидлив гас";
  return <><div className="matter-experiment-status"><span className="matter-phase-tag">{label}</span><output>{temperature}<small> °C</small></output></div><div className="matter-diagram matter-grid-paper">{(state === "gas" || state === "boiling") && <span className="matter-model-label">ТОЧКИТЕ СЕ ЗГОЛЕМЕН МОДЕЛ НА НЕВИДЛИВАТА ПАРА</span>}<PhaseVessel liquid={state === "solid" ? 0 : state === "melting" ? .5 : 1} gas={state === "gas"} boiling={state === "boiling"} /></div>
    <label className="matter-slider-label">Менувај ја температурата<input aria-label="Температура на водата" type="range" min="-10" max="110" step="10" value={temperature} onChange={e => update(Number(e.target.value))} /></label><div className="matter-temperature-presets">{waterPresets.map(preset => <button type="button" key={preset.value} aria-pressed={temperature === preset.value} onClick={() => update(preset.value)}><strong>{preset.value} °C</strong><span>{preset.label}</span></button>)}</div>
    <p className="matter-explanation">Моделот претпоставува нормален воздушен притисок. На 0 °C мразот се топи или водата мрзне. На 100 °C водата врие. Испарување има и под 100 °C.</p>
    <Checkpoint question="Кога мразот се стопи, дали се создаде друга материја?" ready={observed.length === 5} answers={[{label:"Не, тоа е истата вода во друга состојба",correct:true},{label:"Да, водата стана друга материја"}]} onComplete={onComplete} />
  </>;
}

const cycleSteps = [{label:"Испарување",action:"Загреј со сонцето",text:"Сончевата топлина ја загрева водата. Дел од неа испарува и како невидлива водна пара се издигнува. Точките ја означуваат парата во моделот.",Icon:Sun},{label:"Кондензација",action:"Олади го воздухот",text:"При ладење водната пара кондензира во ситни капки. Облакот го гледаме поради тие капки или ледени кристалчиња, а не поради невидливата пара.",Icon:Snowflake},{label:"Врнежи",action:"Создај врнежи",text:"Кога капките или ледените кристалчиња во облаците ќе станат доволно големи, паѓаат како врнежи: дожд, снег или град.",Icon:Droplets},{label:"Враќање",action:"Следи ја реката",text:"Водата тече по копното и преку реките се враќа во езерата и морињата. Патувањето може повторно да започне.",Icon:RotateCcw}];
function WaterCycle({ onComplete }: Props) {
  const [phase,setPhase] = useState(0);
  const [snow,setSnow] = useState(false);
  const { observed,observe } = useObserved(["0"]);
  return <><WaterCycleScene phase={phase} snow={snow} onSelect={i => { setPhase(i); observe(String(i)); }} /><div className="matter-cycle-controls">{cycleSteps.map(({label,action,Icon},i) => <button type="button" key={label} aria-pressed={phase === i} onClick={() => { setPhase(i); observe(String(i)); }}><Icon aria-hidden="true" /><strong>{label}</strong><span>{action}</span>{observed.includes(String(i)) && <Check aria-label="Истражено" />}</button>)}</div>
    {phase === 2 && <div className="matter-action-row"><button type="button" className="matter-secondary" aria-pressed={snow} onClick={() => setSnow(!snow)}>{snow ? "Прикажи дожд" : "Прикажи снег"}</button></div>}<p className="matter-explanation">{cycleSteps[phase].text}</p>
    <Checkpoint question="Што се случува со водата по врнежите?" ready={observed.length === 4} answers={[{label:"Се враќа преку копното и реките и повторно кружи",correct:true},{label:"Засекогаш исчезнува"}]} onComplete={onComplete} />
  </>;
}

function MiniCycle({ onComplete }: Props) {
  const [warm,setWarm] = useState(false);
  const [cold,setCold] = useState(false);
  const [step,setStep] = useState(0);
  const [message,setMessage] = useState("");
  return <><div className="matter-diagram matter-grid-paper"><span className="matter-model-label">МАЛ ВОДЕН ЦИКЛУС · ЗАБРЗАН МОДЕЛ</span><MiniCycleJar warm={warm} cold={cold} step={step} /></div><div className="matter-action-row"><button type="button" role="switch" aria-checked={warm} className="matter-secondary" onClick={() => { setWarm(!warm); setStep(0); }}><Flame aria-hidden="true" />{warm ? "Топла вода · 40 °C" : "Затопли ја водата"}</button><button type="button" role="switch" aria-checked={cold} className="matter-secondary" onClick={() => { setCold(!cold); setStep(0); }}><Snowflake aria-hidden="true" />{cold ? "Капак со мраз" : "Стави мраз над капакот"}</button></div><div className="matter-action-row"><button type="button" className="matter-primary" disabled={step === 3} onClick={() => { if (!warm) { setMessage("Затопли ја водата за да ги забележиш промените побрзо. Водата испарува и на собна температура, но побавно."); return; } if (!cold && step >= 1) { setMessage("Парата се издигнува. Олади го капакот со мраз за полесно да ги забележиш капките."); return; } const next = step + 1; setStep(next); setMessage(next === 1 ? "Водата испарува. Невидливата пара се издигнува; точките ја означуваат во моделот." : next === 2 ? "На долната страна на студениот капак се создаваат течни капки: кондензација." : "Капките се зголемуваат и паѓаат назад во водата. Малиот воден циклус е затворен!"); }}>Набљудувај ја теглата</button><span className="matter-observed-count">Фаза {step} / 3</span></div><p className="matter-explanation" role="status">{message || "Мразот останува над капакот. Во теглата ја следиме водата што испарува и повторно се враќа."}</p>
    <Checkpoint question="Од каде се капките на долната страна на капакот?" ready={step === 3 && warm && cold} answers={[{label:"Од водната пара што кондензирала",correct:true},{label:"Мразот протекол низ капакот"},{label:"Стаклото се стопило"}]} onComplete={onComplete} />
  </>;
}

export default function MatterActivity({ topic,onComplete }: Props & { topic: MatterTopicId }) {
  switch (topic) {
    case "states": return <States onComplete={onComplete} />;
    case "particles": return <Particles onComplete={onComplete} />;
    case "melting": return <Melting onComplete={onComplete} />;
    case "evaporation": return <Evaporation onComplete={onComplete} />;
    case "temperature": return <Temperature onComplete={onComplete} />;
    case "chocolate": return <Chocolate onComplete={onComplete} />;
    case "evaporation-rate": return <EvaporationRate onComplete={onComplete} />;
    case "water-states": return <WaterStates onComplete={onComplete} />;
    case "water-cycle": return <WaterCycle onComplete={onComplete} />;
    case "mini-cycle": return <MiniCycle onComplete={onComplete} />;
  }
}
