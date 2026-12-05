import { useEffect, useId, useRef, useState } from 'react';
import { CircleHelp, Play, Square, Volume2 } from 'lucide-react';
import type { PlayroomProps } from './types';
import { usePlayState } from './usePlayState';
import './puppet-theatre.css';

type Choice = 0 | 1 | 2;
type Scene = { actor: Choice; place: Choice; action: Choice };
type Story = [Scene, Scene, Scene];

const ACTORS = ['Зајачето', 'Лисичето', 'Мечето'] as const;
const PLACES = ['во шумата', 'во дворот', 'во домот'] as const;
const ACTIONS = ['танцува', 'скока', 'игра со топка'] as const;
const DEFAULT_STORY: Story = [
  { actor: 0, place: 0, action: 0 },
  { actor: 1, place: 1, action: 1 },
  { actor: 2, place: 2, action: 2 },
];
const SCENE_DURATION = 5_500;

function isChoice(value: unknown): value is Choice {
  return value === 0 || value === 1 || value === 2;
}

function isStory(value: unknown): value is Story {
  return Array.isArray(value) && value.length === 3 && value.every((scene: unknown) => {
    if (!scene || typeof scene !== 'object') return false;
    const candidate = scene as Record<string, unknown>;
    return isChoice(candidate.actor) && isChoice(candidate.place) && isChoice(candidate.action);
  });
}

function sentence(scene: Scene) {
  return `${ACTORS[scene.actor]} ${ACTIONS[scene.action]} ${PLACES[scene.place]}.`;
}

function narrationKey(scene: Scene) {
  return `story-${scene.actor}-${scene.place}-${scene.action}`;
}

/** The same friendly puppet appears in the picker, little scene cards, and stage. */
function Puppet({ actor }: { actor: Choice }) {
  const fur = ['#f9efe5', '#e98b45', '#a97650'][actor];
  const dark = ['#d3bdaa', '#ae532d', '#735039'][actor];
  return (
    <svg viewBox="0 0 160 200" aria-hidden="true" focusable="false">
      <path d="M79 182v18" stroke="#ad814e" strokeWidth="10" />
      <ellipse cx="80" cy="186" rx="36" ry="7" fill="#503242" opacity=".13" />
      {actor === 0 && <g fill={fur} stroke={dark} strokeWidth="3"><ellipse cx="58" cy="37" rx="14" ry="32" transform="rotate(-12 58 37)" /><ellipse cx="102" cy="37" rx="14" ry="32" transform="rotate(12 102 37)" /><path d="M58 18v33m44-33v33" stroke="#eeb3b2" strokeWidth="9" strokeLinecap="round" /></g>}
      {actor === 1 && <g fill={fur} stroke={dark} strokeWidth="3"><path d="m35 72 1-52 40 35m9-2 40-33-1 53" /><path d="m43 51 2-19 17 21m35 0 18-21 1 20" fill="#f9d9bf" stroke="none" /></g>}
      {actor === 2 && <g fill={fur} stroke={dark} strokeWidth="3"><circle cx="38" cy="55" r="19" /><circle cx="122" cy="55" r="19" /><circle cx="38" cy="55" r="9" fill="#deb799" stroke="none" /><circle cx="122" cy="55" r="9" fill="#deb799" stroke="none" /></g>}
      <path d="M51 115c-14 5-29 17-33 30-2 8 10 13 15 6l16-17m62-19c14 5 29 17 33 30 2 8-10 13-15 6l-16-17" fill={fur} stroke={dark} strokeWidth="3" strokeLinecap="round" />
      <path d="M55 118h50l13 58H42z" fill={['#bc6988', '#519b9e', '#6c81b4'][actor]} stroke="#604354" strokeWidth="3" strokeLinejoin="round" />
      <path d="m60 174-7 11m47-11 7 11" stroke={dark} strokeWidth="12" strokeLinecap="round" />
      <path d="M29 83c0-31 23-43 51-43s51 12 51 43c0 29-23 47-51 47S29 112 29 83Z" fill={fur} stroke={dark} strokeWidth="3" />
      {actor === 1 && <path d="M32 88c13 0 29 10 48 29 19-19 35-29 48-29-6 23-25 39-48 39S38 111 32 88Z" fill="#fff0da" />}
      {actor === 2 && <ellipse cx="80" cy="100" rx="26" ry="21" fill="#e8c9a5" />}
      <g fill="#493440"><ellipse cx="59" cy="82" rx="4" ry="6" /><ellipse cx="101" cy="82" rx="4" ry="6" /><path d="M74 96q6-5 12 0-2 9-6 9t-6-9" /></g>
      <path d="M80 105v4m-11-1q11 12 22 0" fill="none" stroke="#493440" strokeWidth="2.5" strokeLinecap="round" />
      <g fill="#e59b9b" opacity=".55"><ellipse cx="44" cy="99" rx="9" ry="5" /><ellipse cx="116" cy="99" rx="9" ry="5" /></g>
      <path d="m68 125 12 8 12-8-1 17-11-6-11 6z" fill="#f8d877" />
      <circle cx="80" cy="155" r="4" fill="#fff1bf" />
    </svg>
  );
}

