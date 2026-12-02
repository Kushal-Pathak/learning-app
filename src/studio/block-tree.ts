import { childBlocks, type ContentBlock, type JsonObject, type JsonValue } from "@/content";

// Pure operations on a tree of blocks, addressed by block id (ids are unique
// across the whole tree). Edits copy only the path to the change, and return
// the same array when nothing changes, so autosave can detect edits by
// reference.

type Blocks = readonly ContentBlock[];

/** A data change; `undefined` removes the key (clearing an optional field). */
export type DataPatch = { readonly [key: string]: JsonValue | undefined };

/** Where a block sits: its list, its position, its parent and its level. */
export type Location = {
  siblings: Blocks;
  index: number;
  parent: ContentBlock | null;
  depth: number;
};

export function locate(
  blocks: Blocks,
  id: string,
  parent: ContentBlock | null = null,
  depth = 1,
): Location | undefined {
  for (const [index, block] of blocks.entries()) {
    if (block.id === id) return { siblings: blocks, index, parent, depth };

    const found = locate(childBlocks(block), id, block, depth + 1);

    if (found) return found;
  }

  return undefined;
}

export function findBlock(blocks: Blocks, id: string): ContentBlock | undefined {
  const location = locate(blocks, id);

  return location?.siblings[location.index];
}

/** Ids of the containers around a block, outermost first. */
export function ancestorIds(blocks: Blocks, id: string): string[] {
  for (const block of blocks) {
    const children = childBlocks(block);

    if (findBlock(children, id)) return [block.id, ...ancestorIds(children, id)];
  }

  return [];
}

export function collectIds(blocks: Blocks): string[] {
  return blocks.flatMap((block) => [block.id, ...collectIds(childBlocks(block))]);
}

/** Number of blocks of each type in a tree. */
export function countByType(blocks: Blocks, counts = new Map<string, number>()): Map<string, number> {
  for (const block of blocks) {
    counts.set(block.type, (counts.get(block.type) ?? 0) + 1);
    countByType(childBlocks(block), counts);
  }

  return counts;
}

/**
 * Applies `edit` to the list that contains `id`, rebuilding only the
 * containers on the way down. Returns `blocks` itself if `id` is not found or
 * the edit changed nothing.
 */
function editList(blocks: Blocks, id: string, edit: (list: Blocks, index: number) => Blocks): Blocks {
  const index = blocks.findIndex((block) => block.id === id);

  if (index !== -1) return edit(blocks, index);

  let changed = false;

  const next = blocks.map((block) => {
    const children = childBlocks(block);

    if (children.length === 0) return block;

    const edited = editList(children, id, edit);

    if (edited === children) return block;

    changed = true;

    return { ...block, children: edited };
  });

  return changed ? next : blocks;
}

const replaceAt = (list: Blocks, index: number, block: ContentBlock): Blocks =>
  list.map((entry, position) => (position === index ? block : entry));

function withoutUndefined(data: DataPatch): JsonObject {
  return Object.fromEntries(
    Object.entries(data).filter((entry): entry is [string, JsonValue] => entry[1] !== undefined),
  );
}

/** Merges a data change into a block. Never touches its children. */
export function updateData(blocks: Blocks, id: string, patch: DataPatch): Blocks {
  return editList(blocks, id, (list, index) =>
    replaceAt(list, index, {
      ...list[index],
      data: withoutUndefined({ ...list[index].data, ...patch }),
    }),
  );
}

/** Appends a block to a container's children, or to the top level (`null`). */
export function insertBlock(blocks: Blocks, parentId: string | null, block: ContentBlock): Blocks {
  if (parentId === null) return [...blocks, block];

  return editList(blocks, parentId, (list, index) =>
    replaceAt(list, index, {
      ...list[index],
      children: [...childBlocks(list[index]), block],
    }),
  );
}

/** Removes a block together with everything inside it. */
export function removeBlock(blocks: Blocks, id: string): Blocks {
  return editList(blocks, id, (list, index) => list.filter((_, position) => position !== index));
}

/** Swaps a block with its neighbour in the same list; no-op at either end. */
export function moveWithinParent(blocks: Blocks, id: string, direction: "up" | "down"): Blocks {
  return editList(blocks, id, (list, index) => {
    const target = direction === "up" ? index - 1 : index + 1;

    if (target < 0 || target >= list.length) return list;

    const next = [...list];

    [next[index], next[target]] = [next[target], next[index]];

    return next;
  });
}

/** Replaces a container with its children, in place ("keep its contents"). */
export function unwrap(blocks: Blocks, id: string): Blocks {
  return editList(blocks, id, (list, index) => [
    ...list.slice(0, index),
    ...childBlocks(list[index]),
    ...list.slice(index + 1),
  ]);
}
