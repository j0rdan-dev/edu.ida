import { useState } from "react";
import { Check, Hand, Play, Volume2 } from "lucide-react";
import type { SoundTopicId } from "@/data/soundStudio";
import { barrierModels, bottleFrequency, mediumModels, stringFrequency, transmittedLevel, type SoundBarrier, type SoundMedium } from "@/data/soundModels";
import { BarrierScene, EarScene, ExperimentScene, InstrumentScene, MediumScene, NoiseScene, SourceScene, StringScene, TelephoneScene, WavePlot } from "./SoundArtwork";
import type { StudioPlay } from "./soundAudio";

type Props = { onComplete:()=>void; play:StudioPlay; stop:()=>void };
type Choice = {label:string;correct?:boolean;reason?:string};

function useCollection(initial:string[] = []) {
  const [seen,setSeen] = useState<string[]>(initial);
  const add = (id:string) => setSeen(previous => previous.includes(id) ? previous : [...previous,id]);
  return {seen,add};
}
function Checkpoint({question,choices,ready,onComplete}:{question:string;choices:Choice[];ready:boolean;onComplete:()=>void}) {
  const [selected,setSelected] = useState<number | null>(null);
  const solved = selected !== null && choices[selected].correct;
  return <section className="sound-checkpoint"><span className="sound-kicker">ТВОЈОТ ЗАКЛУЧОК</span><h3>{question}</h3>{!ready && <p>Прво истражи ги сите зададени примери.</p>}<div className="sound-answer-grid">{choices.map((choice,i)=><button type="button" key={choice.label} disabled={!ready || !!solved} className={selected === i ? solved ? "is-correct" : "is-retry" : ""} onClick={()=>{setSelected(i);if(choice.correct)onComplete();}}>{choice.label}{selected === i && solved && <Check aria-hidden="true" />}</button>)}</div><p role="status" className={`sound-feedback${solved ? " is-correct" : ""}`}>{selected === null ? "Промени, набљудувај, па избери го заклучокот." : choices[selected].reason || (solved ? "Одлично набљудување! Откритието е зачувано." : "Погледни го приказот уште еднаш и обиди се повторно.")}</p></section>;
}
function Collection({count,total,label="истражени примери"}:{count:number;total:number;label?:string}) {
  return <span className="sound-collection"><Check aria-hidden="true" />{count} / {total} {label}</span>;
}

const sources = [{id:"drum",name:"Тапан",part:"Затегнатата мембрана"},{id:"string",name:"Гитара",part:"Жицата"},{id:"speaker",name:"Звучник",part:"Мембраната на звучникот"}];
function Vibrations({onComplete,play,stop}:Props) {
  const [source,setSource] = useState("drum");
  const [active,setActive] = useState(false);
  const {seen,add} = useCollection();
  const current = sources.find(item=>item.id === source)!;
  return <><div className="sound-tabs">{sources.map(item=><button type="button" key={item.id} aria-pressed={source === item.id} onClick={()=>{setSource(item.id);setActive(false);stop();}}>{item.name}{seen.includes(item.id) && <Check aria-label="Истражено" />}</button>)}</div><div className="sound-stage"><SourceScene source={source} active={active} /><span className={`sound-live-tag${active ? " is-live" : ""}`}><i />{active ? "ТРЕПЕРИ" : "МИРУВА"}</span></div><div className="sound-control-row"><button type="button" className="sound-primary" disabled={active} onClick={()=>{setActive(true);play({timbre:source === "drum" ? "drum" : source === "string" ? "guitar" : "speaker",frequency:source === "drum" ? 160 : source === "string" ? 330 : 440,loop:true});}}><Play aria-hidden="true" />Создај треперење</button><button type="button" className="sound-secondary" disabled={!active} onClick={()=>{setActive(false);stop();add(source);}}><Hand aria-hidden="true" />Запри го треперењето</button></div><div className="sound-observation"><strong>{current.part} {active ? "трепери." : "мирува."}</strong><p>{active ? "Изворот создава осцилации и ја пренесува звучната енергија на околната средина." : "Без треперење овој извор не создава звук. Активирај го и спореди."}</p></div><Collection count={seen.length} total={3} />
    <Checkpoint question="Што го создава звукот кај сите три извори?" ready={seen.length === 3} choices={[{label:"Треперење на изворот",correct:true},{label:"Само бојата на предметот"},{label:"Само неговата големина"}]} onComplete={onComplete} />
  </>;
}

