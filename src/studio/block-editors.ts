import type { ComponentType } from "react";

import type { BlockDataMap, BlockType, JsonObject } from "@/content";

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
};
