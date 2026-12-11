import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { educationalGames, gameImagePath, readCatalogGameProgress } from "@/data/educationalGames";
import { FLOWER_LAB_PATH, FLOWER_LAB_PROGRESS_KEY, flowerTopics, readFlowerProgress } from "@/data/flowerLab";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";
import EducationalGame from "@/pages/EducationalGame";
import Games from "@/pages/Games";

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe("flower laboratory integration", () => {
  it("opens the independent visual game through the public lazy route", async () => {
    render(<MemoryRouter initialEntries={[FLOWER_LAB_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Цветна лабораторија/ })).toBeVisible();
  });

  it("offers the game in grade 5 with public metadata and static entry points", () => {
    const game = educationalGames.find(item => item.id === "flower-lab")!;
    expect(game.gradeLevels).toEqual([5]);
    expect(game.path).toBe(FLOWER_LAB_PATH);
    expect(gameImagePath(game)).toBe("/images/games/flower-lab.svg");
    expect(getIndexablePaths()).toContain(FLOWER_LAB_PATH);
    expect(getStaticPaths()).toContain(FLOWER_LAB_PATH);
    const metadata = getPageMetadata(FLOWER_LAB_PATH);
    expect(metadata.title).toContain("Цветна лабораторија");
    expect(metadata.description).toContain("5 одделение");
    expect(metadata.robots).toMatch(/^index/);
    expect(metadata.imagePath).toBe(gameSocialImagePath(game));
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Играј: Цветна лабораторија" })).toHaveAttribute("href", FLOWER_LAB_PATH);
  });

  it("records catalog progress by topic count without changing another game's progress", () => {
    const game = educationalGames.find(item => item.id === "flower-lab")!;
    const otherKey = "edu-ida-sky-water-v1";
    const otherProgress = JSON.stringify({ version: 2, active: "wind", completed: ["wind"] });
    localStorage.setItem(otherKey, otherProgress);
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, JSON.stringify({ active: "cycle", completed: ["seed"] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, JSON.stringify({ active: "cycle", completed: flowerTopics.map(topic => topic.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem(otherKey)).toBe(otherProgress);
    render(<MemoryRouter initialEntries={["/games/?grade=5"]}><Games /></MemoryRouter>);
    const card = screen.getByRole("link", { name: "Играј: Цветна лабораторија" });
    expect(within(card).getByText("Завршена", { exact: true })).toBeVisible();
  });

  it("validates stored topic identifiers and removes duplicate discoveries", () => {
    localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, JSON.stringify({ completed: ["seed", "unknown", "seed", null, "cycle", 7], active: "insects" }));
    expect(readFlowerProgress()).toEqual({ completed: ["seed", "cycle"], active: "insects" });
    localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, JSON.stringify({ completed: ["purpose"], active: "locked-topic" }));
    expect(readFlowerProgress()).toEqual({ completed: ["purpose"], active: null });
  });

  it.each(["{", "null", "[]", "false", "123", '"seed"', '{"completed":{},"active":null}'])("handles malformed or obsolete storage: %s", stored => {
    localStorage.setItem(FLOWER_LAB_PROGRESS_KEY, stored);
    expect(readFlowerProgress()).toEqual({ completed: [], active: null });
  });

  it("provides an empty, usable session when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    expect(readFlowerProgress()).toEqual({ completed: [], active: null });
    expect(readCatalogGameProgress(educationalGames.find(item => item.id === "flower-lab")!)).toEqual({ active: false, completed: false });
  });
});
