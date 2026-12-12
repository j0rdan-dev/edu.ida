import { useState } from "react";
import { type LightTopicId } from "@/data/lightTheatre";
import { LightChoices, LightRange, LightWorkbench } from "./LightUI";
import { MirrorImageScene, MirrorMessageScene, MirrorPairScene, MirrorUsesScene, PeriscopeScene, type MirrorMessage, type MirrorSurface, type MirrorUse, type PeriscopeMirror, type SelectedMirror } from "./LightMirrorScenes";

type ActivityProps = { topic: LightTopicId; onDiscover: () => void };
function useSeen<T extends string>(initial: readonly T[] = []) {
  const [seen, setSeen] = useState(() => new Set<T>(initial));
  return { seen, remember: (value: T) => setSeen(previous => new Set([...previous, value])) };
}

function MirrorImage({ onDiscover }: ActivityProps) {
  const [distance, setDistance] = useState(16), { seen, remember } = useSeen<"near" | "far">();
  const move = (next: number) => { setDistance(next); if (next <= 12) remember("near"); if (next >= 20) remember("far"); };
  return <LightWorkbench topic="mirror-image" scene={<MirrorImageScene distance={distance} onMove={() => move(distance <= 16 ? 24 : 8)} />} feedback={`Предметот е на ${distance} cm, а ликот на ${distance} cm зад огледалото. Големината не се менува.`} ready={seen.size === 2} count={`${seen.size}/2 растојанија`} onDiscover={onDiscover}>
    <LightRange label="Растојание до огледалото" min={8} max={24} step={2} value={distance} onChange={move} display={`${distance} cm`} />
  </LightWorkbench>;
}

const messages = [{ id: "robot", name: "Робот" }, { id: "hand", name: "Рака" }, { id: "word", name: "Порака" }, { id: "ambulance", name: "Брза помош" }] as const;
const messageFeedback: Record<MirrorMessage, string> = {
  robot: "Кренатата рака останува крената. Огледалото ја одразува формата преку својата рамнина.",
  hand: "Погледни го палецот: ликот е огледално симетричен. Висината и боите остануваат исти.",
  word: "Буквите се огледално одразени. Огледалото ја заменува насоката напред–назад.",
  ambulance: "Натписот на возилото е однапред огледално напишан. Во ретровизорот се чита правилно.",
};
function MirrorMessageActivity({ onDiscover }: ActivityProps) {
  const [mode, setMode] = useState<MirrorMessage>("robot"), { seen, remember } = useSeen<MirrorMessage>(["robot"]);
  const choose = (next: MirrorMessage) => { setMode(next); remember(next); };
  return <LightWorkbench topic="mirror-message" scene={<MirrorMessageScene mode={mode} onSelect={choose} />} feedback={messageFeedback[mode]} ready={seen.size >= 3} count={`${seen.size}/4 примери`} onDiscover={onDiscover}>
    <LightChoices<MirrorMessage> label="Предмет" items={messages} value={mode} onChange={choose} />
  </LightWorkbench>;
}

function MirrorPair({ onDiscover }: ActivityProps) {
  const [first, setFirst] = useState(true), [second, setSecond] = useState(false), [selected, setSelected] = useState<SelectedMirror>("first"), { seen, remember } = useSeen<"one" | "three">(["one"]);
  const change = (value: "placed" | "removed") => {
    const enabled = value === "placed", nextFirst = selected === "first" ? enabled : first, nextSecond = selected === "second" ? enabled : second;
    if (selected === "first") setFirst(enabled); else setSecond(enabled);
    if (nextFirst && nextSecond) remember("three"); else if (nextFirst || nextSecond) remember("one");
  };
  const count = first && second ? 3 : Number(first) + Number(second);
  return <LightWorkbench topic="mirror-pair" scene={<MirrorPairScene first={first} second={second} selected={selected} onSelect={setSelected} />} feedback={count === 3 ? "Две огледала под прав агол создаваат 3 лика. Еден од нив настанува со две одбивања." : count === 1 ? "Едно рамно огледало создава еден лик. Постави го и другото под прав агол." : "Без огледало нема огледален лик. Избери огледало и постави го."} ready={seen.size === 2} count={`${seen.size}/2 споредби`} onDiscover={onDiscover}>
    <LightChoices<SelectedMirror> label="Избери огледало" items={[{ id: "first", name: "Прво" }, { id: "second", name: "Второ" }]} value={selected} onChange={setSelected} />
    <LightChoices<"placed" | "removed"> label="Поставување" items={[{ id: "placed", name: "Поставено" }, { id: "removed", name: "Тргнато" }]} value={(selected === "first" ? first : second) ? "placed" : "removed"} onChange={change} />
  </LightWorkbench>;
}

