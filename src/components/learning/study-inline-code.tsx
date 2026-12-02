import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface StudyInlineCodeProps {
  children: ReactNode;
  className?: string;
}

/** Short inline code such as a function name or format specifier. */
export function StudyInlineCode({ children, className }: StudyInlineCodeProps) {
  return <code className={cn("study-inline-code", className)}>{children}</code>;
}
