import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { validateIds } from "./authoring";
import { usePrefersReducedMotion } from "./hooks";
import { AuthoringError } from "./shared-parts";

export interface StudyAnimationFrame {
  id: string;
  /** Authored visual for this step, for example an inline SVG. */
  content: ReactNode;
  /** Text equivalent of what this step shows. */
  explanation?: ReactNode;
}

export interface StudyAnimationProps {
  frames: readonly StudyAnimationFrame[];
  title?: ReactNode;
  /** Zero-based index of the first frame shown. */
  initialFrame?: number;
  /** Offer a Play / Pause button. Playback never starts by itself. */
  allowPlay?: boolean;
  /** Time each frame stays visible during playback (minimum 500 ms). */
  intervalMs?: number;
  /** Width / height reserved for the visual, for example "16/9". */
  aspectRatio?: string;
  className?: string;
}

const RATIO_PATTERN = /^\s*\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?\s*$/;

/** Step-through sequence of authored visual states. */
export function StudyAnimation({
  frames,
  title,
  initialFrame = 0,
  allowPlay = false,
  intervalMs = 1500,
  aspectRatio,
  className,
}: StudyAnimationProps) {
  const last = Math.max(0, frames.length - 1);
  const clamp = (value: number) =>
    Math.min(last, Math.max(0, Number.isInteger(value) ? value : 0));

  const [requestedIndex, setRequestedIndex] = useState(initialFrame);
  const [playRequested, setPlayRequested] = useState(false);

  const reducedMotion = usePrefersReducedMotion();

  // Clamp on every render so a shorter `frames` array never breaks the view.
  const index = clamp(requestedIndex);

  const canPlay = allowPlay && !reducedMotion && frames.length > 1;
  const playing = canPlay && playRequested && index < last;

  const delay = Math.max(500, Number.isFinite(intervalMs) ? intervalMs : 1500);

  // One timer per frame; cleared on pause, on unmount and when frames change.
  useEffect(() => {
    if (!playing) return;

    const timer = window.setTimeout(() => {
      setRequestedIndex(index + 1);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [playing, index, delay]);

  if (frames.length === 0) return null;

  const idProblem = validateIds(
    frames.map((frame) => frame.id),
    "frame",
  );

  if (idProblem !== null) {
    return <AuthoringError component="StudyAnimation" message={idProblem} />;
  }

  const frame = frames[index];

  // Manual stepping always stops playback.
  const goTo = (next: number) => {
    setPlayRequested(false);
    setRequestedIndex(clamp(next));
  };

  const togglePlay = () => {
    if (playing) {
      setPlayRequested(false);
      return;
    }

    // Playing from the last frame starts again from the beginning.
    if (index >= last) setRequestedIndex(0);

    setPlayRequested(true);
  };

  const stageStyle: CSSProperties | undefined =
    aspectRatio && RATIO_PATTERN.test(aspectRatio)
      ? { aspectRatio: aspectRatio.replace("/", " / ") }
      : undefined;

  return (
    <div className={cn("study-animation", className)}>
      {title && <div className="study-animation-title">{title}</div>}

      <div className="study-animation-stage" style={stageStyle}>
        {frame.content}
      </div>

      <div className="study-animation-controls">
        <button
          type="button"
          className="study-animation-button"
          onClick={() => goTo(0)}
          disabled={index === 0 && !playing}
        >
          <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
          Restart
        </button>

        <button
          type="button"
          className="study-animation-button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
          Previous
        </button>

        {canPlay && (
          <button
            type="button"
            className="study-animation-button"
            onClick={togglePlay}
          >
            {playing ? (
              <Pause className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Play className="size-4 shrink-0" aria-hidden="true" />
            )}

            {playing ? "Pause" : "Play"}
          </button>
        )}

        <button
          type="button"
          className="study-animation-button"
          onClick={() => goTo(index + 1)}
          disabled={index === last}
        >
          Next
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Announces the step and its text equivalent when the frame changes. */}
      <div className="study-animation-status" aria-live="polite">
        <div className="study-animation-step">
          Step {index + 1} of {frames.length}
        </div>

        {frame.explanation !== undefined && frame.explanation !== null && (
          <div className="study-flow">{frame.explanation}</div>
        )}
      </div>

      {allowPlay && reducedMotion && frames.length > 1 && (
        <p className="study-animation-note">
          Automatic playback is off because your device asks for reduced
          motion. Use Next and Previous to step through.
        </p>
      )}
    </div>
  );
}
