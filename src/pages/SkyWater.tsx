import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, CloudSun, Compass, Info, Map, Pause, Play, RotateCcw, Sparkles, Waves } from "lucide-react";
import { SKY_WATER_PROGRESS_KEY, readSkyWaterProgress, skyWaterTopics, type SkyWaterTopicId } from "@/data/skyWater";
import SkyActivity from "@/components/games/sky-water/SkyActivities";
import { ExpeditionScene } from "@/components/games/sky-water/SkyArtwork";
import { SkyMotion, useReducedSkyMotion } from "@/components/games/sky-water/SkyMotion";
import { SkyPopup } from "@/components/games/sky-water/SkyPopup";
import "@/components/games/sky-water/sky-water.css";

export default function SkyWater() {
  const [progress,setProgress]=useState(readSkyWaterProgress);
  const [active,setActive]=useState<SkyWaterTopicId|null>(null);
  const [playing,setPlaying]=useState(true);
  const [attempt,setAttempt]=useState(0);
  const [canSave,setCanSave]=useState(true);
  const [group,setGroup]=useState("Сите");
  const reduced=useReducedSkyMotion();
  const heading=useRef<HTMLHeadingElement>(null),focusNext=useRef(false);
  const topic=skyWaterTopics.find(item=>item.id===active);
  const index=skyWaterTopics.findIndex(item=>item.id===active);
  const groups=["Небо","Клима","Води","Панорама"];
  const complete=progress.completed.length===skyWaterTopics.length;

  useEffect(()=>{document.body.classList.add("sky-water-active");return()=>document.body.classList.remove("sky-water-active");},[]);
  useEffect(()=>{try{localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify(progress));setCanSave(true);}catch{setCanSave(false);}},[progress]);
  useEffect(()=>{if(focusNext.current){heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}},[active]);
  const open=(id:SkyWaterTopicId|null)=>{focusNext.current=true;setActive(id);setAttempt(0);if(id)setProgress(old=>({...old,active:id}));};
  const discover=()=>{if(active)setProgress(old=>old.completed.includes(active)?old:{...old,completed:[...old.completed,active]});};

  return <main className={`sky-water${topic?" sw-experiment":""}`}>
    {topic?<header className="sw-compact-header">
      <button type="button" className="sw-icon-button" aria-label="Карта на патувањето" onClick={()=>open(null)}><Map aria-hidden="true"/></button>
      <div className="sw-current-topic"><h1 ref={heading} tabIndex={-1}>{topic!.title}</h1><span>{topic!.group} · {index+1} / {skyWaterTopics.length}{progress.completed.includes(active!)&&" · ✓ Откриено"}</span></div>
      <SkyPopup title={topic!.title} label="За ова истражување" trigger={<Info aria-hidden="true"/>} className="sw-icon-button"><p>{topic!.description}</p><h3>Пробај самостојно</h3><p>{topic!.task}</p><h3>Што ќе откриеш?</h3><p>{topic!.idea}</p><p className="sw-popup-source">Природни науки за V одделение · {topic!.lesson} · стр. {topic!.pages}</p><p>{canSave?"Дневникот се зачувува на овој уред.":"Зачувувањето не е достапно. Сите светови остануваат отворени во оваа сесија."}</p></SkyPopup>
      <button className="sw-icon-button sw-motion-button" type="button" aria-label={reduced?"Рачен приказ":playing?"Пауза на анимации":"Продолжи анимации"} aria-pressed={!playing||reduced} disabled={reduced} onClick={()=>setPlaying(old=>!old)}>{playing&&!reduced?<Pause aria-hidden="true"/>:<Play aria-hidden="true"/>}</button>
    </header>:<header className="sw-header"><Link className="sw-brand" to="/games/" aria-label="EDU.IDA · Сите игри"><span><CloudSun aria-hidden="true"/><Waves aria-hidden="true"/></span><strong>EDU.IDA<small>КЛУБ НА ЉУБОПИТНИТЕ</small></strong></Link><button className="sw-map-button" type="button" aria-pressed={!active} onClick={()=>open(null)}><Map aria-hidden="true"/>Карта на патувањето</button><button className="sw-motion-button" type="button" aria-pressed={!playing||reduced} disabled={reduced} onClick={()=>setPlaying(old=>!old)}>{playing&&!reduced?<Pause aria-hidden="true"/>:<Play aria-hidden="true"/>}{reduced?"Рачен приказ":playing?"Пауза на анимации":"Продолжи анимации"}</button><div className="sw-progress"><span><Sparkles aria-hidden="true"/><strong>{progress.completed.length}</strong> / {skyWaterTopics.length} откритија</span><progress value={progress.completed.length} max={skyWaterTopics.length} aria-label="Зачувани откритија"/></div></header>}
    <SkyMotion playing={playing&&!reduced}>
      <div className="sw-container">
        {!topic?<>
          <section className="sw-hero"><div className="sw-hero-copy"><span className="sw-pill"><Compass aria-hidden="true"/>ПРИРОДНИ НАУКИ · 5 ОДДЕЛЕНИЕ</span><h1 ref={heading} tabIndex={-1}>Од облак <br/><em>до океан.</em></h1><p>Скокни во капсулата! Ќе летаме над облаците, ќе создадеме ветер и ќе ја следиме водата дури и под земја.</p><button type="button" className="sw-primary" onClick={()=>open(progress.active||"atmosphere")}><Compass aria-hidden="true"/>{progress.active?"Продолжи ја експедицијата":"Ајде на експедиција!"}</button><span className="sw-hero-note">{skyWaterTopics.length} мали светови. Сите отворени. Твој редослед.</span></div><div className="sw-hero-world"><ExpeditionScene/><span className="sw-floating-label sw-floating-cloud">☁️ Од невидлив воздух…</span><span className="sw-floating-label sw-floating-drop">…до последната капка 💧</span></div></section>
          <div className="sw-trip-promise"><span><CloudSun aria-hidden="true"/>Промени ги условите</span><span><Waves aria-hidden="true"/>Следи што се случува</span><span><BookOpen aria-hidden="true"/>Собери откритие</span></div>
          <section className="sw-destinations" aria-labelledby="sw-destinations-title"><div className="sw-section-heading"><div><span className="sw-kicker">ТВОЈАТА КАРТА ЗА АВАНТУРА</span><h2 id="sw-destinations-title">Кој свет ќе го отвориш денес?</h2></div><span className="sw-open-badge">Сè е достапно веднаш</span></div><div className="sw-group-filters" role="group" aria-label="Области за истражување">{["Сите",...groups].map(name=><button type="button" key={name} aria-pressed={group===name} onClick={()=>setGroup(name)}>{name}</button>)}</div><div className="sw-topic-grid">{skyWaterTopics.filter(item=>group==="Сите"||item.group===group).map(item=><button className={`sw-topic-card sw-group-${groups.indexOf(item.group)}${progress.completed.includes(item.id)?" is-discovered":""}`} type="button" key={item.id} onClick={()=>open(item.id)}><span className="sw-card-art" aria-hidden="true"><span>{item.emoji}</span><i/><b/></span><span className="sw-card-copy"><small>{item.group} · стр. {item.pages}</small><strong>{item.title}</strong><span>{item.shortTitle}{progress.completed.includes(item.id)?<Check aria-label="Откриено"/>:<Compass aria-hidden="true"/>}</span></span></button>)}</div></section>
          <section className="sw-journal" aria-labelledby="sw-journal-title"><div className="sw-section-heading"><div><span className="sw-kicker">ПАТНИЧКИ ДНЕВНИК</span><h2 id="sw-journal-title">{complete?"Цела експедиција со откритија!":"Твоите мали „аха!“ моменти."}</h2></div><BookOpen aria-hidden="true"/></div>{progress.completed.length?<div className="sw-journal-grid">{skyWaterTopics.filter(item=>progress.completed.includes(item.id)).map(item=><details key={item.id}><summary><span aria-hidden="true">{item.emoji}</span>{item.shortTitle}<ChevronDown aria-hidden="true"/></summary><p>{item.idea}</p><button type="button" onClick={()=>open(item.id)}>Посети повторно</button></details>)}</div>:<p>Пробај ги моделите и зачувај ги откритијата. Тука ќе ги собереш приказните за воздухот, климата и водата. Можеш да патуваш и без да ги собираш.</p>}</section>
        </>:<>
          <div className="sw-experiment-toolbar">
            <label className="sw-topic-jump" htmlFor="sw-topic-select"><span className="sw-sr-only">Скокни во друг свет</span><select id="sw-topic-select" value={active!} onChange={e=>open(e.target.value as SkyWaterTopicId)}>{skyWaterTopics.map(item=><option value={item.id} key={item.id}>{item.emoji} {item.shortTitle}</option>)}</select></label>
            <button type="button" className="sw-icon-button" aria-label="Од почеток" onClick={()=>setAttempt(old=>old+1)}><RotateCcw aria-hidden="true"/></button>
          </div>
          {!canSave&&<p className="sw-storage-warning" role="status">Зачувувањето не е достапно. Можеш слободно да истражуваш.</p>}
          <section className="sw-lab" aria-label={topic.shortTitle}><div className="sw-lab-body"><SkyActivity key={`${active}-${attempt}`} topic={active!} onDiscover={discover}/></div></section>
          <nav className="sw-pagination" aria-label="Патување меѓу световите"><button type="button" className="sw-secondary" onClick={()=>open(index>0?skyWaterTopics[index-1].id:null)}><ArrowLeft aria-hidden="true"/><span>{index>0?"Претходен свет":"Карта на патувањето"}</span></button><span>{index+1} / {skyWaterTopics.length}</span><button type="button" className="sw-primary" onClick={()=>open(index<skyWaterTopics.length-1?skyWaterTopics[index+1].id:null)}><span>{index<skyWaterTopics.length-1?"Следен свет":"Отвори го дневникот"}</span><ArrowRight aria-hidden="true"/></button></nav>

        </>}
        {!topic&&<footer className="sw-source"><div><BookOpen aria-hidden="true"/><p><strong>Природно-географски карактеристики на континентите</strong><span>Природни науки за V одделение · печатени стр. 23–42 · лекции 1.7–1.14 и слободно повторување</span></p></div><p role="status">{canSave?"Дневникот се зачувува на овој уред.":"Зачувувањето не е достапно. Сите светови остануваат отворени во оваа сесија."}</p>{reduced&&<p>Вклучен е рачен приказ според поставката за намалено движење. Сите контроли и модели остануваат достапни.</p>}<details><summary>Учебник и дополнителни извори</summary><p>Моделите се шематски и не се временска прогноза. Дел од поедноставувањата во учебникот се дополнети: јоносферата се преклопува со други слоеви, езерата можат да истекуваат во реки, а Титикака е високопланинско езеро.</p><ul><li><a href="https://spaceplace.nasa.gov/atmosphere/en/" target="_blank" rel="noreferrer">NASA · Атмосферата на Земјата</a></li><li><a href="https://oceanservice.noaa.gov/facts/wavesinocean.html" target="_blank" rel="noreferrer">NOAA · Како се движат брановите</a></li><li><a href="https://www.noaa.gov/jetstream/ocean/tides" target="_blank" rel="noreferrer">NOAA · Прилив и одлив</a></li><li><a href="https://www.usgs.gov/water-science-school/science/rivers-streams-and-creeks" target="_blank" rel="noreferrer">USGS · Реки и површински води</a></li><li><a href="https://www.usgs.gov/special-topics/water-science-school/groundwater" target="_blank" rel="noreferrer">USGS · Подземни води</a></li></ul></details></footer>}
      </div>
    </SkyMotion>
  </main>;
}