function Backdrop({ place }: { place: Choice }) {
  return (
    <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="600" height="340" fill={place === 2 ? '#f7dfc4' : '#cde9eb'} />
      {place !== 2 && <><circle cx="480" cy="62" r="30" fill="#f8d779" /><path d="M32 71c-10-28 33-39 45-18 20-26 52-6 45 14H32Zm296 34c-9-21 21-30 33-15 17-22 43-7 38 15h-71Z" fill="#fffaf0" /><path d="M0 260q110-72 240-17t360-14v111H0Z" fill="#afd09b" /></>}
      {place === 0 && <><g fill="#86684e"><path d="M68 92h21v208H68Zm425-25h22v229h-22Z" /></g><g fill="#6e9e75"><circle cx="76" cy="102" r="65" /><circle cx="31" cy="145" r="50" /><circle cx="123" cy="145" r="49" /><circle cx="505" cy="92" r="75" /><circle cx="552" cy="145" r="58" /><circle cx="457" cy="143" r="56" /></g><g fill="#e3f0b9"><circle cx="56" cy="97" r="8" /><circle cx="113" cy="142" r="7" /><circle cx="488" cy="67" r="9" /><circle cx="543" cy="121" r="7" /></g><path d="M197 340q0-65 90-83 79 17 83 83" fill="#dfc496" /><g fill="#f3e5b6"><ellipse cx="150" cy="298" rx="10" ry="5" /><ellipse cx="444" cy="302" rx="12" ry="6" /></g></>}
      {place === 1 && <><g stroke="#fff6df" strokeWidth="13" strokeLinecap="round"><path d="M28 202v74m39-74v74m39-74v74m39-74v74m310-74v74m39-74v74m39-74v74m39-74v74M16 224h143m284 0h143" /></g><path d="M204 258V117h183v141" fill="#f5c790" /><path d="m180 124 114-79 117 79Z" fill="#c77f68" /><rect x="272" y="179" width="44" height="79" rx="5" fill="#6e9ca5" /><rect x="225" y="146" width="35" height="38" rx="5" fill="#fef7cc" /><rect x="330" y="146" width="35" height="38" rx="5" fill="#fef7cc" /><g stroke="#739758" strokeWidth="3"><path d="M48 318v-23m493 23v-28m-40 33v-18" /></g><g fill="#d18ca6"><circle cx="48" cy="291" r="10" /><circle cx="541" cy="285" r="10" /><circle cx="501" cy="300" r="9" /></g></>}
      {place === 2 && <><path d="M0 260h600v80H0Z" fill="#d9b48e" /><path d="M0 263h600" stroke="#b78d6c" strokeWidth="6" /><rect x="54" y="49" width="120" height="125" rx="7" fill="#fff8e8" /><rect x="64" y="59" width="100" height="105" rx="3" fill="#afd6de" /><path d="M114 59v105m-50-53h100" stroke="#fff8e8" strokeWidth="7" /><path d="M48 43h133v20H48Z" fill="#d592a8" /><path d="M42 52h27v130H42m118-130h27v130h-27" fill="#e8a7b8" /><rect x="441" y="145" width="105" height="111" rx="6" fill="#ac7c63" /><path d="M451 181h85m-85 39h85" stroke="#f4d8a8" strokeWidth="7" /><path d="M456 152v26m15-26v26m16-26v26m26-26v26m13-26v26" stroke="#7597a3" strokeWidth="9" /><rect x="416" y="48" width="63" height="58" rx="5" fill="#bc8770" /><rect x="424" y="56" width="47" height="42" fill="#f5efcf" /><path d="m431 88 13-20 11 13 9-8" fill="none" stroke="#80a17b" strokeWidth="5" /><ellipse cx="298" cy="305" rx="135" ry="26" fill="#c38d9b" /></>}
    </svg>
  );
}

