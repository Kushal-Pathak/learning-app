import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useAuthoringWarning, validateIds } from "./authoring";

export interface StudyTimelineEvent {
  id: string;
  /** Date or period as it should be read, for example "1972" or "Week 2". */
  date: ReactNode;
  /** Machine-readable date (for example "1972" or "1989-12-14"), if known. */
  dateTime?: string;
  title: ReactNode;
  content?: ReactNode;
}

export interface StudyTimelineProps {
  /** Events in the order they should be shown; they are never re-sorted. */
  events: readonly StudyTimelineEvent[];
  title?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/** Vertical sequence of dated events. */
export function StudyTimeline({
  events,
  title,
  headingLevel = 3,
  className,
}: StudyTimelineProps) {
  const idProblem = validateIds(
    events.map((event) => event.id),
    "event",
  );

  useAuthoringWarning("StudyTimeline", idProblem);

  if (events.length === 0) return null;

  const Heading = `h${headingLevel}` as const;

  return (
    <div className={cn("study-timeline", className)}>
      {title && <Heading className="study-steps-title">{title}</Heading>}

      <ol role="list" className="study-timeline-list">
        {events.map((event, index) => (
          <li
            key={idProblem === null ? event.id : index}
            className="study-timeline-event"
          >
            <span className="study-timeline-dot" aria-hidden="true" />

            <div className="study-timeline-body">
              {event.dateTime ? (
                <time dateTime={event.dateTime} className="study-timeline-date">
                  {event.date}
                </time>
              ) : (
                <span className="study-timeline-date">{event.date}</span>
              )}

              <div className="study-timeline-title">{event.title}</div>

              {event.content !== undefined && event.content !== null && (
                <div className="study-flow">{event.content}</div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
