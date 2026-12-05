import { useEffect, useRef, useState } from "react";
import { usePlayState } from "./usePlayState";
import type { PlayroomProps } from "./types";
import "./counting-train.css";

type TrainCreation = { wagons: number; passengers: boolean[] };
type CountChange = { before: number; difference: number; after: number };

const INITIAL_TRAIN: TrainCreation = {
  wagons: 3,
  passengers: [true, true, false, false, false, false, false, false, false, false],
};
const WAGON_COLORS = ["#f6bd48", "#75c9b2", "#c7a1e9", "#f39689", "#8ac5f2"];

function isTrainCreation(value: unknown): value is TrainCreation {
  if (typeof value !== "object" || value === null) return false;
  const creation = value as Partial<TrainCreation>;
  return Number.isInteger(creation.wagons) && creation.wagons! >= 1 && creation.wagons! <= 10
    && Array.isArray(creation.passengers) && creation.passengers.length === 10
    && creation.passengers.every((passenger) => typeof passenger === "boolean");
}

function passengerCount(creation: TrainCreation) {
  return creation.passengers.slice(0, creation.wagons).filter(Boolean).length;
}

function Animal({ kind }: { kind: number }) {
  const variant = kind % 4;
  const fur = ["#e8a063", "#f9dfae", "#b9b1e0", "#c8926e"][variant];
  return (
    <g>
      {variant === 0 && <><path d="M31 43 29 17 45 31M67 32 83 17 81 44" fill={fur} stroke="#694f48" strokeWidth="2.5" strokeLinejoin="round" /><path d="m34 29 1 10 6-6m32 0 6 6 1-10" fill="#f5c3ba" /></>}
      {variant === 1 && <><ellipse cx="42" cy="24" rx="8" ry="22" fill={fur} stroke="#746047" strokeWidth="2.5" /><ellipse cx="70" cy="24" rx="8" ry="22" fill={fur} stroke="#746047" strokeWidth="2.5" /><path d="M42 10v23M70 10v23" stroke="#edb7b5" strokeWidth="5" strokeLinecap="round" /></>}
      {variant === 2 && <><path d="m29 42 2-23 18 15m14 0 18-15 2 23" fill={fur} stroke="#65567c" strokeWidth="2.5" strokeLinejoin="round" /><path d="m36 28 1 11 7-5m24 0 7 5 1-11" fill="#e9c5df" /></>}
      {variant === 3 && <><circle cx="34" cy="32" r="12" fill={fur} stroke="#694f48" strokeWidth="2.5" /><circle cx="78" cy="32" r="12" fill={fur} stroke="#694f48" strokeWidth="2.5" /><circle cx="34" cy="32" r="6" fill="#e8b496" /><circle cx="78" cy="32" r="6" fill="#e8b496" /></>}
      <ellipse cx="56" cy="55" rx="29" ry="27" fill={fur} stroke="#694f48" strokeWidth="2.5" />
      <ellipse cx="56" cy="66" rx="17" ry="12" fill="#fff4da" />
      <circle cx="45" cy="52" r="3" fill="#3e3b46" /><circle cx="67" cy="52" r="3" fill="#3e3b46" />
      <ellipse cx="56" cy="61" rx="4" ry="3" fill="#624d50" />
      <path d="M50 68q6 7 12 0" fill="none" stroke="#624d50" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="35" cy="62" rx="5" ry="3" fill="#ed9b8f" opacity=".65" /><ellipse cx="77" cy="62" rx="5" ry="3" fill="#ed9b8f" opacity=".65" />
      <path d="M39 81v-6m34 6v-6" stroke={fur} strokeWidth="11" strokeLinecap="round" />
    </g>
  );
}

function Wagon({ index, occupied }: { index: number; occupied: boolean }) {
  return (
    <svg viewBox="0 0 112 146" aria-hidden="true" className="ct-wagon-art">
      <path d="M0 110h112" stroke="#627385" strokeWidth="7" strokeLinecap="round" />
      {occupied ? <Animal kind={index} /> : <g><rect x="33" y="37" width="46" height="43" rx="13" fill="#fff9e8" stroke="#b8c9c5" strokeWidth="2" strokeDasharray="5 4" /><circle cx="56" cy="56" r="14" fill="#fff" /><path d="M49 56h14m-7-7v14" stroke="#5f927d" strokeWidth="4" strokeLinecap="round" /></g>}
      <path d="M10 77h92v26q0 14-14 14H24q-14 0-14-14Z" fill={WAGON_COLORS[index % WAGON_COLORS.length]} stroke="#496276" strokeWidth="3" />
      <path d="M12 83h88" stroke="#fff" strokeOpacity=".5" strokeWidth="4" />
      <rect x="39" y="87" width="34" height="24" rx="9" fill="#fffdf4" />
      <text x="56" y="105" textAnchor="middle" fill="#344e66" fontSize="20" fontWeight="800" fontFamily="inherit">{index + 1}</text>
      {[29, 83].map((x) => <g key={x} className="ct-wheel" style={{ transformOrigin: `${x}px 125px` }}><circle cx={x} cy="125" r="13" fill="#43566d" /><circle cx={x} cy="125" r="7" fill="#b8ced6" /><path d={`M${x - 6} 125h12m-6-6v12`} stroke="#fff" strokeWidth="2" /></g>)}
    </svg>
  );
}

