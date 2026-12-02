import type { AccordionData } from "@/content";

import type { BlockFormProps } from "./block-editors";

/** Fields of an accordion. Its contents are edited in the list below the form. */
export function AccordionForm({ data, onChange, idPrefix }: BlockFormProps<AccordionData>) {
  const questionEmpty = data.question.trim() === "";

  return (
    <div className="studio-fields">
      <div className="studio-field">
        <label htmlFor={`${idPrefix}-question`} className="studio-label">
          Question
        </label>

        <input
          id={`${idPrefix}-question`}
          type="text"
          value={data.question}
          required
          aria-describedby={questionEmpty ? `${idPrefix}-question-hint` : undefined}
          className="studio-input"
          onChange={(event) => onChange({ ...data, question: event.target.value })}
        />

        {questionEmpty && (
          <p id={`${idPrefix}-question-hint`} className="studio-hint">
            Required. An accordion without a question is not shown to learners.
          </p>
        )}
      </div>

      <div className="studio-field">
        <label htmlFor={`${idPrefix}-number`} className="studio-label">
          Number <span className="studio-label-note">(optional)</span>
        </label>

        <input
          id={`${idPrefix}-number`}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={data.number ?? ""}
          className="studio-input studio-input-number"
          onChange={(event) => {
            const value = event.target.valueAsNumber;

            // Clearing the field (or an invalid entry) removes the number.
            onChange({
              ...data,
              number: Number.isInteger(value) && value >= 1 ? value : undefined,
            });
          }}
        />
      </div>

      <label className="studio-check">
        <input
          type="checkbox"
          checked={data.defaultOpen ?? false}
          onChange={(event) => onChange({ ...data, defaultOpen: event.target.checked })}
        />
        Open when the page loads
      </label>

      <label className="studio-check">
        <input
          type="checkbox"
          checked={data.showAnswerLabel ?? true}
          onChange={(event) => onChange({ ...data, showAnswerLabel: event.target.checked })}
        />
        Show the “Answer” label
      </label>

      <details className="studio-details">
        <summary>Button labels</summary>

        <div className="studio-fields">
          <div className="studio-field">
            <label htmlFor={`${idPrefix}-show`} className="studio-label">
              Reveal button
            </label>

            <input
              id={`${idPrefix}-show`}
              type="text"
              value={data.showLabel ?? ""}
              placeholder="Show answer"
              className="studio-input"
              onChange={(event) =>
                onChange({ ...data, showLabel: event.target.value || undefined })
              }
            />
          </div>

          <div className="studio-field">
            <label htmlFor={`${idPrefix}-hide`} className="studio-label">
              Hide button
            </label>

            <input
              id={`${idPrefix}-hide`}
              type="text"
              value={data.hideLabel ?? ""}
              placeholder="Hide answer"
              className="studio-input"
              onChange={(event) =>
                onChange({ ...data, hideLabel: event.target.value || undefined })
              }
            />
          </div>
        </div>
      </details>
    </div>
  );
}
