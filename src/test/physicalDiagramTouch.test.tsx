import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import MatterActivity from "@/components/games/matter/MatterActivities";
import SoundActivity from "@/components/games/sound/SoundActivities";
import SparkActivity from "@/components/games/spark/SparkActivities";

afterEach(cleanup);

describe("direct diagram controls", () => {
  it("selects water-cycle stages from the drawing and keeps the visible choices in sync", () => {
    render(<MatterActivity topic="water-cycle" onComplete={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "На сликата: Врнежи" }));
    expect(screen.getByRole("button", { name: /Врнежи Создај врнежи/ })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "На сликата: Враќање" }), { key: " " });
    expect(screen.getByRole("button", { name: /Враќање Следи ја реката/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "На сликата: Врнежи" })).toHaveAttribute("aria-pressed", "false");
  });

  it("selects a map place by touch or keyboard and plays the matching sound", () => {
    const play = vi.fn();
    render(<SoundActivity topic="noise-map" onComplete={vi.fn()} play={play} stop={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "На картата: Косилка" }));
    expect(screen.getByRole("button", { name: /Косилка Посетено/ })).toHaveAttribute("aria-pressed", "true");
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({ timbre: "mower" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "На картата: Библиотека" }), { key: "Enter" });
    expect(screen.getByRole("button", { name: "На картата: Библиотека" })).toHaveAttribute("aria-pressed", "true");
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({ timbre: "room" }));
  });

  it("builds a complete circuit by touching the drawn contacts", () => {
    render(<SparkActivity topic="builder" onComplete={vi.fn()} onBuzz={vi.fn()} stopAudio={vi.fn()} />);
    const contact = (label: string) => screen.getByRole("button", { name: `На сликата: ${label}` });
    fireEvent.click(contact("Батерија +"));
    expect(contact("Батерија +")).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(contact("Долен контакт"), { key: "Enter" });
    fireEvent.click(contact("Батерија −"));
    fireEvent.keyDown(contact("Страничен контакт"), { key: " " });
    expect(screen.getByText("Затворено коло · свети")).toBeInTheDocument();
    expect(contact("Страничен контакт")).toHaveAttribute("aria-pressed", "false");
  });
});
