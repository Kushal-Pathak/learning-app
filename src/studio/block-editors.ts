import type { ComponentType } from "react";

import {
  isBlockType,
  type BlockDataMap,
  type BlockType,
  type ContentBlock,
  type JsonObject,
} from "@/content";

import { AccordionForm } from "./accordion-form";
import { countByType } from "./block-tree";
import { CardForm } from "./card-form";

export type BlockFormProps<Data extends JsonObject> = {
  data: Data;
  onChange: (next: Data) => void;
  /** Unique per block; prefixes the form's element IDs. */
  idPrefix: string;
};

export type BlockEditor<Data extends JsonObject> = {
  /** Name shown to authors, for example "Card". */
  readonly label: string;
  /** Data of a newly added block. */
  readonly create: () => Data;
  readonly Form: ComponentType<BlockFormProps<Data>>;
};

/**
 * Authoring forms, kept out of the content engine. Typed against the
 * engine's registry, so adding a block type without an editor is a compile
 * error.
 */
export const blockEditors: { readonly [Type in BlockType]: BlockEditor<BlockDataMap[Type]> } = {
  card: {
    label: "Card",
    create: () => ({ title: "", description: "" }),
    Form: CardForm,
  },
  accordion: {
    label: "Accordion",
    // Only the question: optional fields are stored only once set.
    create: () => ({ question: "" }),
    Form: AccordionForm,
  },
};

export function blockLabel(type: string): string {
  return isBlockType(type) ? blockEditors[type].label : "Unsupported block";
}

/** "2 cards and 1 accordion", counting every block in the tree. */
export function describeCounts(blocks: readonly ContentBlock[]): string {
  const parts = [...countByType(blocks)].map(([type, count]) => {
    const label = blockLabel(type).toLowerCase();

    return `${count} ${count === 1 ? label : `${label}s`}`;
  });

  if (parts.length === 0) return "no blocks";

  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}
