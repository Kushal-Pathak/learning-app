import type { CardData } from "@/content";

import type { BlockFormProps } from "./block-editors";

/** Fields of a card. Labels are tied to their inputs by `idPrefix`. */
export function CardForm({ data, onChange, idPrefix }: BlockFormProps<CardData>) {
  const titleEmpty = data.title.trim() === "";

  return (
    <div className="studio-fields">
      <div className="studio-field">
        <label htmlFor={`${idPrefix}-title`} className="studio-label">
          Title
        </label>

        <input
          id={`${idPrefix}-title`}
          type="text"
          value={data.title}
          required
          aria-describedby={titleEmpty ? `${idPrefix}-title-hint` : undefined}
          className="studio-input"
          data-field="title"
          onChange={(event) => onChange({ ...data, title: event.target.value })}
        />

        {titleEmpty && (
          <p id={`${idPrefix}-title-hint`} className="studio-hint">
            Required. A card without a title is not shown to learners.
          </p>
        )}
      </div>

      <div className="studio-field">
        <label htmlFor={`${idPrefix}-description`} className="studio-label">
          Description
        </label>

        <textarea
          id={`${idPrefix}-description`}
          value={data.description}
          rows={4}
          className="studio-input studio-textarea"
          onChange={(event) => onChange({ ...data, description: event.target.value })}
        />
      </div>
    </div>
  );
}
