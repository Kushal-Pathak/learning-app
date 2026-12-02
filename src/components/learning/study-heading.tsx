import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface StudyHeadingProps {
  children: ReactNode;
  level?: 2 | 3 | 4 | 5 | 6;
  id?: string;
  className?: string;
}

/** Section heading (h2–h6). The page h1 belongs to PageHeader. */
export function StudyHeading({
  children,
  level = 2,
  id,
  className,
}: StudyHeadingProps) {
  const Heading = `h${level}` as const;

  return (
    <Heading
      id={id}
      data-level={level}
      className={cn("study-heading", className)}
    >
      {children}
    </Heading>
  );
}
