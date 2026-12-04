import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import type { FirstGradePlayGame } from '@/data/firstGradePlay';
import { playroomRecordings } from '@/data/firstGradePlayAudio';
import CountingTrain from '@/components/games/first-grade/CountingTrain';
import PuppetTheatre from '@/components/games/first-grade/PuppetTheatre';
import RollingPlayground from '@/components/games/first-grade/RollingPlayground';
import HappyHome from '@/components/games/first-grade/HappyHome';
import '@/components/games/first-grade/playroom.css';

const activities = { 'counting-train': CountingTrain, 'puppet-theatre': PuppetTheatre, 'rolling-playground': RollingPlayground, 'happy-home': HappyHome };
const help = { 'counting-train': 'train-help', 'puppet-theatre': 'theatre-help', 'rolling-playground': 'rolling-help', 'happy-home': 'home-help' };

export default function FirstGradePlayroom({ game }: { game: FirstGradePlayGame }) {
  const narrator = useRef<HTMLAudioElement>(null);
  const chime = useRef<HTMLAudioElement>(null);
  const generation = useRef(0);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const [message, setMessage] = useState('');
  const invalidate = useCallback(() => { generation.current++; }, []);
  const stop = useCallback(() => {
    invalidate();
    for (const audio of [narrator.current, chime.current]) if (audio) { audio.pause(); audio.currentTime = 0; }
  }, [invalidate]);
  useEffect(() => {
    document.body.classList.add('firstgrade-play-active');
    const players = [narrator.current, chime.current];
    return () => {
      invalidate();
      players.forEach(audio => audio?.pause());
      document.body.classList.remove('firstgrade-play-active');
    };
  }, [invalidate]);
  const narrate = useCallback((key: string) => {
    const recording = playroomRecordings[key];
    const audio = narrator.current;
    if (!recording || !audio || mutedRef.current) return;
    const request = ++generation.current;
    audio.pause(); audio.src = `${import.meta.env.BASE_URL}${recording.file}`;
    setMessage('');
    const failed = () => {
      if (generation.current === request) setMessage('Допри „Слушни“ повторно за звук. Можеш да продолжиш и со сликите.');
    };
    try { void audio.play()?.catch(failed); } catch { failed(); }
  }, []);
  const playSound = useCallback(() => {
    const audio = chime.current;
    if (!audio || mutedRef.current) return;
    audio.currentTime = 0;
    try { void audio.play()?.catch(() => {}); } catch { /* Picture feedback is always available. */ }
  }, []);
  const onInteract = useCallback(() => {
    stop(); setMessage('');
    try { localStorage.setItem(`edu-ida-played:${game.id}`, 'yes'); } catch { /* No storage is needed to play. */ }
  }, [game.id, stop]);
  const Activity = activities[game.id];

  return <main className={`firstgrade-playroom playroom-${game.id}`}>
    <audio ref={narrator} data-playroom-narration preload="auto" />
    <audio ref={chime} data-playroom-chime src={`${import.meta.env.BASE_URL}audio/quiz/correct.wav`} preload="auto" />
    <header className="playroom-header">
      <Link to="/games/?grade=1" onClick={stop} className="playroom-back" aria-label="Назад до игрите за прво одделение"><ArrowLeft aria-hidden="true" /><span>Игри</span></Link>
      <div><p>{game.subject} · 1 одделение</p><h1>{game.name}</h1></div>
      <div className="playroom-audio-controls">
        <button onClick={() => narrate(help[game.id])} disabled={muted} aria-label="Слушни упатство"><Volume2 aria-hidden="true" /><span>Слушни</span></button>
        <button aria-label={muted ? 'Вклучи звук' : 'Исклучи звук'} aria-pressed={muted} onClick={() => { stop(); mutedRef.current = !mutedRef.current; setMuted(mutedRef.current); setMessage(''); }}>{muted ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}</button>
      </div>
    </header>
    <div className="playroom-content"><Activity onInteract={onInteract} narrate={narrate} playSound={playSound} /></div>
    {message && <p role="status" className="playroom-audio-message">{message}</p>}
    <details className="playroom-grownups"><summary>За родителите и наставниците</summary><p>{game.skill} Поврзано со учебникот {game.subject} за прво одделение, печатени страници {game.pages}. Илустрациите и сцените се оригинални.</p><p>Детето може слободно да пробува, да раскажува што прави и да се враќа на своите креации. Креациите се зачувуваат на овој уред кога е достапно зачувување.</p><Link to="/grade/grade1/textbooks/" onClick={stop}>Отвори ги официјалните учебници</Link></details>
  </main>;
}
