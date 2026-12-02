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

  const seen = new Set<string>();
  const parsed: ContentBlock[] = [];

  for (const [index, block] of blocks.entries()) {
    const where = `Block ${index + 1}`;

    if (!isJsonObject(block)) {
      return fail(`${where} is not an object.`);
    }

    const { id: blockId, type, data } = block;

    if (typeof blockId !== "string" || blockId.trim() === "") {
      return fail(`${where} needs a non-empty "id".`);
    }

    if (seen.has(blockId)) {
      return fail(`${where} repeats the id "${blockId}". Every block id must be unique.`);
    }

    seen.add(blockId);

    if (typeof type !== "string" || type.trim() === "") {
      return fail(`${where} needs a "type".`);
    }

    if (!isJsonObject(data)) {
      return fail(`${where} needs a "data" object.`);
    }

    parsed.push({ ...block, id: blockId, type, data });
  }

  return {
    ok: true,
    document: {
      ...input,
      format: CONTENT_FORMAT,
      version: CONTENT_VERSION,
      id,
      title,
      blocks: parsed,
    },
  };
}
