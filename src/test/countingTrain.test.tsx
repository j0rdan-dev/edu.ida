import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CountingTrain from '@/components/games/first-grade/CountingTrain';

const storageKey = 'edu-ida-play:counting-train';
const props = () => ({ onInteract: vi.fn(), narrate: vi.fn(), playSound: vi.fn() });
const wagons = () => screen.getAllByRole('button', { name: /^Вагон \d+:/ });
const wagon = (number: number) => screen.getByRole('button', { name: new RegExp(`^Вагон ${number}:`) });
const addWagon = () => screen.getByRole('button', { name: 'Додај еден вагон' });
const removeWagon = () => screen.getByRole('button', { name: 'Откачи еден вагон' });

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

describe('counting train open play', () => {
  it('starts with three numbered wagons, two passengers, and an unstarted journey', () => {
    render(<CountingTrain {...props()} />);
    expect(wagons()).toHaveLength(3);
    expect(wagon(1)).toHaveAttribute('aria-pressed', 'true');
    expect(wagon(2)).toHaveAttribute('aria-pressed', 'true');
    expect(wagon(3)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveAccessibleName('2 патници');
    expect(screen.getByRole('button', { name: 'Тргни!' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('lets animals board and leave, announcing the live count down to zero', () => {
    const p = props();
    const { container } = render(<CountingTrain {...p} />);
    fireEvent.click(wagon(3));
    expect(wagon(3)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveAccessibleName('3 патници');
    expect(container.querySelector('.ct-maths')).toHaveTextContent('2+1=3');
    expect(p.narrate).toHaveBeenLastCalledWith('count-3');
    expect(p.onInteract.mock.invocationCallOrder[0]).toBeLessThan(p.narrate.mock.invocationCallOrder[0]);

    fireEvent.click(wagon(3));
    expect(wagon(3)).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('.ct-maths')).toHaveTextContent('3−1=2');
    fireEvent.click(wagon(1));
    fireEvent.click(wagon(2));
    expect(screen.getByRole('status')).toHaveAccessibleName('0 патници');
    expect(p.narrate.mock.calls.map(([key]) => key)).toEqual(['count-3', 'count-2', 'count-1', 'count-0']);
    expect(p.onInteract).toHaveBeenCalledTimes(4);
  });

  it('removes a detached passenger from the count and reattaches an empty wagon', () => {
    const p = props();
    const { container } = render(<CountingTrain {...p} />);
    fireEvent.click(removeWagon()); // The third wagon is empty.
    expect(wagons()).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveAccessibleName('2 патници');
    expect(p.onInteract.mock.invocationCallOrder[0]).toBeLessThan(p.playSound.mock.invocationCallOrder[0]);
    fireEvent.click(removeWagon()); // The second wagon carries an animal.
    expect(wagons()).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveAccessibleName('1 патници');
    expect(container.querySelector('.ct-maths')).toHaveTextContent('2−1=1');
    expect(p.narrate).toHaveBeenCalledExactlyOnceWith('count-1');

    fireEvent.click(addWagon());
    expect(wagons()).toHaveLength(2);
    expect(wagon(2)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveAccessibleName('1 патници');
    expect(p.onInteract).toHaveBeenCalledTimes(3);
  });

  it('keeps train size within one and ten wagons without disabling passenger play', () => {
    const p = props();
    render(<CountingTrain {...p} />);
    for (let index = 0; index < 9; index++) fireEvent.click(addWagon());
    expect(wagons()).toHaveLength(10);
    expect(addWagon()).toBeDisabled();
    expect(p.onInteract).toHaveBeenCalledTimes(7);
    fireEvent.click(wagon(10));
    expect(wagon(10)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveAccessibleName('3 патници');

    for (let index = 0; index < 12; index++) fireEvent.click(removeWagon());
    expect(wagons()).toHaveLength(1);
    expect(removeWagon()).toBeDisabled();
    fireEvent.click(wagon(1));
    expect(screen.getByRole('status')).toHaveAccessibleName('0 патници');
  });

  it('persists the created train and restores its passengers without restarting a journey', () => {
    const p = props();
    const firstVisit = render(<CountingTrain {...p} />);
    fireEvent.click(addWagon());
    fireEvent.click(wagon(4));
    fireEvent.click(screen.getByRole('button', { name: 'Тргни!' }));
    const saved = JSON.parse(localStorage.getItem(storageKey)!);
    expect(saved.wagons).toBe(4);
    expect(saved.passengers).toEqual([true, true, false, true, false, false, false, false, false, false]);
    firstVisit.unmount();

    render(<CountingTrain {...props()} />);
    expect(wagons()).toHaveLength(4);
    expect(wagon(4)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveAccessibleName('3 патници');
    expect(screen.getByRole('button', { name: 'Тргни!' })).toHaveAttribute('aria-pressed', 'false');
  });

  it.each([
    'not valid JSON',
    'null',
    JSON.stringify({ wagons: 0, passengers: Array(10).fill(false) }),
    JSON.stringify({ wagons: 11, passengers: Array(10).fill(false) }),
    JSON.stringify({ wagons: 2.5, passengers: Array(10).fill(false) }),
    JSON.stringify({ wagons: 3, passengers: [true] }),
    JSON.stringify({ wagons: 3, passengers: Array(10).fill(1) }),
  ])('recovers a usable toy from malformed saved state: %s', (saved) => {
    localStorage.setItem(storageKey, saved);
    render(<CountingTrain {...props()} />);
    expect(wagons()).toHaveLength(3);
    expect(screen.getByRole('status')).toHaveAccessibleName('2 патници');
    fireEvent.click(wagon(3));
    expect(screen.getByRole('status')).toHaveAccessibleName('3 патници');
  });

  it('starts and stops the journey while keeping passenger play available', () => {
    const p = props();
    const { container } = render(<CountingTrain {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Тргни!' }));
    expect(container.querySelector('section')).toHaveClass('ct-travelling');
    expect(screen.getByRole('button', { name: 'Застани' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(wagon(3));
    expect(screen.getByRole('status')).toHaveAccessibleName('3 патници');
    fireEvent.click(screen.getByRole('button', { name: 'Застани' }));
    expect(container.querySelector('section')).not.toHaveClass('ct-travelling');
    expect(screen.getByRole('button', { name: 'Тргни!' })).toHaveAttribute('aria-pressed', 'false');
    expect(p.playSound).toHaveBeenCalledTimes(2);
    expect(p.onInteract).toHaveBeenCalledTimes(3);
    expect(p.narrate).toHaveBeenCalledExactlyOnceWith('count-3');
  });
});