const experiments = [{id:"rice",name:"Тапан + ориз",action:"Удри ја мембраната",text:"Зрнцата отскокнуваат затоа што мембраната под нив трепери. Оризот го прави движењето полесно видливо."},{id:"ruler",name:"Линијар",action:"Повлечи и пушти",text:"Делот што е надвор од масата трепери горе-долу. Делот на масата останува прицврстен."},{id:"fork",name:"Виљушка + вода",action:"Допри ја водата",text:"Звучната виљушка што трепери создава бранчиња во водата. Водата ни помага да го забележиме треперењето."}];
function Experiments({onComplete,play,stop}:Props) {
  const [kind,setKind] = useState("rice");
  const [active,setActive] = useState(false);
  const {seen,add} = useCollection();
  const current = experiments.find(item=>item.id === kind)!;
  return <><div className="sound-tabs">{experiments.map(item=><button type="button" key={item.id} aria-pressed={kind === item.id} onClick={()=>{stop();setKind(item.id);setActive(false);}}>{item.name}{seen.includes(item.id) && <Check aria-label="Истражено" />}</button>)}</div><div className="sound-stage"><ExperimentScene kind={kind} active={active} /></div><div className="sound-control-row"><button type="button" className="sound-primary" onClick={()=>{setActive(true);add(kind);play({timbre:kind === "rice" ? "drum" : kind === "ruler" ? "ruler" : "tuning-fork",frequency:kind === "rice" ? 180 : kind === "ruler" ? 240 : 440});}}><Play aria-hidden="true" />{current.action}</button><Collection count={seen.length} total={3} /></div><p className="sound-observation" role="status">{active ? current.text : "Активирај го експериментот и набљудувај го движењето."}</p><Checkpoint question="Што ни покажуваат движењето на оризот, линијарот и водата?" ready={seen.length === 3} choices={[{label:"Осцилации / треперење",correct:true},{label:"Материјата исчезнува"}]} onComplete={onComplete} /></>;
}

const hearingSteps = [{name:"Извор",text:"Мембраната на звучникот трепери и создава звук."},{name:"Воздух",text:"Честичките треперат околу своите места и ја пренесуваат звучната енергија. Не патуваат од звучникот до увото."},{name:"Тапанче",text:"Осцилациите стигнуваат до увото и го затреперуваат тапанчето. Движењето се пренесува навнатре."},{name:"Внатрешно уво → мозок",text:"Внатрешното уво го претвора движењето во нервни сигнали. Тие преку слушниот нерв стигнуваат до мозокот."}];
function Hearing({onComplete,play}:Props) {
  const [step,setStep] = useState(0);
  return <><div className="sound-stage"><EarScene step={step} /><span className="sound-model-caption">ЗГОЛЕМЕН И ПОЕДНОСТАВЕН ПРИКАЗ</span></div><ol className="sound-route-steps">{hearingSteps.map((item,i)=><li key={item.name} className={i <= step ? "is-seen" : ""}><span>{i+1}</span>{item.name}</li>)}</ol><div className="sound-control-row"><button type="button" className="sound-primary" disabled={step === 3} onClick={()=>{setStep(step+1);if(step === 0)play({timbre:"message"});}}>Следи ја енергијата</button><button type="button" className="sound-secondary" onClick={()=>play({timbre:"message"})}><Volume2 aria-hidden="true" />Слушни го звукот</button><span className="sound-collection">Чекор {step+1} / 4</span></div><div className="sound-observation" role="status"><strong>{hearingSteps[step].name}</strong><p>{hearingSteps[step].text}</p></div><Checkpoint question="Што се пренесува низ воздухот до увото?" ready={step === 3} choices={[{label:"Звучната енергија преку треперење",correct:true},{label:"Сите честички патуваат од звучникот во увото"}]} onComplete={onComplete} /></>;
}

