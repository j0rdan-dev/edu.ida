import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Hand, RotateCcw } from 'lucide-react';
import { moveToy, type ToyMotion, type TrackSurface } from './rollingPhysics';
import { usePlayState } from './usePlayState';
import type { PlayroomProps } from './types';
import './rolling-playground.css';

interface ToySettings { surface: TrackSurface; toy: 'ball' | 'car'; strength: number; }
function valid(value: unknown): value is ToySettings {
  const v = value as ToySettings | null;
  return !!v && ['wood', 'grass', 'ice'].includes(v.surface) && ['ball', 'car'].includes(v.toy) && Number.isInteger(v.strength) && v.strength >= 1 && v.strength <= 3;
}

export default function RollingPlayground({ onInteract, narrate, playSound }: PlayroomProps) {
  const [settings, setSettings] = usePlayState<ToySettings>('rolling-playground', { surface: 'wood', toy: 'ball', strength: 1 }, valid);
  const [motion, setMotion] = useState<ToyMotion>({ position: 22, velocity: 0 });
  const [lastStop, setLastStop] = useState<number | null>(null);
  const live = useRef(motion);
  const surface = useRef(settings.surface);
  const frame = useRef(0);
  const lastFrame = useRef<number | null>(null);
  surface.current = settings.surface;

  const animate = (now: number) => {
    if (lastFrame.current !== null) {
      live.current = moveToy(live.current, surface.current, (now - lastFrame.current) / 1000);
      setMotion(live.current);
    }
    lastFrame.current = now;
    if (live.current.velocity !== 0) frame.current = requestAnimationFrame(animate);
    else { lastFrame.current = null; setLastStop(live.current.position); }
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const push = (direction: number) => {
    onInteract();
    cancelAnimationFrame(frame.current);
    live.current = { ...live.current, velocity: Math.max(-65, Math.min(65, live.current.velocity + direction * (14 + settings.strength * 10))) };
    setMotion(live.current);
    playSound();
    lastFrame.current = null; frame.current = requestAnimationFrame(animate);
  };
  const reset = () => {
    cancelAnimationFrame(frame.current); lastFrame.current = null;
    live.current = { position: 22, velocity: 0 }; setMotion(live.current);
  };
  const changeSurface = (next: TrackSurface) => {
    reset(); onInteract(); setLastStop(null); setSettings(previous => ({ ...previous, surface: next })); narrate(`surface-${next}`);
  };

  return <section className="rolling-yard" aria-label="Игралиште за туркање и влечење">
    <div className="rolling-picture-guide" aria-label="Допри ја раката за да ја придвижиш играчката"><Hand aria-hidden="true" /><ArrowRight aria-hidden="true" /><span aria-hidden="true">●</span><span>Турни. Гледај. Испробај!</span></div>
    <div className={`rolling-landscape surface-${settings.surface}`}>
      <svg className="rolling-scenery" viewBox="0 0 800 330" aria-hidden="true"><circle cx="675" cy="60" r="33" fill="#ffd66d"/><path d="M0 235Q150 130 320 235T800 200V330H0Z" fill="#a5dfbb"/><path d="M0 265Q180 190 370 260T800 250V330H0Z" fill="#77cda3"/><g fill="#fff" opacity=".85"><ellipse cx="125" cy="65" rx="68" ry="22"/><circle cx="105" cy="50" r="26"/><circle cx="145" cy="49" r="30"/></g><g transform="translate(490 170)"><path d="M0 75V10" stroke="#96664b" strokeWidth="12"/><circle cy="0" r="47" fill="#5ebd8e"/><circle cx="-24" cy="14" r="26" fill="#5ebd8e"/></g></svg>
      <div className="rolling-track" aria-label={`${settings.surface === 'wood' ? 'Дрвена' : settings.surface === 'grass' ? 'Тревна' : 'Ледена'} патека`}>
        <span className="track-stop" aria-hidden="true">▥</span>
        {lastStop !== null && <span className="rolling-ghost" style={{ left: `${lastStop}%` }} aria-label="Претходно запирање">⋮</span>}
        <div className={`rolling-toy toy-${settings.toy}`} data-position={Math.round(motion.position)} data-moving={motion.velocity !== 0} style={{ left: `${motion.position}%` }} role="img" aria-label={settings.toy === 'ball' ? 'Топка' : 'Количка'}>
          {settings.toy === 'ball' ? <svg viewBox="0 0 100 100" style={{ transform: `rotate(${motion.position * 10}deg)` }} aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#ef876b"/><path d="M12 27Q70 20 72 88M13 75Q60 50 91 41" fill="none" stroke="#fff0cf" strokeWidth="12"/><circle cx="34" cy="25" r="9" fill="#fff" opacity=".45"/></svg> : <svg viewBox="0 0 120 85" aria-hidden="true"><path d="M12 55V35H38L52 12H88L106 38V60H12Z" fill="#708be0" stroke="#3c4f92" strokeWidth="3"/><path d="M48 35L58 18H81L91 35Z" fill="#d6f7ff"/><circle cx="32" cy="62" r="15" fill="#3c4f62"/><circle cx="88" cy="62" r="15" fill="#3c4f62"/><circle cx="32" cy="62" r="6" fill="#fff"/><circle cx="88" cy="62" r="6" fill="#fff"/><path d="M105 43H113" stroke="#ffdd79" strokeWidth="8"/></svg>}
        </div>
        <span className="track-stop" aria-hidden="true">▥</span>
      </div>
      <span className="rolling-weather" aria-hidden="true">{settings.surface === 'ice' ? '❄' : settings.surface === 'grass' ? '✿ ✿ ✿' : '⌁ ⌁ ⌁'}</span>
    </div>
    <div className="rolling-push-controls">
      <button onClick={() => push(-1)} aria-label="Повлечи налево"><ArrowLeft aria-hidden="true" /><Hand aria-hidden="true" /><span>Повлечи</span></button>
      <button onClick={() => push(1)} aria-label="Турни надесно"><Hand aria-hidden="true" /><ArrowRight aria-hidden="true" /><span>Турни</span></button>
    </div>
    <div className="rolling-workbench">
      <div role="group" aria-label="Избери играчка"><button aria-label="Топка" aria-pressed={settings.toy === 'ball'} onClick={() => { reset(); onInteract(); setSettings(s => ({ ...s, toy: 'ball' })); }}><span aria-hidden="true">⚽</span></button><button aria-label="Количка" aria-pressed={settings.toy === 'car'} onClick={() => { reset(); onInteract(); setSettings(s => ({ ...s, toy: 'car' })); }}><span aria-hidden="true">🚙</span></button></div>
      <div role="group" aria-label="Избери подлога">{(['wood', 'grass', 'ice'] as const).map((s, i) => <button key={s} aria-pressed={settings.surface === s} aria-label={['Дрво', 'Трева', 'Мраз'][i]} onClick={() => changeSurface(s)} className={`surface-swatch swatch-${s}`}><span aria-hidden="true">{['⌁', '✿', '❄'][i]}</span><small>{['Дрво', 'Трева', 'Мраз'][i]}</small></button>)}</div>
      <button className="rolling-strength" aria-label={`Јачина ${settings.strength} од 3`} onClick={() => { onInteract(); setSettings(s => ({ ...s, strength: s.strength % 3 + 1 })); }}><span aria-hidden="true">{'💨'.repeat(settings.strength)}</span><small>Посилно?</small></button>
      <button className="rolling-reset" onClick={reset} aria-label="Врати ја играчката"><RotateCcw aria-hidden="true" /></button>
    </div>
    <p className="rolling-observation" role="status">{motion.velocity !== 0 ? 'Гледај како се движи!' : lastStop !== null ? 'Запре. Испробај друга подлога!' : 'Допри ја раката и придвижи ја играчката.'}</p>
  </section>;
}
