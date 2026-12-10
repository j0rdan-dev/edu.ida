import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { QuizQuestion, OptionKey, QuizMode } from "@/types/quiz";
import { Check, X, Timer, Brain, ArrowRight } from "lucide-react";
import { getQuizImageSrc } from "@/lib/quizImages";
import { useBuddy } from "@/context/BuddyContext";
import PaperJokerHelp from "./PaperJokerHelp";
import QuestionNarration from "./QuestionNarration";
import QuizSoundToggle from "./QuizSoundToggle";
import "./first-grade-quiz.css";

interface QuestionCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  timeLimit: number;
  onAnswer: (answer: OptionKey | null) => void;
  onRestart: () => void;
  onHome: () => void;
  quizTitle: string;
  mode?: QuizMode;
  jokerUsed?: boolean;
  jokersRemaining?: number;
  onUseJoker?: () => void;
  untimed?: boolean;
  firstGrade?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

const optionLabels: Record<OptionKey, string> = {
  OptionA: "А",
  OptionB: "Б",
  OptionC: "В",
  OptionD: "Г",
};

const optionKeys: OptionKey[] = ["OptionA", "OptionB", "OptionC", "OptionD"];

const PAPER_REVEAL_SECONDS = 2;
const PICTURE_REVEAL_SECONDS = 3;

