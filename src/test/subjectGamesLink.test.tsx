import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SubjectSelect from '@/components/quiz/SubjectSelect';
import Games from '@/pages/Games';
import { grades } from '@/data/categories';
import { educationalGames } from '@/data/educationalGames';

const gradeFor = (number: number) => grades.find(grade => grade.id === `grade${number}`)!;

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); });

describe('games access from subject selection', () => {
  it.each([1, 4, 5])('links grade %s to its games after the subjects and before textbooks', number => {
    const grade = gradeFor(number);
    render(<MemoryRouter><SubjectSelect grade={grade} onBack={vi.fn()} /></MemoryRouter>);

    const gameLink = screen.getByRole('link', { name: `Игри за ${number} одделение` });
    expect(gameLink).toHaveAttribute('href', `/games/?grade=${number}`);
    const hrefs = screen.getAllByRole('link').map(link => link.getAttribute('href'));
    expect(hrefs).toEqual([
      ...grade.subjects.map(subject => `/grade/${grade.id}/subject/${subject.id}/`),
      `/games/?grade=${number}`,
      `/grade/${grade.id}/textbooks/`,
    ]);
  });

  it.each([2, 3])('keeps the subjects and textbooks available without a games link for grade %s', number => {
    const grade = gradeFor(number);
    render(<MemoryRouter><SubjectSelect grade={grade} onBack={vi.fn()} /></MemoryRouter>);

    expect(screen.queryByRole('link', { name: /Игри за \d одделение/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([
      ...grade.subjects.map(subject => `/grade/${grade.id}/subject/${subject.id}/`),
      `/grade/${grade.id}/textbooks/`,
    ]);
  });

  it('opens the catalog with grade 4 selected and shows exactly the games offered for that grade', () => {
    render(<MemoryRouter initialEntries={['/grade/grade4/']}>
      <Routes>
        <Route path="/grade/grade4/" element={<SubjectSelect grade={gradeFor(4)} onBack={vi.fn()} />} />
        <Route path="/games/" element={<Games />} />
      </Routes>
    </MemoryRouter>);

    fireEvent.click(screen.getByRole('link', { name: 'Игри за 4 одделение' }));
    expect(screen.getByRole('combobox', { name: 'Одделение' })).toHaveValue('4');
    const catalog = screen.getByRole('region', { name: 'Достапни игри' });
    const cards = within(catalog).getAllByRole('article');
    const expected = educationalGames.filter(game => game.gradeLevels.includes(4));
    expect(cards).toHaveLength(expected.length);
    expect(cards.map(card => within(card).getByRole('link').getAttribute('href')).sort()).toEqual(
      expected.map(game => game.path).sort(),
    );
    for (const game of educationalGames.filter(game => !game.gradeLevels.includes(4))) {
      expect(within(catalog).queryByRole('heading', { name: game.name })).not.toBeInTheDocument();
    }
  });
});