function Periscope({ onDiscover }: ActivityProps) {
  const [upper, setUpper] = useState(true), [lower, setLower] = useState(true), [selected, setSelected] = useState<PeriscopeMirror>("upper"), { seen, remember } = useSeen<PeriscopeMirror>();
  const change = (value: "correct" | "turned") => {
    const enabled = value === "correct", nextUpper = selected === "upper" ? enabled : upper, nextLower = selected === "lower" ? enabled : lower;
    if (selected === "upper") setUpper(enabled); else setLower(enabled);
    if (!nextUpper) remember("upper"); else if (!nextLower) remember("lower");
  };
  const feedback = !upper ? "Горното огледало го праќа зракот нагоре. Заврти го назад за светлината да патува надолу." : !lower ? "Светлината стигна долу, но се одбива налево. Заврти го долното огледало кон окото." : "Двете паралелни огледала под 45° го водат зракот од предметот, надолу, па кон окото.";
  return <LightWorkbench topic="periscope" scene={<PeriscopeScene upper={upper} lower={lower} selected={selected} onSelect={setSelected} />} feedback={feedback} ready={seen.size === 2} count={`${seen.size}/2 огледала завртени`} onDiscover={onDiscover}>
    <LightChoices<PeriscopeMirror> label="Избери огледало" items={[{ id: "upper", name: "Горно" }, { id: "lower", name: "Долно" }]} value={selected} onChange={setSelected} />
    <LightChoices<"correct" | "turned"> label="Насока" items={[{ id: "correct", name: "45°" }, { id: "turned", name: "Завртено" }]} value={(selected === "upper" ? upper : lower) ? "correct" : "turned"} onChange={change} />
  </LightWorkbench>;
}

const applications = [{ id: "salon", name: "Фризер" }, { id: "car", name: "Возило" }, { id: "road", name: "Свијок" }, { id: "shop", name: "Продавница" }, { id: "dentist", name: "Стоматолог" }] as const;
const useFeedback: Record<MirrorUse, string> = {
  salon: "Светлината од плетенката се одбива од задното, па од предното огледало и стигнува до окото.",
  car: "Ретровизорот ја пренасочува светлината од возилото зад возачот кон неговите очи.",
  road: "Испакнатото огледало открива поширок дел од свијокот. Ликовите изгледаат помали.",
  shop: "Испакнатото огледало покажува поширок дел од продавницата. Ликовите изгледаат помали.",
  dentist: "Огледалцето ја одбива светлината од потешко видливиот заб кон окото на стоматологот.",
};
function MirrorUses({ onDiscover }: ActivityProps) {
  const [application, setApplication] = useState<MirrorUse>("salon"), [surfaces, setSurfaces] = useState<Record<MirrorUse, MirrorSurface>>({ salon: "none", car: "none", road: "none", shop: "none", dentist: "none" }), { seen, remember } = useSeen<MirrorUse>();
  const surface = surfaces[application], safety = application === "road" || application === "shop";
  const choose = (value: MirrorSurface) => { setSurfaces(previous => ({ ...previous, [application]: value })); if (value !== "none") remember(application); };
  const options: { id: MirrorSurface; name: string }[] = safety ? [{ id: "none", name: "Без" }, { id: "plane", name: "Рамно" }, { id: "convex", name: "Испакнато" }] : [{ id: "none", name: application === "salon" ? "Едно" : "Без" }, { id: "plane", name: application === "salon" ? "Две" : "Со огледало" }];
  const feedback = surface === "none" ? application === "salon" ? "Предното огледало го покажува лицето. Додај второ за да ја видиш плетенката одзади." : "Дел од предметите е скриен од директниот поглед. Постави огледало и следи го зракот." : safety && surface === "plane" ? "Рамното огледало покажува потесен дел. Спореди со испакнатото за поширок поглед." : useFeedback[application];
  return <LightWorkbench topic="mirror-uses" scene={<MirrorUsesScene use={application} surface={surface} onToggle={() => choose(surface === "none" ? safety ? "convex" : "plane" : "none")} />} feedback={feedback} ready={seen.size === 5} count={`${seen.size}/5 примени`} onDiscover={onDiscover}>
    <LightChoices<MirrorUse> label="Примена" items={applications} value={application} onChange={setApplication} />
    <LightChoices<MirrorSurface> label="Огледало" items={options} value={surface} onChange={choose} columns={safety ? 3 : 2} />
  </LightWorkbench>;
}

export default function LightMirrorActivity(props: ActivityProps) {
  switch (props.topic) {
    case "mirror-image": return <MirrorImage {...props} />;
    case "mirror-message": return <MirrorMessageActivity {...props} />;
    case "mirror-pair": return <MirrorPair {...props} />;
    case "periscope": return <Periscope {...props} />;
    case "mirror-uses": return <MirrorUses {...props} />;
    default: return null;
  }
}
