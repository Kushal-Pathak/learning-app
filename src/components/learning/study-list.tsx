import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface StudyListProps {
  items: readonly ReactNode[];
  type?: "ordered" | "unordered";
  title?: string;
  start?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function StudyList({
  items,
  type = "unordered",
  title,
  start = 1,
  headingLevel = 2,
  className,
}: StudyListProps) {
  const Heading = `h${headingLevel}` as const;

  if (items.length === 0) return null;

  const listItems = items.map((item, index) => <li key={index}>{item}</li>);

  return (
    <div className={cn("study-list w-full min-w-0", className)}>
      {title && (
        <Heading className="study-list-title mb-3.5 text-lg font-bold leading-[1.4] tracking-[-0.35px] md:text-xl">
          {title}
        </Heading>
      )}

      {type === "ordered" ? (
        <ol start={start}>{listItems}</ol>
      ) : (
        <ul>{listItems}</ul>
      )}
    </div>
  );
}