function Media({onComplete,play,stop}:Props) {
  const [medium,setMedium] = useState<SoundMedium>("air");
  const [step,setStep] = useState(0);
  const {seen,add} = useCollection();
  const model = mediumModels[medium];
  const reached = step >= model.travelSteps;
  return <><div className="sound-tabs sound-tabs-four">{(Object.keys(mediumModels) as SoundMedium[]).map(id=><button type="button" key={id} aria-pressed={medium === id} onClick={()=>{stop();setMedium(id);setStep(0);}}>{mediumModels[id].label}{seen.includes(id) && <Check aria-label="Истражено" />}</button>)}</div><div className="sound-stage"><MediumScene medium={medium} step={step} reached={reached} /><span className="sound-model-caption">ЧЕСТИЧКИТЕ ТРЕПЕРАТ ОКОЛУ СВОИТЕ МЕСТА</span></div><div className="sound-control-row"><button type="button" className="sound-primary" disabled={reached || medium === "vacuum" && step > 0} onClick={()=>{const next=step+1;if(medium === "vacuum")stop();setStep(next);if(next >= model.travelSteps || medium === "vacuum")add(medium);if(next >= model.travelSteps)play({timbre:"message"});}}>Испрати сигнал</button><Collection count={seen.length} total={4} label="испитани патеки" /></div><div className="sound-observation" role="status"><strong>{reached ? "Сигналот стигна до увото." : medium === "vacuum" && step ? "Нема пренос низ оваа патека." : "Следи ја патеката на сигналот."}</strong><p>{model.description} Брзините во приказот се споредбен модел, а не мерење.</p></div><Checkpoint question="Во која патека звукот не може да се пренесува?" ready={seen.length === 4} choices={[{label:"Во безвоздушен простор без материја",correct:true},{label:"Во вода"},{label:"Во дрво"}]} onComplete={onComplete} /></>;
}

const connections = [{id:"taut",name:"Затегнат"},{id:"slack",name:"Опуштен"},{id:"cut",name:"Прекинат"}];
function Telephone({onComplete,play,stop}:Props) {
  const [connection,setConnection] = useState("taut");
  const [active,setActive] = useState(false);
  const {seen,add} = useCollection();
  return <><div className="sound-tabs">{connections.map(item=><button type="button" key={item.id} aria-pressed={connection === item.id} onClick={()=>{stop();setConnection(item.id);setActive(false);}}>{item.name}{seen.includes(item.id) && <Check aria-label="Истражено" />}</button>)}</div><div className="sound-stage"><TelephoneScene connection={connection} active={active} /></div><div className="sound-control-row"><button type="button" className="sound-primary" onClick={()=>{setActive(true);add(connection);if(connection !== "cut")play({timbre:"message",transmission:connection === "taut" ? 1 : .25});else stop();}}>Испрати порака</button><Collection count={seen.length} total={3} /></div><div className="sound-observation" role="status"><strong>{active ? connection === "taut" ? "Поврзана патека: чаша → конец → чаша." : connection === "slack" ? "Опуштениот конец го пренесува треперењето послабо." : "Прекинат пат низ конецот." : "Подготви го конецот и испрати порака."}</strong><p>Овде го следиме преносот низ конецот. Во вистинска соба дел од гласот може да се слуша и преку воздухот.</p></div><Checkpoint question="Како пораката патува меѓу чашите во овој телефон?" ready={seen.length === 3} choices={[{label:"Преку треперењето на конецот",correct:true},{label:"Како воздух што тече низ конецот"}]} onComplete={onComplete} /></>;
}

