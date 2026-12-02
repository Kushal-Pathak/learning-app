import { useState } from "react";

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  StudyChecklist,
  StudyFillBlank,
  StudyFlashcard,
  StudyMatching,
  StudyReorder,
} from "..";
import { stableShuffle } from "../authoring";

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

// ========================================
// StudyFillBlank
// ========================================

describe("StudyFillBlank", () => {
  const setup = (props: Partial<Parameters<typeof StudyFillBlank>[0]> = {}) => {
    const onSubmit = vi.fn();

    render(
      <StudyFillBlank
        question="The standard input stream is ____."
        acceptedAnswers={["stdin"]}
        explanation="stdin is standard input."
        onSubmit={onSubmit}
        {...props}
      />,
    );

    return {
      onSubmit,
      input: screen.getByRole<HTMLInputElement>("textbox"),
      check: () => screen.getByRole<HTMLButtonElement>("button", { name: /check answer/i }),
    };
  };

  it("does not call onSubmit on mount and blocks empty answers", async () => {
    const user = userEvent.setup();
    const { onSubmit, input, check } = setup();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(check().disabled).toBe(true);

    await user.type(input, "   ");
    expect(check().disabled).toBe(true);

    await user.type(input, "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("ignores case and outer spaces by default", async () => {
    const user = userEvent.setup();
    const { onSubmit, input, check } = setup();

    await user.type(input, "  STDIN ");
    await user.click(check());

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      response: "  STDIN ",
      isCorrect: true,
    });
    expect(screen.getByText(/correct! well done/i)).toBeTruthy();
    expect(input.readOnly).toBe(true);
  });

  it("does not accept substrings or near misses", async () => {
    const user = userEvent.setup();
    const { onSubmit, input } = setup();

    await user.type(input, "std in{Enter}");

    expect(onSubmit).toHaveBeenCalledWith({ response: "std in", isCorrect: false });
    expect(screen.getByText("Incorrect answer")).toBeTruthy();
    expect(screen.getByText(/correct answer:/i).textContent).toContain("stdin");
  });

  it("compares case exactly when caseSensitive is set", async () => {
    const user = userEvent.setup();
    const { onSubmit, input } = setup({
      acceptedAnswers: ["printf"],
      caseSensitive: true,
    });

    await user.type(input, "Printf{Enter}");

    expect(onSubmit).toHaveBeenCalledWith({ response: "Printf", isCorrect: false });
  });

  it("keeps outer spaces significant when trimWhitespace is off", async () => {
    const user = userEvent.setup();
    const { onSubmit, input } = setup({ trimWhitespace: false });

    await user.type(input, "stdin {Enter}");

    expect(onSubmit).toHaveBeenCalledWith({ response: "stdin ", isCorrect: false });
  });

  it("accepts any listed spelling and resets on retry", async () => {
    const user = userEvent.setup();
    const { input } = setup({ acceptedAnswers: ["metre", "meter"] });

    await user.type(input, "Meter{Enter}");
    expect(screen.getByText(/accepted answers:/i)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(input.value).toBe("");
    expect(input.readOnly).toBe(false);
    expect(screen.queryByText(/accepted answers:/i)).toBeNull();
  });

  it("hides retry when allowRetry is false", async () => {
    const user = userEvent.setup();
    const { input } = setup({ allowRetry: false });

    await user.type(input, "stdin{Enter}");

    expect(screen.queryByRole("button", { name: /try again/i })).toBeNull();
  });

  it("Enter does not submit an enclosing form", async () => {
    const user = userEvent.setup();
    const onFormSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());

    render(
      <form onSubmit={onFormSubmit}>
        <StudyFillBlank question="Q" acceptedAnswers={["a"]} explanation="E" />
      </form>,
    );

    await user.type(screen.getByRole("textbox"), "a{Enter}");

    expect(onFormSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/correct! well done/i)).toBeTruthy();
  });

  it("keeps two instances independent", async () => {
    const user = userEvent.setup();

    render(
      <>
        <StudyFillBlank question="First" acceptedAnswers={["a"]} explanation="E" />
        <StudyFillBlank question="Second" acceptedAnswers={["b"]} explanation="E" />
      </>,
    );

    const [first, second] = screen.getAllByRole<HTMLInputElement>("textbox");

    expect(first.id).not.toBe(second.id);

    await user.type(first, "a{Enter}");

    expect(first.readOnly).toBe(true);
    expect(second.readOnly).toBe(false);
    expect(second.value).toBe("");
  });

  it("shows an authoring notice for missing answers instead of crashing", () => {
    render(<StudyFillBlank question="Q" acceptedAnswers={[]} explanation="E" />);

    expect(screen.getByText(/could not be shown/i)).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

// ========================================
// StudyFlashcard
// ========================================

describe("StudyFlashcard", () => {
  it("renders one side at a time and toggles (uncontrolled)", async () => {
    const user = userEvent.setup();
    const onRevealedChange = vi.fn();

    render(
      <StudyFlashcard front="Front text" back="Back text" onRevealedChange={onRevealedChange} />,
    );

    expect(screen.getByText("Front text")).toBeTruthy();
    expect(screen.queryByText("Back text")).toBeNull();
    expect(onRevealedChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Reveal answer" }));

    expect(screen.getByText("Back text")).toBeTruthy();
    expect(screen.queryByText("Front text")).toBeNull();
    expect(onRevealedChange).toHaveBeenCalledExactlyOnceWith(true);

    await user.click(screen.getByRole("button", { name: "Show question" }));

    expect(screen.getByText("Front text")).toBeTruthy();
  });

  it("follows the revealed prop when controlled", async () => {
    const user = userEvent.setup();
    const onRevealedChange = vi.fn();

    const { rerender } = render(
      <StudyFlashcard front="F" back="B" revealed={false} onRevealedChange={onRevealedChange} />,
    );

    await user.click(screen.getByRole("button", { name: "Reveal answer" }));

    // The parent did not update the prop, so the card must not change.
    expect(onRevealedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("F")).toBeTruthy();

    rerender(<StudyFlashcard front="F" back="B" revealed onRevealedChange={onRevealedChange} />);

    expect(screen.getByText("B")).toBeTruthy();
  });

  it("keeps several cards independent", async () => {
    const user = userEvent.setup();

    render(
      <>
        <StudyFlashcard front="F1" back="B1" />
        <StudyFlashcard front="F2" back="B2" defaultRevealed />
      </>,
    );

    expect(screen.getByText("F1")).toBeTruthy();
    expect(screen.getByText("B2")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Reveal answer" }));

    expect(screen.getByText("B1")).toBeTruthy();
    expect(screen.getByText("B2")).toBeTruthy();
  });
});

// ========================================
// StudyChecklist
// ========================================

describe("StudyChecklist", () => {
  const items = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma" },
  ];

  it("tracks its own state and reports ids in item order", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <StudyChecklist items={items} defaultCheckedIds={["c"]} onCheckedChange={onCheckedChange} />,
    );

    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(screen.getByText("1 of 3 completed")).toBeTruthy();

    // Clicking the label text toggles the checkbox.
    await user.click(screen.getByText("Alpha"));

    expect(onCheckedChange).toHaveBeenLastCalledWith(["a", "c"]);
    expect(screen.getByText("2 of 3 completed")).toBeTruthy();
    expect(screen.getByRole<HTMLProgressElement>("progressbar").value).toBe(2);

    await user.click(screen.getByRole("checkbox", { name: "Gamma" }));

    expect(onCheckedChange).toHaveBeenLastCalledWith(["a"]);
  });

  it("is driven by checkedIds when controlled", async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [ids, setIds] = useState<string[]>(["b"]);

      return (
        <>
          <StudyChecklist items={items} checkedIds={ids} onCheckedChange={setIds} />
          <button type="button" onClick={() => setIds([])}>Clear</button>
        </>
      );
    }

    render(<Controlled />);

    await user.click(screen.getByRole("checkbox", { name: "Alpha" }));
    expect(screen.getByText("2 of 3 completed")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("0 of 3 completed")).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Beta" }).checked).toBe(false);
  });

  it("ignores unknown ids, renders nothing when empty, flags duplicates", () => {
    const { container, rerender } = render(
      <StudyChecklist items={items} defaultCheckedIds={["a", "missing"]} />,
    );

    expect(screen.getByText("1 of 3 completed")).toBeTruthy();
    expect(consoleError).toHaveBeenCalled();

    rerender(<StudyChecklist items={[]} />);
    expect(container.textContent).toBe("");

    rerender(
      <StudyChecklist items={[{ id: "x", label: "One" }, { id: "x", label: "Two" }]} />,
    );
    expect(screen.getByText(/Duplicate checklist item id: x/)).toBeTruthy();
  });
});

