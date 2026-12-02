import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useAuthoringWarning, validateIds } from "./authoring";

export interface StudyStep {
  id: string;
  title?: ReactNode;
  content: ReactNode;
}

export interface StudyStepsProps {
  steps: readonly StudyStep[];
  title?: ReactNode;
  /** Number of the first step. */
  start?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/** Numbered procedure: algorithms, worked calculations and dry runs. */
export function StudySteps({
  steps,
  title,
  start = 1,
  headingLevel = 3,
  className,
}: StudyStepsProps) {
  const idProblem = validateIds(
    steps.map((step) => step.id),
    "step",
  );

  useAuthoringWarning("StudySteps", idProblem);

  if (steps.length === 0) return null;

  const Heading = `h${headingLevel}` as const;
  const first = Number.isInteger(start) ? start : 1;

  return (
    <div className={cn("study-steps", className)}>
      {title && <Heading className="study-steps-title">{title}</Heading>}

      {/* role="list" keeps list semantics when markers are custom. */}
      <ol role="list" start={first} className="study-steps-list">
        {steps.map((step, index) => (
          <li
            key={idProblem === null ? step.id : index}
            className="study-step"
          >
            <span className="study-step-marker">
              <span className="sr-only">Step </span>
              {first + index}
            </span>

            <div className="study-step-body">
              {step.title && (
                <div className="study-step-title">{step.title}</div>
              )}

              <div className="study-flow">{step.content}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
