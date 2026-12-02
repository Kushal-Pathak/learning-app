import { useId, useState, type ReactNode } from "react";

import { CircleCheck, CircleX } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  isPermutation,
  stableShuffle,
  useAuthoringWarning,
  validateIds,
} from "./authoring";
import {
  AuthoringError,
  PracticeActions,
  PracticeExplanation,
  PracticeFeedback,
  PracticeNumber,
} from "./shared-parts";

export interface StudyMatchingPair {
  id: string;
  /** The item the learner has to find a match for. */
  prompt: ReactNode;
  /** Its correct match, shown in the lettered answer list. */
  match: ReactNode;
}

export interface MatchingResult {
  /** Prompt pair id → id of the pair whose match the learner chose. */
  assignments: Record<string, string>;
  correctCount: number;
  total: number;
  isCorrect: boolean;
}

export interface StudyMatchingProps {
  pairs: readonly StudyMatchingPair[];
  question?: ReactNode;
  explanation?: ReactNode;
  /** Order of the answer list as pair IDs; defaults to a stable shuffle. */
  choiceOrder?: readonly string[];
  allowRetry?: boolean;
  number?: number;
  onSubmit?: (result: MatchingResult) => void;
  className?: string;
}

const letter = (index: number) => String.fromCharCode(65 + (index % 26));

function findDuplicateText(values: readonly ReactNode[]): string | null {
  const seen = new Set<string>();

  for (const value of values) {
    if (typeof value !== "string" && typeof value !== "number") continue;

    const text = String(value).trim().toLowerCase();

    if (seen.has(text)) return String(value);

    seen.add(text);
  }

  return null;
}

/** Match each prompt with one answer from a lettered list. */
export function StudyMatching(props: StudyMatchingProps) {
  const { pairs } = props;

  const idProblem = validateIds(
    pairs.map((pair) => pair.id),
    "pair",
  );

  // Identical plain-text prompts or matches would make the task ambiguous.
  const duplicate =
    findDuplicateText(pairs.map((pair) => pair.match)) ??
    findDuplicateText(pairs.map((pair) => pair.prompt));

  const problem =
    idProblem ??
    (pairs.length < 2
      ? "Provide at least two pairs to match."
      : pairs.length > 26
        ? "Provide at most 26 pairs."
        : duplicate !== null
          ? `"${duplicate}" appears more than once, so the correct match would be ambiguous.`
          : null);

  if (pairs.length === 0) return null;

  if (problem !== null) {
    return <AuthoringError component="StudyMatching" message={problem} />;
  }

  // Remount, and so reset the learner's selections, when the pair IDs change.
  return (
    <MatchingBody key={pairs.map((pair) => pair.id).join("\u0001")} {...props} />
  );
}

