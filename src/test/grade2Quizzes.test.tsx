import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { grades } from '@/data/categories';
import { getNumberOfQuestionsForCategory } from '@/lib/quizConfig';
import { getPageMetadata } from '@/lib/seo';
import { BuddyProvider } from '@/context/BuddyContext';
import QuizApp from '@/components/quiz/QuizApp';
import type { QuizQuestion } from '@/types/quiz';

const grade = grades.find(g => g.id === 'grade2')!;
const loadBank = (file: string) => JSON.parse(readFileSync(`public/${file.slice(import.meta.env.BASE_URL.length)}`, 'utf8'));
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('second-grade textbook quizzes', () => {
  it('offers the four subjects with 100-question topic pools and ten-question attempts', () => {
    expect(grade.enabled).toBe(true);
    expect(grade.subjects.map(s => s.id)).toEqual(['matematika-2', 'makedonski-jazik-2', 'prirodni-nauki-2', 'opstestvo-2']);
    expect(grade.subjects.map(s => s.categories.length)).toEqual([5, 3, 5, 3]);
    for (const subject of grade.subjects) for (const category of subject.categories) {
      expect(getNumberOfQuestionsForCategory(category)).toBe(10);
      expect(category.untimed).not.toBe(true);
      const bank = loadBank(category.file);
      expect(bank.Questions).toHaveLength(100);
      expect(new Set(bank.Questions.map((q: QuizQuestion) => `${q.Question}|${q.image || ''}`)).size).toBe(100);
      for (const key of ['OptionA', 'OptionB', 'OptionC', 'OptionD']) {
        expect(bank.Questions.filter((q: QuizQuestion) => q.CorrectAnswer === key)).toHaveLength(25);
      }
      const url = `/grade/grade2/subject/${subject.id}/category/${category.id}/`;
      expect(getPageMetadata(url).robots).toMatch(/^index/);
      expect(getPageMetadata(url).title).toContain(category.label);
    }
  });

  it.each(['multiple-choice', 'paper'] as const)('samples ten distinct questions and resamples on restart in %s mode', async mode => {
    vi.useFakeTimers();
    const category = grade.subjects[0].categories[0];
    const bank = loadBank(category.file);
    const original = JSON.stringify(bank);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => bank }));
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    await act(async () => render(<MemoryRouter initialEntries={[`/grade/grade2/subject/matematika-2/category/${category.id}/quiz?mode=${mode}`]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><BuddyProvider><QuizApp /></BuddyProvider></MemoryRouter>));
    const collect = async () => {
      const seen: string[] = [];
      for (let i = 0; i < 10; i++) {
        expect(screen.getByText(`Прашање ${i + 1} од 10`)).toBeInTheDocument();
        const prompt = screen.getByRole('heading', { level: 2 }).textContent!;
        seen.push(prompt);
        const question = bank.Questions.find((q: QuizQuestion) => q.Question === prompt);
        if (mode === 'paper') {
          await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Наредно прашање' })));
        } else {
          // Option badges add a Cyrillic letter before the answer label.
          const correct = screen.getAllByRole('button').find(b => b.textContent?.trim().slice(1).trim() === question[question.CorrectAnswer]);
          expect(correct).toBeDefined();
          fireEvent.click(correct!);
          await act(async () => vi.advanceTimersByTime(1400));
        }
      }
      expect(new Set(seen).size).toBe(10);
      return seen;
    };
    const first = await collect();
    if (mode === 'multiple-choice') expect(screen.getByText('100%')).toBeInTheDocument();
    random.mockReturnValue(0);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Рестарт' })));
    const second = await collect();
    expect(second).not.toEqual(first);
    expect(second.some(q => !first.includes(q))).toBe(true);
    expect(JSON.stringify(bank)).toBe(original);
  });
});
