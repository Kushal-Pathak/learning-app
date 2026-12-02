import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useAuthoringWarning, validateIds } from "./authoring";
import { AuthoringError } from "./shared-parts";

export interface StudyChecklistItem {
  id: string;
  /** Non-interactive content; the whole label toggles the checkbox. */
  label: ReactNode;
}

export interface StudyChecklistProps {
  items: readonly StudyChecklistItem[];
  /** Initially checked items (uncontrolled). */
  defaultCheckedIds?: readonly string[];
  /** Checked items (controlled). */
  checkedIds?: readonly string[];
  /** Receives the checked IDs in item order. */
  onCheckedChange?: (ids: string[]) => void;
  title?: ReactNode;
  /** Show the progress bar under the count. */
  showProgress?: boolean;
  className?: string;
}

/** Self-check list with a completed count. Nothing is saved automatically. */
export function StudyChecklist({
  items,
  defaultCheckedIds = [],
  checkedIds,
  onCheckedChange,
  title,
  showProgress = true,
  className,
}: StudyChecklistProps) {
  const baseId = useId();

  const [internalIds, setInternalIds] =
    useState<readonly string[]>(defaultCheckedIds);

  const idProblem = validateIds(
    items.map((item) => item.id),
    "checklist item",
  );

  const requested = checkedIds ?? internalIds;
  const known = new Set(items.map((item) => item.id));
  const unknown = requested.filter((id) => !known.has(id));

  useAuthoringWarning(
    "StudyChecklist",
    idProblem === null && unknown.length > 0
      ? `Ignoring checked ids that match no item: ${unknown.join(", ")}.`
      : null,
  );

  if (items.length === 0) return null;

  if (idProblem !== null) {
    return <AuthoringError component="StudyChecklist" message={idProblem} />;
  }

  const checked = new Set(requested.filter((id) => known.has(id)));

  const toggle = (id: string) => {
    // Report IDs in item order, without unknown IDs.
    const next = items
      .map((item) => item.id)
      .filter((itemId) =>
        itemId === id ? !checked.has(itemId) : checked.has(itemId),
      );

    if (checkedIds === undefined) setInternalIds(next);

    onCheckedChange?.(next);
  };

  return (
    <div
      className={cn("study-checklist", className)}
      role="group"
      aria-labelledby={title ? `${baseId}-title` : undefined}
      aria-label={title ? undefined : "Checklist"}
    >
      <div className="study-checklist-header">
        {title && (
          <div id={`${baseId}-title`} className="study-checklist-title">
            {title}
          </div>
        )}

        <div className="study-checklist-count">
          {checked.size} of {items.length} completed
        </div>
      </div>

      {showProgress && (
        <progress
          className="study-checklist-progress"
          max={items.length}
          value={checked.size}
          aria-label="Checklist progress"
        />
      )}

      <ul role="list" className="study-checklist-items">
        {items.map((item) => (
          <li key={item.id}>
            <label className="study-checklist-item">
              <input
                type="checkbox"
                checked={checked.has(item.id)}
                onChange={() => toggle(item.id)}
              />

              <span className="study-checklist-text">{item.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
