import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import * as learning from "..";
import {
  CodeBlock,
  StudyAccordion,
  StudyAnimation,
  StudyCallout,
  StudyCard,
  StudyChart,
  StudyChecklist,
  StudyCodeRunner,
  StudyDivider,
  StudyExample,
  StudyFigure,
  StudyFillBlank,
  StudyFlashcard,
  StudyFormula,
  StudyHeading,
  StudyInlineCode,
  StudyLink,
  StudyList,
  StudyMatching,
  StudyParagraph,
  StudyQuiz,
  StudyQuote,
  StudyReorder,
  StudySteps,
  StudyTable,
  StudyTabs,
  StudyTerm,
  StudyTimeline,
  StudyVideo,
} from "..";

const EXPECTED = [
  "AuthoringError",
  "CodeBlock",
  "StudyAccordion",
  "StudyAnimation",
  "StudyCallout",
  "StudyCard",
  "StudyChart",
  "StudyChecklist",
  "StudyCodeRunner",
  "StudyDivider",
  "StudyExample",
  "StudyFigure",
  "StudyFillBlank",
  "StudyFlashcard",
  "StudyFormula",
  "StudyHeading",
  "StudyInlineCode",
  "StudyLink",
  "StudyList",
  "StudyMatching",
  "StudyParagraph",
  "StudyQuiz",
  "StudyQuote",
  "StudyReorder",
  "StudySteps",
  "StudyTable",
  "StudyTabs",
  "StudyTerm",
  "StudyTimeline",
  "StudyVideo",
];

describe("learning barrel export", () => {
  it("exports every component", () => {
    const exported = learning as Record<string, unknown>;

    for (const name of EXPECTED) {
      expect(typeof exported[name], name).toBe("function");
    }
  });

  it("renders every component together without errors or callbacks", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const callback = vi.fn();

    render(
      <div>
        <StudyHeading>Heading</StudyHeading>
        <StudyParagraph>
          Text <StudyInlineCode>code</StudyInlineCode>{" "}
          <StudyLink href="#x">link</StudyLink>{" "}
          <StudyTerm term="term" definition="definition" />{" "}
          <StudyFormula latex="x^2" display={false} />
        </StudyParagraph>
        <StudyDivider />
        <StudyQuote source="Notes">Quoted</StudyQuote>
        <StudyCard title="Card" description="Body" />
        <StudyList items={["one"]} />
        <StudyCallout>Callout</StudyCallout>
        <CodeBlock code="int x;" language="c" />
        <StudyTable headers={["A"]} rows={[["1"]]} />
        <StudyAccordion question="Q" onOpenChange={callback}>
          A
        </StudyAccordion>
        <StudyQuiz
          question="Quiz"
          options={[
            { id: "a", label: "A" },
            { id: "b", label: "B" },
          ]}
          correctOptionId="a"
          explanation="Because"
          onSubmit={callback}
        />
        <StudyFigure ariaLabel="Diagram" caption="Caption">
          <svg />
        </StudyFigure>
        <StudySteps steps={[{ id: "s1", content: "Step" }]} />
        <StudyFormula latex="a+b" />
        <StudyTabs
          tabs={[{ id: "t1", label: "Tab", content: "Panel" }]}
          onValueChange={callback}
        />
        <StudyExample problem="Problem" solution="Solution" />
        <StudyVideo provider="youtube" videoId="fNk_zzaMoSs" title="Video" />
        <StudyFillBlank
          question="Blank"
          acceptedAnswers={["x"]}
          explanation="Why"
          onSubmit={callback}
        />
        <StudyFlashcard front="Front" back="Back" onRevealedChange={callback} />
        <StudyChart
          type="bar"
          ariaLabel="Chart"
          labels={["a"]}
          series={[{ values: [1] }]}
        />
        <StudyChecklist
          items={[{ id: "c1", label: "Item" }]}
          onCheckedChange={callback}
        />
        <StudyMatching
          pairs={[
            { id: "p1", prompt: "P1", match: "M1" },
            { id: "p2", prompt: "P2", match: "M2" },
          ]}
          onSubmit={callback}
        />
        <StudyReorder
          items={[
            { id: "r1", content: "First" },
            { id: "r2", content: "Second" },
          ]}
          explanation="Order"
          onSubmit={callback}
        />
        <StudyTimeline events={[{ id: "e1", date: "2000", title: "Event" }]} />
        <StudyAnimation frames={[{ id: "f1", content: "Frame" }]} />
        <StudyCodeRunner language="c" initialCode="int main(void) {}" />
      </div>,
    );

    expect(screen.getByRole("heading", { name: "Heading" })).toBeTruthy();
    expect(callback).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();

    consoleError.mockRestore();
  });
});
