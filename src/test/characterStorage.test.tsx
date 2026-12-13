import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CharacterProvider, useCharacter } from "@/context/CharacterContext";

afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });
function Choice() {
  const { selectedCharacter, setSelectedCharacter } = useCharacter();
  return <button onClick={() => setSelectedCharacter("cat")}>{selectedCharacter}</button>;
}
it("keeps the app and character choices usable when browser storage is blocked", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage blocked"); });
  render(<CharacterProvider><Choice /></CharacterProvider>);
  fireEvent.click(screen.getByRole("button", { name: "puppy" }));
  expect(screen.getByRole("button", { name: "cat" })).toBeVisible();
});
