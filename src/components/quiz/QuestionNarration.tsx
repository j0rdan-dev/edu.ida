import { useCallback, useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { getQuizImageSrc } from '@/lib/quizImages';

interface QuestionNarrationProps {
  text: string;
  audio?: string;
  disabled?: boolean;
}

export default function QuestionNarration({ text, audio, disabled = false }: QuestionNarrationProps) {
  const player = useRef<HTMLAudioElement>(null);
  const activePlayer = useRef<HTMLAudioElement | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const pendingVoices = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const source = getQuizImageSrc(audio);

  const cancel = useCallback(() => {
    generation.current++;
    pendingVoices.current?.();
    pendingVoices.current = null;
    const element = activePlayer.current || player.current;
    activePlayer.current = null;
    if (element) {
      element.onended = null;
      element.onerror = null;
      element.pause();
      element.currentTime = 0;
    }
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      utterance.current = null;
      window.speechSynthesis?.cancel();
    }
  }, []);

  useEffect(() => {
    setPlaying(false);
    setMessage('');
    // Desktop Chrome can populate the voice list asynchronously.
    window.speechSynthesis?.getVoices();
    return cancel;
  }, [source, text, cancel]);

  useEffect(() => {
    if (!disabled) return;
    cancel();
    setPlaying(false);
    setMessage('');
  }, [disabled, cancel]);

  const readNative = (request: number) => {
    const synth = window.speechSynthesis;
    const unavailable = () => {
      if (generation.current !== request) return;
      setPlaying(false);
      setMessage('Звукот не е достапен. Обиди се повторно или замоли возрасен да прочита.');
    };
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return unavailable();
    const speak = () => {
      if (generation.current !== request) return true;
      const voice = synth.getVoices().find(voice => /^mk(?:[-_]|$)/i.test(voice.lang));
      if (!voice) return false;
      pendingVoices.current?.();
      pendingVoices.current = null;
      const next = new SpeechSynthesisUtterance(text);
      next.lang = 'mk-MK';
      next.voice = voice;
      next.rate = 0.8;
      next.onend = () => {
        if (generation.current === request) {
          utterance.current = null;
          setPlaying(false);
        }
      };
      next.onerror = unavailable;
      utterance.current = next;
      setMessage('');
      try { synth.speak(next); } catch { unavailable(); }
      return true;
    };
    if (speak()) return;
    setMessage('Се подготвува звукот…');
    const onVoices = () => { speak(); };
    const timeout = window.setTimeout(() => {
      pendingVoices.current?.();
      pendingVoices.current = null;
      if (!speak()) unavailable();
    }, 2000);
    synth.addEventListener?.('voiceschanged', onVoices);
    pendingVoices.current = () => {
      clearTimeout(timeout);
      synth.removeEventListener?.('voiceschanged', onVoices);
    };
  };

  const toggle = () => {
    cancel();
    setMessage('');
    if (playing) {
      setPlaying(false);
      return;
    }
    const request = generation.current;
    setPlaying(true);
    const element = player.current;
    if (!element || !source) return readNative(request);
    activePlayer.current = element;
    let failed = false;
    const failure = (error?: { name?: string }) => {
      if (generation.current !== request || failed) return;
      failed = true;
      element.onended = null;
      element.onerror = null;
      element.pause();
      if (error?.name === 'NotAllowedError') {
        setPlaying(false);
        setMessage('Допри „Слушни“ повторно за да го пуштиш звукот.');
      } else if (error?.name === 'AbortError') {
        setPlaying(false);
      } else {
        readNative(request);
      }
    };
    element.onended = () => {
      if (generation.current === request) setPlaying(false);
    };
    element.onerror = () => failure();
    // Keep play() inside the click gesture: desktop autoplay rules require it.
    try { void element.play()?.catch(failure); } catch { failure(); }
  };

  return <div className="question-narration mb-4">
    {source && <audio ref={player} src={source} preload="none" />}
    <button onClick={toggle} disabled={disabled} aria-pressed={playing} className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-primary/20 bg-primary/5 px-4 py-2 font-semibold text-primary disabled:opacity-50">
      {playing ? <Square className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
      {playing ? 'Стоп' : 'Слушни'}
    </button>
    {message && <p role="status" className="mt-2 text-sm text-muted-foreground">{message}</p>}
  </div>;
}
