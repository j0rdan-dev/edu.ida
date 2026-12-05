import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PuppetTheatre from '@/components/games/first-grade/PuppetTheatre';

const STORAGE_KEY = 'edu-ida-play:puppet-theatre';
const defaults = [
  { actor: 0, place: 0, action: 0 },
  { actor: 1, place: 1, action: 1 },
  { actor: 2, place: 2, action: 2 },
];
const props = () => ({ onInteract: vi.fn(), narrate: vi.fn(), playSound: vi.fn() });
const selectScene = (number: number) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Сцена ${number}:`) }));
const advanceScene = () => act(() => vi.advanceTimersByTime(5500));
// jsdom dispatches localStorage events on a separate zero-delay timer.
const flushStorageEvents = () => act(() => vi.advanceTimersByTime(0));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('first-grade puppet theatre', () => {
  it('edits the three scenes independently and restores the child’s story when reopened', () => {
    const p = props();
    const { unmount } = render(<PuppetTheatre {...p} />);

    fireEvent.click(screen.getByRole('button', { name: 'Мечето' }));
    fireEvent.click(screen.getByRole('button', { name: 'во домот' }));
    fireEvent.click(screen.getByRole('button', { name: 'игра со топка' }));
    expect(screen.getByRole('img', { name: 'Мечето игра со топка во домот.' })).toBeInTheDocument();
    expect(p.narrate).toHaveBeenLastCalledWith('story-2-2-2');

    selectScene(2);
    expect(screen.getByRole('img', { name: 'Лисичето скока во дворот.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Зајачето' }));
    selectScene(3);
    expect(screen.getByRole('img', { name: 'Мечето игра со топка во домот.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'танцува' }));

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([
      { actor: 2, place: 2, action: 2 },
      { actor: 0, place: 1, action: 1 },
      { actor: 2, place: 2, action: 0 },
    ]);
    unmount();
    render(<PuppetTheatre {...props()} />);
    expect(screen.getByRole('img', { name: 'Мечето игра со топка во домот.' })).toBeInTheDocument();
    selectScene(2);
    expect(screen.getByRole('img', { name: 'Зајачето скока во дворот.' })).toBeInTheDocument();
    selectScene(3);
    expect(screen.getByRole('img', { name: 'Мечето танцува во домот.' })).toBeInTheDocument();
  });

  it('plays the story in order, gives each scene time to be heard, and replays from the beginning', () => {
    const p = props();
    render(<PuppetTheatre {...p} />);
    selectScene(3);
    const play = screen.getByRole('button', { name: 'Пушти ја претставата' });
    act(() => {
      play.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      // Audio must start in the gesture, before React commits playback effects.
      expect(p.narrate.mock.calls).toEqual([['story-0-0-0']]);
    });
    expect(p.narrate.mock.calls).toEqual([['story-0-0-0']]);
    expect(p.onInteract.mock.invocationCallOrder[1]).toBeLessThan(p.narrate.mock.invocationCallOrder[0]);
    expect(screen.getByRole('button', { name: /^Сцена 1:/ })).toHaveAttribute('aria-pressed', 'true');
    act(() => vi.advanceTimersByTime(5499));
    expect(p.narrate).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(1));
    expect(p.narrate).toHaveBeenLastCalledWith('story-1-1-1');
    expect(screen.getByRole('button', { name: /^Сцена 2:/ })).toHaveAttribute('aria-pressed', 'true');
    advanceScene();
    expect(p.narrate).toHaveBeenLastCalledWith('story-2-2-2');
    advanceScene();
    expect(screen.getByRole('button', { name: 'Пушти ја претставата' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Браво, режисеру!')).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: 'Пушти ја претставата' }));
    expect(p.narrate.mock.calls).toEqual([
      ['story-0-0-0'], ['story-1-1-1'], ['story-2-2-2'], ['story-0-0-0'],
    ]);
    expect(screen.queryByText('Браво, режисеру!')).not.toBeInTheDocument();
  });

  it('stops automatic playback immediately without changing the child’s saved scenes', () => {
    const p = props();
    render(<PuppetTheatre {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Пушти ја претставата' }));
    advanceScene();
    fireEvent.click(screen.getByRole('button', { name: 'Запри ја претставата' }));
    expect(vi.getTimerCount()).toBe(0);
    const callsAtStop = p.narrate.mock.calls.length;
    act(() => vi.advanceTimersByTime(30000));
    expect(p.narrate).toHaveBeenCalledTimes(callsAtStop);
    expect(screen.getByRole('button', { name: /^Сцена 2:/ })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(defaults);
    expect(p.onInteract).toHaveBeenCalledTimes(2);
  });

  it('lets the child interrupt playback by editing a scene, then keeps the new choice on screen', () => {
    const p = props();
    render(<PuppetTheatre {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Пушти ја претставата' }));
    act(() => vi.advanceTimersByTime(2500));
    fireEvent.click(screen.getByRole('button', { name: 'Лисичето' }));
    expect(screen.getByRole('button', { name: 'Пушти ја претставата' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Лисичето танцува во шумата.' })).toBeInTheDocument();
    expect(p.narrate).toHaveBeenLastCalledWith('story-1-0-0');
    expect(p.playSound).toHaveBeenCalledOnce();
    flushStorageEvents();
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(30000));
    expect(p.narrate).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: /^Сцена 1:/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('cancels the current sequence when selecting another scene or leaving the game', () => {
    const p = props();
    const { unmount } = render(<PuppetTheatre {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Пушти ја претставата' }));
    selectScene(3);
    flushStorageEvents();
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(30000));
    expect(p.narrate).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: /^Сцена 3:/ })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Пушти ја претставата' }));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(30000));
    expect(p.narrate).toHaveBeenCalledTimes(2);
  });

  it.each([
    '{broken json',
    JSON.stringify([{ actor: 0, place: 0, action: 0 }]),
    JSON.stringify([null, {}, {}]),
    JSON.stringify([{ actor: 7, place: 0, action: 0 }, defaults[1], defaults[2]]),
  ])('safely starts a fresh story when saved data is malformed: %s', saved => {
    localStorage.setItem(STORAGE_KEY, saved);
    render(<PuppetTheatre {...props()} />);
    expect(screen.getByRole('img', { name: 'Зајачето танцува во шумата.' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(defaults);
  });

  it('offers open creation with picture choices rather than scores, questions, or an answer flow', () => {
    const p = props();
    render(<PuppetTheatre {...p} />);
    expect(screen.getByRole('heading', { name: 'Моето театарче' })).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: /^Сцена [123]:/ })).toHaveLength(3);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByText(/поени|прашање \d|точен одговор|неточен|резултат/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /продолжи|следно|провери/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Слушни како се игра' }));
    expect(p.narrate).toHaveBeenLastCalledWith('theatre-help');
  });
});
