// Content engine: the stored format, its validation, and the renderer that
// maps block types to study components. Independent of the studio.

export { ContentRenderer } from "./content-renderer";
export type { ContentRendererProps } from "./content-renderer";

export { parseDocument } from "./parse";

export {
  allowedChildTypes,
  blockRegistry,
  blockTypes,
  checkPlacement,
  isBlockType,
  isContainer,
} from "./registry";
export type {
  BlockDataMap,
  BlockRegistry,
  BlockType,
  Placement,
  RegistryEntry,
} from "./registry";

export type { AccordionData } from "./blocks/accordion";
export type { CardData } from "./blocks/card";

export { childBlocks, CONTENT_FORMAT, CONTENT_VERSION, MAX_BLOCK_DEPTH } from "./types";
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