function ActionPicture({ action }: { action: Choice }) {
  return <svg viewBox="0 0 110 82" aria-hidden="true" focusable="false">
    {action === 0 && <><path d="m29 14 7 15m39-16-5 16M18 40l15 1m46-1h15" stroke="#bc6988" strokeWidth="5" strokeLinecap="round" /><path d="M80 6v18m0-18 13-3v17" stroke="#647b9e" strokeWidth="3" fill="none" /><ellipse cx="75" cy="25" rx="5" ry="4" fill="#647b9e" /><ellipse cx="89" cy="21" rx="5" ry="4" fill="#647b9e" /><circle cx="55" cy="30" r="13" fill="#f1cc9a" /><path d="m55 44-8 19 16-1m-11-8-19-8m20 7 20-12m-23 22-11 12m22-12 10 12" fill="none" stroke="#886784" strokeWidth="7" strokeLinecap="round" /></>}
    {action === 1 && <><path d="M25 73h61" stroke="#acba9a" strokeWidth="4" strokeLinecap="round" /><path d="m29 52 1-11m50 12-1-12M39 39l1-12m30 13-1-12" stroke="#d3ac6d" strokeWidth="3" strokeLinecap="round" /><circle cx="55" cy="16" r="12" fill="#f1cc9a" /><path d="M55 30v19m0-14L38 24m17 11 17-13M55 49 41 59m14-10 14 11" fill="none" stroke="#648c89" strokeWidth="7" strokeLinecap="round" /><path d="m29 61-5 4m60-4 5 4" stroke="#d3ac6d" strokeWidth="3" strokeLinecap="round" /></>}
    {action === 2 && <><circle cx="46" cy="20" r="12" fill="#f1cc9a" /><path d="m46 34 6 22m-3-14-17 6m17-6 19 5M52 56 36 72m16-16 15 14" fill="none" stroke="#9976a3" strokeWidth="7" strokeLinecap="round" /><circle cx="82" cy="61" r="17" fill="#eab35f" stroke="#b57a49" strokeWidth="2" /><path d="M65 61h34M82 44c-9 11-9 23 0 34m0-34c9 11 9 23 0 34" stroke="#fff0c3" strokeWidth="2" fill="none" /><path d="m89 29 8 5m-9 3 9 2" stroke="#d3ac6d" strokeWidth="3" strokeLinecap="round" /></>}
  </svg>;
}

