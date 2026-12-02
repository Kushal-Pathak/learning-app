import { useId, type ReactNode } from "react";

import {
  Info,
  Lightbulb,
  Star,
  TriangleAlert,
  CircleX,
  GraduationCap,
} from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

// ========================================
// Types
// ========================================

export type StudyCalloutVariant =
  | "note"
  | "tip"
  | "important"
  | "warning"
  | "mistake"
  | "exam";

export interface StudyCalloutProps {
  children: ReactNode;
  variant?: StudyCalloutVariant;
  title?: string;
  showTitle?: boolean;
  showIcon?: boolean;
  className?: string;
}

// ========================================
// Variant configuration
// ========================================

const calloutVariants = {
  note: {
    title: "Note",
    icon: Info,
  },
  tip: {
    title: "Tip",
    icon: Lightbulb,
  },
  important: {
    title: "Important",
    icon: Star,
  },
  warning: {
    title: "Warning",
    icon: TriangleAlert,
  },
  mistake: {
    title: "Common mistake",
    icon: CircleX,
  },
  exam: {
    title: "Exam focus",
    icon: GraduationCap,
  },
} as const;

// ========================================
// Component
// ========================================

export function StudyCallout({
  children,
  variant = "note",
  title,
  showTitle = true,
  showIcon = true,
  className,
}: StudyCalloutProps) {
  const titleId = useId();

  const config = calloutVariants[variant];
  const Icon = config.icon;
  const resolvedTitle = title || config.title;

  return (
    <Alert
      role="note"
      aria-labelledby={showTitle ? titleId : undefined}
      aria-label={showTitle ? undefined : resolvedTitle}
      data-variant={variant}
      className={cn("study-callout flex w-full min-w-0 items-start", className)}
    >
      {showIcon && (
        <span className="study-callout-icon" aria-hidden="true">
          <Icon />
        </span>
      )}

      <div className="study-callout-content min-w-0 flex-1">
        {showTitle && (
          <div id={titleId} className="study-callout-title">
            {resolvedTitle}
          </div>
        )}

        <div className="study-callout-body">{children}</div>
      </div>
    </Alert>
  );
}
