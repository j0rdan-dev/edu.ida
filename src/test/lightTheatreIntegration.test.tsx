import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { educationalGames, gameImagePath, readCatalogGameProgress } from "@/data/educationalGames";
import { LIGHT_PATH, LIGHT_PROGRESS_KEY, lightTopics, readLightProgress } from "@/data/lightTheatre";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";
import EducationalGame from "@/pages/EducationalGame";
import Games from "@/pages/Games";

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe("light theatre integration", () => {
  it("opens the independent visual game through its public lazy route", async () => {
    render(<MemoryRouter initialEntries={[LIGHT_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Светлосен театар/ }, { timeout: 10_000 })).toBeVisible();
  }, 15_000);

  it("offers grade 5 catalog, public metadata and static entry points", () => {
    const game = educationalGames.find(item => item.id === "light-theatre")!;
    expect(game.gradeLevels).toEqual([5]);
    expect(game.path).toBe(LIGHT_PATH);
    expect(gameImagePath(game)).toBe("/images/games/light-theatre.svg");
    expect(getIndexablePaths()).toContain(LIGHT_PATH);
    expect(getStaticPaths()).toContain(LIGHT_PATH);
    const metadata = getPageMetadata(LIGHT_PATH);
    expect(metadata.title).toContain("Светлосен театар");
    expect(metadata.description).toContain("5 одделение");
    expect(metadata.robots).toMatch(/^index/);
    expect(metadata.imagePath).toBe(gameSocialImagePath(game));
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Играј: Светлосен театар" })).toHaveAttribute("href", LIGHT_PATH);
  });

  it("derives catalog completion from current topics and preserves another game's discoveries", () => {
    const game = educationalGames.find(item => item.id === "light-theatre")!;
    const otherKey = "edu-ida-mixture-studio-v1";
    const otherProgress = JSON.stringify({ active: "magnet", completed: ["magnet"] });
    localStorage.setItem(otherKey, otherProgress);
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({ active: lightTopics.at(-1)!.id, completed: [lightTopics[0].id] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({ active: lightTopics.at(-1)!.id, completed: lightTopics.map(topic => topic.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem(otherKey)).toBe(otherProgress);
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(within(screen.getByRole("link", { name: "Играј: Светлосен театар" })).getByText("Завршена", { exact: true })).toBeVisible();
  });

  it("validates active topics and duplicate discoveries for catalog progress", () => {
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({ completed: ["periscope", "unknown", "periscope", null, "transmission", 7], active: "rainbow" }));
    expect(readLightProgress()).toEqual({ completed: ["periscope", "transmission"], active: "rainbow" });
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({ completed: ["sources"], active: "locked-topic" }));
    expect(readLightProgress()).toEqual({ completed: ["sources"], active: null });
  });

  it.each(["{", "null", "[]", "false", "123", '"sources"', '{"completed":{},"active":null}'])("recovers from malformed storage: %s", stored => {
    localStorage.setItem(LIGHT_PROGRESS_KEY, stored);
    expect(readLightProgress()).toEqual({ completed: [], active: null });
  });

  it("keeps an independent usable session when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    expect(readLightProgress()).toEqual({ completed: [], active: null });
    expect(readCatalogGameProgress(educationalGames.find(item => item.id === "light-theatre")!)).toEqual({ active: false, completed: false });
  });
});
