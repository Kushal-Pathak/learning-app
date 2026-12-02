import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseDocument, type ContentBlock, type ContentDocument } from "@/content";

import { createId } from "../create-id";
import {
  createEmptyDocument,
  documentReducer,
  isEmptyDocument,
} from "../document-reducer";
import {
  BACKUP_KEY,
  DRAFT_KEY,
  loadBackup,
  loadDraft,
  readSavedAt,
  saveBackup,
  saveDraft,
} from "../draft-storage";
import {
  exportFileName,
  MAX_IMPORT_BYTES,
  parseDocumentText,
  readImportFile,
  serializeDocument,
} from "../file-io";

const block = (id: string, title = id): ContentBlock => ({
  id,
  type: "card",
  data: { title, description: "" },
});

const doc = (...blocks: ContentBlock[]): ContentDocument => ({
  ...createEmptyDocument(),
  id: "doc_test",
  title: "Test",
  blocks,
});

const ids = (document: ContentDocument) => document.blocks.map((entry) => entry.id);

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createId", () => {
  it("returns prefixed hex IDs", () => {
    expect(createId("blk")).toMatch(/^blk_[0-9a-f]{16}$/);
  });

  it("never returns an existing ID", () => {
    const values = [0, 0, 0, 0, 0, 0, 0, 0];
    let call = 0;

    vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
      // First draw collides with the existing ID, the second does not.
      if (array instanceof Uint8Array) array.set(call++ === 0 ? values : values.map(() => 1));

      return array;
    });

    expect(createId("blk", ["blk_0000000000000000"])).toBe("blk_0101010101010101");
  });
});

describe("documentReducer", () => {
  it("adds, renames and removes", () => {
    let state = doc(block("a"));

    state = documentReducer(state, { type: "add", parentId: null, block: block("b") });
    state = documentReducer(state, { type: "rename", title: "Streams" });

    expect(ids(state)).toEqual(["a", "b"]);
    expect(state.title).toBe("Streams");

    state = documentReducer(state, { type: "remove", id: "a" });

    expect(ids(state)).toEqual(["b"]);
  });

  it("moves blocks and ignores moves past either end", () => {
    const start = doc(block("a"), block("b"), block("c"));

    expect(ids(documentReducer(start, { type: "move", id: "c", direction: "up" }))).toEqual(["a", "c", "b"]);
    expect(ids(documentReducer(start, { type: "move", id: "a", direction: "down" }))).toEqual(["b", "a", "c"]);
    expect(documentReducer(start, { type: "move", id: "a", direction: "up" })).toBe(start);
    expect(documentReducer(start, { type: "move", id: "c", direction: "down" })).toBe(start);
    expect(documentReducer(start, { type: "move", id: "missing", direction: "up" })).toBe(start);
  });

  it("merges updates, keeping data and block fields it does not know", () => {
    const start = doc({ id: "a", type: "card", note: "kept", data: { title: "Old", description: "", extra: true } });
    const next = documentReducer(start, { type: "update", id: "a", data: { title: "New", description: "" } });

    expect(next.blocks[0]).toEqual({
      id: "a",
      type: "card",
      note: "kept",
      data: { title: "New", description: "", extra: true },
    });
  });

  it("replaces the whole document", () => {
    const other = doc(block("z"));

    expect(documentReducer(doc(block("a")), { type: "replace", document: other })).toBe(other);
  });

  it("treats only an untitled document without blocks as empty", () => {
    expect(isEmptyDocument(createEmptyDocument())).toBe(true);
    expect(isEmptyDocument({ ...createEmptyDocument(), title: "x" })).toBe(false);
    expect(isEmptyDocument(doc(block("a")))).toBe(false);
  });
});

