import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseDocument, type ContentDocument } from "@/content";

import { createEmptyDocument } from "../document-reducer";
import { DRAFT_KEY, loadBackup, loadDraft, saveDraft } from "../draft-storage";
import { serializeDocument } from "../file-io";
import { Studio } from "../studio";
import { SAVE_DELAY_MS } from "../use-draft-autosave";

const cardDocument = (...titles: string[]): ContentDocument => ({
  ...createEmptyDocument(),
  title: titles.join(" and "),
  blocks: titles.map((title, index) => ({
    id: `blk_${index}`,
    type: "card",
    data: { title, description: `About ${title}` },
  })),
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const titles = () =>
  screen.getAllByLabelText<HTMLInputElement>("Title").map((input) => input.value);

const storedTitles = () => {
  const draft = loadDraft();

  return draft.status === "ok"
    ? draft.document.blocks.map((block) => block.data.title)
    : draft.status;
};

function importInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) throw new Error("No import input");

  return input;
}

const jsonFile = (text: string, name = "content.json") =>
  new File([text], name, { type: "application/json" });

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Studio editing", () => {
  it("adds a card, focuses its title and previews it with the content renderer", async () => {
    const user = userEvent.setup();

    render(<Studio />);

    expect(screen.getByText(/No content yet/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Add card" }));

    const title = screen.getByLabelText("Title");

    expect(document.activeElement).toBe(title);

    await user.type(title, "What is a stream?");
    await user.type(screen.getByLabelText("Description"), "Data in motion.");
    await user.click(screen.getByRole("tab", { name: "Preview" }));

    // getByRole skips the hidden Edit panel, so this is the Preview panel.
    const preview = screen.getByRole("tabpanel");

    expect(within(preview).getByRole("heading", { level: 3, name: "What is a stream?" })).toBeTruthy();
    expect(within(preview).getByText("Data in motion.")).toBeTruthy();
  });

  it("explains an empty title in the form and in the preview", async () => {
    const user = userEvent.setup();

    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Add card" }));

    expect(screen.getByText(/A card without a title is not shown/)).toBeTruthy();

    await user.click(screen.getByRole("tab", { name: "Preview" }));

    expect(screen.getByRole("note").textContent).toMatch(/Add a title/);
  });

  it("moves a card, keeps focus on it and announces the new position", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("A", "B", "C"));
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Move card 3 up" }));

    expect(titles()).toEqual(["A", "C", "B"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move card 2 up" }));
    expect(screen.getByText("Card moved to position 2 of 3.")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Move card 2 up" }));

    // At the top, Move up is disabled, so focus moves to Move down.
    expect(titles()).toEqual(["C", "A", "B"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move card 1 down" }));
    expect(screen.getByRole("button", { name: "Move card 1 up" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Move card 3 down" })).toHaveProperty("disabled", true);
  });

  it("removes an empty card at once and asks before removing one with content", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("Keep", "Drop"));
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Add card" }));
    await user.click(screen.getByRole("button", { name: "Remove card 3" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(titles()).toEqual(["Keep", "Drop"]);

    await user.click(screen.getByRole("button", { name: "Remove card 2" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));

    expect(titles()).toEqual(["Keep", "Drop"]);

    await user.click(screen.getByRole("button", { name: "Remove card 2" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));

    expect(titles()).toEqual(["Keep"]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    // The removed row held focus; it moves to the remaining card's first
    // enabled control (its Move buttons are disabled, so Remove).
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove card 1" })),
    );
  });
});

describe("Studio drafts", () => {
  it("does not save on load, saves after a change and restores it after a reload", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Studio />);

    await wait(SAVE_DELAY_MS + 100);

    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();

    await user.click(screen.getByRole("button", { name: "Add card" }));
    await user.type(screen.getByLabelText("Title"), "Persisted");
    await waitFor(() => expect(storedTitles()).toEqual(["Persisted"]));

    expect(screen.getByText(/Saved in this browser at/)).toBeTruthy();

    unmount();
    render(<Studio />);

    expect(titles()).toEqual(["Persisted"]);
  });

  it("saves at once when the tab is hidden", async () => {
    const user = userEvent.setup();

    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Add card" }));
    await user.type(screen.getByLabelText("Title"), "Quick");

    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(storedTitles()).toEqual(["Quick"]);
  });

  it("warns when storage refuses the save, and keeps editing in memory", async () => {
    const user = userEvent.setup();

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    render(<Studio />);

    await user.click(screen.getByRole("button", { name: "Add card" }));
    await user.type(screen.getByLabelText("Title"), "Unsaved");

    expect(await screen.findByText(/Not saved in this browser/)).toBeTruthy();
    expect(titles()).toEqual(["Unsaved"]);
  });

  it("warns at once when storage cannot be read", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    render(<Studio />);

    expect(screen.getByText(/Not saved in this browser/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add card" })).toBeTruthy();
  });

  it("offers recovery for a corrupt draft and never overwrites it", async () => {
    const user = userEvent.setup();

    localStorage.setItem(DRAFT_KEY, "{broken");
    render(<Studio />);

    expect(screen.getByRole("heading", { name: "The saved draft could not be opened" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Download saved draft/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add card" })).toBeNull();

    await wait(SAVE_DELAY_MS + 100);

    expect(localStorage.getItem(DRAFT_KEY)).toBe("{broken");

    await user.click(screen.getByRole("button", { name: "Discard draft" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Discard" }));

    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(screen.getByRole("button", { name: "Add card" })).toBeTruthy();
  });

  it("pauses autosave when another tab saved the draft", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("Mine"));
    render(<Studio />);

    // Another tab saves a different version of the same draft.
    saveDraft(cardDocument("Theirs"));

    await user.type(screen.getByLabelText("Title"), "!");

    expect(await screen.findByText("This draft was changed in another tab.")).toBeTruthy();
    expect(storedTitles()).toEqual(["Theirs"]);

    await user.click(screen.getByRole("button", { name: "Load the other tab’s version" }));

    expect(titles()).toEqual(["Theirs"]);

    // This tab's version is kept as the previous draft.
    const backup = loadBackup();

    expect(backup.status === "ok" && backup.document.blocks[0].data.title).toBe("Mine!");
  });

  it("shows the conflict banner on a storage event and can keep this version", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("Mine"));
    render(<Studio />);

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: DRAFT_KEY }));
    });

    await user.click(await screen.findByRole("button", { name: "Keep this version" }));

    expect(screen.queryByText("This draft was changed in another tab.")).toBeNull();
    expect(storedTitles()).toEqual(["Mine"]);
  });
});

describe("Studio import and export", () => {
  it("rejects an invalid file and leaves the draft unchanged", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("Keep me"));
    render(<Studio />);

    await user.upload(importInput(), jsonFile("{ not json", "broken.json"));

    expect(await screen.findByText("Import failed.")).toBeTruthy();
    expect(screen.getByText(/“broken.json” was not opened. The file is not valid JSON./)).toBeTruthy();
    expect(titles()).toEqual(["Keep me"]);

    await user.upload(importInput(), jsonFile(JSON.stringify({ format: "learning-app/content", version: 9 })));

    expect(await screen.findByText(/reads up to version 1/)).toBeTruthy();
    expect(titles()).toEqual(["Keep me"]);
    expect(storedTitles()).toEqual(["Keep me"]);
  });

  it("asks before replacing a draft, keeps it as the backup and can restore it", async () => {
    const user = userEvent.setup();

    saveDraft(cardDocument("Current"));
    render(<Studio />);

    await user.upload(importInput(), jsonFile(serializeDocument(cardDocument("Imported"))));

    const dialog = await screen.findByRole("dialog", { name: "Replace the current draft?" });

    expect(within(dialog).getByText(/“Imported” \(1 card\)/)).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: "Replace draft" }));

    expect(titles()).toEqual(["Imported"]);
    await waitFor(() => expect(storedTitles()).toEqual(["Imported"]));

    await user.click(screen.getByRole("button", { name: "Restore previous" }));
    await user.click(
      within(await screen.findByRole("dialog", { name: "Restore the previous draft?" })).getByRole("button", { name: "Restore" }),
    );

    expect(titles()).toEqual(["Current"]);
  });

  it("imports into an empty studio without asking", async () => {
    const user = userEvent.setup();

    render(<Studio />);

    await user.upload(importInput(), jsonFile(serializeDocument(cardDocument("Fresh"))));

    await waitFor(() => expect(titles()).toEqual(["Fresh"]));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("exports the document as JSON that imports back unchanged", async () => {
    const user = userEvent.setup();
    const original = {
      ...cardDocument("One", "Two"),
      blocks: [...cardDocument("One", "Two").blocks, { id: "q", type: "quiz", data: { question: "?" } }],
    };
    let exported: Blob | undefined;

    // jsdom implements neither object URLs nor navigation for downloads.
    URL.createObjectURL = vi.fn((blob: Blob) => {
      exported = blob;
      return "blob:export";
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    saveDraft(original);
    render(<Studio />);

    expect(screen.getByText(/can’t be edited here: This app does not support this block type/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Export" }));

    expect(exported).toBeDefined();

    const result = parseDocument(JSON.parse((await exported?.text()) ?? ""));

    expect(result).toEqual({ ok: true, document: original });
  });
});
