import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, ChevronDown, FlaskConical, Grid2X2, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { MATTER_PROGRESS_KEY, matterTopics, readMatterProgress, type MatterTopicId } from "@/data/matterLab";
import MatterActivity from "@/components/games/matter/MatterActivities";
import { MatterIcon } from "@/components/games/matter/MatterArtwork";
import "@/components/games/matter/matter-lab.css";

export default function MatterLab() {
  const [progress,setProgress] = useState(readMatterProgress);
  const [active,setActive] = useState<MatterTopicId | null>(null);
  const [attempt,setAttempt] = useState(0);
  const [canSave,setCanSave] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const topic = matterTopics.find(item => item.id === active);
  const index = matterTopics.findIndex(item => item.id === active);
  const groups = [...new Set(matterTopics.map(item => item.group))];
  const complete = progress.completed.length === matterTopics.length;
  const resume = matterTopics.find(item => item.id === progress.active) || matterTopics.find(item => !progress.completed.includes(item.id)) || matterTopics[0];

  useEffect(() => {
    document.body.classList.add("matter-lab-active");
    return () => document.body.classList.remove("matter-lab-active");
  },[]);
  useEffect(() => {
    try { localStorage.setItem(MATTER_PROGRESS_KEY,JSON.stringify(progress)); setCanSave(true); }
    catch { setCanSave(false); }
  },[progress]);
  useEffect(() => {
    if (shouldFocus.current) { heading.current?.focus({preventScroll:true}); window.scrollTo({top:0,behavior:"instant"}); }
  },[active]);

  const open = (id: MatterTopicId | null) => {
    shouldFocus.current = true;
    setActive(id);
    if (id) setProgress(previous => ({...previous,active:id}));
  };
  const record = () => {
    if (!active) return;
    setProgress(previous => previous.completed.includes(active) ? previous : {...previous,completed:[...previous.completed,active]});
  };

  return <main className="matter-lab">
    <header className="matter-header">
      <Link to="/games/" className="matter-brand" aria-label="EDU.IDA · Сите игри"><span><FlaskConical aria-hidden="true" /></span><strong>EDU.IDA<small>ЛАБОРАТОРИЈА ЗА ЉУБОПИТНИ</small></strong></Link>
      <button type="button" className={`matter-overview-button${active === null ? " is-active" : ""}`} onClick={() => open(null)}><Grid2X2 aria-hidden="true" /><span>Сите експерименти</span></button>
      <div className="matter-header-progress"><span><FlaskConical aria-hidden="true" /><strong>{progress.completed.length}</strong> / {matterTopics.length}<span> откритија</span></span><progress max={matterTopics.length} value={progress.completed.length} aria-label="Завршени лабораториски откритија" /></div>
    </header>

    <div className={`matter-page-layout${topic ? " has-experiment" : ""}`}>
      {topic && <aside className="matter-sidebar" aria-label="Избери експеримент"><p className="matter-sidebar-caption">ТВОЈАТА ЛАБОРАТОРИЈА</p>{groups.map(group => <div className="matter-nav-group" key={group}><h2>{group}</h2>{matterTopics.filter(item => item.group === group).map(item => <button type="button" key={item.id} aria-current={item.id === active ? "step" : undefined} onClick={() => open(item.id)}><MatterIcon name={item.icon} /><span>{item.name}</span>{progress.completed.includes(item.id) && <Check aria-label="Завршено" />}</button>)}</div>)}<div className="matter-sidebar-note"><FlaskConical aria-hidden="true" /><p>Менувај услови.<br />Набљудувај промени.<br />Откривај правила.</p></div></aside>}

      <div className="matter-main">
        {!topic ? <>
          <section className="matter-hero">
            <div className="matter-hero-copy"><span className="matter-hero-eyebrow">ПРИРОДНИ НАУКИ · 4 ОДДЕЛЕНИЕ</span><h1 ref={heading} tabIndex={-1}>Лабораторија<br />на <em>промените.</em></h1><p>Како коцката мраз станува капка?<br />Каде оди водата кога ќе се исуши?<br />Испробај. Промени. Откриј.</p><button type="button" className="matter-hero-start" onClick={() => open(resume.id)}><FlaskConical aria-hidden="true" />{progress.active ? "Продолжи во лабораторијата" : "Отвори ја лабораторијата"}</button><span className="matter-hero-caption">10 експерименти · твое темпо · големи откритија</span></div>
            <div className="matter-hero-art"><img src="/images/games/matter-lab.svg" alt="Три лабораториски сада со мраз, течна вода и модел на гасовити честички" width="1200" height="760" /></div>
          </section>
          <div className="matter-intro-strip"><span><FlaskConical aria-hidden="true" />Ти ги менуваш условите</span><span><Sparkles aria-hidden="true" />Моделите ги покажуваат промените</span><span><BookOpen aria-hidden="true" />Откритијата остануваат во дневникот</span></div>
          {complete && <section className="matter-award" role="status"><Trophy aria-hidden="true" /><div><h2>Ти си мајстор на промените!</h2><p>Ги заврши сите 10 експерименти. Твојот лабораториски дневник е полн со откритија.</p></div></section>}
          <section className="matter-experiment-catalog" aria-labelledby="matter-catalog-heading"><div className="matter-section-title"><div><span className="matter-eyebrow">ОД МАЛА КАПКА ДО ГОЛЕМ ОБЛАК</span><h2 id="matter-catalog-heading">Кое прашање ќе го истражиш?</h2></div><span className="matter-free-order">Избери по свој редослед</span></div>{groups.map(group => <div className="matter-experiment-group" key={group}><h3>{group}</h3><div className="matter-experiment-grid">{matterTopics.filter(item => item.group === group).map(item => <button type="button" key={item.id} className={`matter-experiment-card${progress.completed.includes(item.id) ? " is-complete" : ""}`} onClick={() => open(item.id)}><span className="matter-card-icon"><MatterIcon name={item.icon} /></span><span className="matter-card-content"><strong>{item.name}</strong><span>{item.title}</span><small>Стр. {item.pages}</small></span>{progress.completed.includes(item.id) ? <Check className="matter-card-complete" aria-label="Завршено" /> : <span className="matter-card-open">Истражи</span>}</button>)}</div></div>)}</section>
          {progress.completed.length > 0 && <section className="matter-notebook"><div className="matter-section-title"><div><span className="matter-eyebrow">ЛАБОРАТОРИСКИ ДНЕВНИК</span><h2>Твоите запишани откритија</h2></div><BookOpen aria-hidden="true" /></div><div className="matter-notebook-grid">{matterTopics.filter(item => progress.completed.includes(item.id)).map(item => <details key={item.id}><summary><MatterIcon name={item.icon} /><span>{item.name}</span><ChevronDown aria-hidden="true" /></summary><p>{item.fact}</p></details>)}</div></section>}
          <footer className="matter-source"><BookOpen aria-hidden="true" /><p>Агрегатни состојби на материјалите и промени на агрегатните состојби<br /><span>Природни науки за IV одделение · стр. 82–102</span></p></footer>
        </> : <>
          <div className="matter-mobile-nav"><label htmlFor="matter-topic-select">Избери експеримент</label><div><select id="matter-topic-select" value={active!} onChange={e => open(e.target.value as MatterTopicId)}>{matterTopics.map(item => <option key={item.id} value={item.id}>{progress.completed.includes(item.id) ? "✓ " : ""}{item.name}</option>)}</select><ChevronDown aria-hidden="true" /></div></div>
          <header className="matter-activity-heading"><span className="matter-eyebrow">{topic.group} <span>· СТР. {topic.pages}</span></span><h1 ref={heading} tabIndex={-1}>{topic.name}</h1><p>{topic.description}</p></header>
          <div className="matter-mission"><span><MatterIcon name={topic.icon} /></span><div><strong>Твојата задача</strong><p>{topic.task}</p></div><small>{index + 1} / {matterTopics.length}</small></div>
          <section className="matter-workbench" aria-label={topic.title}><div className="matter-workbench-header"><span><FlaskConical aria-hidden="true" />ЕКСПЕРИМЕНТ {String(index + 1).padStart(2,"0")}</span><button type="button" onClick={() => setAttempt(previous => previous + 1)}><RotateCcw aria-hidden="true" />Почни одново</button></div><div className="matter-workbench-content"><MatterActivity key={`${active}-${attempt}`} topic={active!} onComplete={record} /></div></section>
          <section className={`matter-discovery${progress.completed.includes(active!) ? " is-earned" : ""}`} aria-live="polite"><span className="matter-discovery-icon">{progress.completed.includes(active!) ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}</span><div>{progress.completed.includes(active!) ? <><span className="matter-eyebrow">ЗАПИШАНО ВО ДНЕВНИКОТ</span><h2>{topic.fact}</h2></> : <><h2>Твоето откритие те чека.</h2><p>Испробај го експериментот и заврши ја задачата за да го запишеш заклучокот.</p></>}</div>{progress.completed.includes(active!) && <button type="button" className="matter-primary" onClick={() => open(matterTopics[index + 1]?.id || null)}>{index === matterTopics.length - 1 ? "Отвори го дневникот" : "Следен експеримент"}</button>}</section>
          {complete && <p className="matter-complete-note"><Trophy aria-hidden="true" />Ги освои сите 10 откритија. Браво, мајсторе на промените!</p>}
        </>}
        <p className="matter-save-note" role="status">{canSave ? "Откритијата се зачувуваат на овој уред. Продолжи кога ќе посакаш." : "Зачувувањето не е достапно. Можеш да ги завршиш експериментите во оваа сесија."}</p>
      </div>
    </div>
  </main>;
}
