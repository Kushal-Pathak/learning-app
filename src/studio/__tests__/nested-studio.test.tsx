import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseDocument, type ContentBlock, type ContentDocument } from "@/content";

import { collectIds, findBlock } from "../block-tree";
import { createEmptyDocument } from "../document-reducer";
import { loadDraft, saveDraft } from "../draft-storage";
import { serializeDocument } from "../file-io";
import { Studio } from "../studio";

const card = (id: string, title: string): ContentBlock => ({
  id,
  type: "card",
  data: { title, description: "" },
});

const accordion = (id: string, question: string, children: ContentBlock[]): ContentBlock => ({
  id,
  type: "accordion",
  data: { question },
  children,
});

const documentWith = (...blocks: ContentBlock[]): ContentDocument => ({
  ...createEmptyDocument(),
  title: "Nested",
  blocks,
});

function stored(): ContentDocument {
  const draft = loadDraft();

  if (draft.status !== "ok") throw new Error(`No draft: ${draft.status}`);

  return draft.document;
}

const jsonFile = (text: string) => new File([text], "nested.json", { type: "application/json" });

function importInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) throw new Error("No import input");

  return input;
}

const focusedName = () =>
  document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent;

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("nested authoring", () => {
  it("builds accordion › accordion › accordion › card, limits depth, saves and previews it", async () => {
    const user = userEvent.setup();

    render(<Studio />);

    // Each add moves focus to the new block's first field, so typing goes there.
    await user.click(screen.getByRole("button", { name: "Add accordion" }));
    await user.keyboard("Outer");
    await user.click(screen.getByRole("button", { name: "Add accordion inside accordion 1" }));
    await user.keyboard("Middle");
    await user.click(screen.getByRole("button", { name: "Add accordion inside accordion 1.1" }));
    await user.keyboard("Inner");

    // At the deepest level only cards can be added.
    expect(screen.queryByRole("button", { name: "Add accordion inside accordion 1.1.1" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Add card inside accordion 1.1.1" }));
    await user.keyboard("Deep card");

    expect(screen.getByRole("heading", { level: 6, name: /Card 1\.1\.1\.1/ })).toBeTruthy();

    await waitFor(() => {
      const draft = stored();

      expect(collectIds(draft.blocks)).toHaveLength(4);
      expect(draft.blocks[0].children?.[0].children?.[0].children?.[0].data.title).toBe("Deep card");
    });

    // The preview renders the same tree; open each level to reach the card.
    await user.click(screen.getByRole("tab", { name: "Preview" }));

    const preview = screen.getByRole("tabpanel");

    await user.click(within(preview).getByRole("button", { name: /Outer/ }));
    await user.click(within(preview).getByRole("button", { name: /Middle/ }));
    await user.click(within(preview).getByRole("button", { name: /Inner/ }));

    expect(within(preview).getByRole("heading", { level: 5, name: /Inner/ })).toBeTruthy();
    expect(within(preview).getByRole("heading", { level: 6, name: "Deep card" })).toBeTruthy();
  });

  it("restores a nested draft after a reload", () => {
    saveDraft(documentWith(accordion("a", "Kept", [card("b", "Inside")])));

    const { unmount } = render(<Studio />);

    unmount();
    render(<Studio />);

    expect(screen.getByDisplayValue("Kept")).toBeTruthy();
    expect(screen.getByDisplayValue("Inside")).toBeTruthy();
  });

  it("explains an empty accordion in the editor", async () => {
    const user = userEvent.setup();

    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Add accordion" }));

    expect(screen.getByText(/Nothing inside yet/)).toBeTruthy();
    expect(screen.getByText(/accordion without a question is not shown/)).toBeTruthy();
  });

  it("stores accordion options, and removes a cleared number", async () => {
    const user = userEvent.setup();

    saveDraft(documentWith(accordion("a", "Q", [card("b", "B")])));
    render(<Studio />);

    await user.type(screen.getByLabelText(/Number/), "3");
    await user.click(screen.getByRole("checkbox", { name: "Open when the page loads" }));
    await waitFor(() => expect(stored().blocks[0].data).toMatchObject({ number: 3, defaultOpen: true }));

    await user.clear(screen.getByLabelText(/Number/));
    await waitFor(() => expect("number" in stored().blocks[0].data).toBe(false));
  });
});

describe("protecting nested content", () => {
  const draftWithContainer = () =>
    documentWith(
      accordion("acc", "Container", [card("c1", "First"), card("c2", "Second"), accordion("inner", "Inner", [card("c3", "Third")])]),
      card("after", "After"),
    );

  it("keeps a removed container's contents in its place, in order", async () => {
    const user = userEvent.setup();

    saveDraft(draftWithContainer());
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Remove accordion 1" }));

    const dialog = await screen.findByRole("dialog", { name: "Remove accordion 1?" });

    expect(within(dialog).getByText("It contains 3 cards and 1 accordion.")).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "Remove all 5 blocks" })).toBeTruthy();
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Cancel" }));

    await user.click(within(dialog).getByRole("button", { name: "Keep its contents" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(stored().blocks.map((block) => block.id)).toEqual(["c1", "c2", "inner", "after"]),
    );
    expect(findBlock(stored().blocks, "c3")).toBeTruthy();
    // Focus moves to the first lifted block.
    await waitFor(() => expect(focusedName()).toBe("Move card 1 down"));
  });

  it("removes a container with everything inside only when asked to", async () => {
    const user = userEvent.setup();

    saveDraft(draftWithContainer());
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Remove accordion 1" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));

    expect(screen.getByDisplayValue("Container")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Remove accordion 1" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove all 5 blocks" }));

    await waitFor(() => expect(collectIds(stored().blocks)).toEqual(["after"]));
  });

  it("moves a container with its subtree and keeps focus on its own controls", async () => {
    const user = userEvent.setup();

    saveDraft(draftWithContainer());
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Move accordion 1 down" }));

    await waitFor(() => expect(stored().blocks.map((block) => block.id)).toEqual(["after", "acc"]));
    expect(collectIds(stored().blocks)).toEqual(["after", "acc", "c1", "c2", "inner", "c3"]);

    // At the bottom its own Move down is disabled: focus goes to its own Move
    // up, never to a button inside its children.
    expect(focusedName()).toBe("Move accordion 2 up");
    expect(screen.getByText("Accordion moved to position 2 of 2.")).toBeTruthy();
  });

  it("moves blocks within a nested list only", async () => {
    const user = userEvent.setup();

    saveDraft(draftWithContainer());
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Move card 1.2 up" }));

    await waitFor(() =>
      expect(stored().blocks[0].children?.map((block) => block.id)).toEqual(["c2", "c1", "inner"]),
    );
    expect(focusedName()).toBe("Move card 1.1 down");
  });

  it("collapses and expands a container without changing it", async () => {
    const user = userEvent.setup();

    saveDraft(draftWithContainer());
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Collapse accordion 1" }));

    expect(screen.getByText("“Container” · 3 cards and 1 accordion inside")).toBeTruthy();
    expect(screen.queryByDisplayValue("First")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Expand accordion 1" }));

    expect(screen.getByDisplayValue("First")).toBeTruthy();
  });
});

describe("nested import and export", () => {
  it("shows problems in the editor rows and exports everything unchanged", async () => {
    const user = userEvent.setup();
    const deep = (level: number): ContentBlock =>
      level === 1 ? card(`deep${level}`, "Too deep") : accordion(`deep${level}`, `Level ${level}`, [deep(level - 1)]);
    const original = documentWith(
      { ...card("leaf", "Card with children"), children: [card("hidden", "Hidden")] },
      accordion("acc", "Q", [{ id: "q", type: "quiz", data: {} }, card("ok", "Fine")]),
      deep(5),
    );
    let exported: Blob | undefined;

    URL.createObjectURL = vi.fn((blob: Blob) => {
      exported = blob;
      return "blob:export";
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    render(<Studio />);

    await user.upload(importInput(), jsonFile(serializeDocument(original)));

    await waitFor(() => expect(screen.getByDisplayValue("Fine")).toBeTruthy());

    // The visible Edit panel (the Preview panel stays mounted but hidden).
    const editor = screen.getByRole("tabpanel");

    expect(within(editor).getByText(/StudyCard cannot contain other blocks/)).toBeTruthy();
    expect(within(editor).getByText(/This app does not support this block type/)).toBeTruthy();
    expect(within(editor).getByText(/nested more than 4 levels deep/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Export" }));

    expect(parseDocument(JSON.parse((await exported?.text()) ?? ""))).toEqual({
      ok: true,
      document: original,
    });
  });

  it("refuses a file with a duplicate nested id and keeps the draft", async () => {
    const user = userEvent.setup();

    saveDraft(documentWith(card("keep", "Keep me")));
    render(<Studio />);

    await user.upload(
      importInput(),
      jsonFile(JSON.stringify(documentWith(card("x", "Top"), accordion("a", "Q", [card("x", "Again")])))),
    );

    expect(await screen.findByText(/Block 2 › 1 repeats the id "x"/)).toBeTruthy();
    expect(collectIds(stored().blocks)).toEqual(["keep"]);
  });
});
