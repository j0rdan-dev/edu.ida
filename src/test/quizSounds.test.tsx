import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuddyProvider } from "@/context/BuddyContext";
import { grades } from "@/data/categories";
import QuestionCard from "@/components/quiz/QuestionCard";
import QuizApp from "@/components/quiz/QuizApp";
import type { QuizQuestion } from "@/types/quiz";

const storageKey = "edu.ida.quiz-sound-enabled";
const question: QuizQuestion = {
  Question: "Choose an answer",
  OptionA: "Correct answer",
  OptionB: "Wrong answer",
  OptionC: "Another answer",
  OptionD: "Last answer",
  CorrectAnswer: "OptionA",
};
const grade = grades.find((grade) => grade.id === "grade2")!;
const subject = grade.subjects[0];
const category = subject.categories[0];
const categoryPath = `/grade/${grade.id}/subject/${subject.id}/category/${category.id}`;
const toggle = () => screen.getByRole("button", { name: "Звучни ефекти" });
const choose = (correct = true) => fireEvent.click(screen.getByRole("button", { name: correct ? /Correct answer/ : /Wrong answer/ }));
const tick = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds));

async function renderQuiz(path = categoryPath) {
  return act(async () => render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <BuddyProvider><QuizApp /></BuddyProvider>
    </MemoryRouter>,
  ));
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ Questions: [question, { ...question, Question: "Choose again" }] }),
  }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("quiz feedback sounds", () => {
  it.each([
    [true, true], [true, false], [false, true], [false, false],
  ])("plays the matching sound once with firstGrade=%s and correct=%s", (firstGrade, correct) => {
    const onAnswer = vi.fn();
    const { container, unmount } = render(<BuddyProvider><QuestionCard
      question={question} questionNumber={1} totalQuestions={2} timeLimit={60}
      quizTitle="Quiz" firstGrade={firstGrade} untimed={firstGrade}
      onAnswer={onAnswer} onHome={vi.fn()} onRestart={vi.fn()}
    /></BuddyProvider>);
    choose(correct);
    choose(correct);
    const feedback = correct ? "correct" : "incorrect";
    const audio = container.querySelector<HTMLAudioElement>(`audio[data-feedback="${feedback}"]`)!;
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    expect(vi.mocked(HTMLMediaElement.prototype.play).mock.instances[0]).toBe(audio);
    expect(audio).toHaveAttribute("src", `${import.meta.env.BASE_URL}audio/quiz/${feedback}.wav`);
    tick(firstGrade ? 3000 : 1400);
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith(correct ? "OptionA" : "OptionB");
    unmount();
    expect(vi.mocked(HTMLMediaElement.prototype.pause).mock.instances).toContain(audio);
  });

  it.each([null, "invalid", "true"])("defaults to ON for a saved preference of %s", async (saved) => {
    if (saved !== null) localStorage.setItem(storageKey, saved);
    await renderQuiz();
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(toggle()).toHaveTextContent("Звук: ВКЛ.");
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it("keeps sound OFF through mode selection, questions, restart, and remount", async () => {
    await renderQuiz();
    fireEvent.click(toggle());
    expect(toggle()).toHaveTextContent("Звук: ИСКЛ.");
    expect(localStorage.getItem(storageKey)).toBe("false");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Со понудени одговори/ })));
    choose();
    tick(1400);
    expect(screen.getByText("Прашање 2 од 2")).toBeInTheDocument();
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    choose(false);
    tick(1400);
    expect(screen.getByText("50%")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Рестарт" })));
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    cleanup();
    await renderQuiz(`${categoryPath}/quiz?mode=multiple-choice`);
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle());
    expect(localStorage.getItem(storageKey)).toBe("true");
    choose(false);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    expect(vi.mocked(HTMLMediaElement.prototype.play).mock.instances[0]).toHaveAttribute("data-feedback", "incorrect");
  });

  it("stops active feedback immediately when muted and keeps advancing normally", async () => {
    await renderQuiz(`${categoryPath}/quiz?mode=multiple-choice`);
    choose();
    const audio = document.querySelector<HTMLAudioElement>('audio[data-feedback="correct"]')!;
    audio.currentTime = 0.2;
    fireEvent.click(toggle());
    expect(vi.mocked(HTMLMediaElement.prototype.pause).mock.instances).toContain(audio);
    expect(audio.currentTime).toBe(0);
    tick(1400);
    expect(screen.getByText("Прашање 2 од 2")).toBeInTheDocument();
    choose();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
  });

  it("retains the session preference when browser storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Blocked", "SecurityError"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Blocked", "SecurityError"); });
    await renderQuiz(`${categoryPath}/quiz?mode=multiple-choice`);
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle());
    choose();
    tick(1400);
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    choose();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });

  it("advances when the browser rejects feedback playback", async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"));
    await renderQuiz(`${categoryPath}/quiz?mode=multiple-choice`);
    await act(async () => choose());
    tick(1400);
    expect(screen.getByText("Прашање 2 од 2")).toBeInTheDocument();
  });

  it("does not grade paper-mode navigation with a feedback sound", async () => {
    await renderQuiz(`${categoryPath}/quiz?mode=paper`);
    fireEvent.click(screen.getByRole("button", { name: "Наредно прашање" }));
    expect(screen.getByText("Прашање 2 од 2")).toBeInTheDocument();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  });
});
