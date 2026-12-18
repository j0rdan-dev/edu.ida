import { useEffect, useRef } from "react";
import { changeCases, investigationSamples, materialSamples, meltingFraction, type WorkshopExperiment, type WorkshopTopicId } from "@/data/materialWorkshop";
import { WorkshopScene } from "./WorkshopScenes";
import SafetyActivity from "./SafetyActivity";
import { Action, Choices, Controls, Discovery, Fact, Range, Select, Visual, Workbench } from "./WorkshopUI";

interface Props { id: WorkshopTopicId; state: WorkshopExperiment; onChange: (state: WorkshopExperiment) => void; onDiscover: () => void; discovered: boolean; time: number; playing: boolean; onPlay: () => void }
const add = (items: string[], item: string) => [...new Set([...items, item])];
const uses: Record<string, string> = { wood: "Дрвото е цврсто: од него правиме маси и столови.", paper: "Хартијата лесно се превиткува: од неа правиме книги и оригами.", plastic: "Пластиката лесно се обликува во производството: од неа правиме различни садови.", glass: "Стаклото е проѕирно: низ прозорецот влегува светлина.", wool: "Волната помага да ја задржиме топлината: од неа плетеме џемпери.", cotton: "Памукот е мек и впива вода: од него правиме крпи.", rubber: "Избраниот примерок е синтетичка гума. Гумата се употребува за еластични предмети." };

