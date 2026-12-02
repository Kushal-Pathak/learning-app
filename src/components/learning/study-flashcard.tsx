import { useId, useState, type ReactNode } from "react";

import { Eye, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";

export interface StudyFlashcardProps {
  front: ReactNode;
  back: ReactNode;
  /** Start with the answer showing (uncontrolled). */
  defaultRevealed?: boolean;
  /** Whether the answer is showing (controlled). */
  revealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  frontLabel?: string;
  backLabel?: string;
  className?: string;
}

/** A single recall card. Only the side being shown is rendered. */
export function StudyFlashcard({
  front,
  back,
  defaultRevealed = false,
  revealed,
  onRevealedChange,
  frontLabel = "Question",
  backLabel = "Answer",
  className,
}: StudyFlashcardProps) {
  const bodyId = useId();

  const [internalRevealed, setInternalRevealed] = useState(defaultRevealed);

  const isRevealed = revealed ?? internalRevealed;

  const toggle = () => {
    if (revealed === undefined) setInternalRevealed(!isRevealed);

    onRevealedChange?.(!isRevealed);
  };

  return (
    <div
      className={cn("study-flashcard", className)}
      data-side={isRevealed ? "back" : "front"}
    >
      {/* The control sits above the body, so it never moves when the
          revealed content is taller or shorter than the other side. */}
      <div className="study-flashcard-header">
        <div className="study-flashcard-label">
          {isRevealed ? backLabel : frontLabel}
        </div>

        <button
          type="button"
          className="study-flashcard-toggle"
          aria-controls={bodyId}
          onClick={toggle}
        >
          {isRevealed ? (
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Eye className="size-4 shrink-0" aria-hidden="true" />
          )}

          {isRevealed
            ? `Show ${frontLabel.toLowerCase()}`
            : `Reveal ${backLabel.toLowerCase()}`}
        </button>
      </div>

      <div id={bodyId} className="study-flashcard-body study-flow">
        {isRevealed ? back : front}
      </div>

      <div className="sr-only" role="status">
        {isRevealed ? `${backLabel} shown.` : ""}
      </div>
    </div>
  );
}
