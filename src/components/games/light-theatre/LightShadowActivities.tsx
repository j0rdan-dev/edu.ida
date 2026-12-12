import { useState } from "react";
import { lightAtDistance, shadowProjection, type LightTopicId } from "@/data/lightTheatre";
import { LightChoices, LightRange, LightToggle, LightWorkbench } from "./LightUI";
import { AdaptationScene, IlluminanceScene, ProjectionScene, PuppetScene, SharpnessScene, SourceComparisonScene, SunShadowScene, TransmissionScene, type PuppetKind, type ShadowMeasurement, type SourceMeasurement } from "./LightShadowScenes";
import { materials, materialTransmission, sampleDistance, sourceSamples, type MaterialId, type SampleId } from "./lightShadowModel";

type Props = { topic: LightTopicId; onDiscover: () => void };
const add = <T,>(old: T[], value: T) => old.includes(value) ? old : [...old, value];
function SunShadows({ onDiscover }: Props) {
  const [side, setSide] = useState<"left" | "right">("left"), [altitude, setAltitude] = useState(45), [seen, setSeen] = useState<string[]>(["left"]);
  const choose = (value: "left" | "right") => { setSide(value); setSeen(old => add(old, value)); };
  const height = (value: number) => { setAltitude(value); if (value <= 25 || value >= 70) setSeen(old => add(old, value <= 25 ? "low" : "high")); };
  return <LightWorkbench topic="shadows" scene={<SunShadowScene side={side} altitude={altitude} onSide={choose} />} feedback={`Сонцето е ${side === "left" ? "лево, сенката десно" : "десно, сенката лево"}. ${altitude < 40 ? "Ниското Сонце дава подолга сенка." : "Подигни го Сонцето и спореди ја должината."}`} ready={seen.length === 4} count={`${seen.length} / 4 споредби`} onDiscover={onDiscover}><LightChoices<"left" | "right"> label="Од каде доаѓа светлината?" items={[{ id: "left", name: "Одлево" }, { id: "right", name: "Оддесно" }]} value={side} onChange={choose} /><LightRange label="Висина на Сонцето" min={20} max={75} step={5} value={altitude} onChange={height} display={`${altitude}° над хоризонтот`} /></LightWorkbench>;
}
function Puppets({ onDiscover }: Props) {
  const [kind, setKind] = useState<PuppetKind>("rabbit"), [position, setPosition] = useState(340), [holes, setHoles] = useState(false), [seen, setSeen] = useState<string[]>(["rabbit"]);
  const choose = (value: PuppetKind) => { setKind(value); setSeen(old => add(old, value)); };
  const move = (value: number) => { setPosition(value); if (value <= 270 || value >= 420) setSeen(old => add(old, value <= 270 ? "near" : "far")); };
  const open = (value: boolean) => { setHoles(value); if (value) setSeen(old => add(old, "holes")); };
  return <LightWorkbench topic="shadow-puppets" scene={<PuppetScene kind={kind} position={position} holes={holes} onKind={choose} />} feedback={holes ? "Светлината минува низ дупчето: и во сенката има светло око. Проближи ја куклата до ламбата." : "Куклата ја запира светлината. Поблиску до ламбата нејзината сенка станува поголема."} ready={seen.length === 6} count={`${seen.length} / 6 откритија`} onDiscover={onDiscover}><LightChoices<PuppetKind> label="Кукла на сцената" items={[{ id: "rabbit", name: "Зајак" }, { id: "crocodile", name: "Крокодил" }, { id: "bird", name: "Птица" }]} value={kind} onChange={choose} /><LightRange label="Положба на куклата" min={260} max={430} step={10} value={position} onChange={move} display={position < 320 ? "Блиску до ламбата" : "Поблиску до екранот"} /><LightToggle label="Отвор за окото" checked={holes} onChange={open} /></LightWorkbench>;
}
function Transmission({ onDiscover }: Props) {
  const [material, setMaterial] = useState<MaterialId>("glass"), [layers, setLayers] = useState(1), [seen, setSeen] = useState<MaterialId[]>(["glass"]), [stacked, setStacked] = useState(false), result = materialTransmission(material, layers);
  const choose = (value: MaterialId) => { setMaterial(value); setSeen(old => add(old, value)); };
  const feedback = material === "wood" || material === "foil" ? "Непроѕирниот примерок ја запира светлината. Дрвото и металот не пропуштаат, иако различно одбиваат." : material === "frosted" ? "Мат стаклото пропушта и расејува светлина. Низ него нема јасен поглед." : material === "red" ? "Црвената фолија пропушта главно црвена светлина: осветлениот дел на екранот е обоен." : material === "tinted" ? "Затемнетото стакло пропушта помалку светлина, но погледот останува јасен. Мат стаклото ја расејува." : "Чистиот примерок пропушта многу светлина. Мал дел се одбива или впива, па може да даде слаба сенка.";
  return <LightWorkbench topic="transmission" scene={<TransmissionScene material={material} layers={layers} onMaterial={choose} />} feedback={feedback} ready={seen.length === 6 && stacked} count={`${seen.length} / 6 материјали · нијанса ${result.shade}`} onDiscover={onDiscover}><LightChoices<MaterialId> label="Материјал во светлинскиот сноп" items={(Object.keys(materials) as MaterialId[]).map(id => ({ id, name: materials[id].name }))} value={material} onChange={choose} columns={3} /><LightRange label="Број слоеви" min={1} max={3} value={layers} onChange={value => { setLayers(value); if (value > 1) setStacked(true); }} display={`${layers} · избрани примероци`} /></LightWorkbench>;
}
function Projection({ mode, onDiscover }: Props & { mode: "screen" | "source" }) {
  const [distance, setDistance] = useState(60), [measurements, setMeasurements] = useState<ShadowMeasurement[]>([]), projection = shadowProjection(mode === "screen" ? 40 : distance, mode === "screen" ? distance : 40);
  const record = () => setMeasurements(old => old.some(m => m.distance === distance) ? old : [...old, { distance, height: projection.shadowHeight }]);
  return <LightWorkbench topic={mode === "screen" ? "shadow-screen" : "shadow-source"} scene={<ProjectionScene mode={mode} distance={distance} measurements={measurements} onMove={() => setDistance(distance >= 60 ? 20 : 100)} />} feedback={`${mode === "screen" ? "Се движи само екранот. Изворот и предметот мируваат." : "Се движи само изворот. Предметот и екранот мируваат."} Запиши три различни мерења и спореди ги точките.`} ready={measurements.length >= 3} count={`${measurements.length} мерења`} onDiscover={onDiscover}><LightRange label={mode === "screen" ? "Растојание предмет–екран" : "Растојание извор–предмет"} min={20} max={100} step={10} value={distance} onChange={setDistance} display={`${distance} моделски единици`} /><button className="light-button" type="button" disabled={measurements.some(m => m.distance === distance)} onClick={record}>Запиши мерење</button></LightWorkbench>;
}
type SourceSize = "point" | "small" | "wide";
const sizes: Record<SourceSize, number> = { point: 0, small: 30, wide: 120 };
function Sharpness({ onDiscover }: Props) {
  const [size, setSize] = useState<SourceSize>("point"), [seen, setSeen] = useState<SourceSize[]>(["point"]);
  const choose = (value: SourceSize) => { setSize(value); setSeen(old => add(old, value)); };
  return <LightWorkbench topic="shadow-sharpness" scene={<SharpnessScene size={sizes[size]} onSize={value => choose(value === 0 ? "point" : value === 30 ? "small" : "wide")} />} feedback={size === "point" ? "Точкастиот извор дава остар раб во овој модел. Зголеми го изворот, без да ги поместиш другите делови." : size === "small" ? "На работ има полусенка: некои зраци стигнуваат, други се блокирани." : "Широкиот извор дава широка полусенка. Тука нема место од кое целиот извор е закриен."} ready={seen.length === 3} count={`${seen.length} / 3 извори`} onDiscover={onDiscover}><LightChoices<SourceSize> label="Големина на изворот" items={[{ id: "point", name: "Точка" }, { id: "small", name: "Мал" }, { id: "wide", name: "Широк" }]} value={size} onChange={choose} columns={3} /></LightWorkbench>;
}
function Illuminance({ onDiscover }: Props) {
  const [distance, setDistance] = useState(1), [seen, setSeen] = useState<number[]>([1]);
  const move = (value: number) => { setDistance(value); if ([1, 2, 4].includes(value)) setSeen(old => add(old, value)); };
  return <LightWorkbench topic="illuminance" scene={<IlluminanceScene distance={distance} onDistance={move} />} feedback={`Модел: ${lightAtDistance(distance).toFixed(1)} lx на ${distance.toFixed(1)} m. Спореди 1, 2 и 4 m. Двојно растојание дава четвртина од осветленоста за овој идеален извор.`} ready={seen.length === 3} count={`${seen.length} / 3 растојанија`} onDiscover={onDiscover}><LightRange label="Растојание до луксметарот" min={1} max={4} step={.5} value={distance} onChange={move} display={`${distance.toFixed(1)} m · модел`} /><button className="light-secondary" type="button" onClick={() => move(distance < 2 ? 2 : distance < 4 ? 4 : 1)}>Спореди 1, 2 и 4 метри</button></LightWorkbench>;
}
function SourceComparison({ onDiscover }: Props) {
  const [selected, setSelected] = useState<SampleId>("candle"), [fair, setFair] = useState(true), [measurements, setMeasurements] = useState<SourceMeasurement[]>([]), sample = sourceSamples.find(s => s.id === selected)!, value = lightAtDistance(sampleDistance(selected, fair), sample.reference);
  const record = () => setMeasurements(old => [...old.filter(m => m.id !== selected || m.fair !== fair), { id: selected, fair, value }]);
  return <LightWorkbench topic="source-comparison" scene={<SourceComparisonScene selected={selected} fair={fair} measurements={measurements} onSelect={setSelected} />} feedback={fair ? "Мерачот е на 2 m од секој избран примерок. Запиши ги трите резултати. Овие бројки не важат за сите ламби или ЛЕД-светилки." : "Сега се менуваат и изворот и растојанието. Ова не е фер споредба на јачината на изворите."} ready={measurements.filter(m => m.fair).length === 3 && measurements.some(m => !m.fair)} count={`${measurements.filter(m => m.fair).length} / 3 фер мерења`} onDiscover={onDiscover}><LightChoices<SampleId> label="Избран примерок" items={sourceSamples} value={selected} onChange={setSelected} columns={3} /><LightChoices<"same" | "different"> label="Растојанија" items={[{ id: "same", name: "Исти" }, { id: "different", name: "Различни" }]} value={fair ? "same" : "different"} onChange={id => setFair(id === "same")} /><button className="light-button" type="button" onClick={record}>Запиши осветленост</button></LightWorkbench>;
}
function Adaptation({ onDiscover }: Props) {
  const [adaptation, setAdaptation] = useState(0), [faint, setFaint] = useState(true), [seen, setSeen] = useState<string[]>([]);
  const record = (level: number, lit: boolean) => { if (level === 100) setSeen(old => add(old, lit ? "faint" : "none")); };
  const change = (value: boolean) => { setFaint(value); record(adaptation, value); };
  return <LightWorkbench topic="dark-adaptation" scene={<AdaptationScene adaptation={adaptation} faint={faint} onFaint={change} />} feedback={!faint ? "Во целосна темнина нема светлина за гледање, дури и по приспособувањето." : adaptation < 100 ? "Слабата светлина веќе стигнува до окото. Помести го приспособувањето: се менува чувствителноста на окото." : "Приспособеното око подобро ја забележува слабата светлина. Таа не чекала минути за да пристигне."} ready={seen.length === 2} count={`${seen.length} / 2 услови`} onDiscover={onDiscover}><LightChoices<"faint" | "none"> label="Светлина во тунелот" items={[{ id: "faint", name: "Слаба" }, { id: "none", name: "Нема" }]} value={faint ? "faint" : "none"} onChange={value => change(value === "faint")} /><LightRange label="Приспособување на окото" value={adaptation} onChange={value => { setAdaptation(value); record(value, faint); }} display={`${adaptation}% · забрзан модел`} /></LightWorkbench>;
}
export default function LightShadowActivity(props: Props) {
  switch (props.topic) {
    case "shadows": return <SunShadows {...props} />;
    case "shadow-puppets": return <Puppets {...props} />;
    case "transmission": return <Transmission {...props} />;
    case "shadow-screen": return <Projection mode="screen" {...props} />;
    case "shadow-source": return <Projection mode="source" {...props} />;
    case "shadow-sharpness": return <Sharpness {...props} />;
    case "illuminance": return <Illuminance {...props} />;
    case "source-comparison": return <SourceComparison {...props} />;
    default: return <Adaptation {...props} />;
  }
}
