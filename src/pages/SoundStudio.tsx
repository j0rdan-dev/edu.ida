import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronDown, Disc3, Grid2X2, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { SOUND_PROGRESS_KEY, readSoundProgress, soundTopics, type SoundTopicId } from "@/data/soundStudio";
import SoundActivity from "@/components/games/sound/SoundActivities";
import { SoundIcon, StudioMark } from "@/components/games/sound/SoundArtwork";
import { useStudioAudio } from "@/components/games/sound/useStudioAudio";
import "@/components/games/sound/sound-studio.css";

export default function SoundStudio() {
  const [progress,setProgress] = useState(readSoundProgress);
  const [active,setActive] = useState<SoundTopicId | null>(null);
  const [attempt,setAttempt] = useState(0);
  const [canSave,setCanSave] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const audio = useStudioAudio();
  const topic = soundTopics.find(item=>item.id === active);
  const index = soundTopics.findIndex(item=>item.id === active);
  const earned = !!active && progress.completed.includes(active);
  const complete = progress.completed.length === soundTopics.length;
  const resume = soundTopics.find(item=>item.id === progress.active) || soundTopics.find(item=>!progress.completed.includes(item.id)) || soundTopics[0];
  useEffect(()=>{document.body.classList.add("sound-studio-active");return ()=>document.body.classList.remove("sound-studio-active");},[]);
  useEffect(()=>{try {localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify(progress));setCanSave(true);}catch {setCanSave(false);}},[progress]);
  useEffect(()=>{if(focusHeading.current){heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}},[active]);
  const open = (id:SoundTopicId | null) => {
    audio.stop(); focusHeading.current = true; setActive(id);
    if(id)setProgress(previous=>({...previous,active:id}));
  };
  const record = () => {
    if(active)setProgress(previous=>previous.completed.includes(active) ? previous : {...previous,completed:[...previous.completed,active]});
  };
  return <main className="sound-studio">
    <header className="sound-header"><Link className="sound-brand" to="/games/" aria-label="EDU.IDA · Сите игри"><span><AudioLines aria-hidden="true" /></span><strong>EDU.IDA<small>СТУДИО ЗА ЗВУЦИ</small></strong></Link><div className="sound-header-actions"><button type="button" className="sound-overview-button" aria-label="Сите станици" onClick={()=>open(null)}><Grid2X2 aria-hidden="true" /><span>Сите станици</span></button><button type="button" className="sound-audio-button" aria-label={audio.enabled ? "Исклучи звук" : "Вклучи звук"} aria-pressed={audio.enabled} onClick={()=>void audio.toggle()}>{audio.enabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}<span>{audio.enabled ? "Звук: вклучен" : "Вклучи звук"}</span></button></div><div className="sound-header-progress"><strong>{progress.completed.length}<small> / 10</small></strong><progress max="10" value={progress.completed.length} aria-label="Завршени звучни станици" /></div></header>
    {audio.message && <p className="sound-audio-notice" role="status">{audio.message}</p>}
    <div className="sound-container">
      {!topic ? <>
        <section className="sound-hero"><div className="sound-hero-copy"><StudioMark /><p className="sound-kicker">ПРИРОДНИ НАУКИ · 4 ОДДЕЛЕНИЕ</p><h1 ref={heading} tabIndex={-1}>Светот има<br /><em>свој звук.</em></h1><p>Раздвижи жица. Следи треперење.<br />Направи тивок, висок тон.<br />Добредојде во твоето студио за откривање.</p><button type="button" className="sound-hero-start" onClick={()=>open(resume.id)}>{progress.active ? "Продолжи во студиото" : "Отвори го студиото"}<ArrowRight aria-hidden="true" /></button><span className="sound-hero-caption">10 станици · без брзање · со или без звук</span></div><div className="sound-hero-art"><img src="/images/games/sound-studio.svg" width="1000" height="800" alt="Илустрирано звучно студио со плоча, звучник и бранови линии" /></div></section>
        <div className="sound-overview-intro"><span><Disc3 aria-hidden="true" />ТВОЈАТА ПЛЕЈЛИСТА НА ОТКРИТИЈА</span><p>Избери станица по свој редослед.</p></div>
        {complete && <section className="sound-award" role="status"><Disc3 aria-hidden="true" /><div><h2>Твоето студио е полно со откритија!</h2><p>Ги заврши сите 10 станици. Повтори кој било експеримент и продолжи да истражуваш.</p></div></section>}
        <section className="sound-station-grid" aria-label="Звучни станици">{soundTopics.map((item,i)=><button type="button" key={item.id} className={`sound-station-card is-${item.color}${progress.completed.includes(item.id) ? " is-complete" : ""}`} onClick={()=>open(item.id)}><span className="sound-station-number">{String(i+1).padStart(2,"0")}</span><span className="sound-station-icon"><SoundIcon name={item.icon} /></span><strong>{item.name}</strong><span className="sound-station-subtitle">{item.title}</span><span className="sound-station-footer"><small>Стр. {item.pages}</small>{progress.completed.includes(item.id) ? <Check aria-label="Завршено" /> : <ArrowRight aria-hidden="true" />}</span></button>)}</section>
        {progress.completed.length > 0 && <section className="sound-notebook"><div className="sound-section-heading"><BookOpen aria-hidden="true" /><div><span className="sound-kicker">ТВОЈОТ ЗВУЧЕН ДНЕВНИК</span><h2>Откритија што остануваат</h2></div></div><div className="sound-notebook-grid">{soundTopics.filter(item=>progress.completed.includes(item.id)).map(item=><details key={item.id}><summary><SoundIcon name={item.icon} /><span>{item.name}</span><ChevronDown aria-hidden="true" /></summary><p>{item.fact}</p></details>)}</div></section>}
        <footer className="sound-source"><BookOpen aria-hidden="true" /><p>Звук · Природни науки за IV одделение<br /><span>Создавање, пренесување, мерење и видови звуци · стр. 104–119</span></p></footer>
      </> : <>
        <nav className="sound-session-nav" aria-label="Избери звучна станица"><button type="button" className="sound-back" aria-label="Назад кон плејлистата" onClick={()=>open(null)}><ArrowLeft aria-hidden="true" /><span>Плејлиста</span></button><div className="sound-topic-picker"><label htmlFor="sound-topic-select">СМЕНИ СТАНИЦА</label><div><select id="sound-topic-select" value={active!} onChange={event=>open(event.target.value as SoundTopicId)}>{soundTopics.map((item,i)=><option key={item.id} value={item.id}>{String(i+1).padStart(2,"0")} · {item.name}{progress.completed.includes(item.id) ? " ✓" : ""}</option>)}</select><ChevronDown aria-hidden="true" /></div></div></nav>
        <header className="sound-activity-heading"><span className="sound-kicker">СТАНИЦА {String(index+1).padStart(2,"0")} <span> / 10 · СТР. {topic.pages}</span></span><h1 ref={heading} tabIndex={-1}>{topic.name}</h1><p>{topic.description}</p></header>
        <div className="sound-session-layout"><div className="sound-main-column"><div className="sound-mission"><SoundIcon name={topic.icon} /><div><strong>Твојата мисија</strong><p>{topic.task}</p></div></div><section className="sound-workbench" aria-label={topic.title}><header className="sound-workbench-header"><span><i /><i /><i />{topic.title}</span><button type="button" aria-label="Почни одново" onClick={()=>{audio.stop();setAttempt(previous=>previous+1);}}><RotateCcw aria-hidden="true" /><span>Почни одново</span></button></header><div className="sound-workbench-content"><SoundActivity key={`${active}-${attempt}`} topic={active!} play={audio.play} stop={audio.stop} onComplete={record} /></div></section></div>
          <aside className="sound-session-aside"><section className={`sound-discovery${earned ? " is-earned" : ""}`} aria-live="polite"><span className="sound-disc-icon">{earned ? <Check aria-hidden="true" /> : <Disc3 aria-hidden="true" />}</span><span className="sound-kicker">{earned ? "СНИМЕНО ВО ДНЕВНИКОТ" : "СЛЕДНОТО ОТКРИТИЕ"}</span><h2>{earned ? "Сега знаеш!" : "Испробај. Набљудувај. Откриј."}</h2><p>{earned ? topic.fact : "Заврши ја мисијата и одговори на прашањето за да го запишеш твојот заклучок."}</p>{earned && <button type="button" className="sound-primary" onClick={()=>open(soundTopics[index+1]?.id || null)}>{index === 9 ? "Отвори го дневникот" : "Следна станица"}<ArrowRight aria-hidden="true" /></button>}</section><div className="sound-listening-note"><Volume2 aria-hidden="true" /><p>Копчињата во експериментите пуштаат звучни примери. Звукот можеш да го исклучиш горе. Сите станици работат и без звук.</p></div></aside>
        </div>
      </>}
      <p className="sound-save-note" role="status">{canSave ? "Твоите откритија се зачувуваат на овој уред." : "Зачувувањето не е достапно. Можеш да ги истражуваш сите станици во оваа сесија."}</p>
    </div>
  </main>;
}
