import { describe, expect, it } from "vitest";

import type { ContentBlock } from "@/content";

import {
  ancestorIds,
  collectIds,
  countByType,
  findBlock,
  insertBlock,
  locate,
  moveWithinParent,
  removeBlock,
  unwrap,
  updateData,
} from "../block-tree";
import { createEmptyDocument, documentReducer } from "../document-reducer";

const card = (id: string): ContentBlock => ({ id, type: "card", data: { title: id, description: "" } });

const accordion = (id: string, children: ContentBlock[]): ContentBlock => ({
  id,
  type: "accordion",
  data: { question: id },
  children,
});

// a, B(b1, C(c1, c2)), d
const tree = (): readonly ContentBlock[] => [
  card("a"),
  accordion("B", [card("b1"), accordion("C", [card("c1"), card("c2")])]),
  card("d"),
];

const ids = (blocks: readonly ContentBlock[]) => blocks.map((block) => block.id);

describe("tree lookups", () => {
  it("finds blocks, their location, ancestors and all ids", () => {
    const blocks = tree();

    expect(findBlock(blocks, "c2")?.id).toBe("c2");
    expect(findBlock(blocks, "missing")).toBeUndefined();
    expect(locate(blocks, "c1")).toMatchObject({ index: 0, depth: 3, parent: { id: "C" } });
    expect(locate(blocks, "a")).toMatchObject({ index: 0, depth: 1, parent: null });
    expect(ancestorIds(blocks, "c2")).toEqual(["B", "C"]);
    expect(ancestorIds(blocks, "a")).toEqual([]);
    expect(collectIds(blocks)).toEqual(["a", "B", "b1", "C", "c1", "c2", "d"]);
    expect(Object.fromEntries(countByType(blocks))).toEqual({ card: 5, accordion: 2 });
  });
});

describe("tree edits", () => {
  it("inserts into a nested container and at the top level", () => {
    const nested = insertBlock(tree(), "C", card("new"));

    expect(ids(findBlock(nested, "C")?.children ?? [])).toEqual(["c1", "c2", "new"]);
    expect(ids(insertBlock(tree(), null, card("top")))).toEqual(["a", "B", "d", "top"]);
  });

  it("updates data without touching children, and removes cleared keys", () => {
    const blocks = [accordion("B", [card("b1")])];
    const withNumber = updateData(blocks, "B", { number: 3 });
    const cleared = updateData(withNumber, "B", { question: "Why?", number: undefined });
    const updated = findBlock(cleared, "B");

    expect(findBlock(withNumber, "B")?.data.number).toBe(3);
    expect(updated?.data).toEqual({ question: "Why?" });
    expect("number" in (updated?.data ?? {})).toBe(false);
    expect(updated?.children).toBe(blocks[0].children);
  });

  it("removes a block with everything inside it", () => {
    const removed = removeBlock(tree(), "C");

    expect(collectIds(removed)).toEqual(["a", "B", "b1", "d"]);
  });

  it("moves within the same list only, and returns the same array at either end", () => {
    const blocks = tree();

    expect(ids(findBlock(moveWithinParent(blocks, "C", "up"), "B")?.children ?? [])).toEqual(["C", "b1"]);
    expect(moveWithinParent(blocks, "c1", "up")).toBe(blocks);
    expect(moveWithinParent(blocks, "c2", "down")).toBe(blocks);
    expect(moveWithinParent(blocks, "missing", "down")).toBe(blocks);
  });

  it("moves a container with its whole subtree", () => {
    const moved = moveWithinParent(tree(), "B", "down");

    expect(ids(moved)).toEqual(["a", "d", "B"]);
    expect(collectIds([moved[2]])).toEqual(["B", "b1", "C", "c1", "c2"]);
  });

  it("unwraps a container, keeping its children in order in its place", () => {
    const unwrapped = unwrap(tree(), "C");

    expect(ids(findBlock(unwrapped, "B")?.children ?? [])).toEqual(["b1", "c1", "c2"]);
    expect(ids(unwrap(tree(), "B"))).toEqual(["a", "b1", "C", "d"]);
  });

  it("copies only the path to a change (structural sharing)", () => {
    const blocks = tree();
    const edited = updateData(blocks, "c1", { title: "changed" });

    expect(edited).not.toBe(blocks);
    expect(edited[0]).toBe(blocks[0]);
    expect(edited[2]).toBe(blocks[2]);
    expect(edited[1]).not.toBe(blocks[1]);
    expect(findBlock(edited, "b1")).toBe(findBlock(blocks, "b1"));
    expect(findBlock(edited, "c2")).toBe(findBlock(blocks, "c2"));
  });
});

describe("documentReducer with nested blocks", () => {
  it("returns the same document for a no-op and a new one for an edit", () => {
    const state = { ...createEmptyDocument(), blocks: tree() };

    expect(documentReducer(state, { type: "move", id: "c1", direction: "up" })).toBe(state);
    expect(documentReducer(state, { type: "remove", id: "missing" })).toBe(state);
    expect(documentReducer(state, { type: "add", parentId: "C", block: card("x") })).not.toBe(state);
  });

  it("adds, unwraps and removes by id at any depth", () => {
    let state = { ...createEmptyDocument(), blocks: tree() };

    state = documentReducer(state, { type: "add", parentId: "C", block: card("c3") });
    state = documentReducer(state, { type: "unwrap", id: "B" });
    state = documentReducer(state, { type: "remove", id: "c2" });

    expect(collectIds(state.blocks)).toEqual(["a", "b1", "C", "c1", "c3", "d"]);
  });
});
