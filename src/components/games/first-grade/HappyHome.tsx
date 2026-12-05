import { useState } from 'react';
import { Moon, RotateCcw, Sparkles, Sun, Volume2 } from 'lucide-react';
import type { PlayroomProps } from './types';
import { usePlayState } from './usePlayState';
import './happy-home.css';

interface HomeState {
  toys: boolean[];
  plates: number;
  watered: boolean;
  wash: number;
  night: boolean;
}
const freshHome = (): HomeState => ({ toys: [false, false, false], plates: 0, watered: false, wash: 0, night: false });
function isHome(value: unknown): value is HomeState {
  if (!value || typeof value !== 'object') return false;
  const state = value as HomeState;
  return Array.isArray(state.toys) && state.toys.length === 3 && state.toys.every(toy => typeof toy === 'boolean')
    && Number.isInteger(state.plates) && state.plates >= 0 && state.plates <= 3
    && typeof state.watered === 'boolean' && Number.isInteger(state.wash) && state.wash >= 0 && state.wash <= 4
    && typeof state.night === 'boolean';
}

function Toy({ kind }: { kind: number }) {
  return <svg className="home-toy-art" viewBox="0 0 90 90" aria-hidden="true" focusable="false">
    {kind === 0 ? <><circle cx="45" cy="46" r="31" fill="#ee8c70" stroke="#884b58" strokeWidth="3" /><path d="M17 34q40-2 49 39M19 64q23-25 56-23" fill="none" stroke="#fff0ca" strokeWidth="9" /></>
      : kind === 1 ? <><path d="m45 12 30 17v34L45 81 15 63V29Z" fill="#73a8cb" stroke="#426b8c" strokeWidth="3" strokeLinejoin="round" /><path d="m16 29 29 18 29-18M45 47v33" fill="none" stroke="#d6f2ff" strokeWidth="3" /><path d="m46 20 19 11-19 11-19-11Z" fill="#f5d383" /><circle cx="30" cy="53" r="5" fill="#eaf7ff" /><circle cx="61" cy="53" r="5" fill="#eaf7ff" /></>
        : <><circle cx="25" cy="24" r="12" fill="#bb855a" /><circle cx="65" cy="24" r="12" fill="#bb855a" /><ellipse cx="45" cy="61" rx="24" ry="24" fill="#c99268" /><circle cx="45" cy="33" r="25" fill="#dba879" /><ellipse cx="45" cy="42" rx="12" ry="10" fill="#f1d0a4" /><g fill="#624753"><circle cx="35" cy="31" r="3" /><circle cx="55" cy="31" r="3" /><ellipse cx="45" cy="39" rx="4" ry="3" /></g><path d="M45 42v4m-6 0q6 7 12 0" fill="none" stroke="#624753" strokeWidth="2" /><path d="m26 59-10 7m48-7 10 7M32 77l-8 6m34-6 8 6" stroke="#bb855a" strokeWidth="12" strokeLinecap="round" /></>}
  </svg>;
}

function Plant({ watered }: { watered: boolean }) {
  return <svg viewBox="0 0 160 180" aria-hidden="true" focusable="false">
    <ellipse cx="80" cy="166" rx="45" ry="7" fill="#775149" opacity=".12" />
    <path d={watered ? 'M80 124V50' : 'M80 124V72Q87 52 102 58'} stroke={watered ? '#4b9c78' : '#a39865'} strokeWidth="7" fill="none" strokeLinecap="round" />
    <g fill={watered ? '#7ac59a' : '#b9b580'} stroke={watered ? '#4b9c78' : '#9b9663'} strokeWidth="2.5">
      <path d={watered ? 'M80 94C44 94 34 68 40 65 66 63 79 80 80 94Z' : 'M80 98C51 94 37 110 40 114 61 121 78 111 80 98Z'} />
      <path d={watered ? 'M80 80C112 81 128 54 123 50 99 48 80 62 80 80Z' : 'M82 81C110 83 121 103 117 107 92 109 81 96 82 81Z'} />
    </g>
    {watered && <g transform="translate(80 42)"><g fill="#f4b3b8"><ellipse cy="-14" rx="11" ry="17" /><ellipse cy="14" rx="11" ry="17" /><ellipse cx="-14" rx="17" ry="11" /><ellipse cx="14" rx="17" ry="11" /></g><circle r="10" fill="#f8d978" /></g>}
    <path d="M43 122h74l-12 39H55Z" fill="#e9a47f" stroke="#a66361" strokeWidth="3" /><rect x="38" y="115" width="84" height="14" rx="5" fill="#f1b895" stroke="#a66361" strokeWidth="3" /><path d="M58 137h44m-38 10h32" stroke="#f7d0a4" strokeWidth="4" strokeLinecap="round" />
  </svg>;
}

