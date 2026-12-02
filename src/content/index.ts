// Content engine: the stored format, its validation, and the renderer that
// maps block types to study components. Independent of the studio.

export { ContentRenderer } from "./content-renderer";
export type { ContentRendererProps } from "./content-renderer";

export { parseDocument } from "./parse";

export { blockRegistry, isBlockType } from "./registry";
export type { BlockDataMap, BlockRegistry, BlockType } from "./registry";

export type { CardData } from "./blocks/card";

export { CONTENT_FORMAT, CONTENT_VERSION } from "./types";
export type {
  BlockDefinition,
  BlockRenderContext,
  ContentBlock,
  ContentDocument,
  DataResult,
  HeadingLevel,
  JsonObject,
  JsonValue,
  ParseResult,
} from "./types";
