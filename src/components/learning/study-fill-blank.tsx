import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import {
  AuthoringError,
  PracticeActions,
  PracticeExplanation,
  PracticeFeedback,
  PracticeNumber,
} from "./shared-parts";

export interface FillBlankResult {
  /** Exactly what the learner typed. */
  response: string;
  isCorrect: boolean;
}

export interface StudyFillBlankProps {
  question: ReactNode;
  /** Every spelling that counts as correct. */
  acceptedAnswers: readonly string[];
  explanation: ReactNode;

  placeholder?: string;
  /** Compare letter case exactly. Off by default; turn on for code. */
  caseSensitive?: boolean;
  /** Ignore spaces before and after the answer. */
  trimWhitespace?: boolean;
  allowRetry?: boolean;
  number?: number;
  /** Visible label of the input. */
  inputLabel?: string;
  onSubmit?: (result: FillBlankResult) => void;

  className?: string;
}

/** One typed answer, compared exactly after the configured normalisation. */
export function StudyFillBlank({
  question,
  acceptedAnswers,
  explanation,

  placeholder = "Type your answer",
  caseSensitive = false,
  trimWhitespace = true,
  allowRetry = true,
  number,
  inputLabel = "Your answer",
  onSubmit,

  className,
}: StudyFillBlankProps) {
  const baseId = useId();

  const [response, setResponse] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const normalize = (value: string) => {
    const trimmed = trimWhitespace ? value.trim() : value;

    return caseSensitive ? trimmed : trimmed.toLowerCase();
  };

  if (
    acceptedAnswers.length === 0 ||
    acceptedAnswers.some(
      (answer) => typeof answer !== "string" || normalize(answer) === "",
    )
  ) {
    return (
      <AuthoringError
        component="StudyFillBlank"
        message="Provide at least one accepted answer, and no empty answers."
      />
    );
  }

  const isAccepted = (value: string) =>
    acceptedAnswers.some((answer) => normalize(answer) === normalize(value));

  const canSubmit = normalize(response) !== "";
  const isCorrect = submitted && isAccepted(response);

  const handleCheck = () => {
    if (submitted || !canSubmit) return;

    setSubmitted(true);

    onSubmit?.({ response, isCorrect: isAccepted(response) });
  };

  const handleRetry = () => {
    setResponse("");
    setSubmitted(false);
  };

  return (
    <div
      className={cn(
        "study-quiz study-fill-blank w-full min-w-0 rounded-[10px] border p-4 md:p-6",
        className,
      )}
    >
      <PracticeNumber number={number} />

      <div id={`${baseId}-question`} className="study-quiz-question">
        {question}
      </div>

      <label htmlFor={`${baseId}-input`} className="study-fill-blank-label">
        {inputLabel}
      </label>

      <input
        id={`${baseId}-input`}
        type="text"
        value={response}
        readOnly={submitted}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-describedby={`${baseId}-question`}
        data-state={submitted ? (isCorrect ? "correct" : "incorrect") : "idle"}
        className="study-fill-blank-input"
        onChange={(event) => {
          if (!submitted) setResponse(event.target.value);
        }}
        onKeyDown={(event) => {
          // Enter checks the answer without submitting an enclosing form.
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            handleCheck();
          }
        }}
      />

      <PracticeActions
        submitted={submitted}
        canSubmit={canSubmit}
        allowRetry={allowRetry}
        onCheck={handleCheck}
        onRetry={handleRetry}
      />

      <div className="sr-only" role="status">
        {submitted ? (isCorrect ? "Correct answer." : "Incorrect answer.") : ""}
      </div>

      {submitted && (
        <PracticeFeedback isCorrect={isCorrect}>
          <div className="study-quiz-correct-answer">
            {acceptedAnswers.length > 1
              ? "Accepted answers: "
              : "Correct answer: "}

            {acceptedAnswers.map((answer, index) => (
              <span key={index}>
                {index > 0 && ", "}
                <code className="study-inline-code">{answer}</code>
              </span>
            ))}
          </div>

          <PracticeExplanation>{explanation}</PracticeExplanation>
        </PracticeFeedback>
      )}
    </div>
  );
}
