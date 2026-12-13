import { useState } from "react";
import type { EcoTopicId } from "@/data/ecoIsland";
import { EcoChoices as Choices, EcoRange as Range, EcoToggle as Toggle, EcoWorkbench as Workbench } from "./EcoUI";
import {
  AdaptationScene, AquaticScene, CamouflageScene, CompetitionScene, DormancyScene,
  EnvironmentScene, MigrationScene, PredatorScene, SymbiosisScene, TerrestrialScene,
  type Adaptation, type DormancyAnimal, type EnvironmentLevel, type FrogStage,
  type Partnership, type Season, type WaterKind, type WaterZone,
} from "./EcoNatureScenes";

type Props = { onDiscover: () => void };
const add = <T,>(values: T[], value: T) => values.includes(value) ? values : [...values, value];

function Environment({ onDiscover }: Props) {
  const [level, setLevel] = useState<EnvironmentLevel>("individual"), [seen, setSeen] = useState<EnvironmentLevel[]>(["individual"]);
  const choose = (value: EnvironmentLevel) => { setLevel(value); setSeen(old => add(old, value)); };
  const messages: Record<EnvironmentLevel, string> = {
    individual: "Овој елен е една единка: еден организам од еден вид.",
    population: "Елените од ист вид во ова живеалиште се една популација.",
    community: "Елените, жабите, дрвјата и другите живи организми ја сочинуваат заедницата.",
    ecosystem: "Екосистемот ги поврзува животната заедница, водата, почвата, воздухот и светлината.",
  };
  return <Workbench topic="environment" scene={<EnvironmentScene level={level} onSelect={choose} />} feedback={messages[level]} ready={seen.length === 4} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices<EnvironmentLevel> label="Од единка до екосистем" value={level} onChange={choose} items={[{ id: "individual", name: "Единка" }, { id: "population", name: "Популација" }, { id: "community", name: "Заедница" }, { id: "ecosystem", name: "Екосистем" }]} />
  </Workbench>;
}

function Aquatic({ onDiscover }: Props) {
  const [kind, setKind] = useState<WaterKind>("sea"), [zone, setZone] = useState<WaterZone>("shore"), [waters, setWaters] = useState<WaterKind[]>(["sea"]), [zones, setZones] = useState<WaterZone[]>(["shore"]);
  const chooseZone = (value: WaterZone) => { setZone(value); setZones(old => add(old, value)); };
  const zoneText: Record<WaterZone, string> = { shore: "Крајбрежјето е допирот меѓу копното и водата.", open: "Во отворената вода живеат организми што пливаат или лебдат.", bottom: "И на дното има живеалишта: во и врз подлогата." };
  return <Workbench topic="aquatic" scene={<AquaticScene kind={kind} zone={zone} onSelect={chooseZone} />} feedback={zoneText[zone]} ready={waters.length === 3 && zones.length === 3} count={`${waters.length + zones.length} / 6`} onDiscover={onDiscover}>
    <Choices<WaterKind> label="Водно живеалиште" value={kind} onChange={value => { setKind(value); setWaters(old => add(old, value)); }} items={[{ id: "sea", name: "Море" }, { id: "lake", name: "Езеро" }, { id: "river", name: "Река" }]} />
    <Choices<WaterZone> label="Зона во водата · допри ја и на сликата" value={zone} onChange={chooseZone} items={[{ id: "shore", name: "Крајбрежје" }, { id: "open", name: "Отворена вода" }, { id: "bottom", name: "Дно" }]} />
  </Workbench>;
}

function Terrestrial({ onDiscover }: Props) {
  const [season, setSeason] = useState<Season>("spring"), [stage, setStage] = useState<FrogStage>("eggs"), [seasons, setSeasons] = useState<Season[]>(["spring"]), [stages, setStages] = useState<FrogStage[]>(["eggs"]);
  const choose = (value: FrogStage) => { setStage(value); setStages(old => add(old, value)); };
  return <Workbench topic="terrestrial" scene={<TerrestrialScene season={season} stage={stage} onSelect={choose} />} feedback={stage === "eggs" ? "Жабата положува јајца во вода. Копнените и водните живеалишта се поврзани." : stage === "tadpole" ? "Полноглавецот е водна фаза. Возрасната жаба има поинаков начин на живот." : season === "winter" ? "Студот ја намалува активноста. Многу жаби презимуваат во заштитени места." : "Возрасната жаба се движи по копно, но и понатаму е поврзана со водата."} ready={seasons.length === 3 && stages.length === 3} count={`${seasons.length + stages.length} / 6`} onDiscover={onDiscover}>
    <Choices<Season> label="Годишно време" value={season} onChange={value => { setSeason(value); setSeasons(old => add(old, value)); }} items={[{ id: "spring", name: "Пролет" }, { id: "summer", name: "Лето" }, { id: "winter", name: "Зима" }]} />
    <Choices<FrogStage> label="Живот на жабата · допри ја сликата" value={stage} onChange={choose} items={[{ id: "eggs", name: "Јајца" }, { id: "tadpole", name: "Полноглавец" }, { id: "adult", name: "Возрасна жаба" }]} />
  </Workbench>;
}

