import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StudyAccordion } from "..";

describe("StudyAccordion headingLevel", () => {
  it("puts the question in an h3 by default", () => {
    render(<StudyAccordion question="Default">Answer</StudyAccordion>);

    const heading = screen.getByRole("heading", { name: /Default/ });

    expect(heading.tagName).toBe("H3");
    expect(heading.querySelector("button")).not.toBeNull();
  });

  it("uses the requested level, for accordions nested in other content", () => {
    render(
      <StudyAccordion question="Nested" headingLevel={5}>
        Answer
      </StudyAccordion>,
    );

    const heading = screen.getByRole("heading", { level: 5, name: /Nested/ });

    expect(heading.tagName).toBe("H5");
    expect(heading.className).toContain("flex");
  });
});
