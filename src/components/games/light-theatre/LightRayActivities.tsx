import { useState } from "react";
import type { LightTopicId } from "@/data/lightTheatre";
import { LightWorkbench as Workbench, LightChoices as Choices, LightRange as Range, LightToggle as Toggle } from "./LightUI";
import { SourcesScene, SeeingScene, StraightScene, PrismScene, RainbowScene, SurfacesScene, ObjectColorsScene, ReflectionScene, sourceNames, lightNames, objectNames, surfaceNames, type SourceKind, type StraightMode, type RainbowView, type SurfaceKind } from "./LightRayScenes";
import { apertureTransmission, reflectedColor, type LightColor, type ObjectColor } from "./lightRayModel";

type Props = { onDiscover: () => void };
const add = <T,>(values: T[], value: T) => values.includes(value) ? values : [...values, value];

function Sources({ onDiscover }: Props) {
  const [kind, setKind] = useState<SourceKind>("sun"), [illuminated, setIlluminated] = useState(true), [seen, setSeen] = useState<SourceKind[]>(["sun"]), [darkMoon, setDarkMoon] = useState(false);
  const choose = (value: SourceKind) => { setKind(value); setSeen(old => add(old, value)); };
  const illuminate = (value: boolean) => { setIlluminated(value); if (!value) setDarkMoon(true); };
  const feedback: Record<SourceKind, string> = {
    sun: "Сонцето самото зрачи светлина. Тоа е природен извор. Допрѝ и друг пример на сцената.",
    firefly: "Светулката создава светлина во своето тело. И жив организам може да биде природен извор.",
    lamp: "Светилката самата зрачи светлина кога работи. Неа ја направил човек: вештачки извор.",
    moon: illuminated ? "Месечината ја одбива светлината од Сонцето. Не создава сопствена светлина. Заслони ја за споредба." : "Без сончева светлина нема одбиен зрак од Месечината до окото. Таа е осветлено тело.",
  };
  return <Workbench topic="sources" scene={<SourcesScene kind={kind} illuminated={illuminated} onSelect={choose} onIllumination={illuminate} />} feedback={feedback[kind]} ready={seen.length === 4 && darkMoon} count={`${seen.length} / 4 примери`} onDiscover={onDiscover}>
    <Choices<SourceKind> label="Извор или осветлено тело · допри на сцената" value={kind} onChange={choose} items={(Object.keys(sourceNames) as SourceKind[]).map(id => ({ id, name: sourceNames[id] }))} />
    {kind === "moon" && <Toggle label="Сончева светлина до Месечината" checked={illuminated} onChange={illuminate} />}
  </Workbench>;
}

function Seeing({ onDiscover }: Props) {
  const [lamp, setLamp] = useState(false), [barrier, setBarrier] = useState(false), [seen, setSeen] = useState<string[]>(["dark"]);
  const record = (l: boolean, b: boolean) => setSeen(old => add(old, !l ? "dark" : b ? "blocked" : "lit"));
  const changeLamp = (value: boolean) => { setLamp(value); record(value, barrier); }, changeBarrier = (value: boolean) => { setBarrier(value); record(lamp, value); };
  const feedback = !lamp ? "Во темнината нема светлина од мачето до окото. Вклучи ја светилката — можеш и да ја допреш." : barrier ? "Мачето е осветлено, но препреката ја запира светлината кон окото. Тргни ја за да го видиш." : "Светилка → маче → око. Го гледаме мачето бидејќи одбиената светлина стигнува до окото.";
  return <Workbench topic="seeing" scene={<SeeingScene lamp={lamp} barrier={barrier} onLamp={changeLamp} onBarrier={changeBarrier} />} feedback={feedback} ready={seen.length === 3} count={`${seen.length} / 3 состојби`} onDiscover={onDiscover}>
    <Toggle label="Светилката е вклучена" checked={lamp} onChange={changeLamp} />
    <Toggle label="Препрека пред окото" checked={barrier} onChange={changeBarrier} />
  </Workbench>;
}

