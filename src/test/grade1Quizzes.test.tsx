import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { grades } from '@/data/categories';
import { BuddyProvider } from '@/context/BuddyContext';
import QuestionCard from '@/components/quiz/QuestionCard';
import QuizApp from '@/components/quiz/QuizApp';
import ResultsScreen from '@/components/quiz/ResultsScreen';
import type { QuizQuestion } from '@/types/quiz';

const category = grades[0].subjects[0].categories[0];
const data = JSON.parse(readFileSync('public/data/grade1/matematika-broevi-i-broenje.json', 'utf8'));
const question: QuizQuestion = data.Questions[1];
const props = () => ({ question: {...question, audio: undefined}, questionNumber: 1, totalQuestions: 10, timeLimit: 60, untimed: true, firstGrade: true, onAnswer: vi.fn(), onRestart: vi.fn(), onHome: vi.fn(), quizTitle: category.label });
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('first-grade picture quizzes', () => {
  it('offers all four subjects and 18 complete 40-question quizzes', () => {
    expect(grades[0].subjects.map(subject => subject.id)).toEqual(['matematika-1', 'makedonski-jazik-1', 'prirodni-nauki-1', 'opstestvo-1']);
    const categories = grades[0].subjects.flatMap(subject => subject.categories);
    expect(categories).toHaveLength(18);
    for (const category of categories) {
      expect(category.numberOfQuestions).toBe(10);
      expect(category.untimed).toBe(true);
      const quiz = JSON.parse(readFileSync(`public/${category.file.slice(import.meta.env.BASE_URL.length)}`, 'utf8'));
      expect(quiz.Questions).toHaveLength(40);
      for (const q of quiz.Questions) expect(Object.keys(q.optionImages)).toHaveLength(4);
    }
  });

  it('keeps pictures paired, waits for an answer, then advances once after three seconds', () => {
    const p = props();
    render(<BuddyProvider><QuestionCard {...p} /></BuddyProvider>);
    const correct = screen.getByRole('button', { name: new RegExp(question[question.CorrectAnswer]) });
    expect(within(correct).getByRole('presentation')).toHaveAttribute('src', `${import.meta.env.BASE_URL}${question.optionImages[question.CorrectAnswer]}`);
    act(() => vi.advanceTimersByTime(120000));
    expect(p.onAnswer).not.toHaveBeenCalled();
    fireEvent.click(correct);
    fireEvent.click(correct);
    act(() => vi.advanceTimersByTime(2999));
    expect(p.onAnswer).not.toHaveBeenCalled();
    expect(screen.getByText('Браво! 🌟')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Продолжи' })).not.toBeInTheDocument();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(1));
    expect(p.onAnswer).toHaveBeenCalledExactlyOnceWith(question.CorrectAnswer);
    act(() => vi.advanceTimersByTime(10000));
    expect(p.onAnswer).toHaveBeenCalledOnce();
  });

  it.each([true, false])('plays the appropriate cue for correct=%s and cancels advancement on exit', (correct) => {
    const p = props();
    const { container, unmount } = render(<BuddyProvider><QuestionCard {...p} /></BuddyProvider>);
    const key = correct ? question.CorrectAnswer : (['OptionA', 'OptionB', 'OptionC', 'OptionD'] as const).find(key => key !== question.CorrectAnswer)!;
    fireEvent.click(screen.getByRole('button', { name: new RegExp(question[key]) }));
    const played = vi.mocked(HTMLMediaElement.prototype.play).mock.instances[0];
    expect(played).toBe(container.querySelector(`audio[data-feedback="${correct ? 'correct' : 'incorrect'}"]`));
    expect(played).toHaveAttribute('src', `${import.meta.env.BASE_URL}audio/quiz/${correct ? 'correct' : 'incorrect'}.wav`);
    expect(screen.getByRole('status')).toHaveTextContent(correct ? 'Браво!' : 'Погледни ја зелената слика');
    expect(screen.getByRole('button', { name: 'Слушни' })).toBeDisabled();
    unmount();
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(5000));
    expect(p.onAnswer).not.toHaveBeenCalled();
  });

  it('advances after an incorrect answer even if audio playback is rejected', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('Muted browser', 'NotAllowedError'));
    const p = props();
    render(<BuddyProvider><QuestionCard {...p} /></BuddyProvider>);
    const wrong = (['OptionA', 'OptionB', 'OptionC', 'OptionD'] as const).find(key => key !== question.CorrectAnswer)!;
    await act(async () => fireEvent.click(screen.getByRole('button', { name: new RegExp(question[wrong]) })));
    act(() => vi.advanceTimersByTime(3000));
    expect(p.onAnswer).toHaveBeenCalledExactlyOnceWith(wrong);
  });

  it('offers an adult-reading fallback when the device has no Macedonian voice', () => {
    vi.stubGlobal('speechSynthesis', { getVoices: () => [], cancel: vi.fn(), speak: vi.fn() });
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    render(<BuddyProvider><QuestionCard {...props()} /></BuddyProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('status')).toHaveTextContent('Звукот не е достапен');
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('reads a short prompt with the available Macedonian voice', () => {
    const voice = { lang: 'mk-MK' };
    const synth = { getVoices: () => [voice], cancel: vi.fn(), speak: vi.fn() };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
    const { unmount } = render(<BuddyProvider><QuestionCard {...props()} /></BuddyProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: question.Question, lang: 'mk-MK', voice, rate: 0.8 }));
    unmount();
    expect(synth.cancel).toHaveBeenCalled();
  });

  it('draws ten distinct questions and samples again on restart through the real route', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    await act(async () => render(<MemoryRouter initialEntries={['/grade/grade1/subject/matematika-1/category/broevi-i-broenje-1/quiz?mode=multiple-choice']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><BuddyProvider><QuizApp /></BuddyProvider></MemoryRouter>));
    expect(screen.getByText('Прашање 1 од 10')).toBeInTheDocument();
    expect(screen.getByText('Со свое темпо 🌱')).toBeInTheDocument();
    const collectAttempt = async () => {
      const seen = [];
      for (let i = 0; i < 10; i++) {
        expect(screen.getByText(`Прашање ${i + 1} од 10`)).toBeInTheDocument();
        const prompt = screen.getByRole('heading', { level: 2 }).textContent;
        const image = document.querySelector('.question-picture img')!.getAttribute('src');
        seen.push(`${prompt}|${image}`);
        const q = data.Questions.find((q: QuizQuestion) => q.Question === prompt && image!.endsWith(q.image!));
        fireEvent.click(screen.getByRole('button', { name: new RegExp(q[q.CorrectAnswer]) }));
        await act(async () => vi.advanceTimersByTime(3000));
      }
      expect(new Set(seen).size).toBe(10);
      expect(screen.getByText('100%')).toBeInTheDocument();
      return seen;
    };
    const first = await collectAttempt();
    random.mockReturnValue(0);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Рестарт' })));
    const second = await collectAttempt();
    expect(second).not.toEqual(first);
    expect(second.some(q => !first.includes(q))).toBe(true);
  });

  it('keeps paper mode self-paced and shows pictures in the review', () => {
    const p = props();
    const { unmount } = render(<BuddyProvider><QuestionCard {...p} mode="paper" /></BuddyProvider>);
    expect(screen.queryByText(question[question.CorrectAnswer])).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(120000));
    expect(p.onAnswer).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Наредно прашање' }));
    expect(p.onAnswer).toHaveBeenCalledExactlyOnceWith(null);
    unmount();
    render(<ResultsScreen answers={[{ question, selectedAnswer: null, isCorrect: false }]} timeElapsed={1} onRestart={vi.fn()} onRestartQuiz={vi.fn()} quizTitle="Слики" mode="paper" />);
    expect(screen.getByRole('img', { name: question[question.CorrectAnswer] })).toHaveAttribute('src', `${import.meta.env.BASE_URL}${question.optionImages[question.CorrectAnswer]}`);
  });
});