function Barriers({onComplete,play,stop}:Props) {
  const [barrier,setBarrier] = useState<SoundBarrier>("none");
  const [gap,setGap] = useState(false);
  const [gapTested,setGapTested] = useState(false);
  const {seen,add} = useCollection();
  const level = transmittedLevel(barrier,gap);
  return <><div className="sound-material-tabs">{(Object.keys(barrierModels) as SoundBarrier[]).map(id=><button type="button" key={id} aria-pressed={barrier === id} onClick={()=>{stop();setBarrier(id);setGap(false);}}>{barrierModels[id].label}{seen.includes(id) && <Check aria-label="Истражено" />}</button>)}</div><div className="sound-stage"><BarrierScene barrier={barrier} gap={gap} level={level} /></div><div className="sound-signal-level"><span>Пренесен сигнал во моделот</span><strong>{level}%</strong><meter min="0" max="100" value={level} aria-label="Пренесен сигнал" /></div><div className="sound-control-row"><button type="button" role="switch" aria-checked={gap} disabled={barrier === "none"} className="sound-secondary" onClick={()=>{stop();setGap(!gap);}}>{gap ? "Со процеп" : "Отвори процеп"}</button><button type="button" className="sound-primary" onClick={()=>{add(barrier);if(gap && barrier !== "none")setGapTested(true);play({timbre:"message",transmission:level/100,compare:true});}}>Спореди го сигналот</button></div><div className="sound-check-list"><Collection count={seen.length} total={5} /><span className={gapTested ? "is-done" : ""}><Check aria-hidden="true" />Испитан процеп</span></div><p className="sound-observation">При слушање: прво сигналот без преграда, па истиот сигнал со избраната преграда. Иста звучна енергија од изворот и исто растојание. Процентите се пример во моделот, а не измерени својства на секој материјал. Дебелината, густината и отворите го менуваат резултатот. Ниту една од овие прегради не го отстранува целиот звук.</p><Checkpoint question="Што покажа процепот во преградата?" ready={seen.length === 5 && gapTested} choices={[{label:"Низ отворот поминува повеќе звук",correct:true},{label:"Отворите немаат влијание"}]} onComplete={onComplete} /></>;
}

const places = [{name:"Библиотека",value:35,text:"Тивка читалница, подалеку од разговори."},{name:"Разговор во двор",value:60,text:"Нормален разговор од блиску."},{name:"Косилка",value:105,text:"Пример близу до гласна косилка. Оддалечувањето го намалува нивото."},{name:"Концерт",value:110,text:"Пример блиску до концертни звучници. За слухот се важни и нивото и времетраењето."}];
function NoiseMap({onComplete,play}:Props) {
  const [place,setPlace] = useState(0);
  const {seen,add} = useCollection();
  const current = places[place];
  const hearPlace = (index:number) => play({timbre:(["room","conversation","mower","music"] as const)[index],amplitude:.65});
  const selectPlace = (index:number) => { setPlace(index); add(String(index)); hearPlace(index); };
  return <><div className="sound-noise-layout"><div className="sound-stage"><NoiseScene place={place} onSelect={selectPlace} /></div><div className="sound-db-meter"><span>ЗВУКОМЕР</span><output>{seen.includes(String(place)) ? current.value : "—"}<small>dB</small></output><strong>{seen.includes(String(place)) ? current.value >= 85 ? "Многу гласно" : current.value >= 55 ? "Разговор" : "Тивко" : "Избери место"}</strong><span>ПРИМЕРНА ВРЕДНОСТ</span></div></div><div className="sound-place-tabs">{places.map((item,i)=><button type="button" key={item.name} aria-pressed={place === i} onClick={()=>selectPlace(i)}>{item.name}{seen.includes(String(i)) && <Check aria-label="Посетено" />}</button>)}</div><div className="sound-observation" role="status"><strong>{current.name}</strong><p>{current.text} Ова се примерни вредности, не мерење од микрофон и не гласноста на уредот. Звучните илустрации се пуштаат со прилагодена јачина. Скалата во децибели не е линеарна: 100 dB не значи „двојно погласно“ од 50 dB.</p></div><div className="sound-control-row"><button type="button" className="sound-secondary" onClick={()=>{add(String(place));hearPlace(place);}}><Volume2 aria-hidden="true" />Слушни го местото</button><Collection count={seen.length} total={4} label="посетени места" /></div><Checkpoint question="Кое место е најсоодветно за тивко читање?" ready={seen.length === 4} choices={[{label:"Библиотеката",correct:true},{label:"До косилката"},{label:"До концертните звучници"}]} onComplete={onComplete} /></>;
}

