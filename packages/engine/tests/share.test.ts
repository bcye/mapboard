import { describe, expect, it } from "vite-plus/test";
import { createBoardFile } from "../src/file.ts";
import { decodeBoardData, encodeBoardData, unlinkBoards } from "../src/share.ts";
import type { MarkerElement, NoteElement } from "../src/types.ts";

const note: NoteElement = {
  id: "n1",
  kind: "note",
  order: "a0",
  refZoom: 6,
  at: [-9.14, 38.72],
  text: "Pastéis de nata 🥐",
  color: "amber",
};

const linked: MarkerElement = {
  id: "m1",
  kind: "marker",
  order: "a1",
  refZoom: 6,
  at: [-9.1, 38.7],
  color: "rose",
  boardId: "b2",
};

describe("share link data", () => {
  it("round-trips a board", async () => {
    const file = createBoardFile("Lisbon", { n1: note });
    const data = await encodeBoardData(file);
    expect(data).toMatch(/^[\w-]+$/);
    expect(await decodeBoardData(data)).toEqual({ ok: true, skipped: 0, file });
  });

  it("rejects broken data", async () => {
    expect(await decodeBoardData("not-board-data")).toMatchObject({ ok: false });
    expect(await decodeBoardData("")).toMatchObject({ ok: false });
  });

  it("replaces board links with the board's name", () => {
    const file = createBoardFile("Lisbon", { n1: note, m1: linked });
    const result = unlinkBoards(file, (id) => (id === "b2" ? "Alfama" : undefined));
    expect(result.unlinked).toBe(1);
    expect(result.file.elements.m1).toEqual({
      id: "m1",
      kind: "marker",
      order: "a1",
      refZoom: 6,
      at: [-9.1, 38.7],
      color: "rose",
      label: { text: "Alfama", style: "box" },
    });
    expect(result.file.elements.n1).toBe(note);
  });
});