function Locomotive() {
  return (
    <svg viewBox="0 0 126 154" aria-hidden="true" className="ct-engine-art">
      <g className="ct-puffs" fill="#fff" opacity=".9"><circle cx="35" cy="24" r="9" /><circle cx="49" cy="14" r="12" /><circle cx="68" cy="12" r="8" /></g>
      <path d="M28 77V46h19v31" fill="#e8ba56" stroke="#496276" strokeWidth="3" /><rect x="23" y="42" width="29" height="9" rx="4" fill="#e87c65" />
      <path d="M67 100V41h47v74H18V82q0-12 13-12h36" fill="#e88470" stroke="#496276" strokeWidth="3" strokeLinejoin="round" />
      <path d="M65 40h51" stroke="#496276" strokeWidth="10" strokeLinecap="round" />
      <rect x="76" y="50" width="28" height="29" rx="7" fill="#d9f5f2" stroke="#496276" strokeWidth="3" />
      <path d="m79 74 18-21" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M20 89h46v25H20Z" fill="#73bfb5" /><path d="M12 102 2 119h17" fill="#e8ba56" stroke="#496276" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="24" cy="81" r="8" fill="#fff3a5" stroke="#496276" strokeWidth="3" /><path d="M111 114h15" stroke="#627385" strokeWidth="7" />
      <path d="M47 99h9" stroke="#fff2cc" strokeWidth="5" strokeLinecap="round" />
      {[35, 89].map((x) => <g key={x} className="ct-wheel" style={{ transformOrigin: `${x}px 132px` }}><circle cx={x} cy="132" r="17" fill="#43566d" /><circle cx={x} cy="132" r="10" fill="#b8ced6" /><path d={`M${x - 9} 132h18m-9-9v18`} stroke="#fff" strokeWidth="3" /></g>)}
      <path d="M35 132h54" stroke="#f7cf72" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Tree({ x, size = 1 }: { x: number; size?: number }) {
  return <g transform={`translate(${x} 0) scale(${size})`}><path d="M27 105V52" stroke="#ab805c" strokeWidth="9" strokeLinecap="round" /><path d="M27 79 12 67m15 0 15-13" stroke="#ab805c" strokeWidth="5" strokeLinecap="round" /><path d="M7 62C-8 45 6 29 14 30 5 10 40 3 44 25c25-5 33 29 13 38-12 14-41 13-50-1Z" fill="#8ec69a" /><circle cx="19" cy="31" r="5" fill="#bce1a8" /></g>;
}

export default function CountingTrain({ onInteract, narrate, playSound }: PlayroomProps) {
  const [creation, setCreation] = usePlayState<TrainCreation>("counting-train", INITIAL_TRAIN, isTrainCreation);
  const [travelling, setTravelling] = useState(false);
  const [change, setChange] = useState<CountChange | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const wagonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const occupied = passengerCount(creation);

  useEffect(() => {
    // A newly attached wagon stays reachable without requiring a swipe.
    if (creation.wagons > INITIAL_TRAIN.wagons) {
      wagonRefs.current[creation.wagons - 1]?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "instant" });
    }
  }, [creation.wagons]);

  const announceChange = (next: TrainCreation) => {
    onInteract();
    const after = passengerCount(next);
    if (after !== occupied) {
      setChange({ before: occupied, difference: after - occupied, after });
      narrate(`count-${after}`);
    } else {
      playSound();
    }
    setCreation(next);
  };

  const changeWagons = (difference: number) => {
    const wagons = Math.min(10, Math.max(1, creation.wagons + difference));
    if (wagons === creation.wagons) return;
    const passengers = [...creation.passengers];
    // Detached carriages return empty when attached again.
    if (difference < 0) passengers[creation.wagons - 1] = false;
    announceChange({ wagons, passengers });
  };

  const togglePassenger = (index: number) => {
    const passengers = [...creation.passengers];
    passengers[index] = !passengers[index];
    announceChange({ ...creation, passengers });
  };

  const toggleJourney = () => {
    setTravelling((current) => !current);
    onInteract();
    playSound();
  };

  const moveTrack = (direction: number) => {
    const track = trackRef.current;
    if (track) track.scrollBy({ left: direction * Math.max(112, track.clientWidth - 80), behavior: "instant" });
  };

  return (
    <section className={`counting-train${travelling ? " ct-travelling" : ""}`} aria-label="Весел воз">
      <div className="ct-heading">
        <div><h2>Весел воз</h2><p>Кој ќе патува денес?</p></div>
        <button type="button" className="ct-help" aria-label="Слушни како се игра" onClick={() => narrate("train-help")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Zm5 3c3 2 3 6 0 8m3-11c5 4 5 10 0 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      </div>

      <div className="ct-instructions" aria-label="Додај вагони, допри вагон за животно и тргни со возот.">
        <span><b aria-hidden="true">＋</b> Додај вагон</span><i aria-hidden="true">→</i><span><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M7 14V6a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v8-5a2 2 0 0 1 4 0v7-2a2 2 0 0 1 4 0v5q0 7-7 7h-3q-3 0-5-3l-5-6q-1-3 2-3Z" fill="#f9d8ae" stroke="#936d50" strokeWidth="1.5" /></svg> Допри вагон</span><i aria-hidden="true">→</i><span><b className="ct-play-symbol" aria-hidden="true">▶</b> Тргни!</span>
      </div>

      <div className="ct-tools">
        <div className="ct-wagon-tools"><button type="button" onClick={() => changeWagons(-1)} disabled={creation.wagons === 1} aria-label="Откачи еден вагон">−</button><span><strong>{creation.wagons}</strong> <span>вагони</span></span><button type="button" onClick={() => changeWagons(1)} disabled={creation.wagons === 10} aria-label="Додај еден вагон">＋</button></div>
        <div className="ct-passenger-count" role="status" aria-label={`${occupied} патници`}><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="7" fill="#bd8b66" /><circle cx="10" cy="5" r="4" fill="#bd8b66" /><circle cx="22" cy="5" r="4" fill="#bd8b66" /><path d="M5 30v-6a11 11 0 0 1 22 0v6" fill="#7cbfb2" /><circle cx="13" cy="10" r="1.2" fill="#3b3c46" /><circle cx="19" cy="10" r="1.2" fill="#3b3c46" /><path d="M13 14q3 3 6 0" stroke="#3b3c46" strokeWidth="1.5" fill="none" /></svg><strong>{occupied}</strong><span>патници</span></div>
      </div>

      <div className="ct-scene">
        <div className="ct-sun" aria-hidden="true" />
        <div className="ct-cloud ct-cloud-one" aria-hidden="true" /><div className="ct-cloud ct-cloud-two" aria-hidden="true" />
        <div className="ct-landscape" aria-hidden="true">{[0, 1, 2].map((copy) => <svg key={copy} viewBox="0 0 600 120" preserveAspectRatio="none"><path d="M0 104Q80 55 155 96 260 25 360 91 470 48 600 96v24H0Z" fill="#b4d99b" /><Tree x={20} /><Tree x={250} size={.8} /><Tree x={460} size={1.05} /><path d="M149 113v-10m-6 5h12m229 5v-10m-6 5h12" stroke="#fff1af" strokeWidth="5" strokeLinecap="round" /></svg>)}</div>
        <div className="ct-rail" aria-hidden="true" />
        <div ref={trackRef} className="ct-track" tabIndex={0} aria-label="Твојот воз. Користи ги стрелките за да ги видиш сите вагони.">
          <div className="ct-carriages">
            <div className="ct-locomotive"><Locomotive /></div>
            {Array.from({ length: creation.wagons }, (_, index) => (
              <button ref={(element) => { wagonRefs.current[index] = element; }} type="button" key={index} className={`ct-wagon${creation.passengers[index] ? " ct-occupied" : ""}`} aria-label={`Вагон ${index + 1}: ${creation.passengers[index] ? "симни го животното" : "додај животно"}`} aria-pressed={creation.passengers[index]} onClick={() => togglePassenger(index)}>
                <Wagon index={index} occupied={creation.passengers[index]} />
              </button>
            ))}
          </div>
        </div>
        <div className="ct-track-navigation"><button type="button" onClick={() => moveTrack(-1)} aria-label="Погледни го почетокот на возот">←</button><span aria-hidden="true">{travelling ? "Чу-чу!" : "Сите на воз!"}</span><button type="button" onClick={() => moveTrack(1)} aria-label="Погледни ги следните вагони">→</button></div>
      </div>

      <div className="ct-bottom">
        <div className="ct-maths" aria-live="polite" aria-atomic="true">
          {change ? <><span>{change.before}</span><b>{change.difference > 0 ? "+" : "−"}</b><span>{Math.abs(change.difference)}</span><b>=</b><strong>{change.after}</strong></> : <><span className="ct-count-dots" aria-hidden="true">{Array.from({ length: occupied }, (_, index) => <i key={index} />)}</span><b>=</b><strong>{occupied}</strong></>}
        </div>
        <button type="button" className="ct-go" onClick={toggleJourney} aria-pressed={travelling}><span aria-hidden="true">{travelling ? "■" : "▶"}</span>{travelling ? "Застани" : "Тргни!"}</button>
      </div>
    </section>
  );
}
