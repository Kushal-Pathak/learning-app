import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StudyQuiz } from "..";

const options = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("StudyQuiz", () => {
  it("checks the selected answer", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <StudyQuiz
        question="Pick Beta"
        options={options}
        correctOptionId="b"
        explanation="Because."
        onSubmit={onSubmit}
      />,
    );

    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("radio", { name: /Beta/ }));
    await user.click(screen.getByRole("button", { name: /Check answer/ }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ selectedOptionId: "b", isCorrect: true }),
    );
  });

  it.each([
    ["fewer than two options", [{ id: "a", label: "A" }], "a", /at least two options/],
    ["an empty option id", [{ id: "a", label: "A" }, { id: " ", label: "B" }], "a", /non-empty id/],
    ["duplicate option ids", [{ id: "a", label: "A" }, { id: "a", label: "B" }], "a", /Duplicate option id: a/],
    ["an unknown correct option", options, "z", /correctOptionId "z" does not match/],
  ])("shows the authoring notice instead of throwing for %s", (_, given, correct, message) => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <div>
        <StudyQuiz question="Q" options={given} correctOptionId={correct} explanation="E" />
        <p>Rest of the lesson</p>
      </div>,
    );

    expect(screen.getByRole("note").textContent).toMatch(message);
    expect(screen.getByText("Rest of the lesson")).toBeTruthy();
  });
});
