import { useMemo, type ReactNode } from "react";

import katex from "katex";
import "katex/dist/katex.min.css";

import { cn } from "@/lib/utils";

import { useAuthoringWarning } from "./authoring";
import { useHasOverflow } from "./hooks";

export interface StudyFormulaProps {
  /** LaTeX source, without surrounding `$` delimiters. */
  latex: string;
  /** Display (block) math by default; set false for inline math. */
  display?: boolean;
  /** Equation number; display mode only. */
  number?: string | number;
  /** Explanation shown under the equation; display mode only. */
  description?: ReactNode;
  className?: string;
}

type RenderedFormula =
  | { ok: true; html: string }
  | { ok: false; error: string };

function renderFormula(latex: string, display: boolean): RenderedFormula {
  if (typeof latex !== "string" || latex.trim() === "") {
    return { ok: false, error: "The formula is empty." };
  }

  try {
    return {
      ok: true,
      // KaTeX escapes the source and, with `trust` off, refuses commands that
      // could inject links, images or raw HTML. Its output is safe markup.
      html: katex.renderToString(latex, {
        displayMode: display,
        output: "htmlAndMathml",
        throwOnError: true,
        trust: false,
        strict: "ignore",
        maxSize: 20,
        maxExpand: 500,
      }),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error.",
    };
  }
}

/** Inline or display mathematics typeset from LaTeX. */
export function StudyFormula({
  latex,
  display = true,
  number,
  description,
  className,
}: StudyFormulaProps) {
  const rendered = useMemo(
    () => renderFormula(latex, display),
    [latex, display],
  );

  const [scrollRef, hasOverflow] = useHasOverflow<HTMLDivElement>();

  useAuthoringWarning(
    "StudyFormula",
    rendered.ok ? null : `Could not render "${latex}": ${rendered.error}`,
  );

  // ----- Inline math -----

  if (!display) {
    if (!rendered.ok) {
      return (
        <code
          className={cn("study-formula-inline-error", className)}
          title={`Formula could not be rendered: ${rendered.error}`}
        >
          {latex}
          <span className="sr-only"> (formula could not be rendered)</span>
        </code>
      );
    }

    return (
      <span
        className={cn("study-formula-inline", className)}
        dangerouslySetInnerHTML={{ __html: rendered.html }}
      />
    );
  }

  // ----- Display math -----

  if (!rendered.ok) {
    return (
      <div className={cn("study-formula study-formula-error", className)}>
        <div className="study-formula-error-title">
          This formula could not be rendered.
        </div>

        <pre className="study-formula-error-source">
          <code>{latex}</code>
        </pre>

        <div className="study-formula-error-detail">{rendered.error}</div>
      </div>
    );
  }

  const hasNumber = number !== undefined && number !== "";

  return (
    <div className={cn("study-formula", className)}>
      <div className="study-formula-row">
        <div
          ref={scrollRef}
          className="study-formula-scroll"
          tabIndex={hasOverflow ? 0 : undefined}
          role={hasOverflow ? "region" : undefined}
          aria-label={hasOverflow ? "Equation (scrollable)" : undefined}
        >
          <div dangerouslySetInnerHTML={{ __html: rendered.html }} />
        </div>

        {hasNumber && (
          <div className="study-formula-number">
            <span className="sr-only">Equation </span>({number})
          </div>
        )}
      </div>

      {description && (
        <div className="study-formula-description study-flow">
          {description}
        </div>
      )}
    </div>
  );
}
