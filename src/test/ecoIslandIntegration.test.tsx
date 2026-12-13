import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { educationalGames, gameImagePath, readCatalogGameProgress } from "@/data/educationalGames";
import { ECO_PATH, ECO_PROGRESS_KEY, ecoTopics, readEcoProgress } from "@/data/ecoIsland";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";
import EducationalGame from "@/pages/EducationalGame";
import Games from "@/pages/Games";

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe("eco island integration", () => {
  it("opens the independent visual game through its public lazy route", async () => {
    render(<MemoryRouter initialEntries={[ECO_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Екоостров/ })).toBeVisible();
  });

  it("offers grade 5 catalog, public metadata and static entry points", () => {
    const game = educationalGames.find(item => item.id === "eco-island")!;
    expect(game.gradeLevels).toEqual([5]);
    expect(game.path).toBe(ECO_PATH);
    expect(gameImagePath(game)).toBe("/images/games/eco-island.svg");
    expect(getIndexablePaths()).toContain(ECO_PATH);
    expect(getStaticPaths()).toContain(ECO_PATH);
    const metadata = getPageMetadata(ECO_PATH);
    expect(metadata.title).toContain("Екоостров");
    expect(metadata.description).toContain("5 одделение");
    expect(metadata.robots).toMatch(/^index/);
    expect(metadata.imagePath).toBe(gameSocialImagePath(game));
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Играј: Екоостров" })).toHaveAttribute("href", ECO_PATH);
  });

  it("derives catalog completion from all current topics and preserves another game", () => {
    const game = educationalGames.find(item => item.id === "eco-island")!;
    const otherKey = "edu-ida-flower-lab-v1";
    const otherProgress = JSON.stringify({ active: "seed", completed: ["seed"] });
    localStorage.setItem(otherKey, otherProgress);
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({ active: ecoTopics[ecoTopics.length - 1].id, completed: [ecoTopics[0].id] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({ active: ecoTopics[ecoTopics.length - 1].id, completed: ecoTopics.map(topic => topic.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem(otherKey)).toBe(otherProgress);
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(within(screen.getByRole("link", { name: "Играј: Екоостров" })).getByText("Завршена", { exact: true })).toBeVisible();
  });

  it("validates saved topics and removes duplicate discoveries", () => {
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({ completed: ["aquatic", "unknown", "aquatic", null, "food-chains", 7], active: "camouflage" }));
    expect(readEcoProgress()).toEqual({ completed: ["aquatic", "food-chains"], active: "camouflage" });
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({ completed: ["environment"], active: "locked-topic" }));
    expect(readEcoProgress()).toEqual({ completed: ["environment"], active: null });
  });

  it.each(["{", "null", "[]", "false", "123", '"environment"', '{"completed":{},"active":null}'])("recovers from malformed storage: %s", stored => {
    localStorage.setItem(ECO_PROGRESS_KEY, stored);
    expect(readEcoProgress()).toEqual({ completed: [], active: null });
  });

  it("keeps an independent usable session when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    expect(readEcoProgress()).toEqual({ completed: [], active: null });
    expect(readCatalogGameProgress(educationalGames.find(item => item.id === "eco-island")!)).toEqual({ active: false, completed: false });
  });
});
