import {
  CONTENT_FORMAT,
  CONTENT_VERSION,
  type ContentBlock,
  type JsonObject,
  type JsonValue,
  type ParseResult,
} from "./types";

// Deeper input is rejected rather than risking a stack overflow on a
// hostile file. Real content nests a few levels at most.
const MAX_DEPTH = 64;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isJsonValue(value: unknown, depth: number): value is JsonValue {
  if (depth > MAX_DEPTH) return false;

  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return true;
  }

  if (typeof value === "number") return Number.isFinite(value);

  if (Array.isArray(value)) {
    return value.every((item) => isJsonValue(item, depth + 1));
  }

  return isJsonObject(value, depth);
}

function isJsonObject(value: unknown, depth = 0): value is JsonObject {
  return (
    isPlainObject(value) &&
    Object.values(value).every((item) => isJsonValue(item, depth + 1))
  );
}

const fail = (message: string): ParseResult => ({ ok: false, message });

/**
 * Validates an untrusted value (parsed JSON, a bundled import or a stored
 * draft) as a content document. Never throws.
 *
 * The envelope is strict: anything that cannot be a document is rejected
 * with a message. Block data is checked later, block by block, by the
 * registry, so one unsupported or invalid block does not reject the file.
 */
export function parseDocument(input: unknown): ParseResult {
  if (!isPlainObject(input)) {
    return fail("This is not a content document: expected a JSON object.");
  }

  const { format, version, id, title, blocks } = input;

  if (format !== CONTENT_FORMAT) {
    return fail(`This is not a content document: "format" must be "${CONTENT_FORMAT}".`);
  }

  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    return fail(`"version" must be a whole number from 1.`);
  }

  if (version > CONTENT_VERSION) {
    return fail(
      `This document uses version ${version}, but this app reads up to version ${CONTENT_VERSION}. Update the app to open it.`,
    );
  }

  if (typeof id !== "string" || id.trim() === "") {
    return fail(`The document needs a non-empty "id".`);
  }

  if (typeof title !== "string") {
    return fail(`The document "title" must be text.`);
  }

  if (!Array.isArray(blocks)) {
    return fail(`"blocks" must be a list.`);
  }

  if (!isJsonObject(input)) {
    return fail("The document contains values that are not plain JSON, or is nested too deeply.");
  }

  const parsed = parseBlocks(blocks, "Block", new Set<string>());

  if (!parsed.ok) return parsed;

  return {
    ok: true,
    document: {
      ...input,
      format: CONTENT_FORMAT,
      version: CONTENT_VERSION,
      id,
      title,
      blocks: parsed.blocks,
    },
  };
}

type BlocksResult =
  | { readonly ok: true; readonly blocks: ContentBlock[] }
  | { readonly ok: false; readonly message: string };

/**
 * Validates a list of blocks and, recursively, their `children`, for every
 * block type (including ones this app does not know). `seen` collects ids
 * across the whole tree. `path` names the list in messages, for example
 * "Block 2 › 1".
 */
function parseBlocks(
  raw: readonly unknown[],
  path: string,
  seen: Set<string>,
): BlocksResult {
  const parsed: ContentBlock[] = [];

  for (const [index, block] of raw.entries()) {
    const where = path === "Block" ? `Block ${index + 1}` : `${path} › ${index + 1}`;

    if (!isJsonObject(block)) {
      return { ok: false, message: `${where} is not an object.` };
    }

    // `children` is taken out of the spread and checked explicitly; copying
    // it through would let an unchecked tree into a typed document.
    const { id: blockId, type, data, children, ...rest } = block;

    if (typeof blockId !== "string" || blockId.trim() === "") {
      return { ok: false, message: `${where} needs a non-empty "id".` };
    }

    if (seen.has(blockId)) {
      return {
        ok: false,
        message: `${where} repeats the id "${blockId}". Every block id must be unique.`,
      };
    }

    seen.add(blockId);

    if (typeof type !== "string" || type.trim() === "") {
      return { ok: false, message: `${where} needs a "type".` };
    }

    if (!isJsonObject(data)) {
      return { ok: false, message: `${where} needs a "data" object.` };
    }

    if (children === undefined) {
      parsed.push({ ...rest, id: blockId, type, data });
      continue;
    }

    if (!Array.isArray(children)) {
      return { ok: false, message: `${where} has "children" that is not a list.` };
    }

    const nested = parseBlocks(children, where, seen);

    if (!nested.ok) return nested;

    parsed.push({ ...rest, id: blockId, type, data, children: nested.blocks });
  }

  return { ok: true, blocks: parsed };
}