function Competition({ onDiscover }: Props) {
  const [count, setCount] = useState(3), [leaves, setLeaves] = useState(12), [seen, setSeen] = useState<string[]>([]), available = Math.floor(leaves / count);
  const record = (c: number, l: number) => setSeen(old => add(old, l / c >= 2 ? "enough" : "scarce"));
  return <Workbench topic="competition" scene={<CompetitionScene count={count} leaves={leaves} />} feedback={available < 2 ? "Помалку листови по гасеница: конкуренцијата за ограничената храна е посилна." : "Повеќе достапна храна по гасеница: во овој модел конкуренцијата е послаба."} ready={seen.length === 2} count={`${seen.length} / 2`} onDiscover={onDiscover}>
    <Range label="Број гасеници" value={count} min={2} max={6} display={`${count}`} onChange={value => { setCount(value); record(value, leaves); }} />
    <Range label="Достапни листови" value={leaves} min={4} max={24} display={`${leaves}`} onChange={value => { setLeaves(value); record(count, value); }} />
  </Workbench>;
}

function Adaptations({ onDiscover }: Props) {
  const [animal, setAnimal] = useState<Adaptation>("cactus"), [reveal, setReveal] = useState(false), [seen, setSeen] = useState<Adaptation[]>([]);
  const choose = (value: Adaptation) => { if (value !== animal) { setAnimal(value); setReveal(false); } };
  const text: Record<Adaptation, string> = { cactus: "Сочното стебло на кактусот складира вода, корисна кога во пустината е суво.", giraffe: "Долгиот врат ѝ помага на жирафата да достигне високи листови.", butterfly: "Пеперутката го одвиткува цевчестиот јазик за да стигне до нектарот." };
  return <Workbench topic="adaptations" scene={<AdaptationScene animal={animal} reveal={reveal} onSelect={choose} />} feedback={reveal ? text[animal] : "Допри организам, па откриј која негова особина помага во живеалиштето."} ready={seen.length === 3} count={`${seen.length} / 3`} onDiscover={onDiscover}>
    <Choices<Adaptation> label="Истражи приспособување" value={animal} onChange={choose} items={[{ id: "cactus", name: "Кактус" }, { id: "giraffe", name: "Жирафа" }, { id: "butterfly", name: "Пеперутка" }]} />
    <Toggle label="Откриј ја особината" checked={reveal} onChange={value => { setReveal(value); if (value) setSeen(old => add(old, animal)); }} />
  </Workbench>;
}

function Camouflage({ onDiscover }: Props) {
  const [season, setSeason] = useState<"summer" | "winter">("summer"), [coat, setCoat] = useState<"brown" | "white">("brown"), [reveal, setReveal] = useState(false), [seen, setSeen] = useState<string[]>(["summer-brown"]);
  const record = (s: string, c: string) => setSeen(old => add(old, `${s}-${c}`));
  const chooseCoat = (value: "brown" | "white") => { setCoat(value); record(season, value); };
  const matched = season === "winter" ? coat === "white" : coat === "brown";
  return <Workbench topic="camouflage" scene={<CamouflageScene season={season} coat={coat} reveal={reveal} onSelect={chooseCoat} />} feedback={`${matched ? "Крзното помалку се истакнува на оваа подлога." : "Крзното е полесно забележливо на оваа подлога."} Кај планинскиот зајак сезонската промена трае со време.`} ready={seen.length === 4} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices<"summer" | "winter"> label="Подлога" value={season} onChange={value => { setSeason(value); record(value, coat); }} items={[{ id: "summer", name: "Летна ливада" }, { id: "winter", name: "Зимски снег" }]} />
    <Choices<"brown" | "white"> label="Спореди сезонско крзно" value={coat} onChange={chooseCoat} items={[{ id: "brown", name: "Кафеаво" }, { id: "white", name: "Бело" }]} />
    <Toggle label="Покажи каде е зајакот" checked={reveal} onChange={setReveal} />
  </Workbench>;
}

function Dormancy({ onDiscover }: Props) {
  const [animal, setAnimal] = useState<DormancyAnimal>("hedgehog"), [harsh, setHarsh] = useState(false), [seen, setSeen] = useState<string[]>(["hedgehog-active"]);
  const record = (a: string, h: boolean) => setSeen(old => add(old, `${a}-${h ? "dormant" : "active"}`));
  return <Workbench topic="dormancy" scene={<DormancyScene animal={animal} harsh={harsh} />} feedback={harsh ? animal === "hedgehog" ? "Во хибернација ежот штеди енергија: дишењето и другите процеси се забавени." : "При жештина и суша полжавот естивира: се повлекува и губи помалку вода." : "Поволните услови овозможуваат движење и хранење. Спореди ги со неповолните."} ready={seen.length === 4} count={`${seen.length} / 4`} onDiscover={onDiscover}>
    <Choices<DormancyAnimal> label="Кој начин на мирување?" value={animal} onChange={value => { setAnimal(value); record(value, harsh); }} items={[{ id: "hedgehog", name: "Еж · зимски сон" }, { id: "snail", name: "Полжав · летен сон" }]} />
    <Toggle label={animal === "hedgehog" ? "Студ и недостиг од храна" : "Жештина и суша"} checked={harsh} onChange={value => { setHarsh(value); record(animal, value); }} />
  </Workbench>;
}