export default function PuppetTheatre({ onInteract, narrate, playSound }: PlayroomProps) {
  const [story, setStory] = usePlayState<Story>('puppet-theatre', DEFAULT_STORY, isStory);
  const [activeScene, setActiveScene] = useState<Choice>(0);
  const [playing, setPlaying] = useState(false);
  const [curtainCall, setCurtainCall] = useState(false);
  const narration = useRef(narrate);
  narration.current = narrate;
  const storyRef = useRef(story);
  storyRef.current = story;
  const titleId = useId();
  const scene = story[activeScene];

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      if (activeScene === 2) {
        setPlaying(false);
        setCurtainCall(true);
      } else {
        const nextScene = (activeScene + 1) as Choice;
        narration.current(narrationKey(storyRef.current[nextScene]));
        setActiveScene(nextScene);
      }
    }, SCENE_DURATION);
    return () => window.clearTimeout(timeout);
  }, [playing, activeScene]);

  function interact() {
    onInteract();
    setCurtainCall(false);
  }

  function chooseScene(index: Choice) {
    interact();
    setPlaying(false);
    setActiveScene(index);
    playSound();
  }

  function choose(part: keyof Scene, value: Choice) {
    interact();
    setPlaying(false);
    const next = { ...scene, [part]: value };
    setStory(previous => previous.map((item, index) => index === activeScene ? next : item) as Story);
    playSound();
    narrate(narrationKey(next));
  }

  function togglePlay() {
    interact();
    if (playing) {
      setPlaying(false);
      return;
    }
    // The first recording starts inside the tap gesture for mobile browser audio.
    narrate(narrationKey(story[0]));
    setActiveScene(0);
    setPlaying(true);
  }

  return (
    <section className="puppet-theatre" aria-labelledby={titleId}>
      <div className="pt-heading">
        <div><p className="pt-eyebrow">ТИ СИ РЕЖИСЕР!</p><h2 id={titleId}>Моето театарче</h2></div>
        <button type="button" className="pt-help" aria-label="Слушни како се игра" onClick={() => { interact(); narrate('theatre-help'); }}><CircleHelp aria-hidden="true" /></button>
      </div>

      <div className={`pt-theatre${playing ? ' is-playing' : ''}${curtainCall ? ' is-finished' : ''}`}>
        <div className="pt-marquee" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
        <div className="pt-stage" role="img" aria-label={sentence(scene)}>
          <div className="pt-backdrop"><Backdrop place={scene.place} /></div>
          <div className="pt-curtain pt-curtain-left" /><div className="pt-curtain pt-curtain-right" />
          <div className="pt-puppet" data-action={scene.action} key={`${activeScene}-${scene.actor}-${scene.action}`}><Puppet actor={scene.actor} /></div>
          {scene.action === 2 && <div className="pt-ball" aria-hidden="true"><span /></div>}
          {scene.action === 0 && <div className="pt-music" aria-hidden="true"><span>♪</span><span>♫</span></div>}
          {curtainCall && <div className="pt-applause" aria-hidden="true">👏 <span>Браво, режисеру!</span> 👏</div>}
          <div className="pt-stage-floor" />
        </div>
        <div className="pt-stage-caption">
          <p aria-live="polite">{sentence(scene)}</p>
          <button type="button" aria-label="Слушни ја сцената" onClick={() => { interact(); narrate(narrationKey(scene)); }}><Volume2 aria-hidden="true" /></button>
        </div>
      </div>

      <div className="pt-storyboard" aria-label="Твоите три сцени">
        {story.map((item, index) => <button type="button" className="pt-scene-card" key={index} aria-label={`Сцена ${index + 1}: ${sentence(item)}`} aria-pressed={activeScene === index} onClick={() => chooseScene(index as Choice)}>
          <span className="pt-scene-number">{index + 1}</span>
          <span className="pt-scene-preview"><Backdrop place={item.place} /><span><Puppet actor={item.actor} /></span><i><ActionPicture action={item.action} /></i></span>
          <span className="pt-scene-label">Сцена {index + 1}</span>
        </button>)}
        <button type="button" className="pt-play" aria-label={playing ? 'Запри ја претставата' : 'Пушти ја претставата'} aria-pressed={playing} onClick={togglePlay}>{playing ? <Square aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}<span>{playing ? 'Запри' : 'Пушти'}</span></button>
      </div>

      <p className="pt-edit-hint">Допри слика. Измисли приказна!</p>
      <div className="pt-pickers">
        <fieldset className="pt-picker"><legend>Кој?</legend><div>{ACTORS.map((name, index) => <button type="button" key={name} aria-label={name} aria-pressed={scene.actor === index} onClick={() => choose('actor', index as Choice)}><span className="pt-actor-option"><Puppet actor={index as Choice} /></span><span>{name}</span></button>)}</div></fieldset>
        <fieldset className="pt-picker"><legend>Каде?</legend><div>{PLACES.map((name, index) => <button type="button" key={name} aria-label={name} aria-pressed={scene.place === index} onClick={() => choose('place', index as Choice)}><span className="pt-place-option"><Backdrop place={index as Choice} /></span><span>{['Шума', 'Двор', 'Дом'][index]}</span></button>)}</div></fieldset>
        <fieldset className="pt-picker"><legend>Што прави?</legend><div>{ACTIONS.map((name, index) => <button type="button" key={name} aria-label={name} aria-pressed={scene.action === index} onClick={() => choose('action', index as Choice)}><span className="pt-action-option"><ActionPicture action={index as Choice} /></span><span>{['Танцува', 'Скока', 'Со топка'][index]}</span></button>)}</div></fieldset>
      </div>
    </section>
  );
}
