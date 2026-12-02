import { parseDocument, type ContentDocument } from "@/content";

// The draft lives in localStorage: text-only documents are small, and
// synchronous writes make the save on tab close reliable. Everything that
// touches storage is in this file, so moving to IndexedDB (for media, say)
// changes only this module.

export const DRAFT_KEY = "study-studio-draft";
export const BACKUP_KEY = "study-studio-draft-backup";

/** Version of the storage envelope, separate from the document version. */
const STORAGE_VERSION = 1;

type DraftEnvelope = {
  storage: typeof STORAGE_VERSION;
  savedAt: number;
  document: ContentDocument;
};

export type LoadResult =
  | { status: "empty" }
  | { status: "unavailable" }
  | { status: "ok"; document: ContentDocument; savedAt: number }
  /** `raw` is the stored text, offered to the author as a download. */
  | { status: "corrupt"; raw: string; message: string };

export type SaveResult = { ok: true; savedAt: number } | { ok: false };

function read(key: string): LoadResult {
  let raw: string | null;

  try {
    raw = localStorage.getItem(key);
  } catch {
    return { status: "unavailable" };
  }

  if (raw === null) return { status: "empty" };

  const corrupt = (message: string): LoadResult => ({ status: "corrupt", raw, message });

  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch {
    return corrupt("The saved draft is not valid JSON.");
  }

  if (typeof value !== "object" || value === null) {
    return corrupt("The saved draft is not in the expected format.");
  }

  const storage = "storage" in value ? value.storage : undefined;
  const savedAt = "savedAt" in value ? value.savedAt : undefined;
  const document = "document" in value ? value.document : undefined;

  if (typeof storage === "number" && storage > STORAGE_VERSION) {
    return corrupt("The saved draft was written by a newer version of the studio.");
  }

  if (storage !== STORAGE_VERSION || typeof savedAt !== "number") {
    return corrupt("The saved draft is not in the expected format.");
  }

  const result = parseDocument(document);

  return result.ok
    ? { status: "ok", document: result.document, savedAt }
    : corrupt(result.message);
}

function write(key: string, document: ContentDocument): SaveResult {
  // Strictly increasing, so two saves in the same millisecond still differ
  // and another tab can tell that the draft changed.
  const savedAt = Math.max(Date.now(), (storedSavedAt(key) ?? 0) + 1);
  const envelope: DraftEnvelope = { storage: STORAGE_VERSION, savedAt, document };

  try {
    localStorage.setItem(key, JSON.stringify(envelope));

    return { ok: true, savedAt };
  } catch {
    // Quota exceeded, storage disabled, or private browsing restrictions.
    return { ok: false };
  }
}

export const loadDraft = (): LoadResult => read(DRAFT_KEY);
export const saveDraft = (document: ContentDocument): SaveResult => write(DRAFT_KEY, document);

export const loadBackup = (): LoadResult => read(BACKUP_KEY);
export const saveBackup = (document: ContentDocument): SaveResult => write(BACKUP_KEY, document);

/**
 * `savedAt` of the stored draft: null when there is none (or it is corrupt),
 * undefined when storage cannot be read. Compared before each save to detect
 * a save from another tab.
 */
export const readSavedAt = (): number | null | undefined => storedSavedAt(DRAFT_KEY);

function storedSavedAt(key: string): number | null | undefined {
  let raw: string | null;

  try {
    raw = localStorage.getItem(key);
  } catch {
    return undefined;
  }

  if (raw === null) return null;

  try {
    const value: unknown = JSON.parse(raw);

    if (typeof value === "object" && value !== null && "savedAt" in value) {
      return typeof value.savedAt === "number" ? value.savedAt : null;
    }
  } catch {
    // A corrupt value counts as no saved draft.
  }

  return null;
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
