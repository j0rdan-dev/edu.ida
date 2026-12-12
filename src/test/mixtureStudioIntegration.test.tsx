import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { educationalGames, gameImagePath, readCatalogGameProgress } from "@/data/educationalGames";
import { MIX_PATH, MIX_PROGRESS_KEY, mixTopics, readMixProgress } from "@/data/mixtureStudio";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";
import EducationalGame from "@/pages/EducationalGame";
import Games from "@/pages/Games";

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe("mixture studio integration", () => {
  it("opens the independent visual game through its public lazy route", async () => {
    render(<MemoryRouter initialEntries={[MIX_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Мешалница/ })).toBeVisible();
  });

  it("offers grade 5 catalog, public metadata and static entry points", () => {
    const game = educationalGames.find(item => item.id === "mixture-studio")!;
    expect(game.gradeLevels).toEqual([5]);
    expect(game.path).toBe(MIX_PATH);
    expect(gameImagePath(game)).toBe("/images/games/mixture-studio.svg");
    expect(getIndexablePaths()).toContain(MIX_PATH);
    expect(getStaticPaths()).toContain(MIX_PATH);
    const metadata = getPageMetadata(MIX_PATH);
    expect(metadata.title).toContain("Мешалница");
    expect(metadata.description).toContain("5 одделение");
    expect(metadata.robots).toMatch(/^index/);
    expect(metadata.imagePath).toBe(gameSocialImagePath(game));
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Играј: Мешалница" })).toHaveAttribute("href", MIX_PATH);
  });

  it("derives catalog completion from all current topics and preserves another game", () => {
    const game = educationalGames.find(item => item.id === "mixture-studio")!;
    const otherKey = "edu-ida-eco-island-v1";
    const otherProgress = JSON.stringify({ active: "aquatic", completed: ["aquatic"] });
    localStorage.setItem(otherKey, otherProgress);
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify({ active: mixTopics[mixTopics.length - 1].id, completed: [mixTopics[0].id] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify({ active: mixTopics[mixTopics.length - 1].id, completed: mixTopics.map(topic => topic.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem(otherKey)).toBe(otherProgress);
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(within(screen.getByRole("link", { name: "Играј: Мешалница" })).getByText("Завршена", { exact: true })).toBeVisible();
  });

  it("validates saved topics and removes duplicate discoveries", () => {
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify({ completed: ["components", "unknown", "components", null, "magnet", 7], active: "saturation" }));
    expect(readMixProgress()).toEqual({ completed: ["components", "magnet"], active: "saturation" });
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify({ completed: ["matter"], active: "locked-topic" }));
    expect(readMixProgress()).toEqual({ completed: ["matter"], active: null });
  });

  it.each(["{", "null", "[]", "false", "123", '"matter"', '{"completed":{},"active":null}'])("recovers from malformed storage: %s", stored => {
    localStorage.setItem(MIX_PROGRESS_KEY, stored);
    expect(readMixProgress()).toEqual({ completed: [], active: null });
  });

  it("keeps an independent usable session when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    expect(readMixProgress()).toEqual({ completed: [], active: null });
    expect(readCatalogGameProgress(educationalGames.find(item => item.id === "mixture-studio")!)).toEqual({ active: false, completed: false });
  });
});
