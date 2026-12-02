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
 * component; `data` holds content only, never presentation. Fields this app
 * does not know are kept, so import → edit → export loses nothing.
 */
export type ContentBlock = {
  readonly id: string;
  readonly type: string;
  readonly data: JsonObject;
  readonly [extra: string]: JsonValue;
};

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
export type BlockRenderContext = { readonly headingLevel: HeadingLevel };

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