// ========================================
// StudyMatching
// ========================================

describe("StudyMatching", () => {
  const pairs = [
    { id: "stdin", prompt: "stdin", match: "Supplies input" },
    { id: "stdout", prompt: "stdout", match: "Normal output" },
    { id: "stderr", prompt: "stderr", match: "Error messages" },
  ];

  const order = stableShuffle(pairs.map((pair) => pair.id));
  const letterFor = (id: string) => String.fromCharCode(65 + order.indexOf(id));

  it("lists answers in a stable order that differs from the prompts", () => {
    const { rerender } = render(<StudyMatching pairs={pairs} />);

    const read = () =>
      within(screen.getByRole("list", { name: "Answers" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);

    const first = read();

    rerender(<StudyMatching pairs={pairs} question="Changed" />);

    expect(read()).toEqual(first);
    expect(order).not.toEqual(pairs.map((pair) => pair.id));
  });

  it("requires every match, enforces one-to-one, then grades", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<StudyMatching pairs={pairs} onSubmit={onSubmit} explanation="Because." />);

    const selects = screen.getAllByRole<HTMLSelectElement>("combobox");
    const check = screen.getByRole<HTMLButtonElement>("button", { name: /check matches/i });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(check.disabled).toBe(true);

    await user.selectOptions(selects[0], "stdin");

    // The chosen answer is no longer selectable for the other prompts.
    const used = within(selects[1]).getByRole<HTMLOptionElement>("option", {
      name: new RegExp(`^${letterFor("stdin")} \\(already used\\)`),
    });

    expect(used.disabled).toBe(true);
    expect(check.disabled).toBe(true);

    // Deliberately swap the other two.
    await user.selectOptions(selects[1], "stderr");
    await user.selectOptions(selects[2], "stdout");

    expect(check.disabled).toBe(false);

    await user.click(check);

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      assignments: { stdin: "stdin", stdout: "stderr", stderr: "stdout" },
      correctCount: 1,
      total: 3,
      isCorrect: false,
    });
    expect(screen.getByText("1 of 3 matches are correct")).toBeTruthy();
    expect(screen.getAllByText(/Incorrect\. Correct answer:/)).toHaveLength(2);
    expect(screen.getByText("Because.")).toBeTruthy();
    expect(selects.every((select) => select.disabled)).toBe(true);

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(screen.getAllByRole<HTMLSelectElement>("combobox").every((s) => s.value === "")).toBe(true);
  });

  it("lets a selection be cleared before checking", async () => {
    const user = userEvent.setup();

    render(<StudyMatching pairs={pairs} />);

    const [first, second] = screen.getAllByRole<HTMLSelectElement>("combobox");

    await user.selectOptions(first, "stdout");
    await user.selectOptions(first, "");
    await user.selectOptions(second, "stdout");

    expect(second.value).toBe("stdout");
  });

  it("reports all-correct results", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<StudyMatching pairs={pairs} onSubmit={onSubmit} />);

    const selects = screen.getAllByRole("combobox");

    for (const [index, pair] of pairs.entries()) {
      await user.selectOptions(selects[index], pair.id);
    }

    await user.click(screen.getByRole("button", { name: /check matches/i }));

    expect(onSubmit.mock.calls[0][0]).toMatchObject({ correctCount: 3, isCorrect: true });
    expect(screen.getByText(/all matches are correct/i)).toBeTruthy();
  });

  it("honours a valid choiceOrder and falls back for an invalid one", () => {
    const read = () =>
      within(screen.getByRole("list", { name: "Answers" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);

    const { rerender } = render(
      <StudyMatching pairs={pairs} choiceOrder={["stderr", "stdin", "stdout"]} />,
    );

    expect(read()[0]).toContain("Error messages");

    rerender(<StudyMatching pairs={pairs} choiceOrder={["stderr", "nope"]} />);

    expect(read()).toHaveLength(3);
    expect(consoleError).toHaveBeenCalled();
  });

  it("treats duplicate ids, duplicate labels and single pairs as authoring errors", () => {
    const { rerender } = render(
      <StudyMatching
        pairs={[
          { id: "a", prompt: "One", match: "X" },
          { id: "a", prompt: "Two", match: "Y" },
        ]}
      />,
    );

    expect(screen.getByText(/Duplicate pair id: a/)).toBeTruthy();
    expect(screen.queryByRole("combobox")).toBeNull();

    rerender(
      <StudyMatching
        pairs={[
          { id: "a", prompt: "One", match: "Same" },
          { id: "b", prompt: "Two", match: "same" },
        ]}
      />,
    );

    expect(screen.getByText(/appears more than once/)).toBeTruthy();

    rerender(<StudyMatching pairs={[{ id: "a", prompt: "One", match: "X" }]} />);

    expect(screen.getByText(/at least two pairs/)).toBeTruthy();
  });
});

