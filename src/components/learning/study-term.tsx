import type { ReactNode } from "react";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface StudyTermProps {
  /** The word or phrase as it appears in the sentence. */
  term: string;
  definition: ReactNode;
  className?: string;
}

/** Inline glossary term; activating it shows the definition in a popover. */
export function StudyTerm({ term, definition, className }: StudyTermProps) {
  return (
    <Popover>
      <PopoverTrigger className={cn("study-term", className)}>
        {term}
        <span className="sr-only"> (show definition)</span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="study-term-popover"
      >
        <PopoverTitle className="study-term-title">{term}</PopoverTitle>

        <PopoverDescription
          render={<div />}
          className="study-term-definition"
        >
          {definition}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