function StraightRays({ onDiscover }: Props) {
  const [mode, setMode] = useState<StraightMode>("apertures"), [offset, setOffset] = useState(0), [seen, setSeen] = useState<string[]>(["apertures-open"]);
  const record = (m: StraightMode, value: number) => setSeen(old => add(old, `${m}-${apertureTransmission(value) ? "open" : "blocked"}`));
  const choose = (value: StraightMode) => { setMode(value); record(value, offset); }, change = (value: number) => { setOffset(value); record(mode, value); };
  const blocked = !apertureTransmission(offset);
  return <Workbench topic="straight-rays" scene={<StraightScene mode={mode} offset={offset} onOffset={change} />} feedback={mode === "apertures" ? blocked ? "Средниот отвор не е на правата линија. Снопот удира во картонот, па окото не го гледа изворот." : "Отворите се порамнети. Светлината патува по права линија низ нив до окото." : blocked ? "Цревото е свиткано. Светлината удира во ѕидот и не го следи свиокот." : "Низ исправеното црево има прав пат од изворот до окото."} ready={seen.length === 4} count={`${seen.length} / 4 споредби`} onDiscover={onDiscover}>
    <Choices<StraightMode> label="Испитај праволиниско простирање" value={mode} onChange={choose} items={[{ id: "apertures", name: "Три отвори" }, { id: "tube", name: "Црево" }]} />
    <Range label={mode === "apertures" ? "Поместување на средниот отвор" : "Свиткување на цревото"} value={offset} min={0} max={100} step={50} display={offset === 0 ? "Порамнето" : `${offset} / 100 во моделот`} onChange={change} />
  </Workbench>;
}

type PrismLight = "white" | "red" | "blue";
function Prism({ onDiscover }: Props) {
  const [light, setLight] = useState<PrismLight>("white"), [inserted, setInserted] = useState(false), [seen, setSeen] = useState<string[]>(["without"]);
  const record = (l: PrismLight, present: boolean) => setSeen(old => add(old, present ? l : "without"));
  const choose = (value: PrismLight) => { setLight(value); record(value, inserted); }, insert = (value: boolean) => { setInserted(value); record(light, value); };
  return <Workbench topic="prism" scene={<PrismScene light={light} inserted={inserted} onInserted={insert} />} feedback={!inserted ? "Без призмата снопот продолжува право. Допрѝ ја призмата за да ја внесеш во светлинскиот пат." : light === "white" ? "Призмата ги прекршува боите различно: црвената најмалку, виолетовата најмногу. Се гледа непрекинат спектар." : "Еднобојната светлина ја менува насоката, но не станува цел спектар. Призмата не ги создава боите."} ready={seen.length === 4} count={`${seen.length} / 4 проби`} onDiscover={onDiscover}>
    <Choices<PrismLight> label="Светлина што влегува во призмата" value={light} onChange={choose} items={[{ id: "white", name: "Бела" }, { id: "red", name: "Црвена" }, { id: "blue", name: "Сина" }]} />
    <Toggle label="Призма во снопот" checked={inserted} onChange={insert} />
  </Workbench>;
}

function Rainbow({ onDiscover }: Props) {
  const [view, setView] = useState<RainbowView>("sky"), [aligned, setAligned] = useState(true), [detail, setDetail] = useState(false), [compared, setCompared] = useState(false);
  const choose = (value: RainbowView) => { setView(value); if (value === "droplet") setDetail(true); }, align = (value: boolean) => { setAligned(value); if (!value) setCompared(true); };
  return <Workbench topic="rainbow" scene={<RainbowScene view={view} aligned={aligned} onAligned={align} onView={choose} />} feedback={view === "droplet" ? "Светлината се прекршува при влез, се одбива внатре и повторно се прекршува при излез. Боите излегуваат под различни агли." : aligned ? "Сонцето е зад набљудувачот, а капките пред него. Во главното виножито црвената е надвор, виолетовата внатре." : "Дождот е тука, но положбата е погрешна. Сонце и дожд сами по себе не гарантираат видливо виножито."} ready={detail && compared} count={`${Number(detail) + Number(compared)} / 2 откритија`} onDiscover={onDiscover}>
    <Choices<RainbowView> label="Поглед кон виножитото" value={view} onChange={choose} items={[{ id: "sky", name: "На небото" }, { id: "droplet", name: "Во капката" }]} />
    {view === "sky" && <Toggle label="Сонцето е зад набљудувачот" checked={aligned} onChange={align} />}
  </Workbench>;
}

function Surfaces({ onDiscover }: Props) {
  const [surface, setSurface] = useState<SurfaceKind>("mirror"), [detail, setDetail] = useState(false), [seen, setSeen] = useState<SurfaceKind[]>(["mirror"]), [examined, setExamined] = useState(false);
  const choose = (value: SurfaceKind) => { setSurface(value); setSeen(old => add(old, value)); if (detail && value !== "mirror") setExamined(true); };
  return <Workbench topic="surfaces" scene={<SurfacesScene surface={surface} detail={detail} onSelect={choose} />} feedback={surface === "mirror" ? "Мазното огледало ги одбива паралелните зраци насочено. Затоа може да даде јасен лик." : surface === "cloth" ? "Црната ткаенина впива голем дел од светлината. Сепак одбива мал дел — не е целосно невидлива." : `${surface === "paper" ? "Хартијата" : "Дрвото"} има ситни нерамнини. Тие ја одбиваат светлината во различни насоки, па нема јасен огледален лик.`} ready={seen.length === 4 && examined} count={`${seen.length} / 4 површини`} onDiscover={onDiscover}>
    <Choices<SurfaceKind> label="Исти упадни зраци · друга површина" value={surface} onChange={choose} items={(Object.keys(surfaceNames) as SurfaceKind[]).map(id => ({ id, name: surfaceNames[id] }))} />
    <Toggle label="Покажи ситни нерамнини" checked={detail} onChange={value => { setDetail(value); if (value && surface !== "mirror") setExamined(true); }} />
  </Workbench>;
}

