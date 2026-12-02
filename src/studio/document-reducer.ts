import {
  CONTENT_FORMAT,
  CONTENT_VERSION,
  type ContentBlock,
  type ContentDocument,
  type JsonObject,
} from "@/content";

import { createId } from "./create-id";

export type DocumentAction =
  | { type: "rename"; title: string }
  /** The block is created by the caller, so the reducer stays pure. */
  | { type: "add"; block: ContentBlock }
  | { type: "update"; id: string; data: JsonObject }
  | { type: "remove"; id: string }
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
 * about (in the document, a block or its data) survive every edit.
 */
export function documentReducer(
  state: ContentDocument,
  action: DocumentAction,
): ContentDocument {
  switch (action.type) {
    case "rename":
      return { ...state, title: action.title };

    case "add":
      return { ...state, blocks: [...state.blocks, action.block] };

    case "update":
      return {
        ...state,
        blocks: state.blocks.map((block) =>
          block.id === action.id
            ? { ...block, data: { ...block.data, ...action.data } }
            : block,
        ),
      };

    case "remove":
      return {
        ...state,
        blocks: state.blocks.filter((block) => block.id !== action.id),
      };

    case "move": {
      const index = state.blocks.findIndex((block) => block.id === action.id);
      const target = action.direction === "up" ? index - 1 : index + 1;

      if (index === -1 || target < 0 || target >= state.blocks.length) {
        return state;
      }

      const blocks = [...state.blocks];

      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];

      return { ...state, blocks };
    }

    case "replace":
      return action.document;
  }
}
