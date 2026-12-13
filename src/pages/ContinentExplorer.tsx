import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, ChevronDown, Compass, Globe2, Map, RotateCcw } from "lucide-react";
import { CONTINENT_PROGRESS_KEY, continentTopics, readContinentProgress, type ContinentTopicId } from "@/data/continentExplorer";
import ContinentActivity from "@/components/games/continents/ContinentActivities";
import { AtlasMap } from "@/components/games/continents/ContinentArtwork";
import "@/components/games/continents/continent-explorer.css";

export default function ContinentExplorer() {
  const [progress,setProgress] = useState(readContinentProgress);
  const [active,setActive] = useState<ContinentTopicId | null>(null);
  const [attempt,setAttempt] = useState(0);
  const [canSave,setCanSave] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const topic = continentTopics.find(item => item.id === active);
  const index = continentTopics.findIndex(item => item.id === active);
  const complete = progress.completed.length === continentTopics.length;

  useEffect(() => { document.body.classList.add("continent-explorer-active"); return () => document.body.classList.remove("continent-explorer-active"); },[]);
  useEffect(() => { try {localStorage.setItem(CONTINENT_PROGRESS_KEY,JSON.stringify(progress));setCanSave(true);} catch {setCanSave(false);} },[progress]);
  useEffect(() => { if (shouldFocus.current) {heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});} },[active]);

  const open = (id: ContinentTopicId | null) => {shouldFocus.current = true;setActive(id);setAttempt(0);if(id) setProgress(old => ({...old,active:id}));};
  const discover = () => {if(active) setProgress(old => old.completed.includes(active) ? old : {...old,completed:[...old.completed,active]});};

  return <main className="continent-explorer">
    <header className="atlas-header"><Link to="/games/" className="atlas-brand" aria-label="EDU.IDA · Сите игри"><Globe2 aria-hidden="true" /><strong>EDU.IDA<span>МАЛИ ИСТРАЖУВАЧИ, ГОЛЕМ СВЕТ</span></strong></Link><button type="button" className={`atlas-overview-link${!active ? " is-active" : ""}`} onClick={() => open(null)}><Map aria-hidden="true" /><span>Мојот атлас</span></button><div className="atlas-header-progress"><span><b>{progress.completed.length}</b> / 8 откритија</span><progress value={progress.completed.length} max="8" aria-label="Запишани откритија" /></div></header>
    <div className="atlas-layout">
      <aside className="atlas-sidebar" aria-label="Навигација низ атласот"><span className="atlas-eyebrow">ИЗБЕРИ ИСТРАЖУВАЊЕ</span><nav>{continentTopics.map((item,i) => <button type="button" className={active === item.id ? "is-current" : ""} key={item.id} aria-current={active === item.id ? "page" : undefined} onClick={() => open(item.id)}><span className="atlas-nav-icon" aria-hidden="true">{item.icon}</span><span><strong>{item.title}</strong><small>{item.lesson}</small></span>{progress.completed.includes(item.id) ? <Check aria-label="Запишано откритие" /> : <span className="atlas-nav-index">{String(i+1).padStart(2,"0")}</span>}</button>)}</nav><div className="atlas-sidebar-note"><Compass aria-hidden="true" /><p>Твој свет.<br /><strong>Твој редослед.</strong></p><span>Сите истражувања се отворени. Одбери што те интересира.</span></div><Link className="atlas-all-games" to="/games/">Сите игри на EDU.IDA</Link></aside>
      <div className="atlas-main">
        {!topic ? <>
          <section className="atlas-hero"><div className="atlas-hero-copy"><span className="atlas-eyebrow"><span className="atlas-small-rule" />ПРИРОДНИ НАУКИ · 5 ОДДЕЛЕНИЕ</span><h1 ref={heading} tabIndex={-1}>Атлас на<br /><em>промените.</em></h1><p>Континентите се движат.<br />Планините растат. Карпите се менуваат.<br /><strong>Откриј ја приказната под твоите нозе.</strong></p><button type="button" className="atlas-button atlas-button-coral" onClick={() => open(progress.active || "coordinates")}><Compass aria-hidden="true" />{progress.active ? "Продолжи да истражуваш" : "Отвори го атласот"}</button><span className="atlas-hero-note">8 визуелни истражувања · без тајмер · по твој избор</span></div><div className="atlas-hero-map"><span className="atlas-map-tag">ПЛАНЕТА ЗЕМЈА / ДНЕВНИК НА ЕДЕН ИСТРАЖУВАЧ</span><AtlasMap /><div className="atlas-hero-map-caption"><span className="atlas-compass-rose" aria-hidden="true">✥</span><p>Една планета.<br /><strong>Безброј промени.</strong></p><span className="atlas-map-seal">ДОПРИ<br />ИСТРАЖИ<br />ОТКРИЈ</span></div></div></section>
          <section className="atlas-destinations" aria-labelledby="atlas-destinations-title"><div className="atlas-section-heading"><div><span className="atlas-eyebrow">КАДЕ ЌЕ ТЕ ОДНЕСЕ ЉУБОПИТНОСТА?</span><h2 id="atlas-destinations-title">Избери ја следната приказна.</h2></div><span>Сите теми се достапни веднаш</span></div><div className="atlas-destination-grid">{continentTopics.map((item,i) => <button className={`atlas-destination${progress.completed.includes(item.id) ? " is-recorded" : ""}`} type="button" key={item.id} onClick={() => open(item.id)}><span className={`atlas-destination-art atlas-art-${item.id}`} aria-hidden="true"><span>{item.icon}</span><small>{String(i+1).padStart(2,"0")}</small></span><span className="atlas-destination-copy"><small>{item.lesson}</small><strong>{item.title}</strong><span>Стр. {item.pages}{progress.completed.includes(item.id) && <Check aria-label="Запишано" />}</span></span></button>)}</div></section>
          <section className="atlas-journal" aria-labelledby="atlas-journal-title"><div className="atlas-section-heading"><div><span className="atlas-eyebrow">ТВОЈОТ ДНЕВНИК</span><h2 id="atlas-journal-title">{complete ? "Цел атлас со откритија!" : "Знаење што останува со тебе."}</h2></div><BookOpen aria-hidden="true" /></div>{progress.completed.length ? <div className="atlas-journal-entries">{continentTopics.filter(item => progress.completed.includes(item.id)).map(item => <details key={item.id}><summary><Check aria-hidden="true" />{item.title}<ChevronDown aria-hidden="true" /></summary><p>{item.idea}</p><button type="button" onClick={() => open(item.id)}>Истражи повторно</button></details>)}</div> : <p>Испробај ги моделите и запиши ги откритијата. Овде ќе ја создадеш твојата мала збирка знаења за Земјата.</p>}</section>
        </> : <>
          <div className="atlas-mobile-nav"><label htmlFor="atlas-topic-select">Избери друго истражување</label><div><select id="atlas-topic-select" value={active!} onChange={e => open(e.target.value as ContinentTopicId)}>{continentTopics.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select><ChevronDown aria-hidden="true" /></div></div>
          <header className="atlas-activity-heading"><div><span className="atlas-eyebrow">{topic.lesson} · СТР. {topic.pages}</span><h1 ref={heading} tabIndex={-1}>{topic.title}</h1><p>{topic.description}</p></div><span className="atlas-heading-icon" aria-hidden="true">{topic.icon}</span></header>
          <div className="atlas-task"><Compass aria-hidden="true" /><div><strong>Твојата истражувачка задача</strong><p>{topic.task}</p></div></div>
          <section className="atlas-workbench" aria-label={topic.lesson}><div className="atlas-workbench-heading"><span><span className="atlas-small-rule" />ИСТРАЖУВАЧКИ ПРОСТОР</span><button type="button" onClick={() => setAttempt(old => old+1)}><RotateCcw aria-hidden="true" />Од почеток</button></div><div className="atlas-workbench-content"><ContinentActivity key={`${active}-${attempt}`} topic={active!} onDiscover={discover} /></div></section>
          {progress.completed.includes(active!) && <section className="atlas-earned" role="status"><span><Check aria-hidden="true" /></span><div><strong>Откритие запишано во дневникот</strong><p>{topic.idea}</p></div></section>}
          <nav className="atlas-topic-pagination" aria-label="Движење меѓу истражувања"><button type="button" onClick={() => open(index > 0 ? continentTopics[index-1].id : null)}>{index > 0 ? "Претходно истражување" : "Мојот атлас"}</button><span>{index+1} / 8</span><button type="button" className="atlas-button-dark" onClick={() => open(index < 7 ? continentTopics[index+1].id : null)}>{index < 7 ? "Следно истражување" : "Отвори го дневникот"}</button></nav><p className="atlas-free-note">Можеш да преминеш на друга тема во секое време, без да ја завршиш оваа.</p>
        </>}
        <footer className="atlas-source"><BookOpen aria-hidden="true" /><div><strong>Природно-географски карактеристики на континентите</strong><span>Природни науки за V одделение · печатени стр. 8–22 · лекции 1.1–1.6</span><p role="status">{canSave ? "Твоите откритија се зачувуваат на овој уред." : "Зачувувањето не е достапно. Сите истражувања остануваат достапни во оваа сесија."}</p></div></footer>
      </div>
    </div>
  </main>;
}