function MatchingBody({
  pairs,
  question = "Match each item with the correct answer.",
  explanation,
  choiceOrder,
  allowRetry = true,
  number,
  onSubmit,
  className,
}: StudyMatchingProps) {
  const baseId = useId();

  const ids = pairs.map((pair) => pair.id);
  const validOrder = choiceOrder ? isPermutation(choiceOrder, ids) : true;

  useAuthoringWarning(
    "StudyMatching",
    validOrder
      ? null
      : "choiceOrder must list every pair id exactly once; using the default order.",
  );

  // Deterministic, so the answer list never reshuffles between renders.
  const order = choiceOrder && validOrder ? [...choiceOrder] : stableShuffle(ids);
  const choices = order.flatMap((id) => {
    const pair = pairs.find((candidate) => candidate.id === id);

    return pair ? [pair] : [];
  });

  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const complete = pairs.every((pair) => assignments[pair.id] !== undefined);
  const correctCount = pairs.filter(
    (pair) => assignments[pair.id] === pair.id,
  ).length;
  const isCorrect = submitted && correctCount === pairs.length;

  const assign = (promptId: string, choiceId: string) => {
    if (submitted) return;

    setAssignments((previous) => {
      const next = { ...previous };

      if (choiceId === "") delete next[promptId];
      else next[promptId] = choiceId;

      return next;
    });
  };

  const handleCheck = () => {
    if (submitted || !complete) return;

    setSubmitted(true);

    onSubmit?.({
      assignments: { ...assignments },
      correctCount,
      total: pairs.length,
      isCorrect: correctCount === pairs.length,
    });
  };

  const handleRetry = () => {
    setAssignments({});
    setSubmitted(false);
  };

  return (
    <div
      className={cn(
        "study-quiz study-matching w-full min-w-0 rounded-[10px] border p-4 md:p-6",
        className,
      )}
    >
      <PracticeNumber number={number} />

      <div className="study-quiz-question">{question}</div>

      <div className="study-matching-heading" id={`${baseId}-choices`}>
        Answers
      </div>

      <ol
        role="list"
        className="study-matching-choices"
        aria-labelledby={`${baseId}-choices`}
      >
        {choices.map((choice, index) => (
          <li key={choice.id}>
            <span className="study-matching-letter">{letter(index)}.</span>

            <div className="study-matching-choice">{choice.match}</div>
          </li>
        ))}
      </ol>

      <div className="study-matching-heading">Items to match</div>

      <ul role="list" className="study-matching-rows">
        {pairs.map((pair, pairIndex) => {
          const chosen = assignments[pair.id] ?? "";
          const correct = submitted && chosen === pair.id;
          const promptId = `${baseId}-prompt-${pairIndex}`;

          return (
            <li
              key={pair.id}
              className="study-matching-row"
              data-state={submitted ? (correct ? "correct" : "incorrect") : "idle"}
            >
              <div id={promptId} className="study-matching-prompt">
                {pair.prompt}
              </div>

              <div className="study-matching-control">
                <select
                  className="study-matching-select"
                  aria-labelledby={`${promptId} ${baseId}-hint`}
                  value={chosen}
                  disabled={submitted}
                  onChange={(event) => assign(pair.id, event.target.value)}
                >
                  <option value="">Choose…</option>

                  {choices.map((choice, index) => {
                    // Each answer can be used once; free it elsewhere first.
                    const usedElsewhere = pairs.some(
                      (other) =>
                        other.id !== pair.id &&
                        assignments[other.id] === choice.id,
                    );

                    return (
                      <option
                        key={choice.id}
                        value={choice.id}
                        disabled={usedElsewhere}
                      >
                        {letter(index)}
                        {usedElsewhere ? " (already used)" : ""}
                      </option>
                    );
                  })}
                </select>

                {submitted && (
                  <span className="study-matching-status">
                    {correct ? (
                      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <CircleX className="size-4 shrink-0" aria-hidden="true" />
                    )}

                    {correct
                      ? "Correct"
                      : `Incorrect. Correct answer: ${letter(order.indexOf(pair.id))}`}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <span id={`${baseId}-hint`} className="sr-only">
        answer letter
      </span>

      {!submitted && !complete && (
        <p className="study-quiz-instruction study-matching-hint">
          Choose an answer for every item to check your matches.
        </p>
      )}

      <PracticeActions
        submitted={submitted}
        canSubmit={complete}
        allowRetry={allowRetry}
        onCheck={handleCheck}
        onRetry={handleRetry}
        checkLabel="Check matches"
      />

      <div className="sr-only" role="status">
        {submitted
          ? `${correctCount} of ${pairs.length} matches are correct.`
          : ""}
      </div>

      {submitted && (
        <PracticeFeedback
          isCorrect={isCorrect}
          correctText="All matches are correct. Well done."
          incorrectText={`${correctCount} of ${pairs.length} matches are correct`}
        >
          <div className="study-quiz-reason-title">Correct matches</div>

          <ul role="list" className="study-matching-answers">
            {pairs.map((pair) => (
              <li key={pair.id}>
                <div className="study-matching-prompt">{pair.prompt}</div>

                <div className="study-matching-answer">
                  <span className="study-matching-letter">
                    {letter(order.indexOf(pair.id))}.
                  </span>

                  <div className="study-matching-choice">{pair.match}</div>
                </div>
              </li>
            ))}
          </ul>

          {explanation !== undefined && explanation !== null && (
            <PracticeExplanation title="Explanation">
              {explanation}
            </PracticeExplanation>
          )}
        </PracticeFeedback>
      )}
    </div>
  );
}
