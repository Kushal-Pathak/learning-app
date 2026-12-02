import { useEffect } from "react";

// Internal helpers shared by the learning components.
// Not part of the public barrel export.

/** Returns a message when IDs are empty or duplicated; otherwise null. */
export function validateIds(
  ids: readonly string[],
  noun = "item",
): string | null {
  if (ids.some((id) => typeof id !== "string" || id.trim() === "")) {
    return `Every ${noun} needs a non-empty id.`;
  }

  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }

  return duplicates.size > 0
    ? `Duplicate ${noun} id${duplicates.size > 1 ? "s" : ""}: ${[...duplicates].join(", ")}.`
    : null;
}

/** True when `order` contains exactly the same IDs as `ids`, each once. */
export function isPermutation(
  order: readonly string[],
  ids: readonly string[],
): boolean {
  if (order.length !== ids.length) return false;

  const expected = new Set(ids);

  return new Set(order).size === order.length &&
    order.every((id) => expected.has(id));
}

const LINK_SCHEMES = new Set(["http", "https", "mailto", "tel"]);
const MEDIA_SCHEMES = new Set(["http", "https", "blob"]);
const MEDIA_DATA_URL = /^data:(image|video|audio)\/|^data:text\/vtt[;,]/i;

/**
 * Allowlist check for author-supplied URLs. Relative URLs are accepted;
 * absolute URLs must use a known scheme (never `javascript:`).
 */
export function isSafeUrl(url: unknown, kind: "link" | "media"): boolean {
  if (typeof url !== "string") return false;

  // Browsers ignore whitespace and control characters inside a scheme.
  // eslint-disable-next-line no-control-regex
  const value = url.replace(/[\u0000- ]+/g, "");

  if (value === "") return false;

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value)?.[1].toLowerCase();

  if (scheme === undefined) return true;

  if (kind === "link") return LINK_SCHEMES.has(scheme);

  return MEDIA_SCHEMES.has(scheme) || MEDIA_DATA_URL.test(value);
}

/**
 * Deterministic shuffle: the same IDs always produce the same order, so the
 * result is stable across renders and remounts. With two or more IDs the
 * result always differs from the input order.
 */
export function stableShuffle(ids: readonly string[]): string[] {
  const result = [...ids];

  if (result.length < 2) return result;

  // FNV-1a hash of the IDs seeds a small PRNG (mulberry32).
  let seed = 2166136261;

  for (const char of ids.join("\u0001")) {
    seed ^= char.codePointAt(0) ?? 0;
    seed = Math.imul(seed, 16777619);
  }

  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;

    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  if (result.every((id, index) => id === ids[index])) {
    const [first, ...rest] = result;

    return [...rest, first];
  }

  return result;
}

/** Logs an authoring problem once per message, in development only. */
export function useAuthoringWarning(
  component: string,
  message: string | null,
): void {
  useEffect(() => {
    if (message !== null && import.meta.env.DEV) {
      console.error(`[${component}] ${message}`);
    }
  }, [component, message]);
}
