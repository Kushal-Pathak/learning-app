import { parseDocument, type ContentDocument, type ParseResult } from "@/content";

/** Larger files are refused before they are read. */
export const MAX_IMPORT_BYTES = 1_000_000;

export function serializeDocument(document: ContentDocument): string {
  return `${JSON.stringify(document, null, 2)}\n`;
}

/** Parses the text of an imported file. Never throws. */
export function parseDocumentText(text: string): ParseResult {
  let value: unknown;

  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, message: "The file is not valid JSON." };
  }

  return parseDocument(value);
}

export async function readImportFile(file: File): Promise<ParseResult> {
  if (file.size > MAX_IMPORT_BYTES) {
    return { ok: false, message: "The file is larger than 1 MB, so it was not opened." };
  }

  let text: string;

  try {
    text = await file.text();
  } catch {
    return { ok: false, message: "The file could not be read." };
  }

  return parseDocumentText(text);
}

/** A file name from the document title, for example `introduction-to-streams.json`. */
export function exportFileName(title: string): string {
  const slug = title
    .toLowerCase()
    // Split accented letters, then drop the accents: "crème" → "creme".
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

  return `${slug || "content"}.json`;
}

/** Saves text as a file through the browser's download. */
export function downloadText(text: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();

  // Revoking in the same task can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
