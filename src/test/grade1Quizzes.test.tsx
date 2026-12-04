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
const props = () => ({ question: {...question, audio: undefined}, questionNumber: 1, totalQuestions: 40, timeLimit: 60, untimed: true, onAnswer: vi.fn(), onRestart: vi.fn(), onHome: vi.fn(), quizTitle: category.label });
beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('first-grade picture quizzes', () => {
  it('offers all four subjects and 18 complete 40-question quizzes', () => {
    expect(grades[0].subjects.map(subject => subject.id)).toEqual(['matematika-1', 'makedonski-jazik-1', 'prirodni-nauki-1', 'opstestvo-1']);
    const categories = grades[0].subjects.flatMap(subject => subject.categories);
    expect(categories).toHaveLength(18);
    for (const category of categories) {
      expect(category.numberOfQuestions).toBe(40);
      expect(category.untimed).toBe(true);
      const quiz = JSON.parse(readFileSync(`public/${category.file.slice(import.meta.env.BASE_URL.length)}`, 'utf8'));
      expect(quiz.Questions).toHaveLength(40);
      for (const q of quiz.Questions) expect(Object.keys(q.optionImages)).toHaveLength(4);
    }
  });

  it('keeps the picture choice and answer key paired, then waits for Continue', () => {
    const p = props();
    render(<BuddyProvider><QuestionCard {...p} /></BuddyProvider>);
    const correct = screen.getByRole('button', { name: new RegExp(question[question.CorrectAnswer]) });
    expect(within(correct).getByRole('presentation')).toHaveAttribute('src', `${import.meta.env.BASE_URL}${question.optionImages[question.CorrectAnswer]}`);
    act(() => vi.advanceTimersByTime(120000));
    expect(p.onAnswer).not.toHaveBeenCalled();
    fireEvent.click(correct);
    act(() => vi.advanceTimersByTime(5000));
    expect(p.onAnswer).not.toHaveBeenCalled();
    expect(screen.getByText('Браво! 🌟')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Продолжи' }));
    fireEvent.click(screen.getByRole('button', { name: 'Продолжи' }));
    expect(p.onAnswer).toHaveBeenCalledExactlyOnceWith(question.CorrectAnswer);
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

  it('loads all 40 questions through the real grade-one route', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    await act(async () => render(<MemoryRouter initialEntries={['/grade/grade1/subject/matematika-1/category/broevi-i-broenje-1/quiz?mode=multiple-choice']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><BuddyProvider><QuizApp /></BuddyProvider></MemoryRouter>));
    expect(screen.getByText('Прашање 1 од 40')).toBeInTheDocument();
    expect(screen.getByText('Со свое темпо 🌱')).toBeInTheDocument();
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