function Cat({ night, happy }: { night: boolean; happy: boolean }) {
  return <svg viewBox="0 0 150 110" aria-hidden="true" focusable="false">
    <ellipse cx="77" cy="100" rx="60" ry="7" fill="#7e5860" opacity=".13" />
    <path d="M110 85q35 6 28-16-4-12-13-6" fill="none" stroke="#d99b6c" strokeWidth="13" strokeLinecap="round" />
    <ellipse cx="78" cy="78" rx="40" ry="22" fill="#e5af81" />
    <path d="m28 50 1-31 24 13 23-13 4 31" fill="#e5af81" stroke="#b98169" strokeWidth="2" /><ellipse cx="54" cy="56" rx="34" ry="27" fill="#e5af81" />
    <path d="m35 31 1 12 10-6m16 0 10 6-1-12" fill="#eeb2a7" />
    {night || happy ? <path d="m36 54q7-7 14 0m10 0q7-7 14 0" fill="none" stroke="#705059" strokeWidth="2.5" strokeLinecap="round" /> : <g fill="#705059"><ellipse cx="43" cy="54" rx="3" ry="4" /><ellipse cx="66" cy="54" rx="3" ry="4" /></g>}
    <path d="m51 63 7 0-3 4Z" fill="#bd7279" /><path d="M55 67v4m-7 0q7 7 14 0m-24-9-16-3m16 9-16 2m53-8 16-3m-16 9 16 2" fill="none" stroke="#9a6969" strokeWidth="1.5" strokeLinecap="round" />
    {night && <text x="104" y="30" fontSize="23" fill="#7781b5" fontFamily="sans-serif">z Z</text>}
  </svg>;
}

const washLabels = ['Намокри ги рацете', 'Насапуни ги рацете со затворена чешма', 'Исплакни ги рацете', 'Избриши ги рацете со крпа', 'Измиј ги рацете повторно'];
const washCopy = ['Вода', 'Сапун · водата е затворена', 'Исплакни', 'Крпа · водата е затворена', 'Чисти раце!'];

