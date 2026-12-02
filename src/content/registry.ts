import { accordionBlock, type AccordionData } from "./blocks/accordion";
import { cardBlock, type CardData } from "./blocks/card";
import {
  childBlocks,
  MAX_BLOCK_DEPTH,
  type BlockDefinition,
  type ContentBlock,
  type JsonObject,
} from "./types";

/** Data type of every supported block. Add one line per new block type. */
export type BlockDataMap = {
  card: CardData;
  accordion: AccordionData;
};

export type BlockType = keyof BlockDataMap;

export type RegistryEntry<Data extends JsonObject> = BlockDefinition<Data> & {
  /** Present only for blocks that contain other blocks (containers). */
  readonly container?: { readonly childTypes: readonly BlockType[] };
};

export type BlockRegistry = {
  readonly [Type in BlockType]: RegistryEntry<BlockDataMap[Type]>;
};

export const blockRegistry: BlockRegistry = {
  card: cardBlock,
  accordion: { ...accordionBlock, container: { childTypes: ["card", "accordion"] } },
};

/**
 * True when this app can render the block type. `Object.hasOwn` rather than
 * `in`, so types such as "constructor" or "toString" are not mistaken for
 * entries.
 */
export function isBlockType(type: string): type is BlockType {
  return Object.hasOwn(blockRegistry, type);
}

/** Every supported block type, in registry order. */
export const blockTypes: readonly BlockType[] = Object.keys(blockRegistry).filter(isBlockType);

/** Types allowed inside a container, or at the top level (`null`). */
export function allowedChildTypes(parent: BlockType | null): readonly BlockType[] {
  return parent === null ? blockTypes : (blockRegistry[parent].container?.childTypes ?? []);
}

export function isContainer(type: BlockType): boolean {
  return blockRegistry[type].container !== undefined;
}

export type Placement =
  | { readonly ok: true; readonly type: BlockType }
  | { readonly ok: false; readonly component: string; readonly message: string };

/**
 * The nesting rules, shared by the renderer and the studio: whether a block
 * can be shown where it is. `depth` is the block's level (top level = 1) and
 * `parent` the type of the container it is in (`null` at the top level).
 */
export function checkPlacement(
  block: ContentBlock,
  depth: number,
  parent: BlockType | null,
): Placement {
  const known = isBlockType(block.type);
  const component = known ? blockRegistry[block.type].component : `"${block.type}" block`;

  if (depth > MAX_BLOCK_DEPTH) {
    return {
      ok: false,
      component,
      message: `It is nested more than ${MAX_BLOCK_DEPTH} levels deep, so it is not shown.`,
    };
  }

  if (!isBlockType(block.type)) {
    return { ok: false, component, message: "This app does not support this block type yet." };
  }

  if (parent !== null && !allowedChildTypes(parent).includes(block.type)) {
    return {
      ok: false,
      component,
      message: `A ${blockRegistry[parent].component} cannot contain a ${component}.`,
    };
  }

  const nested = childBlocks(block).length;

  if (nested > 0 && !isContainer(block.type)) {
    return {
      ok: false,
      component,
      message: `${component} cannot contain other blocks. Its ${nested} nested ${nested === 1 ? "block is" : "blocks are"} kept but not shown.`,
    };
  }

  return { ok: true, type: block.type };
}
