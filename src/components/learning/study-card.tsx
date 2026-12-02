import type { ComponentProps, ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type StudyCardProps = Omit<
  ComponentProps<typeof Card>,
  "title" | "children"
> & {
  title: string;
  description: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};

export function StudyCard({
  title,
  description,
  headingLevel = 3,
  className,
  ...props
}: StudyCardProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <Card
      className={cn(
        // Layout
        "flex w-full min-w-0 flex-col gap-2",

        // Responsive spacing
        "p-5 md:p-6",

        // Surface
        "rounded-[10px] border ring-0",
        "bg-[var(--study-surface)]",
        "border-[var(--study-border)]",
        "shadow-[var(--study-shadow)]",

        // Custom overrides
        className,
      )}
      {...props}
    >
      <Heading
        className={cn(
          "m-0 font-semibold",
          "text-lg md:text-xl",
          "leading-[1.4] tracking-[-0.35px]",
          "text-[var(--study-heading)]",
          "[overflow-wrap:anywhere]",
        )}
      >
        {title}
      </Heading>

      <div
        className={cn(
          "min-w-0 text-[15px] font-normal",
          "leading-[1.75]",
          "text-[var(--study-description)]",
          "[overflow-wrap:anywhere]",
        )}
      >
        {description}
      </div>
    </Card>
  );
}
