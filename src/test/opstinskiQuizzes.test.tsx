import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { grades } from '@/data/categories';
import { getNumberOfQuestionsForCategory } from '@/lib/quizConfig';
import { getPageMetadata } from '@/lib/seo';
import { BuddyProvider } from '@/context/BuddyContext';
import QuizApp from '@/components/quiz/QuizApp';
import type { QuizData, QuizQuestion, OptionKey } from '@/types/quiz';

const keys: OptionKey[] = ['OptionA', 'OptionB', 'OptionC', 'OptionD'];
const contests = [4, 5].map(grade => {
  const subject = grades.find(g => g.id === `grade${grade}`)!.subjects.find(s => s.id === `matematika-${grade}`)!;
  const category = subject.categories.find(c => c.id === `opstinski-natprevar-${grade}`)!;
  return { grade, subject, category };
});
const loadBank = (file: string): QuizData => JSON.parse(readFileSync(`public/${file.slice(import.meta.env.BASE_URL.length)}`, 'utf8'));

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('municipal mathematics competitions', () => {
  it.each(contests)('registers a balanced 200-question pool for grade $grade', ({ grade, subject, category }) => {
    expect(category.label).toBe('Општински натпревар');
    expect(getNumberOfQuestionsForCategory(category)).toBe(10);
    const bank = loadBank(category.file);
    expect(Object.keys(bank)).toEqual(['Questions']);
    expect(bank.Questions).toHaveLength(200);
    expect(new Set(bank.Questions.map(q => `${q.Question}|${q.image || ''}`)).size).toBe(200);
    for (const key of keys) expect(bank.Questions.filter(q => q.CorrectAnswer === key)).toHaveLength(50);
    let illustrations = 0;
    for (const question of bank.Questions) {
      expect(question.Question.trim()).not.toBe('');
      expect(keys).toContain(question.CorrectAnswer);
      expect(new Set(keys.map(key => question[key].trim())).size).toBe(4);
      if (question.image) {
        illustrations++;
        expect(question.imageAlt?.trim()).toBeTruthy();
        expect(question.image).toMatch(/^data:image\/png;base64,/);
        const png = Buffer.from(question.image.split(',')[1], 'base64');
        expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([640, 320]);
      }
    }
    expect(illustrations).toBe(100);
    expect(new Set(bank.Questions.filter(q => q.image).map(q => q.image)).size).toBe(100);
    const metadata = getPageMetadata(`/grade/grade${grade}/subject/${subject.id}/category/${category.id}/`);
    expect(metadata.title).toContain('Општински натпревар');
    expect(metadata.robots).toMatch(/^index/);
  });

  it.each(contests.flatMap(contest => (['multiple-choice', 'paper'] as const).map(mode => ({ ...contest, mode }))))(
    'draws ten distinct questions again on restart: grade $grade, $mode',
    async ({ grade, subject, category, mode }) => {
      vi.useFakeTimers();
      const bank = loadBank(category.file);
      const original = JSON.stringify(bank);
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => bank }));
      const random = vi.spyOn(Math, 'random').mockReturnValue(0.999);
      const path = `/grade/grade${grade}/subject/${subject.id}/category/${category.id}/quiz?mode=${mode}`;
      await act(async () => render(<MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><BuddyProvider><QuizApp /></BuddyProvider></MemoryRouter>));
      const collect = async () => {
        const seen: string[] = [];
        for (let index = 0; index < 10; index++) {
          expect(screen.getByText(`Прашање ${index + 1} од 10`)).toBeInTheDocument();
          const prompt = screen.getByRole('heading', { level: 2 }).textContent!;
          const renderedImage = screen.queryAllByRole('img').map(image => image.getAttribute('src')).find(src => src?.startsWith('data:image/png'));
          const question = bank.Questions.find(q => q.Question === prompt && (q.image || undefined) === renderedImage) as QuizQuestion;
          expect(question).toBeDefined();
          seen.push(`${prompt}|${question.image || ''}`);
          if (mode === 'paper') {
            await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Наредно прашање' })));
          } else {
            const correct = screen.getAllByRole('button').find(button => button.textContent?.trim().slice(1).trim() === question[question.CorrectAnswer]);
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
      expect(second.some(prompt => !first.includes(prompt))).toBe(true);
      expect(JSON.stringify(bank)).toBe(original);
    },
    15000,
  );
});
