import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Flower2, Info, Leaf, Map, Pause, Play, RotateCcw, Sprout } from "lucide-react";
import { FLOWER_LAB_PROGRESS_KEY, flowerTopics, readFlowerProgress, type FlowerTopicId } from "@/data/flowerLab";
import FlowerActivity from "@/components/games/flower-lab/FlowerActivities";
import { FlowerMotion, useFlowerReducedMotion } from "@/components/games/flower-lab/FlowerMotion";
import { FlowerPopup } from "@/components/games/flower-lab/FlowerUI";
import { GardenCover } from "@/components/games/flower-lab/SeedScenes";
import "@/components/games/flower-lab/flower-lab.css";

export default function FlowerLab() {
  const [progress, setProgress] = useState(readFlowerProgress);
  const [active, setActive] = useState<FlowerTopicId | null>(null);
  const [playing, setPlaying] = useState(true), [attempt, setAttempt] = useState(0), [canSave, setCanSave] = useState(true), [group, setGroup] = useState("Сите");
  const reduced = useFlowerReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null), focusNext = useRef(false);
  const index = flowerTopics.findIndex(item => item.id === active), topic = flowerTopics.find(item => item.id === active);
  const groups = [...new Set(flowerTopics.map(item => item.group))];
  const completed = progress.completed.length === flowerTopics.length;
  useEffect(() => { document.body.classList.add("flower-lab-active"); return () => document.body.classList.remove("flower-lab-active"); }, []);
  useEffect(() => {
    try { localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, JSON.stringify(progress)); setCanSave(true); }
    catch { setCanSave(false); }
  }, [progress]);
  useEffect(() => {
    if (focusNext.current) { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }
  }, [active]);
  const open = (id: FlowerTopicId | null) => {
    focusNext.current = true; setActive(id); setAttempt(0);
    if (id) setProgress(old => ({ ...old, active: id }));
  };
  const discover = () => { if (active) setProgress(old => old.completed.includes(active) ? old : { ...old, completed: [...old.completed, active] }); };
  const motionLabel = reduced ? "Рачен приказ" : playing ? "Пауза на анимациите" : "Продолжи ги анимациите";

  return <main className={`fl-game${topic ? " fl-active" : ""}`}>
    <header className="fl-header">
      {topic ? <><button type="button" className="fl-icon" aria-label="Картата на градината" onClick={() => open(null)}><Map aria-hidden="true" /></button><div className="fl-current"><h1 ref={heading} tabIndex={-1} aria-label={topic.title}>{topic.shortTitle}</h1><span>{String(index + 1).padStart(2, "0")} / {flowerTopics.length} · {topic.group}{progress.completed.includes(active!) && " · ✓"}</span></div></> : <Link to="/games/" className="fl-brand" aria-label="EDU.IDA · Сите игри"><span><Flower2 aria-hidden="true" /></span><strong>EDU.IDA<small>БОТАНИЧКИ КЛУБ</small></strong></Link>}
      <FlowerPopup title={topic ? topic.title : "За цветната лабораторија"} label="За ова истражување" trigger={<Info aria-hidden="true" />}><p>{topic ? topic.task : "Истражи како цветот помага да се создаде нов живот. Сите истражувања се отворени од почеток."}</p>{topic && <><h3>Што ќе откриеш?</h3><p>{topic.idea}</p><h3>Повеќе за темата</h3><p>{topic.explanation}</p></>}<p className="fl-source">Природни науки за V одделение · Животен циклус на цветните растенија · {topic ? `лекција ${topic.lesson} · стр. ${topic.pages}` : "печатени стр. 47–71"}</p><p>{canSave ? "Откритијата се зачувуваат на овој уред." : "Зачувувањето не е достапно. Сите истражувања се отворени во оваа сесија."}</p><p className="fl-source">Моделите се поедноставени. Фазите и движењата служат за набљудување; не покажуваат вистинска брзина, мерка или веројатност.</p></FlowerPopup>
      <button type="button" className="fl-icon" aria-label={motionLabel} aria-pressed={!playing || reduced} disabled={reduced} onClick={() => setPlaying(old => !old)}>{playing && !reduced ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
    </header>
    <FlowerMotion playing={playing && !reduced}>
      {!topic ? <div className="fl-overview">
        <section className="fl-welcome"><div><p className="fl-eyebrow"><Leaf aria-hidden="true" />Природни науки · 5 одделение</p><h1 ref={heading} tabIndex={-1}>Цветна <br /><em>лабораторија.</em></h1><p className="fl-welcome-intro">Отвори цвет, пренеси полен и разбуди едно семе.</p><button className="fl-action fl-start" type="button" onClick={() => open(progress.active ?? "purpose")}><Sprout aria-hidden="true" />{progress.active ? "Продолжи со истражување" : "Влези во градината"}</button><p className="fl-open-note">{flowerTopics.length} истражувања · твој редослед · сите отворени</p></div><div className="fl-overview-art"><GardenCover /></div></section>
        <section aria-labelledby="fl-map-heading"><div className="fl-map-heading"><h2 id="fl-map-heading">Каде ќе ѕирнеш денес?</h2><span><BookOpen aria-hidden="true" />{progress.completed.length} / {flowerTopics.length} откритија</span></div><div className="fl-filters" role="group" aria-label="Области за истражување">{["Сите", ...groups].map(name => <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)}>{name}</button>)}</div><div className="fl-topic-grid">{flowerTopics.filter(item => group === "Сите" || item.group === group).map(item => <button key={item.id} type="button" className={`fl-topic-card${progress.completed.includes(item.id) ? " fl-found" : ""}`} onClick={() => open(item.id)}><span className="fl-specimen-number">{String(flowerTopics.indexOf(item) + 1).padStart(2, "0")}</span><span className="fl-card-icon" aria-hidden="true">{item.emoji}</span><span className="fl-card-text"><small>{item.group} · стр. {item.pages}</small><strong>{item.shortTitle}</strong></span>{progress.completed.includes(item.id) ? <Check aria-label="Откриено" /> : <ArrowRight aria-hidden="true" />}</button>)}</div></section>
        <section className="fl-journal"><div className="fl-map-heading"><h2>{completed ? "Градината е полна со откритија!" : "Твојот ботанички дневник"}</h2><Flower2 aria-hidden="true" /></div>{progress.completed.length ? <div className="fl-journal-grid">{flowerTopics.filter(item => progress.completed.includes(item.id)).map(item => <details key={item.id}><summary>{item.emoji} {item.shortTitle}</summary><p>{item.idea}</p><button type="button" className="fl-plain" onClick={() => open(item.id)}>Истражи повторно</button></details>)}</div> : <p>Испробај ги моделите и зачувај го тоа што го откри. Откритијата се изборни — секоја тема е достапна веднаш.</p>}</section>
        <footer className="fl-overview-source"><BookOpen aria-hidden="true" /><p>Животен циклус на цветните растенија · Природни науки за V одделение · стр. 47–71</p><p role="status">{canSave ? "Дневникот се чува на овој уред." : "Зачувувањето не е достапно. Сè уште можеш слободно да истражуваш."}</p></footer>
      </div> : <div className="fl-activity-shell">
        <div className="fl-topicbar"><label htmlFor="fl-topic-select" className="fl-sr">Избери истражување</label><select id="fl-topic-select" value={active!} onChange={event => open(event.target.value as FlowerTopicId)}>{flowerTopics.map(item => <option key={item.id} value={item.id}>{item.emoji} {item.shortTitle}</option>)}</select><button type="button" className="fl-icon" aria-label="Од почеток" onClick={() => setAttempt(old => old + 1)}><RotateCcw aria-hidden="true" /></button></div>
        {!canSave && <p className="fl-storage-warning" role="status">Зачувувањето не е достапно. Сите истражувања остануваат отворени.</p>}
        <section className="fl-experiment" aria-label={topic.shortTitle}><FlowerActivity key={`${active}-${attempt}`} topic={active!} onDiscover={discover} /></section>
        <nav className="fl-pagination" aria-label="Патување меѓу истражувањата"><button type="button" className="fl-plain" aria-label="Претходно истражување" onClick={() => open(index > 0 ? flowerTopics[index - 1].id : null)}><ArrowLeft aria-hidden="true" /><span>Претходно</span></button><span>{index + 1} / {flowerTopics.length}</span><button type="button" className="fl-action" aria-label="Следно истражување" onClick={() => open(index < flowerTopics.length - 1 ? flowerTopics[index + 1].id : null)}><span>{index < flowerTopics.length - 1 ? "Следно" : "Градина"}</span><ArrowRight aria-hidden="true" /></button></nav>
      </div>}
    </FlowerMotion>
  </main>;
}
