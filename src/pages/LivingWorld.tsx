import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, ChevronDown, Compass, FlaskConical, Leaf, Map, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { natureTopics, NATURE_PROGRESS_KEY, readNatureProgress, type NatureTopicId } from "@/data/natureExplorer";
import NatureActivity from "@/components/games/nature/NatureActivities";
import "@/components/games/nature/nature-explorer.css";

export default function LivingWorld() {
  const [progress, setProgress] = useState(readNatureProgress);
  const [active, setActive] = useState<NatureTopicId | null>(null);
  const [canSave, setCanSave] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusOnChange = useRef(false);
  const topic = natureTopics.find(item => item.id === active);
  const topicIndex = natureTopics.findIndex(item => item.id === active);
  const zones = [...new Set(natureTopics.map(item => item.zone))];
  const allDone = progress.completed.length === natureTopics.length;
  const nextTopic = natureTopics.find(item => !progress.completed.includes(item.id));
  const resumeTopic = natureTopics.find(item => item.id === progress.active) || nextTopic || natureTopics[0];

  useEffect(() => {
    document.body.classList.add("nature-explorer-active");
    return () => document.body.classList.remove("nature-explorer-active");
  }, []);
  useEffect(() => {
    try { localStorage.setItem(NATURE_PROGRESS_KEY, JSON.stringify(progress)); setCanSave(true); }
    catch { setCanSave(false); }
  }, [progress]);
  useEffect(() => {
    if (focusOnChange.current) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [active]);

  const openTopic = (id: NatureTopicId | null) => {
    focusOnChange.current = true;
    setActive(id);
    if (id) setProgress(previous => ({ ...previous, active: id }));
  };
  const discover = () => {
    if (!active) return;
    setProgress(previous => previous.completed.includes(active) ? previous : { ...previous, completed: [...previous.completed, active] });
  };

  return <main className="nature-explorer">
    <header className="nature-header">
      <Link to="/games/" className="nature-brand" aria-label="EDU.IDA · Сите игри"><span className="nature-brand-mark"><Leaf aria-hidden="true" /></span><span>EDU.IDA<small>ПРИРОДОНАУЧНА СТАНИЦА</small></span></Link>
      <button type="button" className={`nature-map-button${!active ? " is-active" : ""}`} onClick={() => openTopic(null)}><Map aria-hidden="true" /><span>Карта на откритијата</span></button>
      <div className="nature-header-progress"><span><Leaf aria-hidden="true" /><b>{progress.completed.length}</b> / {natureTopics.length}<span className="nature-progress-word"> откритија</span></span><progress value={progress.completed.length} max={natureTopics.length} aria-label="Завршени откритија" /></div>
    </header>

    <div className={`nature-layout${active ? " has-activity" : ""}`}>
      {active && <aside className="nature-sidebar" aria-label="Станици за истражување"><div className="nature-sidebar-label"><Compass aria-hidden="true" />ТВОЈАТА ЕКСПЕДИЦИЈА</div>{zones.map(zone => <div key={zone} className="nature-nav-group"><h2>{zone}</h2>{natureTopics.filter(item => item.zone === zone).map(item => <button type="button" key={item.id} aria-current={active === item.id ? "step" : undefined} onClick={() => openTopic(item.id)}><span aria-hidden="true">{item.emoji}</span><span>{item.shortTitle}</span>{progress.completed.includes(item.id) && <Check aria-label="Завршено" />}</button>)}</div>)}<p className="nature-sidebar-note">Истражувај по свој редослед.<br />Секој обид е ново откритие.</p></aside>}

      <div className="nature-main">
        {!topic ? <>
          <section className="nature-hero">
            <div className="nature-hero-copy"><span className="nature-pill"><FlaskConical aria-hidden="true" />ПРИРОДНИ НАУКИ · 4 ОДДЕЛЕНИЕ</span><h1 ref={heading} tabIndex={-1}>Тајните на<br /><em>живиот свет.</em></h1><p>Зошто растението се врти кон сонцето?<br />Како дише рибата? Ајде да откриеме.</p><button type="button" className="nature-primary" onClick={() => openTopic(resumeTopic.id)}><Compass aria-hidden="true" />{progress.active ? "Продолжи со истражување" : "Започни да истражуваш"}</button><span className="nature-hero-note">15 станици · без брзање · со многу „аха!“</span></div>
            <div className="nature-hero-art"><img src="/images/games/living-world.svg" alt="Илустрирана шума со лисица, пеперутка, цветови и река" width="1200" height="720" /><span className="nature-art-label"><span aria-hidden="true">🦋</span>Набљудувај. Испробај. Откриј.</span></div>
          </section>

          {allDone && <section className="nature-award" role="status"><Trophy aria-hidden="true" /><div><h2>Ти си чувар на живиот свет!</h2><p>Ги истражи сите 15 станици. Твојата збирка на откритија е целосна.</p></div></section>}

          <section className="nature-atlas" aria-labelledby="nature-atlas-title"><div className="nature-section-heading"><div><span className="nature-kicker">ТВОЈАТА ЕКСПЕДИЦИЈА</span><h2 id="nature-atlas-title">Мали истражувања. Големи откритија.</h2></div><span className="nature-map-key"><Check aria-hidden="true" />Освоено откритие</span></div>
            {zones.map(zone => <div key={zone} className="nature-zone"><h3><span />{zone}</h3><div className="nature-topic-grid">{natureTopics.filter(item => item.zone === zone).map(item => <button type="button" className={`nature-topic-card${progress.completed.includes(item.id) ? " is-complete" : ""}`} key={item.id} onClick={() => openTopic(item.id)}><span className="nature-topic-emoji" aria-hidden="true">{item.emoji}</span><span className="nature-topic-copy"><strong>{item.shortTitle}</strong><small>{item.title}</small></span><span className="nature-topic-status">{progress.completed.includes(item.id) ? <Check aria-label="Завршено" /> : <Compass aria-label="Истражи" />}</span></button>)}</div></div>)}
          </section>
          {progress.completed.length > 0 && <section className="nature-journal"><div className="nature-section-heading"><div><span className="nature-kicker">ТВОЈОТ ТЕРЕНСКИ ДНЕВНИК</span><h2>Што откри досега?</h2></div><BookOpen aria-hidden="true" /></div><div className="nature-journal-grid">{natureTopics.filter(item => progress.completed.includes(item.id)).map(item => <details key={item.id}><summary><span aria-hidden="true">{item.emoji}</span>{item.shortTitle}<ChevronDown aria-hidden="true" /></summary><p>{item.keyIdea}</p></details>)}</div></section>}
          <footer className="nature-source"><BookOpen aria-hidden="true" /><p>Особини на животните и растенијата и нивната поделба<br /><span>Природни науки за IV одделение · стр. 46–79 · интерактивни модели</span></p></footer>
        </> : <>
          <div className="nature-mobile-nav"><label htmlFor="nature-topic-select">Станица за истражување</label><div><select id="nature-topic-select" value={active!} onChange={e => openTopic(e.target.value as NatureTopicId)}>{natureTopics.map(item => <option key={item.id} value={item.id}>{progress.completed.includes(item.id) ? "✓ " : ""}{item.shortTitle}</option>)}</select><ChevronDown aria-hidden="true" /></div></div>
          <header className="nature-activity-heading"><span className="nature-kicker">{topic.zone} <span>· СТР. {topic.pages}</span></span><h1 ref={heading} tabIndex={-1}>{topic.shortTitle}</h1><p>{topic.description}</p></header>
          <div className="nature-research-brief"><span><FlaskConical aria-hidden="true" /></span><div><strong>Твоја задача</strong><p>{topic.prompt}</p></div><span className="nature-station-tag">{topicIndex + 1} / 15</span></div>
          <section className="nature-workbench" aria-label={topic.title}><div className="nature-workbench-bar"><span><i />ИСТРАЖУВАЧКИ ПРОСТОР</span><button type="button" onClick={() => setAttempt(previous => previous + 1)}><RotateCcw aria-hidden="true" />Од почеток</button></div><div className="nature-workbench-content"><NatureActivity key={`${active}-${attempt}`} topic={active!} onDiscover={discover} /></div></section>
          <section className={`nature-discovery${progress.completed.includes(active!) ? " is-earned" : ""}`} aria-live="polite">{progress.completed.includes(active!) ? <><span className="nature-discovery-icon"><Check aria-hidden="true" /></span><div><span className="nature-kicker">ОТКРИТИЕ ОСВОЕНО</span><h2>{topic.keyIdea}</h2><p>Ова откритие е во твојот теренски дневник.</p></div><button type="button" className="nature-primary" onClick={() => openTopic(natureTopics[topicIndex + 1]?.id || null)}>{topicIndex === natureTopics.length - 1 ? "Отвори го дневникот" : "Следна станица"}</button></> : <><span className="nature-discovery-icon"><Sparkles aria-hidden="true" /></span><div><h2>Откритието те чека.</h2><p>Испробај го моделот и реши ја задачата за да го додадеш во дневникот.</p></div></>}</section>
          {allDone && <p className="nature-finish-note"><Trophy aria-hidden="true" />Ги освои сите 15 откритија. Браво, чувар на живиот свет!</p>}
        </>}
        <p className="nature-save-note" role="status">{canSave ? "Напредокот се зачувува на овој уред." : "Зачувувањето не е достапно. Можеш да продолжиш да истражуваш во оваа сесија."}</p>
      </div>
    </div>
  </main>;
}