describe("draft storage", () => {
  it("saves and loads a draft", () => {
    const document = doc(block("a", "Hello"));
    const saved = saveDraft(document);

    expect(saved.ok).toBe(true);
    expect(loadDraft()).toEqual({
      status: "ok",
      document,
      savedAt: saved.ok ? saved.savedAt : -1,
    });
  });

  it("reports an empty store", () => {
    expect(loadDraft()).toEqual({ status: "empty" });
    expect(readSavedAt()).toBeNull();
  });

  it("makes savedAt strictly increase between saves", () => {
    vi.spyOn(Date, "now").mockReturnValue(1000);

    const first = saveDraft(doc());
    const second = saveDraft(doc());

    expect(first.ok && second.ok && second.savedAt > first.savedAt).toBe(true);
  });

  it.each([
    ["text that is not JSON", "{not json", /not valid JSON/],
    ["a JSON value that is not an envelope", "[]", /expected format/],
    ["an envelope without savedAt", JSON.stringify({ storage: 1, document: {} }), /expected format/],
    ["a newer storage version", JSON.stringify({ storage: 2, savedAt: 1, document: {} }), /newer version/],
    ["an invalid document", JSON.stringify({ storage: 1, savedAt: 1, document: { format: "x" } }), /"format" must be/],
  ])("reports %s as corrupt and keeps the raw text", (_, raw, message) => {
    localStorage.setItem(DRAFT_KEY, raw);

    const result = loadDraft();

    expect(result.status).toBe("corrupt");

    if (result.status === "corrupt") {
      expect(result.raw).toBe(raw);
      expect(result.message).toMatch(message);
    }
  });

  it("reports unavailable storage instead of throwing", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(loadDraft()).toEqual({ status: "unavailable" });
    expect(readSavedAt()).toBeUndefined();
  });

  it("reports a failed save instead of throwing", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    expect(saveDraft(doc())).toEqual({ ok: false });
  });

  it("keeps the backup separate from the draft", () => {
    saveDraft(doc(block("draft")));
    saveBackup(doc(block("backup")));

    const draft = loadDraft();
    const backup = loadBackup();

    expect(draft.status === "ok" && ids(draft.document)).toEqual(["draft"]);
    expect(backup.status === "ok" && ids(backup.document)).toEqual(["backup"]);
    expect(localStorage.getItem(BACKUP_KEY)).not.toBeNull();
  });
});

describe("file import and export", () => {
  it("round-trips a document, including content it does not know", () => {
    const original = {
      ...doc(block("a", "One")),
      author: "kept",
      blocks: [block("a", "One"), { id: "q", type: "quiz", data: { question: "?" } }],
    };

    const first = parseDocumentText(serializeDocument(original));

    expect(first.ok).toBe(true);

    if (!first.ok) return;

    const second = parseDocumentText(serializeDocument(first.document));

    expect(second).toEqual(first);
    expect(first.document).toEqual(original);
  });

  it("rejects text that is not JSON", () => {
    expect(parseDocumentText("{")).toEqual({ ok: false, message: "The file is not valid JSON." });
  });

  it("reads a valid file", async () => {
    const file = new File([serializeDocument(doc(block("a")))], "streams.json");

    expect((await readImportFile(file)).ok).toBe(true);
  });

  it("refuses files over the size limit without reading them", async () => {
    const file = new File(["x".repeat(MAX_IMPORT_BYTES + 1)], "big.json");
    const read = vi.spyOn(file, "text");
    const result = await readImportFile(file);

    expect(result.ok).toBe(false);
    expect(read).not.toHaveBeenCalled();
  });

  it("names exports after the title", () => {
    expect(exportFileName("Introduction to Streams!")).toBe("introduction-to-streams.json");
    expect(exportFileName("Café crème")).toBe("cafe-creme.json");
    expect(exportFileName("")).toBe("content.json");
    expect(exportFileName("C 语言")).toBe("c.json");
    expect(exportFileName("a".repeat(100))).toBe(`${"a".repeat(60)}.json`);
  });

  it("produces documents that the engine accepts", () => {
    expect(parseDocument(JSON.parse(serializeDocument(createEmptyDocument()))).ok).toBe(true);
  });
});
