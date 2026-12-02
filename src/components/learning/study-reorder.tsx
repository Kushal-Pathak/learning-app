import { useEffect, useRef, useState, type ReactNode } from "react";

import { ArrowDown, ArrowUp, CircleCheck, CircleX } from "lucide-react";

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

export interface StudyReorderItem {
  id: string;
  content: ReactNode;
}

export interface ReorderResult {
  /** Item IDs in the order the learner submitted. */
  order: string[];
  correctOrder: string[];
  isCorrect: boolean;
}

export interface StudyReorderProps {
  /** Items in the correct order. */
  items: readonly StudyReorderItem[];
  explanation: ReactNode;
  question?: ReactNode;
  /** Starting order as item IDs; defaults to a stable scramble. */
  initialOrder?: readonly string[];
  allowRetry?: boolean;
  number?: number;
  onSubmit?: (result: ReorderResult) => void;
  className?: string;
}

/** Put the items into the correct sequence with Move up / Move down. */
export function StudyReorder(props: StudyReorderProps) {
  const { items } = props;

  const problem =
    validateIds(
      items.map((item) => item.id),
      "item",
    ) ?? (items.length < 2 ? "Provide at least two items to order." : null);

  if (items.length === 0) return null;

  if (problem !== null) {
    return <AuthoringError component="StudyReorder" message={problem} />;
  }

  // Remount, and so reset the learner's order, when the item IDs change.
  return (
    <ReorderBody key={items.map((item) => item.id).join("\u0001")} {...props} />
  );
}

function ReorderBody({
  items,
  explanation,
  question = "Arrange the items in the correct order.",
  initialOrder,
  allowRetry = true,
  number,
  onSubmit,
  className,
}: StudyReorderProps) {
  const correctOrder = items.map((item) => item.id);
  const validInitial = initialOrder
    ? isPermutation(initialOrder, correctOrder)
    : true;

  useAuthoringWarning(
    "StudyReorder",
    validInitial
      ? null
      : "initialOrder must list every item id exactly once; using the default order.",
  );

  // Deterministic, so the starting order never changes between renders.
  const startOrder =
    initialOrder && validInitial
      ? [...initialOrder]
      : stableShuffle(correctOrder);

  const [order, setOrder] = useState<string[]>(startOrder);
  const [submitted, setSubmitted] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  // After a move, keep keyboard focus on the item that moved.
  const listRef = useRef<HTMLOListElement>(null);
  const [focusTarget, setFocusTarget] = useState<{
    id: string;
    direction: "up" | "down";
    token: number;
  } | null>(null);

  useEffect(() => {
    if (!focusTarget) return;

    const row = Array.from(listRef.current?.children ?? []).find(
      (child): child is HTMLElement =>
        child instanceof HTMLElement &&
        child.dataset.itemId === focusTarget.id,
    );

    const preferred = row?.querySelector<HTMLButtonElement>(
      `button[data-direction="${focusTarget.direction}"]:not(:disabled)`,
    );

    (preferred ?? row?.querySelector<HTMLButtonElement>("button:not(:disabled)"))
      ?.focus({ preventScroll: true });
  }, [focusTarget]);

  const isCorrect =
    submitted && order.every((id, index) => id === correctOrder[index]);

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;

    if (submitted || target < 0 || target >= order.length) return;

    const next = [...order];

    [next[index], next[target]] = [next[target], next[index]];

    setOrder(next);
    setAnnouncement(`Moved to position ${target + 1} of ${order.length}.`);
    setFocusTarget((previous) => ({
      id: order[index],
      direction,
      token: (previous?.token ?? 0) + 1,
    }));
  };

  const handleCheck = () => {
    if (submitted) return;

    const correct = order.every((id, index) => id === correctOrder[index]);

    setSubmitted(true);
    setAnnouncement(correct ? "Correct order." : "Incorrect order.");

    onSubmit?.({ order: [...order], correctOrder, isCorrect: correct });
  };

  const handleRetry = () => {
    setOrder(startOrder);
    setSubmitted(false);
    setAnnouncement("");
  };

  const byId = new Map(items.map((item) => [item.id, item]));

  return (
    <div
      className={cn(
        "study-quiz study-reorder w-full min-w-0 rounded-[10px] border p-4 md:p-6",
        className,
      )}
    >
      <PracticeNumber number={number} />

      <div className="study-quiz-question">{question}</div>

      <ol ref={listRef} role="list" className="study-reorder-list">
        {order.map((id, index) => {
          const inPlace = submitted && id === correctOrder[index];

          return (
            <li
              key={id}
              data-item-id={id}
              className="study-reorder-item"
              data-state={
                submitted ? (inPlace ? "correct" : "incorrect") : "idle"
              }
            >
              <span className="study-reorder-position">
                <span className="sr-only">Position </span>
                {index + 1}
              </span>

              <div className="study-reorder-content">
                {byId.get(id)?.content}

                {submitted && (
                  <span className="study-reorder-status">
                    {inPlace ? (
                      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <CircleX className="size-4 shrink-0" aria-hidden="true" />
                    )}

                    {inPlace ? "Correct position" : "Wrong position"}
                  </span>
                )}
              </div>

              {!submitted && (
                <div className="study-reorder-buttons">
                  <button
                    type="button"
                    className="study-reorder-button"
                    data-direction="up"
                    aria-label={`Move item ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => move(index, "up")}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="study-reorder-button"
                    data-direction="down"
                    aria-label={`Move item ${index + 1} down`}
                    disabled={index === order.length - 1}
                    onClick={() => move(index, "down")}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <PracticeActions
        submitted={submitted}
        canSubmit
        allowRetry={allowRetry}
        onCheck={handleCheck}
        onRetry={handleRetry}
        checkLabel="Check order"
      />

      <div className="sr-only" role="status">
        {announcement}
      </div>

      {submitted && (
        <PracticeFeedback
          isCorrect={isCorrect}
          correctText="Correct order. Well done."
          incorrectText="Not the correct order"
        >
          <div className="study-quiz-reason-title">Correct order</div>

          <ol className="study-reorder-answer">
            {items.map((item) => (
              <li key={item.id}>{item.content}</li>
            ))}
          </ol>

          <PracticeExplanation title="Explanation">
            {explanation}
          </PracticeExplanation>
        </PracticeFeedback>
      )}
    </div>
  );
}
