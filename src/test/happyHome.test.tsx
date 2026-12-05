import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HappyHome from '@/components/games/first-grade/HappyHome';

const stateKey = 'edu-ida-play:happy-home';
const props = () => ({ onInteract: vi.fn(), narrate: vi.fn(), playSound: vi.fn() });
const savedHome = () => JSON.parse(localStorage.getItem(stateKey) || 'null');
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('first-grade shared home play', () => {
  it('lets a child tidy any toy into the basket and bring all toys out to play again', () => {
    const p = props();
    render(<HappyHome {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Прибери мече во кошничката' }));
    expect(screen.queryByRole('button', { name: 'Прибери мече во кошничката' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Прибери топка во кошничката' })).toBeInTheDocument();
    expect(savedHome().toys).toEqual([false, false, true]);
    fireEvent.click(screen.getByRole('button', { name: 'Прибери топка во кошничката' }));
    fireEvent.click(screen.getByRole('button', { name: 'Прибери коцка во кошничката' }));
    expect(savedHome().toys).toEqual([true, true, true]);
    fireEvent.click(screen.getByRole('button', { name: 'Извади ги играчките од кошничката за повторно играње' }));
    expect(savedHome().toys).toEqual([false, false, false]);
    expect(screen.getByRole('button', { name: 'Прибери мече во кошничката' })).toBeInTheDocument();
    expect(p.narrate).toHaveBeenCalledWith('home-tidy');
    expect(p.onInteract.mock.invocationCallOrder[0]).toBeLessThan(p.playSound.mock.invocationCallOrder[0]);
    expect(p.playSound.mock.invocationCallOrder[0]).toBeLessThan(p.narrate.mock.invocationCallOrder[0]);
  });

  it('sets the shared table one plate at a time, clears it and restores saved play', () => {
    const p = props();
    const view = render(<HappyHome {...p} />);
    for (let plate = 1; plate <= 3; plate++) {
      fireEvent.click(screen.getByRole('button', { name: 'Стави чинија на масата' }));
      expect(screen.getByLabelText(`${plate} чинии на масата`)).toBeInTheDocument();
    }
    view.unmount();
    render(<HappyHome {...p} />);
    expect(screen.getByLabelText('3 чинии на масата')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Прибери ги чиниите на полицата' }));
    expect(screen.getByLabelText('0 чинии на масата')).toBeInTheDocument();
    expect(savedHome().plates).toBe(0);
    expect(p.narrate).toHaveBeenCalledWith('home-table');
  });

  it('changes a drooping plant into a watered flowering plant without gating the other rooms', () => {
    const p = props();
    render(<HappyHome {...p} />);
    expect(screen.getByRole('img', { name: 'Растение со спуштени листови' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Полеј го растението со малку вода' }));
    expect(screen.getByRole('img', { name: 'Полеано растение со исправени листови и цвет' })).toBeInTheDocument();
    expect(savedHome().watered).toBe(true);
    expect(p.narrate).toHaveBeenCalledWith('home-water');
    expect(screen.getByRole('button', { name: 'Прибери топка во кошничката' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Стави чинија на масата' })).toBeEnabled();
  });

  it('shows water for wetting and rinsing and turns it off while soaping and drying', () => {
    const p = props();
    const { container } = render(<HappyHome {...p} />);
    const runningWater = () => container.querySelector('.home-running-water');
    expect(runningWater()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Намокри ги рацете' }));
    expect(runningWater()).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Насапуни ги рацете со затворена чешма' }));
    expect(runningWater()).toBeNull();
    expect(container.querySelector('.home-bathroom')).toHaveClass('wash-step-2');
    fireEvent.click(screen.getByRole('button', { name: 'Исплакни ги рацете' }));
    expect(runningWater()).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Избриши ги рацете со крпа' }));
    expect(runningWater()).toBeNull();
    expect(screen.getByRole('button', { name: 'Измиј ги рацете повторно' })).toBeInTheDocument();
    expect(savedHome().wash).toBe(4);
    expect(p.narrate).toHaveBeenCalledTimes(4);
    expect(p.narrate).toHaveBeenLastCalledWith('home-wash');
  });

  it('lets the cat rest at night and starts a fresh day at sunrise', () => {
    const p = props();
    render(<HappyHome {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Полеј го растението со малку вода' }));
    fireEvent.click(screen.getByRole('button', { name: 'Стави чинија на масата' }));
    fireEvent.click(screen.getByRole('button', { name: 'Добра ноќ' }));
    expect(screen.getByRole('img', { name: 'Мачето спие' })).toBeInTheDocument();
    expect(savedHome()).toMatchObject({ night: true, watered: true, plates: 1 });
    expect(p.narrate).toHaveBeenLastCalledWith('home-night');
    fireEvent.click(screen.getByRole('button', { name: 'Добро утро, нов ден' }));
    expect(savedHome()).toEqual({ toys: [false, false, false], plates: 0, watered: false, wash: 0, night: false });
    expect(screen.getByRole('img', { name: 'Мачето ни прави друштво' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Полеј го растението со малку вода' }));
    fireEvent.click(screen.getByRole('button', { name: 'Нов ден во домот' }));
    expect(savedHome().watered).toBe(false);
  });

  it.each(['{broken', JSON.stringify({ toys: [false], plates: 99, watered: true, wash: -1, night: false })])('recovers safely from invalid saved play: %s', value => {
    localStorage.setItem(stateKey, value);
    render(<HappyHome {...props()} />);
    expect(screen.getByRole('button', { name: 'Намокри ги рацете' })).toBeInTheDocument();
    expect(savedHome()).toEqual({ toys: [false, false, false], plates: 0, watered: false, wash: 0, night: false });
  });
});