export default function WorkshopActivity(props: Props) {
  const { id, state: s, onChange, onDiscover, discovered, time, playing, onPlay } = props;
  const previousTime = useRef(time);
  useEffect(() => {
    const elapsed = Math.max(0, Math.min(.15, time - previousTime.current)); previousTime.current = time;
    if (!playing || !elapsed || !["heat", "cool", "dissolve", "evaporate", "burn"].includes(s.mode)) return;
    const field = s.mode === "evaporate" ? "step" : "amount";
    const next = Math.max(0, Math.min(100, s[field] + elapsed * (s.mode === "cool" ? -22 : 22)));
    if (next !== s[field]) onChange({ ...s, [field]: next, seen: next === 100 || next === 0 ? add(s.seen, s.mode) : s.seen });
  }, [time, playing, s, onChange]);
  const change = (patch: Partial<WorkshopExperiment>, marker = "changed") => onChange({ ...s, ...patch, mode: patch.mode ?? "manual", seen: add(s.seen, marker) });
  const start = (mode: string) => { onChange({ ...s, mode }); onPlay(); };
  const selectSample = (sample: string) => change({ sample, amount: 0, step: 0 }, sample);
  const scene = <WorkshopScene id={id} state={s} time={time} onChange={onChange} />;
  const save = (ready = s.seen.length > 0) => <Discovery onDiscover={onDiscover} discovered={discovered} disabled={!ready} />;
  const heatControls = <><Range label="Загревање на моделот" value={Math.round(s.amount)} onChange={amount => change({ amount })} display={s.amount < 25 ? "Ладно" : s.amount > 75 ? "Топло" : "Се менува"} /><div className="ws-actions"><Action onClick={() => start("heat")}>Загревај</Action><Action className="ws-secondary" onClick={() => start("cool")}>Лади</Action></div></>;

  if (["camp", "home", "outdoors", "escape", "equipment", "poster", "words"].includes(id)) return <SafetyActivity id={id} state={s} onChange={onChange} onDiscover={onDiscover} discovered={discovered} time={time} />;
  if (id === "materials") {
    const sample = materialSamples.find(item => item.id === s.sample) || materialSamples[0];
    return <Workbench><Visual>{scene}</Visual><Controls><Select label="Избери материјал" value={sample.id} items={materialSamples} onChange={selectSample} /><Choices label="Што истражуваш?" value={s.mode === "use" ? "use" : "origin"} items={[{ id: "origin", name: "Потекло" }, { id: "use", name: "Употреба" }]} onChange={mode => change({ mode })} /><Fact>{s.mode === "use" ? uses[sample.id] || "Својствата на материјалот ни помагаат да избереме за што ќе го употребиме." : `${sample.name}: ${sample.origin === "natural" ? "природен материјал" : "произведен од човекот"}. ${sample.id === "rubber" ? "Постои и природна гума, добиена од растенија." : "Од материјали се изработуваат предмети."}`}</Fact>{save()}</Controls></Workbench>;
  }
  if (id === "same-mass") return <Workbench><Visual>{scene}</Visual><Controls><Range label="Преобликувај го пластелинот" value={Math.round(s.amount)} onChange={amount => change({ amount })} display={s.amount < 34 ? "Топка" : s.amount < 67 ? "Долга форма" : "Плочка"} /><Fact>100 g пред и 100 g потоа. Не додадовме и не одзедовме пластелин: обликот се менува, масата останува иста.</Fact>{save(s.amount > 30)}</Controls></Workbench>;
  if (id === "ice") return <Workbench><Visual>{scene}</Visual><Controls>{heatControls}<Action className="ws-secondary" onClick={() => change({ step: s.step ? 0 : 1 }, "crushed")}>{s.step ? "Нова коцка мраз" : "Раздроби го виртуелниот мраз"}</Action><Fact>{s.amount > 75 ? "Мразот се стопи во течна вода. Со ладење повторно може да замрзне." : s.step ? "Се промени големината на парчињата. Дробењето не е топење: парчињата сѐ уште се мраз." : "Со загревање мразот се топи, со ладење водата мрзне. По состав и двете се вода."}</Fact>{save()}</Controls></Workbench>;
  if (id === "warm-materials") return <Workbench><Visual>{scene}</Visual><Controls><Select label="Материјал за набљудување" value={s.sample} items={[{ id: "chocolate", name: "Чоколадо" }, { id: "icecream", name: "Сладолед" }, { id: "wax", name: "Восок" }, { id: "butter", name: "Путер врз топло лепче" }]} onChange={selectSample} />{heatControls}<Fact>{meltingFraction(s.amount) > .9 ? "Се стопи. Со ладење може повторно да се стврдне; првобитниот изглед не мора да биде сосема ист." : "Материјалите не се топат при исто загревање. Скалата е поедноставен модел, не термометар."}</Fact>{save()}</Controls></Workbench>;
  if (id === "butter") return <Workbench><Visual>{scene}</Visual><Controls><Choices label="Чекор од истражувањето" value={String(s.step)} items={[{ id: "0", name: "Во соба" }, { id: "1", name: "Топла бања" }, { id: "2", name: "Ладна бања" }]} onChange={value => change({ step: Number(value), amount: value === "1" ? 100 : value === "2" ? 0 : 15 }, `bath-${value}`)} /><Action className="ws-secondary" onClick={() => change({ selected: s.selected === "stir" ? "still" : "stir" }, "stirred")}>{s.selected === "stir" ? "Остави го садот" : "Промешај со стапчето"}</Action><Fact>{s.step === 0 ? "Во собата путерот е цврст и може да омекне. Следи што ќе направи топлата вода." : s.step === 1 ? "Топлата вода го загрева внатрешниот сад. Путерот се топи, а водата не влегува во него." : "Ладната вода ја одзема топлината. Путерот се стврднува; во овој чекор не е потребно мешање."}</Fact>{save(s.seen.includes("bath-1") && s.seen.includes("bath-2"))}</Controls></Workbench>;
  if (id === "investigation") {
    const item = investigationSamples.find(value => value.id === s.sample) || investigationSamples[0];
    return <Workbench><Visual>{scene}</Visual><Controls><Select label="Материјал за истражување" value={item.id} items={investigationSamples} onChange={selectSample} /><Action onClick={() => change({ amount: s.amount ? 0 : 100 }, item.id)}>{s.amount ? "Пред промената" : item.action}</Action><Fact>{s.amount ? item.result : "Прво набљудувај го примерокот. Предвиди што ќе се промени."}</Fact>{save()}</Controls></Workbench>;
  }
  if (id === "reversible") {
    const item = changeCases.find(value => value.id === s.sample) || changeCases[0];
    return <Workbench><Visual>{scene}</Visual><Controls><Select label="Промена за споредување" value={item.id} items={changeCases} onChange={selectSample} /><div className="ws-actions"><Action onClick={() => change({ step: 1 }, item.id)}>Промени</Action><Action className="ws-secondary" onClick={() => change({ step: 2 }, "reverse")} disabled={s.step === 0}>Врати назад</Action></div><Fact>{s.step === 0 ? item.before : s.step === 1 ? item.after : item.reversible ? "Може да се врати. " + item.explanation : "Не се враќа лесно. " + item.explanation}</Fact>{save(s.step === 2)}</Controls></Workbench>;
  }
  if (id === "sugar") return <Workbench><Visual>{scene}</Visual><Controls><Range label="Растворање на шеќерот" value={Math.round(s.amount)} onChange={amount => change({ amount, step: 0 })} /><Range label="Испарена вода" value={Math.round(s.step)} onChange={step => change({ step })} /><div className="ws-actions"><Action onClick={() => start("dissolve")}>Растворај</Action><Action className="ws-secondary" onClick={() => start("evaporate")}>Испарувај вода</Action></div><Fact>{s.step > 80 ? "Водата испарува, шеќерот останува како кристали. Можеме да го добиеме назад." : "Растворање не е топење: шеќерот се меша со водата. Тој останува во растворот и кога не го гледаме."}</Fact>{save(s.step > 80)}</Controls></Workbench>;
  return <Workbench><Visual>{scene}</Visual><Controls><Choices label="Снимка на материјал" value={s.sample === "wood" ? "wood" : "paper"} items={[{ id: "paper", name: "Хартија" }, { id: "wood", name: "Дрво" }]} onChange={selectSample} /><Range label="Тек на прикажаната промена" value={Math.round(s.amount)} onChange={amount => change({ amount })} /><Action onClick={() => start("burn")}>Следи ја снимката</Action><Fact>{s.amount > 85 ? "Се создадоа пепел и гасови. Не можеме од нив да го вратиме истото дрво или хартија." : "Горењето создава други материи. Ова е виртуелно набљудување, не задача за палење оган."}</Fact>{save(s.amount > 85)}</Controls></Workbench>;
}
