import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Check, ChevronDown, Grid2X2, Magnet, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { SPARK_PROGRESS_KEY, readSparkProgress, sparkTopics, type SparkTopicId } from "@/data/sparkWorkshop";
import SparkActivity from "@/components/games/spark/SparkActivities";
import { SparkIcon } from "@/components/games/spark/SparkArtwork";
import { useStudioAudio } from "@/components/games/sound/useStudioAudio";
import "@/components/games/spark/spark-workshop.css";

const districts = [{id:"electric",name:"Кварт на енергијата",caption:"ПОВРЗИ ГО НЕВИДЛИВОТО",Icon:Zap},{id:"magnet",name:"Кварт на магнетите",caption:"ОТКРИЈ ЈА СИЛАТА",Icon:Magnet}] as const;
export default function SparkWorkshop() {
  const [progress,setProgress] = useState(readSparkProgress);
  const [active,setActive] = useState<SparkTopicId|null>(null);
  const [attempt,setAttempt] = useState(0);
  const [canSave,setCanSave] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null),focusHeading = useRef(false);
  const audio = useStudioAudio();
  const topic = sparkTopics.find(item=>item.id===active);
  const index = sparkTopics.findIndex(item=>item.id===active);
  const earned = !!active&&progress.completed.includes(active);
  const complete = progress.completed.length===sparkTopics.length;
  const resume = sparkTopics.find(item=>item.id===progress.active)||sparkTopics.find(item=>!progress.completed.includes(item.id))||sparkTopics[0];
  useEffect(()=>{document.body.classList.add("spark-workshop-active");return ()=>document.body.classList.remove("spark-workshop-active");},[]);
  useEffect(()=>{try{localStorage.setItem(SPARK_PROGRESS_KEY,JSON.stringify(progress));setCanSave(true);}catch{setCanSave(false);}},[progress]);
  useEffect(()=>{if(focusHeading.current){heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}},[active]);
  const open = (id:SparkTopicId|null) => {audio.stop();focusHeading.current=true;setActive(id);if(id)setProgress(previous=>({...previous,active:id}));};
  const record = () => {if(active)setProgress(previous=>previous.completed.includes(active)?previous:{...previous,completed:[...previous.completed,active]});};
  return <main className="spark-workshop">
    <header className="spark-header"><Link to="/games/" className="spark-brand" aria-label="EDU.IDA · Сите игри"><span><Zap aria-hidden="true" /></span><strong>EDU.IDA<small>ГРАДОТ НА ИСКРИТЕ</small></strong></Link><button type="button" className="spark-map-button" aria-label="Карта на градот" onClick={()=>open(null)}><Grid2X2 aria-hidden="true" /><span>Карта на градот</span></button><button type="button" className="spark-audio-button" aria-label={audio.enabled?"Исклучи звук":"Вклучи звук"} aria-pressed={audio.enabled} onClick={audio.toggle}>{audio.enabled?<Volume2 aria-hidden="true" />:<VolumeX aria-hidden="true" />}<span>Звук</span></button><div className="spark-header-progress"><strong>{progress.completed.length}<span> / 12</span></strong><progress max="12" value={progress.completed.length} aria-label="Завршени станици" /></div></header>
    {audio.message&&<p className="spark-audio-notice" role="status">{audio.message}</p>}
    <div className={`spark-layout${topic?" has-station":""}`}>
      {topic&&<aside className="spark-sidebar" aria-label="Станици во градот">{districts.map(district=><div key={district.id} className="spark-nav-district"><h2><district.Icon aria-hidden="true" />{district.name}</h2>{sparkTopics.filter(item=>item.district===district.id).map(item=><button type="button" key={item.id} aria-current={item.id===active?"step":undefined} onClick={()=>open(item.id)}><SparkIcon name={item.icon} /><span>{item.name}</span>{progress.completed.includes(item.id)&&<Check aria-label="Завршено" />}</button>)}</div>)}<p className="spark-sidebar-note">Виртуелна работилница.<br />Вистински откритија.</p></aside>}
      <div className="spark-main">
        {!topic?<>
          <section className="spark-hero"><div className="spark-hero-copy"><span className="spark-hero-label"><i />ПРИРОДНИ НАУКИ · 4 ОДДЕЛЕНИЕ</span><h1 ref={heading} tabIndex={-1}>Градот на<br /><em>искрите.</em></h1><p>Една врска пали светлина.<br />Еден магнет менува насока.<br />Откриј ги правилата што го движат градот.</p><button type="button" className="spark-hero-start" onClick={()=>open(resume.id)}>{progress.active?"Продолжи низ градот":"Влези во работилницата"}<ArrowRight aria-hidden="true" /></button><span className="spark-hero-caption">12 станици · 2 кварта · твоја патека</span></div><div className="spark-hero-art"><img src="/images/games/spark-workshop.svg" alt="Фантастичен град со батерија, светилка, струјни патеки и магнет" width="1200" height="800" /></div></section>
          <div className="spark-intro"><span><Zap aria-hidden="true" />Поврзувај и испробувај</span><span><Magnet aria-hidden="true" />Менувај и споредувај</span><span><BookOpen aria-hidden="true" />Запишувај откритија</span></div>
          {complete&&<section className="spark-award" role="status"><Zap aria-hidden="true" /><div><h2>Градот на откритијата е твој!</h2><p>Ги заврши сите 12 станици. Твојата книга е полна со правила за кола, енергија и магнети.</p></div></section>}
          {districts.map((district,districtIndex)=><section key={district.id} className={`spark-district is-${district.id}`} aria-labelledby={`spark-district-${district.id}`}><div className="spark-district-heading"><span className="spark-district-icon"><district.Icon aria-hidden="true" /></span><div><span className="spark-eyebrow">КВАРТ {String(districtIndex+1).padStart(2,"0")} · {district.caption}</span><h2 id={`spark-district-${district.id}`}>{district.name}</h2></div><span className="spark-district-order">Избери по свој редослед</span></div><div className="spark-station-grid">{sparkTopics.filter(item=>item.district===district.id).map(item=><button type="button" key={item.id} className={`spark-station-card${progress.completed.includes(item.id)?" is-complete":""}`} onClick={()=>open(item.id)}><span className="spark-card-top"><SparkIcon name={item.icon} /><small>{String(sparkTopics.findIndex(t=>t.id===item.id)+1).padStart(2,"0")}</small></span><strong>{item.name}</strong><span>{item.title}</span><span className="spark-card-footer"><small>Стр. {item.pages}</small>{progress.completed.includes(item.id)?<Check aria-label="Завршено" />:<ArrowRight aria-hidden="true" />}</span></button>)}</div></section>)}
          {progress.completed.length>0&&<section className="spark-journal"><div className="spark-journal-heading"><BookOpen aria-hidden="true" /><div><span className="spark-eyebrow">КНИГА НА ОТКРИТИЈА</span><h2>Твоите запишани правила</h2></div></div><div className="spark-journal-grid">{sparkTopics.filter(item=>progress.completed.includes(item.id)).map(item=><details key={item.id}><summary><SparkIcon name={item.icon} /><span>{item.name}</span><ChevronDown aria-hidden="true" /></summary><p>{item.fact}</p></details>)}</div></section>}
          <footer className="spark-source"><BookOpen aria-hidden="true" /><p>Електрицитет и магнетизам · Природни науки за IV одделение<br /><span>Компоненти, кола, енергија, безбедност и магнети · стр. 122–145</span></p></footer>
        </>:<>
          <div className="spark-mobile-picker"><label htmlFor="spark-topic-select">Избери станица</label><div><select id="spark-topic-select" value={active!} onChange={event=>open(event.target.value as SparkTopicId)}>{sparkTopics.map((item,i)=><option key={item.id} value={item.id}>{String(i+1).padStart(2,"0")} · {item.name}{progress.completed.includes(item.id)?" ✓":""}</option>)}</select><ChevronDown aria-hidden="true" /></div></div>
          <header className="spark-activity-heading"><span className="spark-eyebrow">{districts.find(d=>d.id===topic.district)!.name} <span>· СТР. {topic.pages}</span></span><h1 ref={heading} tabIndex={-1}>{topic.name}</h1><p>{topic.description}</p></header><div className="spark-mission"><SparkIcon name={topic.icon} /><div><strong>Твојата задача</strong><p>{topic.task}</p></div><span>{index+1} / 12</span></div>
          <section className="spark-workbench" aria-label={topic.title}><header className="spark-workbench-header"><span><i />СТАНИЦА {String(index+1).padStart(2,"0")}</span><button type="button" onClick={()=>{audio.stop();setAttempt(value=>value+1);}}><RotateCcw aria-hidden="true" />Почни одново</button></header><div className="spark-workbench-content"><SparkActivity key={`${active}-${attempt}`} topic={active!} onComplete={record} onBuzz={()=>audio.play({timbre:"speaker",frequency:480,amplitude:.5})} stopAudio={audio.stop} /></div></section>
          <section className={`spark-discovery${earned?" is-earned":""}`} aria-live="polite"><span>{earned?<Check aria-hidden="true" />:<BookOpen aria-hidden="true" />}</span><div><span className="spark-eyebrow">{earned?"ЗАПИШАНО ВО КНИГАТА":"ТВОЕТО ОТКРИТИЕ ТЕ ЧЕКА"}</span><h2>{earned?topic.fact:"Заврши го истражувањето и запиши го твојот заклучок."}</h2></div>{earned&&<button type="button" className="spark-primary" onClick={()=>open(sparkTopics[index+1]?.id||null)}>{index===11?"Отвори ја книгата":"Следна станица"}<ArrowRight aria-hidden="true" /></button>}</section>
          <p className="spark-model-note">Виртуелни модели за учење. Струјните кола во работилницата се со мали батерии. Не експериментирај со штекери или домашни електрични уреди.</p>
        </>}
        <p className="spark-save-note" role="status">{canSave?"Откритијата се зачувуваат на овој уред. Продолжи кога ќе посакаш.":"Зачувувањето не е достапно. Можеш да ги завршиш станиците во оваа сесија."}</p>
      </div>
    </div>
  </main>;
}
