import type { ReactNode } from "react";

import {
  ArrowRight,
  CircleCheck,
  CircleX,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useAuthoringWarning } from "./authoring";

// Internal building blocks shared by the learning components.
// Not part of the public barrel export.

/** Local, non-crashing notice for invalid author-supplied configuration. */
export function AuthoringError({
  component,
  message,
  className,
}: {
  component: string;
  message: string;
  className?: string;
}) {
  useAuthoringWarning(component, message);

  return (
    <div className={cn("study-authoring-error", className)} role="note">
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />

      <div className="min-w-0">
        <strong>This {component} content could not be shown.</strong>{" "}
        {message}
      </div>
    </div>
  );
}

/** "Question 01" style label, matching StudyQuiz. */
export function PracticeNumber({
  number,
  label = "Question",
}: {
  number?: number;
  label?: string;
}) {
  if (number === undefined) return null;

  return (
    <div className="study-quiz-number">
      {label} {String(number).padStart(2, "0")}
    </div>
  );
}

/** Check answer / Try again button, matching StudyQuiz. */
export function PracticeActions({
  submitted,
  canSubmit,
  allowRetry,
  onCheck,
  onRetry,
  checkLabel = "Check answer",
}: {
  submitted: boolean;
  canSubmit: boolean;
  allowRetry: boolean;
  onCheck: () => void;
  onRetry: () => void;
  checkLabel?: string;
}) {
  if (submitted && !allowRetry) return null;

  return (
    <div className="study-quiz-actions">
      <Button
        type="button"
        variant={submitted ? "outline" : "default"}
        disabled={!submitted && !canSubmit}
        onClick={submitted ? onRetry : onCheck}
        className={cn(
          "min-h-11 w-full gap-2 sm:w-auto",
          submitted ? "study-quiz-retry" : "study-quiz-submit",
        )}
      >
        {submitted ? (
          <>
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </>
        ) : (
          <>
            {checkLabel}
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </div>
  );
}

/** Result line plus explanation area shown after an answer is checked. */
export function PracticeFeedback({
  isCorrect,
  correctText = "Correct! Well done.",
  incorrectText = "Incorrect answer",
  children,
}: {
  isCorrect: boolean;
  correctText?: ReactNode;
  incorrectText?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="study-quiz-feedback">
      <div
        className={cn(
          "study-quiz-result",
          isCorrect
            ? "study-quiz-result-correct"
            : "study-quiz-result-incorrect",
        )}
      >
        {isCorrect ? (
          <CircleCheck className="size-[18px] shrink-0" aria-hidden="true" />
        ) : (
          <CircleX className="size-[18px] shrink-0" aria-hidden="true" />
        )}

        {isCorrect ? correctText : incorrectText}
      </div>

      {children}
    </div>
  );
}

/** Explanation block with the same heading style as StudyQuiz. */
export function PracticeExplanation({
  title = "Why is this correct?",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="study-quiz-reason-title">{title}</div>

      <div className="study-quiz-explanation">{children}</div>
    </>
  );
}
