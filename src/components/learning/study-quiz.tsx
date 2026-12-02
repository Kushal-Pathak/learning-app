import { useId, useState, type ReactNode } from "react";

import { ArrowRight, CircleCheck, CircleX, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { validateIds } from "./authoring";
import { AuthoringError } from "./shared-parts";

// ========================================
// Types
// ========================================

export interface QuizOption {
  id: string;
  label: ReactNode;
}

export interface QuizResult {
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
}

export interface StudyQuizProps {
  question: ReactNode;
  options: readonly QuizOption[];
  correctOptionId: string;
  explanation: ReactNode;

  number?: number;
  allowRetry?: boolean;
  onSubmit?: (result: QuizResult) => void;

  className?: string;
}

// ========================================
// Helpers
// ========================================

// Generates A, B, C ... Z, AA, AB, etc.
function getOptionLetter(index: number): string {
  let value = index + 1;
  let result = "";

  while (value > 0) {
    value--;

    result = String.fromCharCode(65 + (value % 26)) + result;

    value = Math.floor(value / 26);
  }

  return result;
}

// ========================================
// Component
// ========================================

export function StudyQuiz({
  question,
  options,
  correctOptionId,
  explanation,

  number,
  allowRetry = true,
  onSubmit,

  className,
}: StudyQuizProps) {
  const quizId = useId();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);

  const correctIndex = options.findIndex(
    (option) => option.id === correctOptionId,
  );

  // Validate author-provided quiz configuration. All hooks run above, so
  // returning early here keeps the hook order stable.
  const problem =
    options.length < 2
      ? "Provide at least two options."
      : (validateIds(
          options.map((option) => option.id),
          "option",
        ) ??
        (correctIndex === -1
          ? `correctOptionId "${correctOptionId}" does not match any option id.`
          : null));

  if (problem !== null) {
    return <AuthoringError component="StudyQuiz" message={problem} />;
  }

  const correctOption = options[correctIndex];

  const isCorrect = submitted && selectedId === correctOptionId;

  const handleCheck = () => {
    if (
      selectedId === null ||
      submitted ||
      !options.some((option) => option.id === selectedId)
    ) {
      return;
    }

    setSubmitted(true);

    onSubmit?.({
      selectedOptionId: selectedId,
      correctOptionId,
      isCorrect: selectedId === correctOptionId,
    });
  };

  const handleRetry = () => {
    setSelectedId(null);
    setSubmitted(false);
  };

  return (
    <div
      className={cn(
        "study-quiz w-full min-w-0 rounded-[10px] border p-4 md:p-6",
        className,
      )}
    >
      {/* Optional question number */}

      {number !== undefined && (
        <div className="study-quiz-number">
          Question {String(number).padStart(2, "0")}
        </div>
      )}

      {/* Question: supports formatted React content */}

      <div id={`${quizId}-question`} className="study-quiz-question">
        {question}
      </div>

      {/* Answer options */}

      <fieldset
        className="study-quiz-fieldset"
        aria-labelledby={`${quizId}-question`}
      >
        <legend className="sr-only">Select one answer</legend>

        <p className="study-quiz-instruction">Select one answer.</p>

        <div className="flex min-w-0 flex-col gap-2">
          {options.map((option, index) => {
            const selected = selectedId === option.id;

            const correct = submitted && option.id === correctOptionId;

            const incorrect = submitted && selected && !correct;

            return (
              <label
                key={option.id}
                className={cn(
                  "study-quiz-option",
                  selected && !submitted && "study-quiz-option-selected",

                  correct && "study-quiz-option-correct",

                  incorrect && "study-quiz-option-incorrect",

                  submitted && "study-quiz-option-locked",
                )}
              >
                <input
                  type="radio"
                  name={`${quizId}-answer`}
                  value={option.id}
                  checked={selected}
                  disabled={submitted}
                  onChange={() => {
                    if (!submitted) {
                      setSelectedId(option.id);
                    }
                  }}
                  className="study-quiz-radio"
                />

                <span className="study-quiz-letter" aria-hidden="true">
                  {getOptionLetter(index)}.
                </span>

                <span className="study-quiz-option-text">{option.label}</span>

                {correct && (
                  <span className="study-quiz-option-status">
                    <CircleCheck
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    Correct
                  </span>
                )}

                {incorrect && (
                  <span className="study-quiz-option-status">
                    <CircleX className="size-4 shrink-0" aria-hidden="true" />
                    Incorrect
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Submission / retry action */}

      {(!submitted || allowRetry) && (
        <div className="study-quiz-actions">
          <Button
            type="button"
            variant={submitted ? "outline" : "default"}
            disabled={!submitted && selectedId === null}
            onClick={submitted ? handleRetry : handleCheck}
            className={cn(
              "min-h-11 w-full gap-2 sm:w-auto",
              submitted ? "study-quiz-retry" : "study-quiz-submit",
            )}
          >
            {submitted ? (
              <>
                <RotateCcw className="size-4" />
                Try again
              </>
            ) : (
              <>
                Check answer
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Screen-reader announcement */}

      <div className="sr-only" role="status">
        {submitted
          ? `${
              isCorrect ? "Correct answer." : "Incorrect answer."
            } The correct option is ${getOptionLetter(correctIndex)}.`
          : ""}
      </div>

      {/* Feedback and explanation */}

      {submitted && (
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
              <>
                <CircleCheck
                  className="size-[18px] shrink-0"
                  aria-hidden="true"
                />
                Correct! Well done.
              </>
            ) : (
              <>
                <CircleX className="size-[18px] shrink-0" aria-hidden="true" />
                Incorrect answer
              </>
            )}
          </div>

          <div className="study-quiz-correct-answer">
            Correct answer: {getOptionLetter(correctIndex)}.{" "}
            {correctOption.label}
          </div>

          <div className="study-quiz-reason-title">Why is this correct?</div>

          <div className="study-quiz-explanation">{explanation}</div>
        </div>
      )}
    </div>
  );
}
