import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { StudyAccordion } from "./study-accordion";

export interface StudyExampleProps {
  problem: ReactNode;
  solution: ReactNode;
  title?: ReactNode;
  number?: number;
  /** Known values or assumptions. */
  given?: ReactNode;
  /** Final result, shown after the solution. */
  answer?: ReactNode;
  /** Hide the solution and answer behind a "Show solution" control. */
  revealSolution?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="study-example-section">
      <div className="study-example-label">{label}</div>

      <div className="study-flow">{children}</div>
    </div>
  );
}

/** Worked example with problem, optional givens, solution and answer. */
export function StudyExample({
  problem,
  solution,
  title,
  number,
  given,
  answer,
  revealSolution = false,
  headingLevel = 3,
  className,
}: StudyExampleProps) {
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;

  const kicker = number !== undefined ? `Example ${number}` : "Example";

  const solutionContent = (
    <>
      <Section label="Solution">{solution}</Section>

      {answer !== undefined && answer !== null && (
        <div className="study-example-section study-example-answer">
          <div className="study-example-label">Answer</div>

          <div className="study-flow">{answer}</div>
        </div>
      )}
    </>
  );

  return (
    <section
      className={cn("study-example", className)}
      aria-labelledby={headingId}
    >
      <Heading id={headingId} className="study-example-heading">
        <span className="study-example-kicker">{kicker}</span>

        {title && (
          <>
            <span className="sr-only">:</span>{" "}
            <span className="study-example-title">{title}</span>
          </>
        )}
      </Heading>

      <Section label="Problem">{problem}</Section>

      {given !== undefined && given !== null && (
        <Section label="Given">{given}</Section>
      )}

      {revealSolution ? (
        <StudyAccordion
          question="Solution"
          showLabel="Show solution"
          hideLabel="Hide solution"
          showAnswerLabel={false}
        >
          {solutionContent}
        </StudyAccordion>
      ) : (
        solutionContent
      )}
    </section>
  );
}
