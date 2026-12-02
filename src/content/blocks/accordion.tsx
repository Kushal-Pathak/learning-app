import { AuthoringError, StudyAccordion } from "@/components/learning";

import type { BlockDefinition } from "../types";

/** A question whose answer (the block's children) is revealed on demand. */
export type AccordionData = {
  readonly question: string;
  /** Shown before the question, for numbered question lists. */
  readonly number?: number;
  readonly defaultOpen?: boolean;
  /** Button labels; empty or missing means the component's defaults. */
  readonly showLabel?: string;
  readonly hideLabel?: string;
  readonly showAnswerLabel?: boolean;
};

type Optional<Value> = { ok: true; value: Value | undefined } | { ok: false };

function optional<Value>(
  value: unknown,
  check: (value: unknown) => value is Value,
): Optional<Value> {
  if (value === undefined) return { ok: true, value: undefined };

  return check(value) ? { ok: true, value } : { ok: false };
}

const isText = (value: unknown): value is string => typeof value === "string";
const isFlag = (value: unknown): value is boolean => typeof value === "boolean";
const isPositiveWhole = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1;

const labelOrDefault = (label: string | undefined) =>
  label === undefined || label.trim() === "" ? undefined : label;

export const accordionBlock: BlockDefinition<AccordionData> = {
  component: "StudyAccordion",

  parse(data) {
    const { question } = data;

    if (typeof question !== "string") {
      return { ok: false, message: "The accordion question must be text." };
    }

    const number = optional(data.number, isPositiveWhole);
    const defaultOpen = optional(data.defaultOpen, isFlag);
    const showLabel = optional(data.showLabel, isText);
    const hideLabel = optional(data.hideLabel, isText);
    const showAnswerLabel = optional(data.showAnswerLabel, isFlag);

    if (!number.ok) return { ok: false, message: "The accordion number must be a whole number from 1." };

    if (!defaultOpen.ok || !showAnswerLabel.ok) {
      return { ok: false, message: "The accordion options must be true or false." };
    }

    if (!showLabel.ok || !hideLabel.ok) {
      return { ok: false, message: "The accordion button labels must be text." };
    }

    return {
      ok: true,
      data: {
        question,
        number: number.value,
        defaultOpen: defaultOpen.value,
        showLabel: showLabel.value,
        hideLabel: hideLabel.value,
        showAnswerLabel: showAnswerLabel.value,
      },
    };
  },

  render: (
    { question, number, defaultOpen = false, showLabel, hideLabel, showAnswerLabel },
    { headingLevel, children, childCount },
  ) => {
    if (question.trim() === "") {
      return <AuthoringError component="StudyAccordion" message="Add a question to show this accordion." />;
    }

    if (childCount === 0) {
      return <AuthoringError component="StudyAccordion" message="Add content to show this accordion." />;
    }

    return (
      <StudyAccordion
        // defaultOpen only sets the initial state, so remount when it
        // changes; otherwise the studio preview would ignore the change.
        key={String(defaultOpen)}
        question={question}
        number={number}
        defaultOpen={defaultOpen}
        showLabel={labelOrDefault(showLabel)}
        hideLabel={labelOrDefault(hideLabel)}
        showAnswerLabel={showAnswerLabel}
        headingLevel={headingLevel}
      >
        {children}
      </StudyAccordion>
    );
  },
};
