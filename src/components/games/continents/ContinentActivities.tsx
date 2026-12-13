import { useState, type ReactNode } from "react";
import { BookOpen, Check, Compass, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { atlasContinents, reliefTypes, type AtlasContinentId, type ContinentTopicId } from "@/data/continentExplorer";
import { AtlasMap, ErosionDiagram, PlateDiagram, QuakeDiagram, ReliefDiagram, RockDiagram, VolcanoDiagram } from "./ContinentArtwork";

function Insight({ children }: { children: ReactNode }) { return <div className="atlas-insight" aria-live="polite"><Compass aria-hidden="true" /><p>{children}</p></div>; }
function Visual({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [zoomed,setZoomed] = useState(false);
  return <div className={`atlas-visual ${className}${zoomed ? " is-zoomed" : ""}`}><button type="button" className="atlas-zoom-toggle" aria-pressed={zoomed} onClick={() => setZoomed(old => !old)}>{zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}{zoomed ? "Намали го приказот" : "Зголеми го приказот"}</button><div className="atlas-visual-viewport" role={zoomed ? "region" : undefined} aria-label={zoomed ? "Зголемен модел, лизгај хоризонтално за детали" : undefined} tabIndex={zoomed ? 0 : undefined}>{children}</div>{zoomed && <p className="atlas-zoom-hint">Лизгај хоризонтално за детали. Можеш да ги користиш и стрелките на тастатурата.</p>}</div>;
}
function RecordDiscovery({ ready, onDiscover, children }: { ready: boolean; onDiscover: () => void; children: ReactNode }) {
  return <div className="atlas-record"><p>{children}</p><button type="button" className="atlas-button atlas-button-dark" disabled={!ready} onClick={onDiscover}><BookOpen aria-hidden="true" />Запиши го откритието</button></div>;
}
function TimeSlider({ value, onChange, label = "Тек на процесот" }: { value: number; onChange: (v: number) => void; label?: string }) {
  return <label className="atlas-slider"><span>{label}<output>{value}%</output></span><input type="range" min="0" max="100" step="5" value={value} onChange={e => onChange(Number(e.target.value))} /><span className="atlas-slider-extents"><span>Почеток</span><span>Подоцна</span></span></label>;
}
function ModelNote() { return <p className="atlas-caption">Поедноставен модел со забрзано време. Природните процеси се одвиваат со различна брзина.</p>; }
const addUnique = <T,>(items: T[], value: T) => items.includes(value) ? items : [...items, value];

function Coordinates({ onDiscover }: { onDiscover: () => void }) {
  const [lon, setLon] = useState(21);
  const [lat, setLat] = useState(42);
  const [visited, setVisited] = useState(["ne"]);
  const move = (longitude: number, latitude: number) => {
    setLon(longitude); setLat(latitude);
    if (latitude !== 0 && longitude !== 0 && Math.abs(longitude) !== 180) setVisited(old => addUnique(old, `${latitude > 0 ? "n" : "s"}${longitude > 0 ? "e" : "w"}`));
  };
  const northSouth = lat === 0 ? "На екваторот" : lat > 0 ? "Северна полутопка" : "Јужна полутопка";
  const eastWest = lon === 0 ? "На почетниот меридијан" : Math.abs(lon) === 180 ? "На меридијанот 180°" : lon > 0 ? "Источна полутопка" : "Западна полутопка";
  return <>
    <div className="atlas-map-surface"><Visual><AtlasMap location={[lon,lat]} /></Visual><div className="atlas-map-footer"><span><i className="atlas-line-coral" />Екватор · север / југ</span><span><i className="atlas-line-blue" />Почетен меридијан · исток / запад</span></div></div>
    <div className="atlas-coordinate-readout" aria-live="polite"><div><span>ГЕОГРАФСКА ШИРИНА</span><strong>{Math.abs(lat)}° {lat === 0 ? "" : lat > 0 ? "С" : "Ј"}</strong><p>{northSouth}</p></div><div><span>ГЕОГРАФСКА ДОЛЖИНА</span><strong>{Math.abs(lon)}° {lon === 0 || Math.abs(lon) === 180 ? "" : lon > 0 ? "И" : "З"}</strong><p>{eastWest}</p></div></div>
    <div className="atlas-two-controls"><label className="atlas-slider"><span>Помести север / југ<output>{lat}°</output></span><input aria-label="Географска ширина" type="range" min="-90" max="90" value={lat} onChange={e => move(lon,Number(e.target.value))} /><span className="atlas-slider-extents"><span>90° Ј</span><span>90° С</span></span></label><label className="atlas-slider"><span>Помести запад / исток<output>{lon}°</output></span><input aria-label="Географска должина" type="range" min="-180" max="180" value={lon} onChange={e => move(Number(e.target.value),lat)} /><span className="atlas-slider-extents"><span>180° З</span><span>180° И</span></span></label></div>
    <div className="atlas-choice-row" aria-label="Примерни места">{[{name:"Скопје",lon:21,lat:42},{name:"Њујорк",lon:-74,lat:41},{name:"Сиднеј",lon:151,lat:-34},{name:"Буенос Аирес",lon:-58,lat:-35}].map(place => <button type="button" key={place.name} aria-pressed={lon === place.lon && lat === place.lat} onClick={() => move(place.lon,place.lat)}>{place.name}</button>)}<button type="button" onClick={() => move(0,0)}>Пресекот на двете линии</button></div>
    <Insight>Замислените напоредници ја обиколуваат Земјата, а меридијаните ги поврзуваат половите. На рамната карта ги гледаш како мрежа. Положбите на градовите се приближни.</Insight>
    <RecordDiscovery ready={visited.length === 4} onDiscover={onDiscover}>Истражени комбинации на полутопки: <strong>{visited.length} / 4</strong>. Испробај ги четирите градови или користи ги лизгачите.</RecordDiscovery>
  </>;
}

function Continents({ onDiscover }: { onDiscover: () => void }) {
  const [selected,setSelected] = useState<AtlasContinentId>("asia");
  const [visited,setVisited] = useState<AtlasContinentId[]>(["asia"]);
  const continent = atlasContinents.find(c => c.id === selected)!;
  const pick = (id: AtlasContinentId) => { setSelected(id); setVisited(old => addUnique(old,id)); };
  return <>
    <div className="atlas-map-surface"><Visual><AtlasMap selected={selected} onSelect={pick} /></Visual><p className="atlas-caption">Поедноставени контури. Броевите ги поврзуваат копнените целини со имињата под картата.</p></div>
    <div className="atlas-continent-choices">{atlasContinents.map((c,i) => <button type="button" key={c.id} aria-label={c.name} aria-pressed={selected === c.id} onClick={() => pick(c.id)}><span style={{background:c.color}}>{i+1}</span>{c.name}{visited.includes(c.id) && <Check aria-label="Разгледано" />}</button>)}</div>
    <div className="atlas-continent-detail" aria-live="polite"><div><span className="atlas-eyebrow">ТВОЈАТА ДЕСТИНАЦИЈА</span><h2>{continent.name}</h2><p>{continent.position}</p><h3>Кои се соседите?</h3><p>{continent.borders}</p></div><div className="atlas-area-number"><strong>{continent.area}</strong><span>милиони km²</span><small>Заокружено според учебникот</small></div></div>
    <div className="atlas-comparison"><h3>Големината на иста скала</h3><p>Секоја лента покажува површина. Рамната карта ги изобличува формите и големините.</p>{atlasContinents.map(c => <div className={`atlas-area-row${c.id === selected ? " is-selected" : ""}`} key={c.id}><span>{c.name}</span><div><i style={{width:`${c.area/44*100}%`,background:c.color}} /></div><strong>{c.area}</strong></div>)}<p className="atlas-caption">Површини во милиони km². Океанија ги вклучува и островите во Тихиот Океан.</p></div>
    <RecordDiscovery ready={visited.length === 7} onDiscover={onDiscover}>Разгледани континенти: <strong>{visited.length} / 7</strong>. Можеш да ги избираш на картата или со копчињата.</RecordDiscovery>
  </>;
}

function Plates({ onDiscover }: { onDiscover: () => void }) {
  const [mode,setMode] = useState<"mountain"|"basin">("mountain");
  const [amount,setAmount] = useState(0);
  const [seen,setSeen] = useState<string[]>([]);
  const update = (value: number) => { setAmount(value); if (value >= 80) setSeen(old => addUnique(old,mode)); };
  return <>
    <div className="atlas-choice-row">{[{id:"mountain" as const,name:"Издигни планина"},{id:"basin" as const,name:"Спушти котлина"}].map(item => <button type="button" aria-pressed={mode === item.id} key={item.id} onClick={() => {setMode(item.id);setAmount(0);}}>{item.name}</button>)}</div>
    <Visual className="atlas-diagram"><PlateDiagram mode={mode} amount={amount} /></Visual>
    <TimeSlider value={amount} onChange={update} label="Тектонско движење" />
    <Insight>{amount < 20 ? "Помести го лизгачот и набљудувај ги карпестите слоеви. Литосферата е цврста карпеста обвивка составена од плочи." : mode === "mountain" ? "При притисок слоевите се набираат и се издигаат. Овој модел покажува еден начин на создавање планини." : "Средишниот блок се спушта по раседи, додека соседните делови остануваат повисоки. Се формира котлина."}</Insight>
    <p className="atlas-caption">Плочите содржат континентална и океанска кора. Под нив има жешки карпи што многу бавно се деформираат. Континентите ја менуваат положбата низ милиони години.</p><ModelNote />
    <RecordDiscovery ready={seen.length === 2} onDiscover={onDiscover}>Истражени движења: <strong>{seen.length} / 2</strong>. Придвижи го секој модел до крајот.</RecordDiscovery>
  </>;
}

function Volcano({ onDiscover }: { onDiscover: () => void }) {
  const [stage,setStage] = useState(0);
  const [part,setPart] = useState("");
  const [geyser,setGeyser] = useState(false);
  const [seen,setSeen] = useState<string[]>([]);
  const mark = (id: string) => setSeen(old => addUnique(old,id));
  const parts = [{id:"chamber",name:"Лежиште на магма",text:"Жешката растопена карпеста материја под површината се нарекува магма."},{id:"channel",name:"Вулкански канал",text:"Каналот го поврзува лежиштето на магма со кратерот."},{id:"crater",name:"Кратер",text:"Отворот низ кој на површината излегуваат лава, гасови и пепел."},{id:"cone",name:"Вулканска купа",text:"Возвишение изградено од напластен вулкански материјал."}];
  return <>
    <div className="atlas-choice-row"><button type="button" aria-pressed={!geyser} onClick={() => {setGeyser(false);setStage(0);}}>Вулкан</button><button type="button" aria-pressed={geyser} onClick={() => {setGeyser(true);setStage(0);mark("geyser");}}>Спореди со гејзер</button></div>
    <Visual className="atlas-diagram"><VolcanoDiagram stage={stage} part={part} geyser={geyser} onSelect={id=>{setPart(id);mark(id);}} /></Visual>
    {!geyser && <div className="atlas-choice-row" aria-label="Делови на вулканот">{parts.map(p => <button type="button" key={p.id} aria-pressed={part === p.id} onClick={() => {setPart(p.id);mark(p.id);}}>{p.name}</button>)}</div>}
    <Insight>{geyser ? "Гејзерот е извор што повремено исфрла топла вода и водна пареа. Подземната вода се загрева, но не се претвора во лава." : parts.find(p => p.id === part)?.text || "Избери дел од вулканот за да ја откриеш неговата улога. Потоа следи ги фазите подолу."}</Insight>
    <div className="atlas-stages" aria-label={geyser ? "Фази на гејзер" : "Фази на ерупција"}>{(geyser ? ["Загревање вода","Исфрлање млаз"] : ["Магма во длабочина","Искачување","Ерупција","Ладење"]).map((name,i) => <button type="button" key={name} aria-pressed={stage === i} onClick={() => {setStage(i);if (!geyser && i === 3) mark("cooled");}}><span aria-hidden="true">{i+1}</span>{name}</button>)}</div>
    <p className="atlas-process-caption" aria-live="polite">{geyser ? stage ? "Водата излегува како жежок млаз, со водна пареа." : "Водата навлегува во подземјето и се загрева." : ["Магмата се наоѓа под Земјината површина.","Магмата се движи нагоре низ вулканскиот канал.","Магмата што излегла над површината е лава. Се исфрлаат и гасови и пепел.","Лавата се лади и се стврднува во карпа. Со повторни ерупции купата може да расте."][stage]}</p>
    <ModelNote /><RecordDiscovery ready={seen.length === 6} onDiscover={onDiscover}>Разгледај ги четирите делови, фазата на ладење и гејзерот: <strong>{seen.length} / 6</strong>.</RecordDiscovery>
  </>;
}

function Earthquake({ onDiscover }: { onDiscover: () => void }) {
  const [depth,setDepth] = useState(45);
  const [sea,setSea] = useState(false);
  const [fired,setFired] = useState(false);
  const [seen,setSeen] = useState<string[]>([]);
  return <>
    <div className="atlas-choice-row"><button type="button" aria-pressed={!sea} onClick={() => {setSea(false);setFired(false);}}>На копно</button><button type="button" aria-pressed={sea} onClick={() => {setSea(true);setFired(false);}}>Под море · поместување на дното</button></div>
    <Visual className="atlas-diagram"><QuakeDiagram depth={depth} fired={fired} sea={sea} /></Visual>
    <label className="atlas-slider"><span>Длабочина во моделот<output>{depth < 40 ? "Поплитко" : depth > 65 ? "Подлабоко" : "Средина"}</output></span><input aria-label="Длабочина на хипоцентарот" type="range" min="10" max="100" step="5" value={depth} onChange={e => {setDepth(Number(e.target.value));setFired(false);}} /></label>
    <div className="atlas-choice-row"><button type="button" className="atlas-button-dark" onClick={() => {setFired(true);setSeen(old => addUnique(old,sea ? "sea" : "land"));}}>Ослободи сеизмички бранови</button><button type="button" onClick={() => setFired(false)}><RotateCcw aria-hidden="true" />Расчисти ги брановите</button></div>
    <Insight>{sea ? "Овој пример вклучува нагло вертикално поместување на морското дно, кое ја придвижува водата. Така може да се создаде цунами. Не секој подморски земјотрес предизвикува цунами." : "Брановите започнуваат во хипоцентарот и се шират низ карпите. Епицентарот останува на површината, точно над него, дури и кога ја менуваш длабочината."}</Insight>
    <details className="atlas-details" onToggle={e => {if (e.currentTarget.open) setSeen(old => addUnique(old,"ring"));}}><summary>Каде е Огнениот појас?</summary><Visual><AtlasMap ring /></Visual><p>Многу вулкани и земјотреси се по рабовите на Тихиот Океан: источна Азија и западните делови на двете Америки. Се јавуваат и во други области, како јужна Европа и источна Африка.</p></details>
    <p className="atlas-caption">Пресекот и брановите се шематски, без скала за длабочина, јачина или брзина. Точката на најсилно тресење може да зависи и од локалните услови.</p>
    <RecordDiscovery ready={seen.length === 3} onDiscover={onDiscover}>Испробај бранови на копно и под море, па отвори ја картата на Огнениот појас: <strong>{seen.length} / 3</strong>.</RecordDiscovery>
  </>;
}

function Erosion({ onDiscover }: { onDiscover: () => void }) {
  const [agent,setAgent] = useState("water");
  const [amount,setAmount] = useState(0);
  const [seen,setSeen] = useState<string[]>([]);
  const info: Record<string,string> = {water:"Водата разорува дел од падината, го пренесува материјалот надолу и го таложи таму каде што забавува. Материјалот се преместува, не исчезнува.",wind:"Ветерот ги носи ситните честички. Тие ја тријат подлогата и се собираат на друго место кога ветерот ослабува.",ice:"Водата во пукнатината замрзнува и се шири. Повтореното замрзнување и одмрзнување постепено ја распукува карпата.",heat:"При загревање карпата се шири, а при ладење се собира. Повторените промени можат постепено да придонесат за распукување."};
  return <>
    <div className="atlas-choice-row">{[{id:"water",name:"Речна вода"},{id:"wind",name:"Ветер"},{id:"ice",name:"Вода и мраз"},{id:"heat",name:"Топло и студено"}].map(item => <button type="button" key={item.id} aria-pressed={agent === item.id} onClick={() => {setAgent(item.id);setAmount(0);}}>{item.name}</button>)}</div>
    <Visual className="atlas-diagram"><ErosionDiagram agent={agent} amount={amount} /></Visual>
    <TimeSlider value={amount} onChange={value => {setAmount(value);if (value >= 80) setSeen(old => addUnique(old,agent));}} label={agent === "ice" ? "Повторени замрзнувања" : agent === "heat" ? "Загревање и ладење" : "Дејство низ времето"} />
    <Insight>{info[agent]}</Insight>
    <div className="atlas-process-steps"><div><strong>Разорување</strong><p>Карпата се дроби, ситни или раствора.</p></div><div><strong>Пренесување</strong><p>Вода или ветер го носат материјалот.</p></div><div><strong>Акумулација</strong><p>Материјалот се таложи на друго место.</p></div></div>
    <p className="atlas-caption">Во учебникот разорувањето е објаснето со поимот ерозија. Распукувањето на место е распаѓање на карпите; ерозијата вклучува и однесување на материјалот.</p><ModelNote />
    <RecordDiscovery ready={seen.length === 4} onDiscover={onDiscover}>Испробани надворешни влијанија: <strong>{seen.length} / 4</strong>. Придвижи го секој модел до крајот.</RecordDiscovery>
  </>;
}

function Landscapes({ onDiscover }: { onDiscover: () => void }) {
  const [selected,setSelected] = useState<typeof reliefTypes[number]["id"]>("volcanic");
  const [amount,setAmount] = useState(0);
  const [seen,setSeen] = useState<string[]>([]);
  const relief = reliefTypes.find(item => item.id === selected)!;
  return <>
    <div className="atlas-relief-choices">{reliefTypes.map(item => <button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => {setSelected(item.id);setAmount(0);}}><i style={{background:item.color}} />{item.name}{seen.includes(item.id) && <Check aria-label="Истражено" />}</button>)}</div>
    <div className="atlas-landscape-title"><span className="atlas-eyebrow">ПРИРОДЕН ВАЈАР: {relief.force}</span><h2>{relief.name} релјеф</h2></div>
    <Visual className="atlas-diagram"><ReliefDiagram type={selected} amount={amount} /></Visual>
    <TimeSlider value={amount} onChange={value => {setAmount(value);if(value >= 80) setSeen(old => addUnique(old,selected));}} label="Од почетен до изменет предел" />
    <Insight>{relief.explanation}</Insight><p className="atlas-example"><strong>Пример во природата</strong>{relief.example}</p><ModelNote />
    <RecordDiscovery ready={seen.length === 7} onDiscover={onDiscover}>Истражени типови релјеф: <strong>{seen.length} / 7</strong>. Помести го лизгачот за секој тип и набљудувај ја промената.</RecordDiscovery>
  </>;
}

function Rocks({ onDiscover }: { onDiscover: () => void }) {
  const [process,setProcess] = useState("cool");
  const [step,setStep] = useState(0);
  const [parent,setParent] = useState("limestone");
  const [seen,setSeen] = useState<string[]>([]);
  const names = {cool:"Вулкански карпи",layers:"Напластени карпи",change:"Изменети карпи"};
  const info: Record<string,string> = {cool:"Магмата се лади во внатрешноста, а лавата на површината. Со ладење и стврднување се создаваат вулкански (магматски) карпи.",layers:"Овој модел покажува ситен материјал што се таложи, се набива и се поврзува во цврста карпа. Не сите напластени карпи настануваат на овој начин.",change:"Топлината и притисокот ја менуваат веќе постојната карпа, без да ја стопат. Со топење би се добила магма, а тоа е друг процес."};
  return <>
    <div className="atlas-choice-row">{Object.entries(names).map(([id,name]) => <button type="button" key={id} aria-pressed={process === id} onClick={() => {setProcess(id);setStep(0);}}>{name}</button>)}</div>
    {process === "change" && <div className="atlas-choice-row" aria-label="Почетна карпа"><button type="button" aria-pressed={parent === "limestone"} onClick={() => {setParent("limestone");setStep(0);}}>Варовник → мермер</button><button type="button" aria-pressed={parent === "granite"} onClick={() => {setParent("granite");setStep(0);}}>Гранит → гнајс</button></div>}
    <Visual className="atlas-diagram"><RockDiagram process={process} step={step} parent={parent} /></Visual>
    <div className="atlas-stages" aria-label="Фази на настанување карпа">{["Почетна состојба","Промена","Продолжи го процесот","Нова карпа"].map((name,i) => <button type="button" key={i} aria-pressed={step === i} onClick={() => {setStep(i);if(i === 3) setSeen(old => addUnique(old,process));}}><span aria-hidden="true">{i+1}</span>{name}</button>)}</div>
    <Insight>{info[process]}</Insight>
    <div className="atlas-specimens" aria-label="Збирка примероци">{(process === "cool" ? [{name:"Гранит",detail:"Се стврднува во длабочина; видливи минерални зрна.",texture:"granite"},{name:"Базалт",detail:"Се создава со ладење лава; најчесто ситнозрнест.",texture:"basalt"}] : process === "layers" ? [{name:"Варовник",detail:"Често настанува од остатоци на организми или со таложење од вода.",texture:"limestone"},{name:"Глина",detail:"Многу ситен наталожен материјал; со стврднување создава карпи.",texture:"clay"},{name:"Камена сол",detail:"Кристализира кога испарува солена вода.",texture:"salt"}] : [{name:"Мермер",detail:"Изменет варовник.",texture:"marble"},{name:"Гнајс",detail:"Може да настане со изменување на гранит.",texture:"gneiss"}]).map(rock => <article key={rock.name}><div className={`atlas-rock-sample is-${rock.texture}`} aria-hidden="true" /><div><h3>{rock.name}</h3><p>{rock.detail}</p></div></article>)}</div>
    <ModelNote /><RecordDiscovery ready={seen.length === 3} onDiscover={onDiscover}>Истражени начини на настанување: <strong>{seen.length} / 3</strong>. Во секој модел разгледај ја фазата „Нова карпа“.</RecordDiscovery>
  </>;
}

export default function ContinentActivity({ topic, onDiscover }: { topic: ContinentTopicId; onDiscover: () => void }) {
  const activities = {coordinates:Coordinates,continents:Continents,plates:Plates,volcano:Volcano,earthquake:Earthquake,erosion:Erosion,landscapes:Landscapes,rocks:Rocks};
  const Activity = activities[topic];
  return <Activity onDiscover={onDiscover} />;
}
