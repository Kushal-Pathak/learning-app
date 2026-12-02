import { cardBlock, type CardData } from "./blocks/card";
import type { BlockDefinition } from "./types";

/** Data type of every supported block. Add one line per new block type. */
export type BlockDataMap = {
  card: CardData;
};

export type BlockType = keyof BlockDataMap;

export type BlockRegistry = {
  readonly [Type in BlockType]: BlockDefinition<BlockDataMap[Type]>;
};

export const blockRegistry: BlockRegistry = {
  card: cardBlock,
};

/**
 * True when this app can render the block type. `Object.hasOwn` rather than
 * `in`, so types such as "constructor" or "toString" are not mistaken for
 * entries.
 */
export function isBlockType(type: string): type is BlockType {
  return Object.hasOwn(blockRegistry, type);
}
