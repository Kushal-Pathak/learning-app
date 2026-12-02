import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface StudyParagraphProps {
  children: ReactNode;
  className?: string;
}

/**
 * Body text. Accepts inline content only (text, links, inline code, inline
 * math, terms); place tables, lists and other blocks next to it as siblings.
 */
export function StudyParagraph({ children, className }: StudyParagraphProps) {
  return <p className={cn("study-paragraph", className)}>{children}</p>;
}
