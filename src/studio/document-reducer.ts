import {
  CONTENT_FORMAT,
  CONTENT_VERSION,
  type ContentBlock,
  type ContentDocument,
} from "@/content";

import {
  insertBlock,
  moveWithinParent,
  removeBlock,
  unwrap,
  updateData,
  type DataPatch,
} from "./block-tree";
import { createId } from "./create-id";

/** Blocks are addressed by id, which is unique across the whole tree. */
export type DocumentAction =
  | { type: "rename"; title: string }
  /** Appends to a container, or to the top level when `parentId` is null.
      The block is created by the caller, so the reducer stays pure. */
  | { type: "add"; parentId: string | null; block: ContentBlock }
  | { type: "update"; id: string; data: DataPatch }
  /** Removes the block and everything inside it. */
  | { type: "remove"; id: string }
  /** Removes a container but keeps its children in its place. */
  | { type: "unwrap"; id: string }
  /** Moves within the block's own list; never between levels. */
  | { type: "move"; id: string; direction: "up" | "down" }
  | { type: "replace"; document: ContentDocument };

export function createEmptyDocument(): ContentDocument {
  return {
    format: CONTENT_FORMAT,
    version: CONTENT_VERSION,
    id: createId("doc"),
    title: "",
    blocks: [],
  };
}

export function isEmptyDocument(document: ContentDocument): boolean {
  return document.title.trim() === "" && document.blocks.length === 0;
}

/**
 * Edits spread onto the stored objects, so fields the studio does not know
 * about (in the document, a block or its data) survive every edit. A no-op
 * returns the same state object.
 */
export function documentReducer(
  state: ContentDocument,
  action: DocumentAction,
): ContentDocument {
  const withBlocks = (blocks: readonly ContentBlock[]): ContentDocument =>
    blocks === state.blocks ? state : { ...state, blocks };

  switch (action.type) {
    case "rename":
      return { ...state, title: action.title };

    case "add":
      return withBlocks(insertBlock(state.blocks, action.parentId, action.block));

    case "update":
      return withBlocks(updateData(state.blocks, action.id, action.data));

    case "remove":
      return withBlocks(removeBlock(state.blocks, action.id));

    case "unwrap":
      return withBlocks(unwrap(state.blocks, action.id));

    case "move":
      return withBlocks(moveWithinParent(state.blocks, action.id, action.direction));

    case "replace":
      return action.document;
  }
}
