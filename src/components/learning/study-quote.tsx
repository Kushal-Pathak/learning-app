import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface StudyQuoteProps {
  children: ReactNode;
  /** Who or what is being quoted, for example an author or organisation. */
  source?: ReactNode;
  /** Title of the quoted work; rendered in a `<cite>` element. */
  cite?: string;
  className?: string;
}

/** Quotation with an optional attribution line. */
export function StudyQuote({
  children,
  source,
  cite,
  className,
}: StudyQuoteProps) {
  const hasSource = source !== undefined && source !== null && source !== "";
  const hasAttribution = hasSource || Boolean(cite);

  if (!hasAttribution) {
    return (
      <blockquote className={cn("study-quote", className)}>
        <div className="study-quote-text">{children}</div>
      </blockquote>
    );
  }

  return (
    <figure className={cn("study-quote", className)}>
      <blockquote className="study-quote-text">{children}</blockquote>

      <figcaption className="study-quote-source">
        <span aria-hidden="true">— </span>
        {hasSource && source}
        {hasSource && cite ? ", " : null}
        {cite ? <cite>{cite}</cite> : null}
      </figcaption>
    </figure>
  );
}
