import { AuthoringError, StudyCard } from "@/components/learning";

import type { BlockDefinition } from "../types";

export type CardData = {
  readonly title: string;
  /** Plain text. Line breaks are kept; no markup is interpreted. */
  readonly description: string;
};

export const cardBlock: BlockDefinition<CardData> = {
  component: "StudyCard",

  parse(data) {
    const { title, description } = data;

    if (typeof title !== "string") {
      return { ok: false, message: "The card title must be text." };
    }

    if (typeof description !== "string") {
      return { ok: false, message: "The card description must be text." };
    }

    return { ok: true, data: { title, description } };
  },

  // An empty title is valid while authoring (the studio form allows it), but
  // a card without a heading is not shown to learners.
  render: ({ title, description }, { headingLevel }) =>
    title.trim() === "" ? (
      <AuthoringError component="StudyCard" message="Add a title to show this card." />
    ) : (
      <StudyCard
        title={title}
        headingLevel={headingLevel}
        description={<span className="whitespace-pre-line">{description}</span>}
      />
    ),
};
