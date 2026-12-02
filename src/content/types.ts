import type { ReactNode } from "react";

// ========================================
// JSON values
// ========================================

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | readonly JsonValue[];

export type JsonObject = { readonly [key: string]: JsonValue };

// ========================================
// Content document (the stored and exported format)
// ========================================

export const CONTENT_FORMAT = "learning-app/content";

/** Highest document version this app reads. Raise only for breaking changes. */
export const CONTENT_VERSION = 1;

/**
 * One unit of content. `type` names the content ("card"), not a React
 * component; `data` holds content only, never presentation. `children` is the
 * ordered list of blocks inside a container block; it is structure, so it sits
 * beside `data` rather than in it. Fields this app does not know are kept, so
 * import → edit → export loses nothing.
 *
 * Written as an intersection because an optional `children` property
 * conflicts with the JSON index signature in a single object type.
 */
export type ContentBlock = {
  readonly id: string;
  readonly type: string;
  readonly data: JsonObject;
  readonly [extra: string]: JsonValue;
} & { readonly children?: readonly ContentBlock[] };

/**
 * Blocks are shown and edited up to this many levels deep (top level = 1).
 * Deeper blocks are kept but show a notice; the parser does not reject them,
 * so a later version may raise the limit without old builds refusing files.
 */
export const MAX_BLOCK_DEPTH = 4;

/**
 * A block's child blocks, in order (empty for a leaf). Every walk over the
 * tree goes through this, so named slots could be added later in one place.
 */
export function childBlocks(block: ContentBlock): readonly ContentBlock[] {
  return block.children ?? [];
}

/** A versioned, serialisable document. Array order is the block order. */
export type ContentDocument = {
  readonly format: typeof CONTENT_FORMAT;
  readonly version: typeof CONTENT_VERSION;
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly ContentBlock[];
  readonly [extra: string]: JsonValue;
};

export type ParseResult =
  | { readonly ok: true; readonly document: ContentDocument }
  | { readonly ok: false; readonly message: string };

// ========================================
// Block definitions (the registry)
// ========================================

export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Where a block is rendered. Presentation, so never stored in content. */
export type BlockRenderContext = {
  readonly headingLevel: HeadingLevel;
  /** The block's children, already rendered by the engine (containers only). */
  readonly children: ReactNode;
  readonly childCount: number;
};

export type DataResult<Data> =
  | { readonly ok: true; readonly data: Data }
  | { readonly ok: false; readonly message: string };

/**
 * Maps one block type to a component. `Data` must be JSON, so a function or
 * a ReactNode in block data is a compile error.
 */
export type BlockDefinition<Data extends JsonObject> = {
  /** Component name used in the authoring notice. */
  readonly component: string;
  /** Checks the shape of stored data. Must not throw. */
  readonly parse: (data: JsonObject) => DataResult<Data>;
  readonly render: (data: Data, context: BlockRenderContext) => ReactNode;
};
