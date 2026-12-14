import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Cog, Map, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { FORCE_PARK_PROGRESS_KEY, forceSources, forceTopics, newForceExperiment, readForceProgress, type ForceExperiment, type ForceTopicId } from "@/data/forcePark";
import ForceActivity from "@/components/games/force-park/ForceActivity";
import { ForceParkCover } from "@/components/games/force-park/ForceArt";
import { ForcePopup } from "@/components/games/force-park/ForceUI";
import "@/components/games/force-park/force-park.css";

export default function ForcePark() {
  const [progress, setProgress] = useState(readForceProgress);
  const [active, setActive] = useState<ForceTopicId | null>(null);
  const [experiments, setExperiments] = useState<Partial<Record<ForceTopicId, ForceExperiment>>>({});
  const [playing, setPlaying] = useState(true), [reduced, setReduced] = useState(false), [canSave, setCanSave] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null), hasNavigated = useRef(false);
  const topic = forceTopics.find(item => item.id === active), index = forceTopics.findIndex(item => item.id === active);

  useEffect(() => {
    document.body.classList.add("force-park-active");
    return () => document.body.classList.remove("force-park-active");
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(FORCE_PARK_PROGRESS_KEY, JSON.stringify(progress)); setCanSave(true); }
    catch { setCanSave(false); }
  }, [progress]);
  useEffect(() => {
    if (hasNavigated.current) { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }
  }, [active]);

  const open = (id: ForceTopicId | null) => {
    hasNavigated.current = true; setActive(id);
    if (id) setProgress(old => ({ ...old, active: id }));
  };
  const reset = () => { setPlaying(false); if (active) setExperiments(old => ({ ...old, [active]: newForceExperiment(active) })); };
  const discover = () => { if (active) setProgress(old => old.completed.includes(active) ? old : { ...old, completed: [...old.completed, active] }); };
  const complete = progress.completed.length === forceTopics.length;

  return <main className={`fp-game${topic ? " fp-active" : ""}`} data-motion={playing && !reduced ? "playing" : "paused"}>
    <header className="fp-header">
      {topic ? <>
        <button className="fp-tool" type="button" aria-label="Карта на сите станици" onClick={() => open(null)}><Map aria-hidden="true" /></button>
        <div className="fp-current"><h1 className="fp-sr" ref={heading} tabIndex={-1}>{topic.name}</h1><label htmlFor="fp-topic-select" className="fp-sr">Избери станица</label><select id="fp-topic-select" value={active!} onChange={event => open(event.target.value as ForceTopicId)}>{forceTopics.map((item, i) => <option key={item.id} value={item.id}>{String(i + 1).padStart(2, "0")} · {item.name}</option>)}</select><span>{index + 1} / {forceTopics.length} · {topic.group}{progress.completed.includes(active!) && " · ✓"}</span></div>
        <button className="fp-tool" type="button" aria-label="Од почеток" onClick={reset}><RotateCcw aria-hidden="true" /></button>
      </> : <>
        <Link className="fp-brand" to="/games/"><span><Cog aria-hidden="true" /></span><strong>EDU.IDA<small>ПАРКОТ НА СИЛИТЕ</small></strong></Link>
        <ForcePopup title="За паркот и учебникот" label="За играта и изворите" trigger={<BookOpen aria-hidden="true" />}><p>Природни науки за трето одделение · „Природни науки 3“, Соња Кирковска и Нела Слезенкова-Никовска, III издание.</p><p>Печатени страници 39–72 · PDF-страници 43–76. Страница 39 е насловна илустрација, а страница 72 е разделна страница.</p><p>{forceTopics.length} станици за сили, движење и едноставни машини. Сите се отворени од почеток. Зачувувањето на откритијата е изборно.</p><p>Моделите ги поедноставуваат вистинските движења. Со „Од почеток“ се враќа само тековниот експеримент, а откритијата остануваат зачувани.</p><h3>Извори за возрасни</h3><div className="fp-source-links">{forceSources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.name}</a>)}</div><p>{canSave ? "На овој уред се зачувуваат само последната станица и откритијата." : "Зачувувањето не е достапно. Сите станици остануваат отворени во оваа сесија."}</p></ForcePopup>
      </>}
      <button className="fp-tool" type="button" aria-label={reduced ? "Намалено движење: рачни чекори" : playing ? "Паузирај анимации" : "Продолжи анимации"} aria-pressed={!playing || reduced} disabled={reduced} onClick={() => setPlaying(old => !old)}>{playing && !reduced ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
    </header>
    {!topic ? <div className="fp-overview">
      <section className="fp-welcome"><div className="fp-welcome-copy"><p className="fp-eyebrow">ПРИРОДНИ НАУКИ · 3 ОДДЕЛЕНИЕ</p><h1 ref={heading} tabIndex={-1}>Паркот на<br /><em>силите.</em></h1><p>Турни, повлечи, заврти! Испробај ги направите во паркот и откриј што го менува движењето.</p><button className="fp-action fp-start" type="button" onClick={() => open(progress.active || forceTopics[0].id)}><Sparkles aria-hidden="true" />{progress.active ? "Продолжи низ паркот" : "Влези во паркот"}<ArrowRight aria-hidden="true" /></button><span className="fp-open-note">{forceTopics.length} станици · сите отворени · избери свој пат</span></div><div className="fp-cover"><ForceParkCover /><span className="fp-cover-tag">МАЛИ ЕКСПЕРИМЕНТИ, ГОЛЕМИ ОТКРИТИЈА</span></div></section>
      <section aria-labelledby="fp-map-heading"><div className="fp-map-heading"><h2 id="fp-map-heading">Што ќе испробаш денес?</h2><span><BookOpen aria-hidden="true" />{progress.completed.length} / {forceTopics.length}</span></div><div className="fp-topic-grid">{forceTopics.map((item, i) => <button type="button" className={`fp-topic-card${progress.completed.includes(item.id) ? " fp-found" : ""}`} key={item.id} onClick={() => open(item.id)}><span className="fp-card-number">{String(i + 1).padStart(2, "0")}</span><span className="fp-card-emoji" aria-hidden="true">{item.emoji}</span><span className="fp-card-copy"><small>{item.group} · стр. {item.pages}</small><strong>{item.name}</strong></span>{progress.completed.includes(item.id) ? <Check aria-label="Откриено" /> : <ArrowRight aria-hidden="true" />}</button>)}</div></section>
      <section className="fp-journal"><div className="fp-map-heading"><h2>{complete ? "Албум полн со откритија!" : "Мојот албум со откритија"}</h2><Cog aria-hidden="true" /></div>{progress.completed.length ? <div className="fp-journal-grid">{forceTopics.filter(item => progress.completed.includes(item.id)).map(item => <details key={item.id}><summary>{item.emoji} {item.name}</summary><p>{item.idea}</p><button type="button" className="fp-more" onClick={() => open(item.id)}>Истражи повторно <ArrowRight aria-hidden="true" /></button></details>)}</div> : <p>Менувај ги моделите, набљудувај и зачувај што откри. Секоја станица те чека уште сега.</p>}</section>
      <footer className="fp-source"><BookOpen aria-hidden="true" /><p>Сили и движење · Природни науки за III одделение · стр. 39–72</p><p role="status">{canSave ? "Албумот се чува на овој уред." : "Зачувувањето не е достапно. Продолжи слободно."}</p></footer>
    </div> : <div className="fp-activity-shell"><p className="fp-task">{topic.task}</p>{!canSave && <p className="fp-storage" role="status">Зачувувањето не е достапно. Сите станици се отворени.</p>}<section className="fp-experiment" aria-label={topic.name} data-topic={active}><ForceActivity playing={playing && !reduced} onPauseAnimation={() => setPlaying(false)} id={active!} state={experiments[active!] || newForceExperiment(active!)} onChange={state => setExperiments(old => ({ ...old, [active!]: state }))} discovered={progress.completed.includes(active!)} onDiscover={discover} /></section><nav className="fp-pagination" aria-label="Станици во паркот"><button className="fp-more" type="button" aria-label="Претходна станица" onClick={() => open(index > 0 ? forceTopics[index - 1].id : null)}><ArrowLeft aria-hidden="true" /><span>Претходно</span></button><span>{index + 1} / {forceTopics.length}</span><button className="fp-action" type="button" aria-label="Следна станица" onClick={() => open(index + 1 < forceTopics.length ? forceTopics[index + 1].id : null)}><span>{index + 1 < forceTopics.length ? "Следно" : "Карта"}</span><ArrowRight aria-hidden="true" /></button></nav></div>}
  </main>;
}