function Pitch({onComplete,play,stop}:Props) {
  const [length,setLength] = useState(90);
  const {seen,add} = useCollection();
  const frequency = stringFrequency(length);
  return <><div className="sound-stage sound-stage-small"><StringScene length={length} /></div><div className="sound-length-presets">{[{value:90,label:"Долга"},{value:60,label:"Средна"},{value:30,label:"Кратка"}].map(item=><button type="button" key={item.value} aria-pressed={length === item.value} onClick={()=>{stop();setLength(item.value);}}>{item.label}<small>{item.value} cm</small>{seen.includes(String(item.value)) && <Check aria-label="Испробано" />}</button>)}</div><div className="sound-readouts"><div><span>ВИСИНА НА ТОН</span><strong>{length === 90 ? "Низок" : length === 60 ? "Среден" : "Висок"}</strong></div><div><span>ТРЕПЕРЕЊА ВО СЕКУНДА</span><strong>{frequency}<small> Hz</small></strong></div></div><div className="sound-wave-panel"><span>ИСТ ВРЕМЕНСКИ ИНТЕРВАЛ · ИСТА АМПЛИТУДА</span><WavePlot cycles={frequency/110} amplitude={.55} label={`Жица: ${frequency} треперења во секунда; амплитудата останува иста`} /></div><div className="sound-control-row"><button type="button" className="sound-primary" onClick={()=>{add(String(length));play({timbre:"tone",frequency,amplitude:.55});}}>Повлечи ја жицата</button><Collection count={seen.length} total={3} /></div><p className="sound-observation">Ја менуваме само слободната должина. Дебелината и затегнатоста се исти. Повеќе треперења во секунда значат повисок тон. Приказот на брановата линија е забавен модел на треперењето.</p><Checkpoint question="Која жица создаде највисок тон?" ready={seen.length === 3} choices={[{label:"Кратката: трепери побрзо",correct:true},{label:"Долгата: трепери побавно"}]} onComplete={onComplete} /></>;
}

function Loudness({onComplete,play,stop}:Props) {
  const [high,setHigh] = useState(false);
  const [loud,setLoud] = useState(false);
  const {seen,add} = useCollection();
  return <><div className="sound-mixer"><fieldset><legend>Висина на тон</legend><button type="button" aria-pressed={!high} onClick={()=>{stop();setHigh(false);}}>Низок тон</button><button type="button" aria-pressed={high} onClick={()=>{stop();setHigh(true);}}>Висок тон</button></fieldset><fieldset><legend>Гласност</legend><button type="button" aria-pressed={!loud} onClick={()=>{stop();setLoud(false);}}>Тивко</button><button type="button" aria-pressed={loud} onClick={()=>{stop();setLoud(true);}}>Погласно</button></fieldset></div><div className="sound-wave-panel sound-wave-large"><span>ИСТ ВРЕМЕНСКИ ИНТЕРВАЛ · ЗГОЛЕМЕН МОДЕЛ</span><WavePlot cycles={high ? 6 : 2} amplitude={loud ? .85 : .25} label={`${high ? "Висок" : "Низок"} тон, ${loud ? "поголема" : "помала"} амплитуда`} /></div><div className="sound-readouts"><div><span>БРЗИНА НА ТРЕПЕРЕЊЕ</span><strong>{high ? "Побрзо" : "Побавно"}</strong></div><div><span>ГОЛЕМИНА НА ТРЕПЕРЕЊЕ</span><strong>{loud ? "Поголема" : "Помала"}</strong></div></div><div className="sound-control-row"><button type="button" className="sound-primary" onClick={()=>{add(`${high}-${loud}`);play({timbre:"tone",frequency:high ? 660 : 220,amplitude:loud ? .8 : .2});}}><Volume2 aria-hidden="true" />Испробај ја комбинацијата</button><Collection count={seen.length} total={4} label="комбинации" /></div><div className="sound-combination-grid">{[false,true].flatMap(h=>[false,true].map(l=><span key={`${h}-${l}`} className={seen.includes(`${h}-${l}`) ? "is-done" : ""}><Check aria-hidden="true" />{h ? "Висок" : "Низок"} + {l ? "погласен" : "тивок"}</span>))}</div><p className="sound-observation">Менувај една контрола и набљудувај ја другата. Висината ја менува брзината на треперењето. Гласноста ја менува големината на треперењето. Растојанието до слушателот тука останува исто.</p><Checkpoint question="Дали висок тон може да биде тивок?" ready={seen.length === 4} choices={[{label:"Да, висината и гласноста се различни особини",correct:true},{label:"Не, високо секогаш значи гласно"}]} onComplete={onComplete} /></>;
}

