import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, BookOpen, Check, Compass, Flag, Info, LandPlot, Map, MapPin, Mountain, Search, Waves, X } from "lucide-react";
import { MACEDONIA_PATH, MACEDONIA_PROGRESS_KEY, mapChallenges, mapFeatures, mapSources, readMacedoniaProgress, type MapCategory } from "@/data/macedoniaGeography";
import MacedoniaMapCanvas from "@/components/games/macedonia-map/MacedoniaMapCanvas";
import ShareButtons from "@/components/ShareButtons";
import "@/components/games/macedonia-map/macedonia-map.css";

const categories=[{id:"all",name:"Сè",icon:Map},{id:"mountain",name:"Планини",icon:Mountain},{id:"river",name:"Реки",icon:Waves},{id:"city",name:"Градови",icon:MapPin},{id:"basin",name:"Котлини",icon:LandPlot}] as const;
const kindNames={city:"Град",river:"Река",mountain:"Планина",basin:"Котлина"};
function Modal({title,label,children,trigger}:{title:string;label:string;children:React.ReactNode;trigger:React.ReactNode}) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className="mk-button" aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="mk-overlay"/><Dialog.Content className="mk-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="mk-icon-button" aria-label="Затвори"><X aria-hidden="true"/></Dialog.Close></header><div className="mk-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export default function MacedoniaMap() {
  const [category,setCategory]=useState<MapCategory>("all"),[selected,setSelected]=useState<string|null>(null),[labels,setLabels]=useState(true);
  const [mode,setMode]=useState<"explore"|"find">("explore"),[targetIndex,setTargetIndex]=useState(0),[hint,setHint]=useState(false),[attempt,setAttempt]=useState<string|null>(null);
  const [searchOpen,setSearchOpen]=useState(false),[search,setSearch]=useState("");
  const [progress,setProgress]=useState(readMacedoniaProgress),[canSave,setCanSave]=useState(true);
  const note=useRef<HTMLElement>(null),mission=useRef<HTMLElement>(null);
  const [safeInsetBottom,setSafeInsetBottom]=useState(0);
  const feature=mapFeatures.find(item=>item.id===selected),target=mapChallenges[targetIndex%mapChallenges.length],correct=attempt===target.target;
  const visibleFeatures=mapFeatures.filter(item=>(category==="all"||item.kind===category)&&item.name.toLocaleLowerCase("mk").includes(search.toLocaleLowerCase("mk")));
  useEffect(()=>{document.body.classList.add("macedonia-map-active");return()=>document.body.classList.remove("macedonia-map-active");},[]);
  useEffect(()=>{try{localStorage.setItem(MACEDONIA_PROGRESS_KEY,JSON.stringify(progress));setCanSave(true);}catch{setCanSave(false);}},[progress]);
  useEffect(()=>{
    const panel=mode==="find"?mission.current:note.current;
    const measure=()=>setSafeInsetBottom(window.innerWidth<=650&&panel?panel.getBoundingClientRect().height+16:0);
    measure();window.addEventListener("resize",measure);
    const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):null;
    if(panel)observer?.observe(panel);
    return()=>{window.removeEventListener("resize",measure);observer?.disconnect();};
  },[mode,selected,hint,attempt]);
  const choose=(id:string)=>{
    const found=mapFeatures.find(item=>item.id===id);if(!found)return;
    setSelected(id);
    if(mode==="find")setAttempt(id);
    setProgress(old=>({visited:[...new Set([...old.visited,id])],found:mode==="find"&&id===target.target?[...new Set([...old.found,id])]:old.found}));
  };
  const changeCategory=(id:MapCategory)=>{setCategory(id);if(feature&&id!=="all"&&feature.kind!==id)setSelected(null);};
  const nextTarget=()=>{
    const next=(targetIndex+1)%mapChallenges.length;setTargetIndex(next);setHint(false);setAttempt(null);setSelected(null);
    const nextFeature=mapFeatures.find(item=>item.id===mapChallenges[next].target);if(nextFeature)setCategory(nextFeature.kind);
  };
  const changeMode=(next:"explore"|"find")=>{setMode(next);setAttempt(null);setHint(false);if(next==="find"){setSelected(null);const item=mapFeatures.find(f=>f.id===target.target);if(item)setCategory(item.kind);}};
  return <main className="mk-game" data-mode={mode}>
    <h1 className="mk-sr">Географска карта на Македонија</h1>
    <section className="mk-map-area" aria-label="Интерактивна географска карта на Македонија">

      <div className="mk-floating-layers"><fieldset className="mk-layers"><legend className="mk-sr">Што прикажува картата?</legend>{categories.map(item=><label className="mk-layer" data-selected={category===item.id} key={item.id}><input type="radio" name="mk-layer" value={item.id} checked={category===item.id} onChange={()=>changeCategory(item.id)}/><item.icon aria-hidden="true"/><span>{item.name}</span></label>)}</fieldset></div>
      <div className="mk-map-tools" role="group" aria-label="Алатки за картата">
        <Link to="/games/" className="mk-icon-button" aria-label="Сите игри" title="Сите игри"><ArrowLeft aria-hidden="true"/></Link>
        <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}><Dialog.Trigger asChild><button type="button" className="mk-icon-button" aria-label="Пребарај места" title="Пребарај места"><Search aria-hidden="true"/></button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="mk-overlay"/><Dialog.Content className="mk-dialog" aria-describedby={undefined}><header><Dialog.Title>Пронајди место</Dialog.Title><Dialog.Close className="mk-icon-button" aria-label="Затвори"><X aria-hidden="true"/></Dialog.Close></header><div className="mk-dialog-content"><label className="mk-search-field">Пребарај место<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Внеси име…"/></label><label className="mk-place-select"><span>Избери место</span><select aria-label="Избери место" value={selected||""} onChange={event=>{choose(event.target.value);setSearchOpen(false);setSearch("");}}><option value="">Избери место…</option>{visibleFeatures.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>{!visibleFeatures.length&&<p role="status">Нема места со тоа име во избраниот слој.</p>}</div></Dialog.Content></Dialog.Portal></Dialog.Root>
        <button type="button" className="mk-icon-button" aria-label={mode==="find"?"Истражувај":"Пронајди"} title={mode==="find"?"Истражувај":"Пронајди"} aria-pressed={mode==="find"} onClick={()=>changeMode(mode==="find"?"explore":"find")}><Flag aria-hidden="true"/></button>
        <button type="button" className="mk-icon-button" aria-label="Прикажи имиња" title="Имиња на картата" aria-pressed={labels&&mode==="explore"} disabled={mode==="find"} onClick={()=>setLabels(old=>!old)}><BookOpen aria-hidden="true"/></button>
        <Modal title="Карта за мали истражувачи" label="За картата и изворите" trigger={<Info aria-hidden="true"/>}><p>Допри име или обележје на град, планина, река или котлина. Користи ги слоевите за да разгледаш една група, или избери место од списокот.</p><p>Зголеми со +, тркалцето на глувчето или два прста. Помести ја картата со влечење. На тастатура користи ги стрелките, +, − и 0 за враќање на целата карта.</p><p>Реките се прикажани со генерализирани линии, а планините со ориентациски точки кај именуван врв. Релјефот е стилизиран: симболот и сенките не се мерење на целата површина на планината. Градовите се означени со приближни средишта. Котлините имаат симбол во приближна внатрешна точка, кој не ја означува нивната граница. Ова е училишна карта.</p><p>Во „Пронајди“ имињата се сокриени, а ти избираш на картата. Можеш веднаш да се вратиш во истражување. Откритијата не заклучуваат места.</p><h3>Мојот пат</h3><p>{progress.visited.length} од {mapFeatures.length} разгледани места · {progress.found.length} пронајдени цели.</p><p>{canSave?"Напредокот се чува само на овој уред.":"Зачувувањето не е достапно. Целата карта останува достапна."}</p><h3>Извори и податоци</h3><div className="mk-source-links">{mapSources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.name}</a>)}<a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth · контури и езера, јавен домен</a></div><ShareButtons path={MACEDONIA_PATH} label="Сподели ја картата" text="Истражи ги планините, реките, градовите и котлините во Македонија на EDU.IDA!"/></Modal>
      </div>
      <MacedoniaMapCanvas category={category} selected={selected} labels={labels&&mode==="explore"} hideNames={mode==="find"} onSelect={choose} safeInsetBottom={safeInsetBottom}/>
      {mode==="find"&&<aside ref={mission} className="mk-mission" aria-label="Цел на патувањето"><div><Flag aria-hidden="true"/><strong>{target.prompt}</strong></div><p role="status">{correct?"Точно! Го пронајде местото на картата.":hint?target.hint:attempt?"Погледни ја положбата и пробај повторно.":"Допри го бараното место на картата."}</p><div className="mk-mission-actions"><button type="button" className="mk-button" onClick={()=>setHint(old=>!old)} aria-pressed={hint}><Compass aria-hidden="true"/>Насока</button><button type="button" className="mk-button mk-primary" onClick={nextTarget}>{correct?<Check aria-hidden="true"/>:<ArrowRight aria-hidden="true"/>}Нова цел</button></div></aside>}
      {feature&&<aside ref={note} className="mk-field-note" aria-label="За избраното место" data-open="true"><div className="mk-note-heading"><div><small>{kindNames[feature.kind]} · {feature.region}</small><h2>{feature.name}</h2></div><button type="button" className="mk-icon-button" aria-label="Затвори го местото" onClick={()=>setSelected(null)}><X aria-hidden="true"/></button></div><p role="status">{feature.description}</p><Modal title={feature.name} label="Дознај повеќе" trigger={<><Info aria-hidden="true"/><span>Дознај повеќе</span></>}><p>{feature.description}</p>{feature.peak&&<p>Врв за ориентација: <strong>{feature.peak}</strong>{feature.elevation?`, приближно ${feature.elevation.toLocaleString("mk")} m надморска височина.`:"."}</p>}<p>{kindNames[feature.kind]} · {feature.region}. Север е горе на картата.</p>{feature.related.length>0&&<><h3>Погледни и поврзи</h3><div className="mk-related">{feature.related.map(id=>{const related=mapFeatures.find(item=>item.id===id);return related?<Dialog.Close asChild key={id}><button type="button" className="mk-button" onClick={()=>{setCategory("all");choose(id);}}>{related.name}<ArrowRight aria-hidden="true"/></button></Dialog.Close>:null;})}</div></>}</Modal></aside>}
    </section>
  </main>;
}