function ObjectColors({ onDiscover }: Props) {
  const [light, setLight] = useState<LightColor>("white"), [object, setObject] = useState<ObjectColor>("red"), [seen, setSeen] = useState<string[]>(["bright"]);
  const record = (l: LightColor, o: ObjectColor) => { const result = reflectedColor(l, o); setSeen(old => add(old, o === "black" ? "black" : result.dim ? "absorbed" : "bright")); };
  const chooseLight = (value: LightColor) => { setLight(value); record(value, object); }, chooseObject = (value: ObjectColor) => { setObject(value); record(light, value); };
  const result = reflectedColor(light, object);
  const feedback = object === "black" ? "Црната површина впива најголем дел од светлината и одбива мал дел. Затоа изгледа темно." : result.dim ? "Оваа светлина нема боја што предметот добро ја одбива. Предметот изгледа многу темно. Промени го осветлувањето." : object === "white" ? "Белиот лист ги одбива боите што пристигнуваат до него. Под обоена светлина и тој изгледа обоено." : `${object === "red" ? "Цветот ја одбива црвената" : "Листот ја одбива зелената"} компонента до окото. Бојата зависи и од осветлувањето.`;
  return <Workbench topic="object-colors" scene={<ObjectColorsScene light={light} object={object} onObject={chooseObject} />} feedback={feedback} ready={seen.length === 3} count={`${seen.length} / 3 споредби`} onDiscover={onDiscover}>
    <Choices<LightColor> label="Боја на осветлувањето" value={light} onChange={chooseLight} items={(Object.keys(lightNames) as LightColor[]).map(id => ({ id, name: lightNames[id] }))} />
    <Choices<ObjectColor> label="Предмет · допри го и на сцената" value={object} onChange={chooseObject} items={(Object.keys(objectNames) as ObjectColor[]).map(id => ({ id, name: objectNames[id] }))} />
  </Workbench>;
}

function ReflectionLaw({ onDiscover }: Props) {
  const [angle, setAngle] = useState(35), [angles, setAngles] = useState(true), [seen, setSeen] = useState<string[]>(["middle"]), [normal, setNormal] = useState(false);
  const change = (value: number) => { setAngle(value); setSeen(old => add(old, value < 30 ? "small" : value > 55 ? "large" : "middle")); if (value === 0) setNormal(true); };
  return <Workbench topic="reflection-law" scene={<ReflectionScene angle={angle} angles={angles} onAngle={change} />} feedback={angle === 0 ? "При 0° зракот паѓа по нормалата и се враќа по истиот пат. Двете стрелки имаат спротивни насоки." : `Упаден агол ${angle}° = агол на одбивање ${angle}°. Двата агли ги мериме од испрекинатата нормала, не од огледалото.`} ready={seen.length === 3 && normal} count={`${seen.length} / 3 агли${normal ? " + 0°" : ""}`} onDiscover={onDiscover}>
    <Range label="Упаден агол · од нормалата" value={angle} min={0} max={70} display={`${angle}° → ${angle}°`} onChange={change} />
    <Toggle label="Покажи ги аглите" checked={angles} onChange={setAngles} />
  </Workbench>;
}

export default function LightRayActivity({ topic, onDiscover }: Props & { topic: LightTopicId }) {
  switch (topic) {
    case "sources": return <Sources onDiscover={onDiscover} />;
    case "seeing": return <Seeing onDiscover={onDiscover} />;
    case "straight-rays": return <StraightRays onDiscover={onDiscover} />;
    case "prism": return <Prism onDiscover={onDiscover} />;
    case "rainbow": return <Rainbow onDiscover={onDiscover} />;
    case "surfaces": return <Surfaces onDiscover={onDiscover} />;
    case "object-colors": return <ObjectColors onDiscover={onDiscover} />;
    case "reflection-law": return <ReflectionLaw onDiscover={onDiscover} />;
    default: return null;
  }
}