const instrumentTasks = [{id:"bottle",name:"Шише",mission:"Направи повисок тон со дување над отворот.",correct:80,choices:[{value:20,label:"Малку вода · 20%"},{value:80,label:"Повеќе вода · 80%"}],explanation:"При дување над отворот трепери воздухот во шишето. Повеќе вода остава помалку воздух и дава повисок тон. Тука не удираме по стаклото."},{id:"band",name:"Ластика",mission:"Избери ластика за понизок тон.",correct:2,choices:[{value:1,label:"Тенка ластика"},{value:2,label:"Дебела ластика"}],explanation:"Должината и затегнатоста се исти. Во овој модел подебелата ластика трепери побавно и создава понизок тон."},{id:"drum",name:"Тапан",mission:"Направи тивок звук со истата мембрана.",correct:1,choices:[{value:1,label:"Нежен удар"},{value:3,label:"Посилен удар"}],explanation:"Нежниот удар ѝ дава помалку енергија на мембраната. Таа трепери со помала амплитуда и звукот е потивок."}];
function Instruments({onComplete,play,stop}:Props) {
  const [index,setIndex] = useState(0);
  const [value,setValue] = useState(20);
  const [tested,setTested] = useState(false);
  const [solved,setSolved] = useState(false);
  const [message,setMessage] = useState("");
  const task = instrumentTasks[index];
  return <><ol className="sound-instrument-progress">{instrumentTasks.map((item,i)=><li key={item.id} className={i < index || i === index && solved ? "is-done" : ""}><span>{i+1}</span>{item.name}</li>)}</ol><div className="sound-instrument-mission"><span className="sound-kicker">ЗВУЧНА ЗАДАЧА {index+1} / 3</span><h3>{task.mission}</h3></div><div className="sound-stage"><InstrumentScene instrument={task.id} value={value} /></div><div className="sound-tabs">{task.choices.map(choice=><button type="button" key={choice.value} aria-pressed={value === choice.value} disabled={solved} onClick={()=>{stop();setValue(choice.value);setTested(false);setMessage("");}}>{choice.label}</button>)}</div><div className="sound-control-row"><button type="button" className="sound-secondary" onClick={()=>{setTested(true);play({timbre:task.id === "bottle" ? "bottle" : task.id === "band" ? "rubber-band" : "drum",frequency:task.id === "bottle" ? bottleFrequency(value) : task.id === "band" ? value === 1 ? 660 : 220 : 160,amplitude:task.id === "drum" ? value/4 : .65});}}>Испробај го инструментот</button><button type="button" className="sound-primary" disabled={!tested || solved} onClick={()=>{if(value === task.correct){setSolved(true);setMessage("Задачата е решена! "+task.explanation);if(index === 2)onComplete();}else setMessage("Спореди ја другата можност. "+task.explanation);}}>Провери ја задачата</button></div><p className="sound-observation">{task.explanation}</p><p className={`sound-feedback${solved ? " is-correct" : ""}`} role="status">{message || "Избери, испробај и провери го твоето решение."}</p>{solved && index < 2 && <div className="sound-control-row"><button type="button" className="sound-primary" onClick={()=>{stop();const next=index+1;setIndex(next);setValue(instrumentTasks[next].choices[0].value);setTested(false);setSolved(false);setMessage("");}}>Следен инструмент</button></div>}</>;
}

export default function SoundActivity({topic,...props}:Props & {topic:SoundTopicId}) {
  switch(topic) {
    case "vibrations":return <Vibrations {...props} />;
    case "experiments":return <Experiments {...props} />;
    case "hearing":return <Hearing {...props} />;
    case "media":return <Media {...props} />;
    case "telephone":return <Telephone {...props} />;
    case "barriers":return <Barriers {...props} />;
    case "noise-map":return <NoiseMap {...props} />;
    case "pitch":return <Pitch {...props} />;
    case "loudness":return <Loudness {...props} />;
    case "instruments":return <Instruments {...props} />;
  }
}
