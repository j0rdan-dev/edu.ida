import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import QuestionNarration from '@/components/quiz/QuestionNarration';

const recording = 'audio/grade1/test.mp3';
const makeSynth = () => Object.assign(new EventTarget(), { getVoices: vi.fn(() => [] as SpeechSynthesisVoice[]), cancel: vi.fn(), speak: vi.fn() });
let synth: ReturnType<typeof makeSynth>;
let play: ReturnType<typeof vi.spyOn>;
let pause: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers();
  synth = makeSynth();
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('question narration', () => {
  it('plays the local recording directly on click even without system speech voices', async () => {
    const { container } = render(<QuestionNarration text="Колку јаболка има?" audio={recording} />);
    const audio = container.querySelector('audio')!;
    expect(audio).toHaveAttribute('src', `${import.meta.env.BASE_URL}${recording}`);
    expect(audio).toHaveAttribute('preload', 'none');
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    expect(play).toHaveBeenCalledOnce();
    expect(synth.speak).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Стоп' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.ended(audio);
    expect(screen.getByRole('button', { name: 'Слушни' })).toBeInTheDocument();
    await act(async () => {});
  });

  it('stops and replays from the beginning, and pauses on unmount', () => {
    const { container, unmount } = render(<QuestionNarration text="Број." audio={recording} />);
    const audio = container.querySelector('audio')!;
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    audio.currentTime = 1.5;
    fireEvent.click(screen.getByRole('button', { name: 'Стоп' }));
    expect(audio.currentTime).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    expect(play).toHaveBeenCalledTimes(2);
    const pauses = pause.mock.calls.length;
    unmount();
    expect(pause.mock.calls.length).toBeGreaterThan(pauses);
  });

  it('ignores playback rejection from an abandoned question', async () => {
    let reject: (reason: Error) => void;
    play.mockImplementationOnce(() => new Promise<void>((_, rejectPlay) => { reject = rejectPlay; }));
    const { rerender } = render(<QuestionNarration text="Прво." audio={recording} />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    rerender(<QuestionNarration text="Второ." audio="audio/grade1/second.mp3" />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    await act(async () => reject!(new DOMException('Old playback', 'NotAllowedError')));
    expect(screen.getByRole('button', { name: 'Стоп' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('stops narration and ignores late playback errors once an answer is selected', async () => {
    let reject: (reason: Error) => void;
    play.mockImplementationOnce(() => new Promise<void>((_, rejectPlay) => { reject = rejectPlay; }));
    const { container, rerender } = render(<QuestionNarration text="Прво." audio={recording} />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    const audio = container.querySelector('audio')!;
    audio.currentTime = 1;
    rerender(<QuestionNarration text="Прво." audio={recording} disabled />);
    expect(audio.currentTime).toBe(0);
    expect(screen.getByRole('button', { name: 'Слушни' })).toBeDisabled();
    await act(async () => reject!(new DOMException('Old playback', 'NotAllowedError')));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it('allows retry after a browser playback rejection', async () => {
    play.mockRejectedValueOnce(new DOMException('Gesture required', 'NotAllowedError'));
    render(<QuestionNarration text="Број." audio={recording} />);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Слушни' })));
    expect(screen.getByRole('status')).toHaveTextContent('Допри „Слушни“ повторно');
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    expect(play).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('waits for desktop voiceschanged and cancels native narration on exit', () => {
    const { unmount } = render(<QuestionNarration text="Колку е часот?" />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    expect(synth.speak).not.toHaveBeenCalled();
    const voice = { lang: 'mk-MK' } as SpeechSynthesisVoice;
    synth.getVoices.mockReturnValue([voice]);
    act(() => synth.dispatchEvent(new Event('voiceschanged')));
    expect(synth.speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: 'Колку е часот?', voice }));
    unmount();
    expect(synth.cancel).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(3000));
    expect(synth.speak).toHaveBeenCalledOnce();
  });

  it('does not restart narration after leaving while waiting for voices', () => {
    const { unmount } = render(<QuestionNarration text="Прво." />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    unmount();
    synth.getVoices.mockReturnValue([{ lang: 'mk-MK' } as SpeechSynthesisVoice]);
    act(() => {
      synth.dispatchEvent(new Event('voiceschanged'));
      vi.advanceTimersByTime(3000);
    });
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it('reports an unavailable recording and voice without getting stuck', () => {
    const { container } = render(<QuestionNarration text="Прво." audio={recording} />);
    fireEvent.click(screen.getByRole('button', { name: 'Слушни' }));
    fireEvent.error(container.querySelector('audio')!);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('status')).toHaveTextContent('Звукот не е достапен');
    expect(screen.getByRole('button', { name: 'Слушни' })).toBeInTheDocument();
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
