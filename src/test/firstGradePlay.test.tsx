import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firstGradePlayGames } from '@/data/firstGradePlay';
import { educationalGames, readCatalogGameProgress } from '@/data/educationalGames';
import { playroomRecordings } from '@/data/firstGradePlayAudio';
import { getIndexablePaths, getPageMetadata } from '@/lib/seo';
import Games from '@/pages/Games';
import FirstGradePlayroom from '@/pages/FirstGradePlayroom';
import { moveToy, type TrackSurface } from '@/components/games/first-grade/rollingPhysics';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('first-grade open play', () => {
  it('finds four games for grade one from its direct catalog link, with covers and source references', () => {
    render(<MemoryRouter initialEntries={['/games/?grade=1']}><Games /></MemoryRouter>);
    expect(screen.getAllByRole('article')).toHaveLength(4);
    for (const game of firstGradePlayGames) {
      expect(educationalGames.find(item => item.id === game.id)).toBeDefined();
      expect(screen.getByRole('link', { name: `Играј: ${game.name}` })).toHaveAttribute('href', game.path);
      expect(getIndexablePaths()).toContain(game.path);
      expect(getPageMetadata(game.path).description).toContain('слободна игра');
      expect(readFileSync(`public${game.imagePath}`, 'utf8')).toContain('<svg');
      expect(game.pages).not.toBe('');
      expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    }
  });

  it('ships recordings for guidance, every count, and all 27 original story sentences', () => {
    expect(Object.keys(playroomRecordings)).toHaveLength(50);
    for (const {file, text} of Object.values(playroomRecordings)) {
      expect(text.length).toBeGreaterThan(2);
      expect(readFileSync(`public/${file}`).length).toBeGreaterThan(1000);
    }
  });

  it('plays local help, counts on a toy interaction, mutes and stops all audio on exit', () => {
    const game = firstGradePlayGames[0];
    const { container, unmount } = render(<MemoryRouter><FirstGradePlayroom game={game} /></MemoryRouter>);
    const audio = container.querySelector<HTMLAudioElement>('audio[data-playroom-narration]')!;
    fireEvent.click(screen.getByRole('button', { name: 'Слушни упатство' }));
    expect(audio.src).toContain('train-help.mp3');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: /Вагон 1:/ }));
    expect(audio.src).toContain('count-1.mp3');
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    fireEvent.click(screen.getByRole('button', { name: 'Исклучи звук' }));
    const calls = vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: /Вагон 1:/ }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(calls);
    fireEvent.click(screen.getByRole('button', { name: 'Вклучи звук' }));
    fireEvent.click(screen.getByRole('button', { name: 'Слушни упатство' }));
    const pauses = vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length;
    unmount();
    expect(vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length).toBeGreaterThan(pauses);
    expect(document.body).not.toHaveClass('firstgrade-play-active');
  });

  it('ignores rejection from an abandoned recording and remains usable with blocked storage', async () => {
    let reject!: (error: Error) => void;
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(() => new Promise<void>((_, r) => { reject = r; }));
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('blocked'); });
    const { unmount } = render(<MemoryRouter><FirstGradePlayroom game={firstGradePlayGames[0]} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни упатство' }));
    fireEvent.click(screen.getByRole('button', { name: /Вагон 1:/ }));
    await act(async () => reject(new DOMException('Old audio', 'NotAllowedError')));
    expect(screen.queryByText(/Допри „Слушни“ повторно/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Вагон 1:/ })).toHaveAttribute('aria-pressed', 'false');
    unmount();
  });

  it('stops audio directly when Back is clicked, before the next page has finished loading', () => {
    render(<MemoryRouter><FirstGradePlayroom game={firstGradePlayGames[0]} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни упатство' }));
    const pauses = vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length;
    fireEvent.click(screen.getByRole('link', { name: 'Назад до игрите за прво одделение' }));
    expect(vi.mocked(HTMLMediaElement.prototype.pause).mock.calls.length).toBeGreaterThan(pauses);
  });
});

describe('rolling toy motion', () => {
  const run = (surface: TrackSurface, velocity = 24) => {
    let motion = { position: 45, velocity };
    for (let i = 0; i < 1000 && motion.velocity !== 0; i++) motion = moveToy(motion, surface, 1 / 60);
    return motion;
  };
  it('lets a toy travel farther on ice and less far on grass with the same push', () => {
    const grass = run('grass'), wood = run('wood'), ice = run('ice');
    expect(grass.position).toBeGreaterThan(45);
    expect(grass.position).toBeLessThan(wood.position);
    expect(wood.position).toBeLessThan(ice.position);
    expect(ice.velocity).toBe(0);
  });
  it('moves left when pulled, stops at the boundary, and does not move without a push', () => {
    expect(run('wood', -24).position).toBeLessThan(45);
    expect(run('ice', -65)).toEqual({ position: 5, velocity: 0 });
    expect(moveToy({ position: 45, velocity: 0 }, 'wood', 0.05)).toEqual({ position: 45, velocity: 0 });
  });
});
