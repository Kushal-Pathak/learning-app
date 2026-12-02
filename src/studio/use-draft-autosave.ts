import { useEffect, useState } from "react";

import type { ContentDocument } from "@/content";

import { DRAFT_KEY, readSavedAt, saveDraft } from "./draft-storage";

export const SAVE_DELAY_MS = 500;

/** What this tab believes is in storage. */
export type SavedDraft = { document: ContentDocument; savedAt: number | null };

export type DraftStatus =
  /** `savedAt` is null when nothing has been saved yet. */
  | { kind: "saved"; savedAt: number | null }
  | { kind: "pending" }
  /** Storage refused the write; editing continues in memory. */
  | { kind: "failed" }
  /** Another tab changed the draft. Autosave pauses until resolved. */
  | { kind: "conflict" };

export type DraftAutosave = {
  status: DraftStatus;
  /** Accept a document as matching storage (after loading the latest draft). */
  adopt: (document: ContentDocument, savedAt: number) => void;
  /** Save this tab's document now, replacing another tab's changes. */
  overwrite: () => void;
};

/**
 * Saves `content` to localStorage shortly after each change, and at once
 * when the tab is hidden or closed. Never saves on mount: only a change
 * from the last saved document starts a save.
 */
export function useDraftAutosave(
  content: ContentDocument,
  initial: SavedDraft,
  initiallyFailed: boolean,
): DraftAutosave {
  const [saved, setSaved] = useState(initial);
  const [failed, setFailed] = useState(initiallyFailed);
  const [conflict, setConflict] = useState(false);

  const dirty = content !== saved.document;

  useEffect(() => {
    if (!dirty || conflict) return;

    // Each scheduled save runs at most once. After it, this closure's
    // `saved` is stale until React re-renders, and a second run (from
    // visibilitychange then pagehide) would see its own save as a conflict.
    let done = false;

    const write = () => {
      if (done) return;

      done = true;
      window.clearTimeout(timer);

      const stored = readSavedAt();

      if (stored !== undefined && stored !== saved.savedAt) {
        setConflict(true);
        return;
      }

      const result = saveDraft(content);

      if (result.ok) {
        setSaved({ document: content, savedAt: result.savedAt });
        setFailed(false);
      } else {
        setFailed(true);
      }
    };

    const writeIfHidden = () => {
      if (document.visibilityState === "hidden") write();
    };

    const timer = window.setTimeout(write, SAVE_DELAY_MS);

    // pagehide covers closing the tab and navigating away, including on
    // mobile Safari where unload events are unreliable.
    window.addEventListener("pagehide", write);
    document.addEventListener("visibilitychange", writeIfHidden);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", write);
      document.removeEventListener("visibilitychange", writeIfHidden);
    };
  }, [dirty, conflict, content, saved]);

  // Storage events fire only in other tabs, so any change to the draft key
  // means another tab saved (or cleared) it.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === DRAFT_KEY || event.key === null) setConflict(true);
    };

    window.addEventListener("storage", onStorage);

    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Warn before closing the tab only when work would really be lost.
  useEffect(() => {
    if (!dirty || !(failed || conflict)) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, failed, conflict]);

  const status: DraftStatus = conflict
    ? { kind: "conflict" }
    : failed
      ? { kind: "failed" }
      : dirty
        ? { kind: "pending" }
        : { kind: "saved", savedAt: saved.savedAt };

  return {
    status,

    adopt(document, savedAt) {
      setSaved({ document, savedAt });
      setFailed(false);
      setConflict(false);
    },

    overwrite() {
      const result = saveDraft(content);

      setConflict(false);

      if (result.ok) {
        setSaved({ document: content, savedAt: result.savedAt });
        setFailed(false);
      } else {
        setFailed(true);
      }
    },
  };
}