export default function HappyHome({ onInteract, narrate, playSound }: PlayroomProps) {
  const [home, setHome] = usePlayState<HomeState>('happy-home', freshHome(), isHome);
  const [sparkle, setSparkle] = useState(0);
  const [activity, setActivity] = useState('');
  const tidyCount = home.toys.filter(Boolean).length;
  const interact = (key: string, message: string) => {
    onInteract(); playSound(); narrate(key); setActivity(message); setSparkle(value => value + 1);
  };
  const tidyToy = (index: number) => {
    setHome(state => ({ ...state, toys: state.toys.map((stored, i) => i === index ? true : stored) }));
    interact('home-tidy', 'Играчката е во кошничката. Помагаме заедно!');
  };
  const newDay = () => {
    setHome(freshHome()); interact('home-help', 'Добро утро! Ајде пак да си помогнеме.');
  };
  const toggleDay = () => {
    if (home.night) newDay();
    else {
      setHome(state => ({ ...state, night: true }));
      interact('home-night', 'Добра ноќ! Мачето се одмора.');
    }
  };

  return <section className={`happy-home${home.night ? ' home-at-night' : ''}`} aria-label="Мојот весел дом">
    <div className="home-day-bar">
      <p><span aria-hidden="true">♡</span> Си помагаме заедно</p>
      <div>
        <button type="button" onClick={() => { onInteract(); narrate('home-help'); }} aria-label="Слушни како се игра"><Volume2 aria-hidden="true" /></button>
        <button type="button" onClick={toggleDay} aria-label={home.night ? 'Добро утро, нов ден' : 'Добра ноќ'} aria-pressed={home.night}>{home.night ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}</button>
        <button type="button" onClick={newDay} aria-label="Нов ден во домот"><RotateCcw aria-hidden="true" /></button>
      </div>
    </div>
    <div className="home-roof" aria-hidden="true"><span>♡</span></div>
    <div className="home-dollhouse">
      <section className="home-room home-playroom" aria-label="Соба со играчки">
        <span className="home-room-label">Собери</span>
        <div className="home-window" aria-hidden="true"><i>{home.night ? '☾' : '☀'}</i></div>
        <div className="home-toy-rug" aria-hidden="true" />
        {home.toys.map((stored, index) => !stored && <button type="button" key={index} className={`home-toy home-toy-${index}`} onClick={() => tidyToy(index)} aria-label={`Прибери ${['топка', 'коцка', 'мече'][index]} во кошничката`}><Toy kind={index} /></button>)}
        <button type="button" className="home-basket" aria-label={tidyCount ? 'Извади ги играчките од кошничката за повторно играње' : 'Празна кошничка за играчки'} onClick={() => {
          if (!tidyCount) { onInteract(); narrate('home-tidy'); return; }
          setHome(state => ({ ...state, toys: [false, false, false] })); interact('home-tidy', 'Играчките се спремни за нова игра.');
        }}>
          <svg viewBox="0 0 160 120" aria-hidden="true"><path d="M36 46C37 0 123 0 124 46" fill="none" stroke="#b78962" strokeWidth="9" />{home.toys.map((stored, index) => stored && <g key={index} transform={`translate(${20 + index * 35} 6) scale(.6)`}><Toy kind={index} /></g>)}<path d="M17 46h126l-14 62H31Z" fill="#d7aa76" stroke="#ab7859" strokeWidth="3" /><path d="M27 64h106M31 80h98M36 97h88M48 49l5 56m26-56v56m32-56-5 56" stroke="#bb8a60" strokeWidth="3" /><path d="M21 47h118" stroke="#efcb96" strokeWidth="9" strokeLinecap="round" /></svg>
        </button>
        {tidyCount === 3 && <span className="home-room-heart" aria-hidden="true">♡</span>}
      </section>

      <section className="home-room home-dining-room" aria-label="Трпезарија">
        <span className="home-room-label">Намести</span>
        <button type="button" className="home-dish-shelf" aria-label={home.plates < 3 ? 'Стави чинија на масата' : 'Прибери ги чиниите на полицата'} onClick={() => {
          setHome(state => ({ ...state, plates: state.plates < 3 ? state.plates + 1 : 0 })); interact('home-table', home.plates < 3 ? 'Уште една чинија за заедничката маса.' : 'Чиниите се на полицата.');
        }}>
          <svg viewBox="0 0 130 120" aria-hidden="true"><path d="M8 109V13h114v96" fill="#f6dcad" stroke="#c59a78" strokeWidth="4" /><path d="M10 62h110M10 108h110" stroke="#b68465" strokeWidth="7" />{[37, 65, 94].map((x, i) => <g key={x} opacity={i < 3 - home.plates ? 1 : .2}><circle cx={x} cy="40" r="16" fill="#fff8e9" stroke="#8cb7bc" strokeWidth="3" /><circle cx={x} cy="40" r="10" fill="none" stroke="#b9d8d7" strokeWidth="2" /></g>)}<path d="M32 80h20v17H32Z" fill="#c58ba1" /><path d="M52 84c16-3 16 13 0 10" fill="none" stroke="#c58ba1" strokeWidth="4" /><path d="M80 79h23l-4 18H84Z" fill="#8fbaba" /></svg>
          <span aria-hidden="true">↓</span>
        </button>
        <div className="home-table" aria-label={`${home.plates} чинии на масата`}>
          <svg viewBox="0 0 260 150" aria-hidden="true"><path d="M35 77v64m190-64v64" stroke="#bd8d73" strokeWidth="12" strokeLinecap="round" /><ellipse cx="130" cy="75" rx="120" ry="43" fill="#e0b589" stroke="#b78b71" strokeWidth="3" /><path d="M24 84q106 58 212 0" fill="none" stroke="#f3d0a4" strokeWidth="4" />{Array.from({ length: home.plates }, (_, i) => <g key={i} transform={`translate(${55 + i * 75} ${i === 1 ? 56 : 79})`}><ellipse rx="28" ry="15" fill="#fff8ea" stroke="#7fa8ad" strokeWidth="2.5" /><ellipse rx="19" ry="9" fill="none" stroke="#c8dfd9" strokeWidth="2" /><path d="M-35-10v18m-4-18v5m8-5v5M35-10v18" stroke="#96a6ac" strokeWidth="2" strokeLinecap="round" /></g>)}</svg>
        </div>
      </section>

      <section className="home-room home-garden-room" aria-label="Катче со растение">
        <span className="home-room-label">Полеј</span>
        <div className={`home-plant${home.watered ? ' plant-is-happy' : ''}`} role="img" aria-label={home.watered ? 'Полеано растение со исправени листови и цвет' : 'Растение со спуштени листови'}><Plant watered={home.watered} /></div>
        <button type="button" className="home-watering-can" aria-label="Полеј го растението со малку вода" onClick={() => { setHome(state => ({ ...state, watered: true })); interact('home-water', 'Малку вода. Растението има свежи листови!'); }}>
          <svg viewBox="0 0 135 120" aria-hidden="true"><path d="M36 36C14 5 87 5 72 37" fill="none" stroke="#669ca4" strokeWidth="8" /><path d="M27 37h58v58H27Z" fill="#8bc0c2" stroke="#5a909e" strokeWidth="3" /><path d="m82 61 30-21 11 14-39 32" fill="#8bc0c2" stroke="#5a909e" strokeWidth="3" /><path d="m109 36 17 23" stroke="#5a909e" strokeWidth="9" strokeLinecap="round" /><path d="M37 51v31" stroke="#b8ded4" strokeWidth="7" strokeLinecap="round" /><g fill="#65b6d1"><path d="M113 75q-10 15 0 15t0-15" /><path d="M128 68q-8 13 0 13t0-13" /></g></svg>
        </button>
        <div className="home-cat" role="img" aria-label={home.night ? 'Мачето спие' : 'Мачето ни прави друштво'}><Cat night={home.night} happy={!!sparkle} /></div>
      </section>

      <section className={`home-room home-bathroom wash-step-${home.wash}`} aria-label="Катче за миење раце">
        <span className="home-room-label">Измиј</span>
        <div className="home-sink-picture" aria-hidden="true">
          <svg viewBox="0 0 240 190"><path d="M28 141h184l-23 39H51Z" fill="#f0faf7" stroke="#86aaa9" strokeWidth="3" /><ellipse cx="120" cy="142" rx="92" ry="20" fill="#d5e9e6" stroke="#86aaa9" strokeWidth="3" /><path d="M116 84V35q0-20 22-20h25v13h-23q-9 0-9 10v46" fill="#adc6cb" stroke="#829fa8" strokeWidth="3" /><path d="M110 84h28" stroke="#829fa8" strokeWidth="8" strokeLinecap="round" /><path d="M153 23v-13m-12 0h24" stroke="#829fa8" strokeWidth="5" strokeLinecap="round" />
            {(home.wash === 1 || home.wash === 3) && <g className="home-running-water" stroke="#73bed8" strokeWidth="5" strokeLinecap="round"><path d="M121 91v37m9-37v41" /></g>}
            <g transform="translate(120 119)" fill={home.wash === 4 ? '#edb492' : '#dca17f'} stroke="#a67566" strokeWidth="2.5" strokeLinejoin="round"><path d="m-9 15-25-9-19-30q-4-8 2-10 5-2 10 7l8 12-7-24q-2-8 4-9 6-1 8 7l7 23-2-25q0-8 6-8t6 8l2 26 3-19q1-7 7-5 5 2 3 9L3 7Z" /><path d="m9 15 25-9 19-30q4-8-2-10-5-2-10 7l-8 12 7-24q2-8-4-9-6-1-8 7l-7 23 2-25q0-8-6-8t-6 8L9-7 6-26q-1-7-7-5-5 2-3 9L-3 7Z" /></g>
            {home.wash === 0 && <g fill="#ad8568"><circle cx="87" cy="117" r="4" /><circle cx="102" cy="108" r="3" /><circle cx="146" cy="113" r="4" /></g>}
            {home.wash === 2 && <g fill="#f8ffff" stroke="#a3d3df" strokeWidth="1.5"><circle cx="86" cy="111" r="12" /><circle cx="106" cy="122" r="15" /><circle cx="132" cy="113" r="13" /><circle cx="152" cy="122" r="12" /><circle cx="119" cy="95" r="9" /><circle cx="151" cy="93" r="7" /></g>}
            {home.wash === 4 && <g fill="#e9b956"><path d="m64 76 3-9 3 9 9 3-9 3-3 9-3-9-9-3Z" /><path d="m168 75 3-9 3 9 9 3-9 3-3 9-3-9-9-3Z" /></g>}
            <rect x="21" y="81" width="24" height="40" rx="5" fill="#ddabc6" /><path d="M27 80V70h14m-7 0h12" stroke="#996d8f" strokeWidth="4" strokeLinecap="round" /><path d="M188 50h33v66h-33Z" fill="#f0ca86" stroke="#d0a45f" strokeWidth="2" /><path d="M192 100h25m-25 7h25" stroke="#d0a45f" strokeWidth="2" /></svg>
        </div>
        <button type="button" className="home-wash-button" onClick={() => {
          setHome(state => ({ ...state, wash: (state.wash + 1) % 5 })); interact('home-wash', home.wash === 0 ? 'Ги мокриме рацете.' : home.wash === 1 ? 'Сапун! Ја затвораме чешмата и ги триеме рацете.' : home.wash === 2 ? 'Го плакнеме сапунот.' : home.wash === 3 ? 'Ја затвораме чешмата. Ги бришеме рацете со крпа.' : 'Ајде повторно да измиеме раце.');
        }} aria-label={washLabels[home.wash]}>
          <span aria-hidden="true">{['💧', '🧼', '💧', '▤', '↻'][home.wash]}</span><span>{washCopy[home.wash]}</span>
        </button>
        <div className="home-wash-sequence" aria-label={`Миење раце: ${home.wash} од 4 чекори`}>{['💧', '🧼', '💧', '▤'].map((icon, i) => <span key={i} className={i < home.wash ? 'is-washed' : ''} aria-hidden="true">{icon}</span>)}</div>
      </section>
    </div>
    <div className="home-foundation" aria-hidden="true" />
    <p className="home-status" role="status" aria-live="polite">{activity || 'Допри играчка, чинија, лејка или сапун.'}</p>
    <span className="home-sparkle" key={sparkle} aria-hidden="true">{sparkle > 0 && <><Sparkles /><span>♡</span><Sparkles /></>}</span>
  </section>;
}
