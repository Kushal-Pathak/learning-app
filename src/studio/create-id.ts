/**
 * Random ID such as `blk_91c0e4a7b2d35f08`, unique among `existing`.
 *
 * Uses `crypto.getRandomValues` rather than `crypto.randomUUID`, which only
 * exists in secure contexts: the dev server opened on a phone over a plain
 * http LAN address is not one.
 */
export function createId(prefix: string, existing: readonly string[] = []): string {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const id = `${prefix}_${hex}`;

    if (!existing.includes(id)) return id;
  }
}
