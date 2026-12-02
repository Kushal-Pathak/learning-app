import { cn } from "@/lib/utils";

export interface StudyDividerProps {
  spacing?: "sm" | "md" | "lg";
  className?: string;
}

/** Thematic break between sections of a lesson. */
export function StudyDivider({ spacing = "md", className }: StudyDividerProps) {
  return (
    <hr data-spacing={spacing} className={cn("study-divider", className)} />
  );
}
