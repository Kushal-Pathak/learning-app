import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

import { cn } from "@/lib/utils";

export interface StudyAccordionProps {
  question: ReactNode;
  children: ReactNode;
  number?: number;

  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  showLabel?: string;
  hideLabel?: string;
  showAnswerLabel?: boolean;

  /** Heading level of the question; raise it for an accordion nested in another. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;

  className?: string;
}

export function StudyAccordion({
  question,
  children,
  number,

  defaultOpen = false,
  open,
  onOpenChange,

  showLabel = "Show answer",
  hideLabel = "Hide answer",
  showAnswerLabel = true,

  headingLevel = 3,

  className,
}: StudyAccordionProps) {
  const Heading = `h${headingLevel}` as const;
  // Base UI's accordion works with arrays of open item values.
  const stateProps =
    open !== undefined
      ? { value: open ? ["answer"] : [] }
      : { defaultValue: defaultOpen ? ["answer"] : [] };

  return (
    <Accordion
      {...stateProps}
      onValueChange={(value) => {
        onOpenChange?.(value.includes("answer"));
      }}
      className={cn("study-accordion w-full min-w-0", className)}
    >
      <AccordionItem value="answer" className="study-accordion-item">
        {/* Question header */}
        {/* Base UI's header is an h3; other levels replace the element. */}
        <AccordionTrigger
          className="study-accordion-trigger"
          headerRender={headingLevel === 3 ? undefined : <Heading />}
        >
          {number !== undefined && (
            <span className="study-accordion-number">{number}.</span>
          )}

          <span className="study-accordion-question">{question}</span>

          {/* Expand / collapse action */}
          <span className="study-accordion-action">
            <span className="study-accordion-show">
              <span className="hidden sm:inline">{showLabel}</span>

              <span className="sm:hidden">
                {showLabel === "Show answer" ? "Reveal" : showLabel}
              </span>
            </span>

            <span className="study-accordion-hide">
              <span className="hidden sm:inline">{hideLabel}</span>

              <span className="sm:hidden">
                {hideLabel === "Hide answer" ? "Hide" : hideLabel}
              </span>
            </span>

            <ChevronDown
              className="study-accordion-chevron size-4 shrink-0"
              aria-hidden="true"
            />
          </span>
        </AccordionTrigger>

        {/* Flexible answer container */}
        <AccordionContent className="p-0">
          <div className="study-accordion-body">
            {showAnswerLabel && (
              <div className="study-accordion-answer-label">Answer</div>
            )}

            <div className="study-accordion-content">{children}</div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