const QuestionCard = ({ question, questionNumber, totalQuestions, timeLimit, onAnswer, onRestart, onHome, quizTitle, mode = "multiple-choice", jokerUsed = false, jokersRemaining = 0, onUseJoker, untimed = false, firstGrade = false, soundEnabled = true, onToggleSound }: QuestionCardProps) => {
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [revealTimeLeft, setRevealTimeLeft] = useState(PAPER_REVEAL_SECONDS);
  const isPaper = mode === "paper";
  const autoAdvance = firstGrade && !isPaper;
  const pictureAnswers = Boolean(question.optionImages);
  const questionImageSrc = useMemo(() => getQuizImageSrc(question.image), [question.image]);
  const [showImage, setShowImage] = useState(Boolean(questionImageSrc));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasAnswered = useRef(false);
  const hasSubmitted = useRef(false);
  const correctSound = useRef<HTMLAudioElement>(null);
  const incorrectSound = useRef<HTMLAudioElement>(null);
  const activeSound = useRef<HTMLAudioElement | null>(null);
  const { triggerCelebrate, triggerDissatisfied } = useBuddy();

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopFeedback = useCallback(() => {
    if (activeSound.current) {
      activeSound.current.pause();
      activeSound.current.currentTime = 0;
      activeSound.current = null;
    }
  }, []);

  useEffect(() => stopFeedback, [stopFeedback]);

  useEffect(() => {
    if (!soundEnabled) stopFeedback();
  }, [soundEnabled, stopFeedback]);

  const revealAnswer = useCallback((answer: OptionKey | null) => {
    if (hasAnswered.current) return;
    hasAnswered.current = true;
    stopTimer();
    setSelected(answer);
    setRevealed(true);
  }, [stopTimer]);

  // Keep the question timer separate from the answer reveal.
  useEffect(() => {
    if (revealed || untimed) return;
    setTimeLeft(timeLimit);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return stopTimer;
  }, [timeLimit, revealed, stopTimer, untimed]);

  useEffect(() => {
    if (untimed || timeLeft !== 0 || hasAnswered.current) return;
    if (isPaper) {
      revealAnswer(null);
    } else {
      hasAnswered.current = true;
      stopTimer();
      onAnswer(null);
    }
  }, [timeLeft, isPaper, revealAnswer, stopTimer, onAnswer, untimed]);

  useEffect(() => {
    if (!revealed || (untimed && !autoAdvance)) return;

    const advanceTimeout = setTimeout(() => {
      if (hasSubmitted.current) return;
      hasSubmitted.current = true;
      onAnswer(selected);
    }, autoAdvance ? PICTURE_REVEAL_SECONDS * 1000 : isPaper ? PAPER_REVEAL_SECONDS * 1000 : 1400);
    const revealTimer = isPaper
      ? setInterval(() => setRevealTimeLeft((prev) => Math.max(0, prev - 1)), 1000)
      : null;

    return () => {
      clearTimeout(advanceTimeout);
      if (revealTimer) clearInterval(revealTimer);
    };
  }, [revealed, isPaper, selected, onAnswer, untimed, autoAdvance]);

  useEffect(() => {
    setShowImage(Boolean(questionImageSrc));
  }, [questionImageSrc]);

  const handleSelect = (key: OptionKey) => {
    if (revealed || hasAnswered.current) return;
    revealAnswer(key);
    if (soundEnabled) {
      stopFeedback();
      const player = key === question.CorrectAnswer ? correctSound.current : incorrectSound.current;
      if (player) {
        activeSound.current = player;
        // Start directly in the answer click so desktop and mobile allow playback.
        try { void player.play()?.catch(() => {}); } catch { /* Visual feedback remains available. */ }
      }
    }
    if (key === question.CorrectAnswer) {
      triggerCelebrate();
    } else {
      triggerDissatisfied();
    }
  };

  const handlePaperNext = () => {
    if (hasAnswered.current) return;
    hasAnswered.current = true;
    stopTimer();
    onAnswer(null);
  };

  const handleContinue = () => {
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;
    onAnswer(selected);
  };

  const isCorrect = (key: OptionKey) => key === question.CorrectAnswer;

  const getOptionClasses = (key: OptionKey) => {
    const base =
      `group flex ${pictureAnswers ? "flex-col items-center gap-1 p-2 text-center" : "items-start gap-3.5 p-4 text-left"} w-full rounded-xl border-2 transition-all duration-200 overflow-wrap-break-word`;

    if (!revealed) {
      if (selected === key) return `${base} border-primary bg-primary/5`;
      return `${base} border-border bg-card hover:border-primary/40 hover:bg-primary/[0.03] active:scale-[0.98] cursor-pointer`;
    }

    if (isCorrect(key)) {
      return `${base} border-success bg-success/10 animate-pulse-success`;
    }
    if (selected === key && !isCorrect(key)) {
      return `${base} border-destructive bg-destructive/10 animate-shake`;
    }
    return `${base} border-border/50 bg-muted/30 opacity-50`;
  };

  const progress = (questionNumber / totalQuestions) * 100;
  const displayedTimeLeft = isPaper && revealed ? revealTimeLeft : timeLeft;
  const timerPercent = (displayedTimeLeft / (isPaper && revealed ? PAPER_REVEAL_SECONDS : timeLimit)) * 100;
  const isUrgent = !revealed && timeLeft <= 5;

  const aiAssistantUrl = useMemo(() => {
    const query = `На ученик од основно одделение му е потребна помош со следново прашање и темата на којашто припаѓа прашањето:
===== START TOPIC =====
${question.Question}
===== END TOPIC =====
Одговори ИСКЛУЧИВО на македонски јазик, и за контекст користи ги официјалните македонски учебници. Одговори со долг одговор во стилот на учителка од основно образование. Доколку е возможно користи графикони и цртежи да ја објасниш темата подобро.
Одговорот започни го со:
Прашање: ${question.Question}`;

    return `https://www.google.mk/search?q=${encodeURIComponent(query)}&udm=50`;
  }, [question.Question]);

  return (
    <div className={`quiz-page flex flex-col items-center justify-center min-h-screen px-4 py-8 ${firstGrade ? "first-grade-question" : ""}`}>
      <audio ref={correctSound} src={`${import.meta.env.BASE_URL}audio/quiz/correct.wav`} preload="auto" data-feedback="correct" />
      <audio ref={incorrectSound} src={`${import.meta.env.BASE_URL}audio/quiz/incorrect.wav`} preload="auto" data-feedback="incorrect" />
      <div className="question-content w-full max-w-lg opacity-0 animate-fade-up">
        {/* Quiz Title */}
        <div className="question-title mb-6 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex-1 text-center text-sm font-semibold text-primary uppercase tracking-wider">{quizTitle}</h3>
          {onToggleSound && <QuizSoundToggle enabled={soundEnabled} onToggle={onToggleSound} />}
        </div>

        {/* Progress + Timer row */}
        <div className="question-progress mb-8">
          <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
            <span>Прашање {questionNumber} од {totalQuestions}</span>
            {untimed ? <span className="font-semibold text-primary">Со свое темпо 🌱</span> : <span className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${isUrgent ? "text-destructive" : "text-muted-foreground"}`}>
              <Timer className={`h-4 w-4 ${isUrgent ? "animate-pulse" : ""}`} />
              {displayedTimeLeft}с
            </span>}
          </div>
          {/* Question progress bar */}
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden mb-1.5">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Timer bar */}
          {!untimed && <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 linear ${isUrgent ? "bg-destructive" : "bg-secondary"}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>}
        </div>

        {/* Question */}
        <div className="question-prompt">
          <h2 className="text-xl font-semibold text-foreground mb-6 leading-relaxed" style={{ textWrap: "balance" }}>
            {question.Question}
          </h2>

          {pictureAnswers && <QuestionNarration text={question.Question} audio={question.audio} disabled={revealed} />}
        </div>

        {questionImageSrc && showImage && (
          <div className="question-picture mb-6 flex justify-center overflow-hidden rounded-xl border border-border/70 bg-card/70 p-2">
            <img
              src={questionImageSrc}
              alt={question.imageAlt || `Илустрација за прашање ${questionNumber}`}
              className={`h-auto w-auto max-w-full rounded-lg object-contain ${pictureAnswers ? "max-h-[260px] sm:max-h-[300px]" : "max-h-[205px] sm:max-h-[230px]"}`}
              loading="lazy"
              onError={() => setShowImage(false)}
            />
          </div>
        )}

        {isPaper ? (
          <div className="space-y-4">
            {revealed && (
              <div role="status" className="rounded-xl border-2 border-success bg-success/10 p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-success">
                  <Check className="h-5 w-5" />
                  Точен одговор
                </p>
                <p className="text-lg font-semibold text-foreground break-words">{question[question.CorrectAnswer]}</p>
                {question.optionImages?.[question.CorrectAnswer] && <img src={getQuizImageSrc(question.optionImages[question.CorrectAnswer])!} alt={question[question.CorrectAnswer]} className="mx-auto max-h-32" />}
                {!untimed && <p className="mt-3 text-sm text-muted-foreground">
                  {questionNumber === totalQuestions ? "Резултатите ќе се прикажат" : "Следното прашање ќе се прикаже"} за {revealTimeLeft} секунди.
                </p>}
              </div>
            )}
            {onUseJoker && (
              <PaperJokerHelp
                question={question}
                remaining={jokersRemaining}
                used={jokerUsed}
                disabled={revealed}
                onUse={() => {
                  if (!hasAnswered.current && !jokerUsed && jokersRemaining > 0) onUseJoker();
                }}
              />
            )}
            <button
              onClick={untimed && revealed ? handleContinue : handlePaperNext}
              disabled={revealed && !untimed}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-default disabled:opacity-50"
            >
              Наредно прашање
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        ) : (
        <div className={`question-options ${pictureAnswers ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}`}>
          {optionKeys.map((key) => (
            <button
              key={key}
              onClick={() => handleSelect(key)}
              disabled={revealed}
              className={getOptionClasses(key)}
            >
              <span className={`option-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary ${pictureAnswers ? "self-start" : ""}`}>
                {revealed && isCorrect(key) ? (
                  <Check className="h-4 w-4 text-success" />
                ) : revealed && selected === key && !isCorrect(key) ? (
                  <X className="h-4 w-4 text-destructive" />
                ) : (
                  optionLabels[key]
                )}
              </span>
              {question.optionImages?.[key] && <img src={getQuizImageSrc(question.optionImages[key])!} alt="" className="h-24 w-full object-contain sm:h-28" />}
              <span className="option-label pt-1 text-foreground overflow-wrap-break-word">
                {question[key]}
              </span>
            </button>
          ))}
        </div>
        )}

        {autoAdvance && <div className="answer-feedback" role={revealed ? "status" : undefined} aria-live="polite">
          {revealed ? <><span className="font-semibold">{selected === question.CorrectAnswer ? "Браво! 🌟" : "Погледни ја зелената слика 🌱"}</span><span className="text-xs text-muted-foreground">{questionNumber === totalQuestions ? "Резултати" : "Следно прашање"} за {PICTURE_REVEAL_SECONDS} секунди</span></> : <span className="text-sm text-muted-foreground">Допри ја точната слика 👆</span>}
        </div>}

        {untimed && !isPaper && !autoAdvance && revealed && <div className="mt-4">
          <p role="status" className="mb-3 text-center font-semibold">{selected === question.CorrectAnswer ? "Браво! 🌟" : "Погледни ја зелената слика 🌱"}</p>
          <button onClick={handleContinue} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary p-3 font-semibold text-primary-foreground">Продолжи <ArrowRight className="h-5 w-5" /></button>
        </div>}

        {/* Navigation buttons */}
        <div className="question-navigation flex flex-col sm:flex-row gap-2 justify-center mt-8">
          <button
            onClick={onHome}
            className="px-4 py-2 text-base rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors font-medium"
          >
            Почетна
          </button>
          <button
            onClick={onRestart}
            className="px-4 py-2 text-base rounded-md bg-orange-500 text-white hover:bg-orange-600 transition-colors font-medium"
          >
            Рестарт
          </button>
          {!question.image?.trim() && (
            <a
              href={aiAssistantUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-base rounded-xl border-2 border-slate-300/70 bg-slate-50/80 text-slate-900 hover:border-slate-400 hover:bg-slate-100 shadow-sm transition-all duration-200"
            >
              <Brain className="h-5 w-5 text-slate-700" />
              AI Асистент
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
