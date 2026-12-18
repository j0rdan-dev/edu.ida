import type { ReactNode } from "react";
import { glossary, type WorkshopExperiment, type WorkshopTopicId } from "@/data/materialWorkshop";
import { Action, Choices, Controls, Discovery, Fact, Visual, Workbench } from "./WorkshopUI";
import { CampScene, EquipmentScene, EscapeScene, HomeScene, OutdoorsScene, PosterScene, WordScene } from "./SafetyScenes";

type Props = { id: WorkshopTopicId; state: WorkshopExperiment; onChange: (state: WorkshopExperiment) => void; onDiscover: () => void; discovered: boolean; time: number };
const homeRisks = [
  { id: "heater", name: "Завеса", risk: "Завесата е преблиску до греалката.", action: "Се оддалечувам од греалката и кажувам на возрасен. Не ја допирам и не ја преместувам." },
  { id: "cooking", name: "Готвење", risk: "Шпоретот и садот се жешки. За готвењето се грижи возрасен.", action: "Се тргам од шпоретот и известувам возрасен. Не допирам сад, копче или врело масло." },
  { id: "wire", name: "Кабел", risk: "Оштетениот кабел е опасен, дури и кога нема пламен.", action: "Останувам подалеку и кажувам на возрасен. Не го допирам кабелот, штекерот или прекинувачот." },
  { id: "candle", name: "Свеќа", risk: "Свеќата е оставена до предмети што можат да горат.", action: "Кажувам на возрасен и останувам подалеку. Не ја земам и не ја гасам самостојно." },
];
const outdoorRisks = [
  { id: "lightning", name: "Молња", risk: "Молња може да предизвика пожар.", action: "Одам со возрасен во затворен, безбеден простор. Не се засолнувам под осамено дрво." },
  { id: "matches", name: "Чкорчиња", risk: "Чкорчињата и запалките се за возрасни.", action: "Не ги земам и не ги пробувам. Му кажувам на возрасен каде ги забележав." },
  { id: "butts", name: "Отпушок", risk: "Жежок отпушок може да запали сува трева.", action: "Не го допирам. Се оддалечувам и го известувам возрасниот што е со мене." },
  { id: "campfire", name: "Логорски оган", risk: "За логорскиот оган се грижи одговорен возрасен.", action: "Стојам подалеку, не се наведнувам и не додавам предмети. Му кажувам на возрасен ако гледам опасност." },
  { id: "waste", name: "Отпад", risk: "Палењето отпад може да рашири пожар и штетен чад.", action: "Се оддалечувам и кажувам на возрасен. Не палам отпад и не се приближувам до чадот." },
  { id: "line", name: "Далновод", risk: "Оштетен или паднат електричен вод е многу опасен.", action: "Останувам далеку и предупредувам возрасен. Не допирам вод, предмет или вода до него." },
];
const campSamples = [
  { id: "wood", name: "Дрво", material: "дрво", burns: true },
  { id: "paper", name: "Хартиена карта", material: "хартија", burns: true },
  { id: "bag", name: "Вреќа за спиење", material: "текстил", burns: true },
  { id: "plastic", name: "Пластично шише", material: "пластика", burns: true },
  { id: "glass", name: "Стаклена чаша", material: "стакло", burns: false },
  { id: "axe-handle", name: "Секира · дрвена рачка", material: "дрво", burns: true },
  { id: "axe-head", name: "Секира · метална глава", material: "метал", burns: false },
];
const equipment = [
  { id: "detector", name: "Детектор", meaning: "Детекторот предупредува на чад. Го слушаме алармот и веднаш излегуваме по безбеден пат." },
  { id: "extinguisher", name: "Апарат", meaning: "Апарат користи обучен возрасен. Детето излегува. Вода не се става на запалено масло или електричен уред." },
  { id: "exit", name: "Излез", meaning: "Излезот останува слободен. Ако има пожар, излегуваме и остануваме надвор. Не се враќаме по предмети." },
];
const posterTips = [
  { id: "matches", name: "Без чкорчиња", text: "Не си играм со чкорчиња." },
  { id: "heat", name: "Подалеку од топлина", text: "Играм подалеку од греалки." },
  { id: "candle", name: "Возрасен за свеќи", text: "За свеќите се грижи возрасен." },
  { id: "exit", name: "Слободен излез", text: "Го чуваме излезот слободен." },
  { id: "call", name: "Помош од надвор", text: "Останувам надвор. Барам помош." },
];