function Migration({ onDiscover }: Props) {
  const [season, setSeason] = useState<"spring" | "autumn">("autumn"), [travel, setTravel] = useState(0), [seen, setSeen] = useState<string[]>([]);
  return <Workbench topic="migration" scene={<MigrationScene season={season} travel={travel} />} feedback={season === "autumn" ? travel === 100 ? "Ластовицата стигна во зимувалиштето. Напролет патува назад кон местото за гнездење." : "Наесен ластовиците заминуваат кон потопли краишта со повеќе достапни инсекти." : travel === 100 ? "Враќањето е дел од сезонскиот циклус. Тука ластовиците се гнездат и одгледуваат млади." : "Напролет ластовиците се враќаат на север, каде условите за размножување се поволни."} ready={seen.length === 2} count={`${seen.length} / 2`} onDiscover={onDiscover}>
    <Choices<"spring" | "autumn"> label="Сезонско патување" value={season} onChange={value => { setSeason(value); setTravel(0); }} items={[{ id: "autumn", name: "Есен · кон југ" }, { id: "spring", name: "Пролет · кон север" }]} />
    <Range label="Следи ја преселбата" value={travel} display={travel === 0 ? "Поаѓање" : travel === 100 ? "Пристигнување" : "На пат"} onChange={value => { setTravel(value); if (value === 100) setSeen(old => add(old, season)); }} />
  </Workbench>;
}

function Symbiosis({ onDiscover }: Props) {
  const [relation, setRelation] = useState<Partnership>("bee"), [exchange, setExchange] = useState(0), [seen, setSeen] = useState<Partnership[]>([]);
  const choose = (value: Partnership) => { if (value !== relation) { setRelation(value); setExchange(0); } };
  const text: Record<Partnership, string> = { bee: "Пчелата добива нектар, а цветот се опрашува: двата вида имаат корист.", ants: "Некои мравки добиваат храна и дом во дрвото, а го штитат од тревојади.", tick: "Крлежот се храни со крв и има корист; домаќинот трпи штета. Ова е паразитизам." };
  return <Workbench topic="symbiosis" scene={<SymbiosisScene relation={relation} exchange={exchange} onSelect={choose} />} feedback={text[relation]} ready={seen.length === 3} count={`${seen.length} / 3`} onDiscover={onDiscover}>
    <Choices<Partnership> label="Однос меѓу два вида" value={relation} onChange={choose} items={[{ id: "bee", name: "Пчела + цвет" }, { id: "ants", name: "Мравки + дрво" }, { id: "tick", name: "Крлеж + елен" }]} />
    <Range label="Следи го односот" value={exchange} display={exchange >= 90 ? "Кој добива, кој губи?" : "Набљудувај"} onChange={value => { setExchange(value); if (value >= 90) setSeen(old => add(old, relation)); }} />
  </Workbench>;
}

function Predator({ onDiscover }: Props) {
  const [cover, setCover] = useState(false), [pursuit, setPursuit] = useState(0), [seen, setSeen] = useState<string[]>([]);
  return <Workbench topic="predator" scene={<PredatorScene cover={cover} pursuit={pursuit} />} feedback={pursuit < 50 ? "Лисицата е предатор, зајакот е нејзин можен плен. Следи ги и спореди ги засолништата." : cover ? "Грмушките нудат место за криење. Засолништето може да му помогне на пленот да избегне предатор." : "На отворено зајакот е полесно забележлив. Успехот на потерата зависи и од други услови."} ready={seen.length === 2} count={`${seen.length} / 2`} onDiscover={onDiscover}>
    <Toggle label="Додај засолниште од грмушки" checked={cover} onChange={value => { setCover(value); setPursuit(0); }} />
    <Range label="Следи ја потерата" value={pursuit} display={pursuit < 50 ? "Забележување" : "Избегнување"} onChange={value => { setPursuit(value); if (value >= 90) setSeen(old => add(old, cover ? "cover" : "open")); }} />
  </Workbench>;
}

export default function EcoNatureActivity({ topic, onDiscover }: Props & { topic: EcoTopicId }) {
  switch (topic) {
    case "environment": return <Environment onDiscover={onDiscover} />;
    case "aquatic": return <Aquatic onDiscover={onDiscover} />;
    case "terrestrial": return <Terrestrial onDiscover={onDiscover} />;
    case "competition": return <Competition onDiscover={onDiscover} />;
    case "adaptations": return <Adaptations onDiscover={onDiscover} />;
    case "camouflage": return <Camouflage onDiscover={onDiscover} />;
    case "dormancy": return <Dormancy onDiscover={onDiscover} />;
    case "migration": return <Migration onDiscover={onDiscover} />;
    case "symbiosis": return <Symbiosis onDiscover={onDiscover} />;
    case "predator": return <Predator onDiscover={onDiscover} />;
    default: return null;
  }
}