// ========================================
// StudyReorder
// ========================================

describe("StudyReorder", () => {
  const items = [
    { id: "write", content: "Write" },
    { id: "compile", content: "Compile" },
    { id: "link", content: "Link" },
    { id: "run", content: "Run" },
  ];

  const currentOrder = () =>
    Array.from(document.querySelectorAll<HTMLElement>(".study-reorder-item")).map(
      (item) => item.dataset.itemId,
    );

  it("starts from a stable scramble, never the solved order", () => {
    const { rerender } = render(<StudyReorder items={items} explanation="E" />);

    const first = currentOrder();

    expect(first).toEqual(stableShuffle(items.map((item) => item.id)));
    expect(first).not.toEqual(items.map((item) => item.id));

    rerender(<StudyReorder items={items} explanation="Changed" />);

    expect(currentOrder()).toEqual(first);
  });

  it("moves items with the buttons, keeps focus, and disables the ends", async () => {
    const user = userEvent.setup();

    render(
      <StudyReorder
        items={items}
        initialOrder={["run", "link", "compile", "write"]}
        explanation="E"
      />,
    );

    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Move item 1 up" }).disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Move item 4 down" }).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Move item 4 up" }));

    expect(currentOrder()).toEqual(["run", "link", "write", "compile"]);
    expect(screen.getByRole("status").textContent).toBe("Moved to position 3 of 4.");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Move item 3 up" }),
    );
  });

  it("checks the exact order, locks, and restores the start order on retry", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const start = ["compile", "write", "link", "run"];

    render(
      <StudyReorder items={items} initialOrder={start} explanation="Why." onSubmit={onSubmit} />,
    );

    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /check order/i }));

    expect(onSubmit).toHaveBeenLastCalledWith({
      order: start,
      correctOrder: ["write", "compile", "link", "run"],
      isCorrect: false,
    });
    expect(screen.getByText("Not the correct order")).toBeTruthy();
    expect(screen.getAllByText("Wrong position")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /move item/i })).toBeNull();

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(currentOrder()).toEqual(start);

    await user.click(screen.getByRole("button", { name: "Move item 1 down" }));
    await user.click(screen.getByRole("button", { name: /check order/i }));

    expect(onSubmit.mock.lastCall?.[0]).toMatchObject({ isCorrect: true });
    expect(screen.getByText(/correct order\. well done/i)).toBeTruthy();
  });

  it("handles invalid initialOrder, one item, no items and duplicate ids", () => {
    const { container, rerender } = render(
      <StudyReorder items={items} initialOrder={["write", "write"]} explanation="E" />,
    );

    expect(currentOrder()).toEqual(stableShuffle(items.map((item) => item.id)));
    expect(consoleError).toHaveBeenCalled();

    rerender(<StudyReorder items={[items[0]]} explanation="E" />);
    expect(screen.getByText(/at least two items/)).toBeTruthy();

    rerender(<StudyReorder items={[]} explanation="E" />);
    expect(container.textContent).toBe("");

    rerender(<StudyReorder items={[items[0], items[0]]} explanation="E" />);
    expect(screen.getByText(/Duplicate item id: write/)).toBeTruthy();
  });
});

// Keyboard activation works through native buttons.
describe("keyboard access", () => {
  it("activates the flashcard button with the keyboard", async () => {
    const user = userEvent.setup();

    render(<StudyFlashcard front="F" back="B" />);

    await user.tab();
    await user.keyboard("{Enter}");

    expect(screen.getByText("B")).toBeTruthy();
  });
});