export default function SafetyActivity({ id, state, onChange, onDiscover, discovered, time }: Props) {
  const patch = (change: Partial<WorkshopExperiment>, observation?: string) => onChange({ ...state, ...change, seen: observation && !state.seen.includes(observation) ? [...state.seen, observation] : state.seen });
  let visual: ReactNode, controls: ReactNode, feedback = "", ready = false;

  if (id === "camp") {
    const key = state.sample === "axe" ? `axe-${state.mode === "head" ? "head" : "handle"}` : state.sample;
    const sample = campSamples.find(item => item.id === key) || campSamples[2];
    const sampleId = sample.id.startsWith("axe-") ? "axe" : sample.id, part = sample.id === "axe-head" ? "head" : "handle";
    const pick = (value: string) => patch({ sample: value.startsWith("axe-") ? "axe" : value, mode: value === "axe-head" ? "head" : "handle", selected: "" });
    visual = <CampScene sample={sampleId} part={part} onSelect={(sample, part) => pick(sample === "axe" ? `axe-${part}` : sample)} />;
    controls = <><label className="ws-safety-select"><span>Предмет или дел</span><select aria-label="Предмет или дел" value={sample.id} onChange={event => pick(event.target.value)}>{campSamples.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><Choices label="Што забележуваш за материјалот?" value={state.selected} items={[{ id: "burn", name: "Може да гори" }, { id: "resist", name: "Не гори лесно" }]} onChange={selected => patch({ selected }, `camp:${sample.id}`)} /></>;
    feedback = !state.selected ? `${sample.name}: материјалот е ${sample.material}. Разгледај, па избери претпоставка. Овде не палиме ништо.` : `${state.selected === (sample.burns ? "burn" : "resist") ? "Добро забележа." : "Спореди го материјалот."} ${sample.material[0].toLocaleUpperCase("mk") + sample.material.slice(1)}${sample.burns ? " може да гори." : " не гори лесно во вообичаени услови."}${sampleId === "axe" ? " Секирата има различни материјали во двата дела." : " Не проверуваме со вистински пламен."}`;
    ready = state.seen.filter(item => item.startsWith("camp:")).length >= 3;
  } else if (id === "home" || id === "outdoors") {
    const risks = id === "home" ? homeRisks : outdoorRisks, risk = risks.find(item => item.id === state.sample) || risks[0];
    const advised = state.mode === "advice", pick = (sample: string) => patch({ sample, mode: "" });
    visual = id === "home" ? <HomeScene selected={risk.id} advised={advised} time={time} onSelect={pick} /> : <OutdoorsScene selected={risk.id} advised={advised} time={time} onSelect={pick} />;
    controls = <>{id === "home" ? <Choices label="Опасност во домот" items={risks} value={risk.id} onChange={pick} /> : <label className="ws-safety-select"><span>Опасност во околината</span><select aria-label="Опасност во околината" value={risk.id} onChange={event => pick(event.target.value)}>{risks.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}<Action onClick={() => patch({ mode: advised ? "" : "advice", sample: risk.id }, advised ? undefined : `${id}:${risk.id}`)}>{advised ? "Погледни ја опасноста" : "Што правам јас?"}</Action></>;
    feedback = advised ? risk.action : risk.risk;
    ready = state.seen.filter(item => item.startsWith(`${id}:`)).length >= 3;
  } else if (id === "escape") {
    const step = Math.max(0, Math.min(3, state.step));
    visual = <EscapeScene step={step} time={time} />;
    controls = <Action onClick={() => patch({ step: step === 3 ? 0 : step + 1 }, step === 3 ? undefined : `escape:${step + 1}`)}>{["Излези по чистиот пат", "Остани кај собирното место", "Вежба: јави се на 112", "Повтори ја вежбата"][step]}</Action>;
    feedback = ["Ако има пожар, веднаш излегувам по чист, безбеден пат. Не одам низ чад и не собирам играчки.", "Надвор сум. Одам до договореното собирно место и кажувам на возрасен. Не се враќам внатре.", "Останувам надвор. Барам возрасен да повика 112; ако сум сам, од безбедно место барам помош.", "Вежбата заврши. На 112 кажуваме каде е пожарот и што гледаме. Ова копче не се јавува вистински."][step];
    ready = step === 3;
  } else if (id === "equipment") {
    const item = equipment.find(item => item.id === state.sample) || equipment[0], observed = state.mode === "observe";
    const pick = (sample: string) => patch({ sample, mode: "" });
    visual = <EquipmentScene selected={item.id} observed={observed} time={time} onSelect={pick} />;
    controls = <><Choices label="Што нè штити?" items={equipment} value={item.id} onChange={pick} /><Action onClick={() => patch({ sample: item.id, mode: "observe" }, `equipment:${item.id}`)}>Набљудувај ја улогата</Action></>;
    feedback = item.meaning; ready = state.seen.filter(item => item.startsWith("equipment:")).length >= 3;
  } else if (id === "poster") {
    const selected = [...new Set(state.selected.split("|").filter(id => posterTips.some(tip => tip.id === id)))].slice(0, 3);
    const pick = (id: string) => {
      if (selected.includes(id)) patch({ selected: selected.filter(item => item !== id).join("|"), mode: "" });
      else if (selected.length < 3) patch({ selected: [...selected, id].join("|"), mode: "" }, `poster:${id}`);
      else patch({ mode: "full" });
    };
    visual = <PosterScene selected={selected} items={posterTips} onRemove={pick} />;
    controls = <div className="ws-choice-grid" role="group" aria-label="Совети за мојот постер">{posterTips.map(tip => <button type="button" className="ws-choice" key={tip.id} aria-pressed={selected.includes(tip.id)} data-selected={selected.includes(tip.id)} onClick={() => pick(tip.id)}>{tip.name}</button>)}</div>;
    feedback = state.mode === "full" ? "На постерот има три совети. Отстрани еден со допир ако сакаш да го замениш." : `${selected.length} од 3 совети. Избери три за твојот постер. Допри избран совет за да го отстраниш.`;
    ready = selected.length === 3;
  } else {
    const word = glossary.find(item => item.id === state.sample) || glossary[0], example = state.mode === "example";
    visual = <WordScene word={word.word} time={time} />;
    controls = <><label className="ws-safety-select"><span>Збор од речникот</span><select aria-label="Збор од речникот" value={word.id} onChange={event => patch({ sample: event.target.value, mode: "" }, `word:${event.target.value}`)}>{glossary.map(word => <option key={word.id} value={word.id}>{word.word}</option>)}</select></label><Action onClick={() => patch({ mode: example ? "" : "example", sample: word.id }, `word:${word.id}`)}>{example ? "Врати го значењето" : "Пример во реченица"}</Action></>;
    feedback = example ? word.example : word.meaning;
    ready = state.seen.filter(item => item.startsWith("word:")).length >= 3;
  }
  return <Workbench><Visual>{visual}</Visual><Controls>{controls}<Fact>{feedback}</Fact><Discovery onDiscover={onDiscover} discovered={discovered} disabled={!ready} /></Controls></Workbench>;
}
