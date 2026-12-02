import { useState } from "react";

import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  StudyAccordion,
  StudyChart,
  StudyExample,
  StudyFigure,
  StudyFillBlank,
  StudyFormula,
  StudyLink,
  StudyQuote,
  StudySteps,
  StudyTabs,
  StudyTerm,
  StudyTimeline,
  StudyVideo,
} from "..";

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

// ========================================
// StudyAccordion (regression for the Base UI value fix)
// ========================================

describe("StudyAccordion", () => {
  it("reports open and close correctly", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <StudyAccordion question="Question" onOpenChange={onOpenChange}>
        Answer text
      </StudyAccordion>,
    );

    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /question/i }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Answer text")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /question/i }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("works when controlled", async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [open, setOpen] = useState(false);

      return (
        <>
          <StudyAccordion question="Question" open={open} onOpenChange={setOpen}>
            Answer text
          </StudyAccordion>
          <button type="button" onClick={() => setOpen(false)}>Close it</button>
        </>
      );
    }

    render(<Controlled />);

    const trigger = screen.getByRole("button", { name: /question/i });

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Close it" }));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

// ========================================
// Typography
// ========================================

describe("StudyLink", () => {
  it("keeps internal links in the same tab", () => {
    render(<StudyLink href="#topic">Topic</StudyLink>);

    const link = screen.getByRole("link", { name: "Topic" });

    expect(link.getAttribute("target")).toBeNull();
    expect(link.getAttribute("rel")).toBeNull();
  });

  it("adds a safe rel for new tabs and keeps author values", () => {
    render(
      <StudyLink href="https://example.com" target="_blank" rel="author">
        Site
      </StudyLink>,
    );

    const rel = screen.getByRole("link").getAttribute("rel")?.split(" ");

    expect(rel).toEqual(expect.arrayContaining(["author", "noopener", "noreferrer"]));
    expect(screen.getByRole("link").textContent).toContain("opens in a new tab");
  });

  it("renders plain text for script addresses", () => {
    render(<StudyLink href="javascript:alert(1)">Bad</StudyLink>);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Bad")).toBeTruthy();
    expect(consoleError).toHaveBeenCalled();
  });
});

describe("StudyQuote", () => {
  it("renders a blockquote with an optional source", () => {
    const { container, rerender } = render(<StudyQuote>Words</StudyQuote>);

    expect(container.querySelector("blockquote")).toBeTruthy();
    expect(container.querySelector("figcaption")).toBeNull();

    rerender(
      <StudyQuote source="Author" cite="Book">
        Words
      </StudyQuote>,
    );

    expect(container.querySelector("figcaption")?.textContent).toBe("— Author, Book");
    expect(container.querySelector("cite")?.textContent).toBe("Book");
  });
});

// ========================================
// StudySteps and StudyTimeline
// ========================================

describe("StudySteps", () => {
  it("numbers from start and renders nothing when empty", () => {
    const { container, rerender } = render(
      <StudySteps
        start={3}
        steps={[
          { id: "a", title: "First", content: "One" },
          { id: "b", content: "Two" },
        ]}
      />,
    );

    const list = screen.getByRole("list");

    expect(list.tagName).toBe("OL");
    expect(list.getAttribute("start")).toBe("3");
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Step 3FirstOne",
      "Step 4Two",
    ]);

    rerender(<StudySteps steps={[]} />);
    expect(container.textContent).toBe("");
  });
});

describe("StudyTimeline", () => {
  it("keeps the given order and uses time only with dateTime", () => {
    const { container } = render(
      <StudyTimeline
        events={[
          { id: "b", date: "1999", dateTime: "1999", title: "Later" },
          { id: "a", date: "Week 1", title: "Earlier" },
        ]}
      />,
    );

    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "1999Later",
      "Week 1Earlier",
    ]);
    expect(container.querySelectorAll("time")).toHaveLength(1);
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe("1999");
  });
});

// ========================================
// StudyFormula
// ========================================

describe("StudyFormula", () => {
  it("renders MathML for assistive technology", () => {
    const { container } = render(<StudyFormula latex={"\\frac{1}{2}"} number={1} />);

    expect(container.querySelector("math")).toBeTruthy();
    expect(container.querySelector(".katex-display")).toBeTruthy();
    expect(screen.getByText("(1)", { exact: false })).toBeTruthy();
  });

  it("stays inline inside a paragraph", () => {
    const { container } = render(
      <p>
        Area is <StudyFormula latex={"\\pi r^2"} display={false} />.
      </p>,
    );

    expect(container.querySelector("p > span.study-formula-inline")).toBeTruthy();
    expect(container.querySelector("p div")).toBeNull();
    expect(container.querySelector(".katex-display")).toBeNull();
  });

  it("shows a readable fallback for invalid LaTeX", () => {
    render(<StudyFormula latex={"\\frac{1}{2"} />);

    expect(screen.getByText(/could not be rendered/i)).toBeTruthy();
    expect(screen.getByText("\\frac{1}{2")).toBeTruthy();
    expect(consoleError).toHaveBeenCalled();
  });

  it("does not turn author HTML or links into markup", () => {
    const { container } = render(
      <StudyFormula latex={'\\href{javascript:alert(1)}{x} <img src=x onerror=alert(1)>'} />,
    );

    expect(container.querySelector("a")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});

// ========================================
// StudyTabs
// ========================================

describe("StudyTabs", () => {
  const tabs = [
    { id: "syntax", label: "Syntax", content: "Syntax panel" },
    {
      id: "example",
      label: "Example",
      content: <StudyFillBlank question="Blank" acceptedAnswers={["x"]} explanation="E" />,
    },
    { id: "later", label: "Later", content: "Later panel", disabled: true },
  ];

  it("links tabs to panels and hides inactive panels", () => {
    render(<StudyTabs tabs={tabs} ariaLabel="Demo tabs" />);

    const [first, second, third] = screen.getAllByRole("tab");

    expect(screen.getByRole("tablist", { name: "Demo tabs" })).toBeTruthy();
    expect(first.getAttribute("aria-selected")).toBe("true");
    expect(second.getAttribute("aria-selected")).toBe("false");
    expect(third.hasAttribute("disabled") || third.getAttribute("aria-disabled") === "true").toBe(true);

    const panel = screen.getByRole("tabpanel");

    expect(panel.textContent).toBe("Syntax panel");
    expect(first.getAttribute("aria-controls")).toBe(panel.id);

    // Inactive panels stay in the DOM but are hidden from everyone.
    expect(screen.getAllByRole("tabpanel", { hidden: true })).toHaveLength(3);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("keeps learner input when switching tabs", async () => {
    const user = userEvent.setup();

    render(<StudyTabs tabs={tabs} />);

    await user.click(screen.getByRole("tab", { name: "Example" }));
    await user.type(screen.getByRole("textbox"), "draft");
    await user.click(screen.getByRole("tab", { name: "Syntax" }));

    expect(screen.queryByRole("textbox")).toBeNull();

    await user.click(screen.getByRole("tab", { name: "Example" }));

    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("draft");
  });

  it("supports arrow-key navigation and skips nothing unexpectedly", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<StudyTabs tabs={tabs} onValueChange={onValueChange} />);

    expect(onValueChange).not.toHaveBeenCalled();

    screen.getByRole("tab", { name: "Syntax" }).focus();

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Example" }));

    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("example");
  });

  it("does not select a disabled tab on click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<StudyTabs tabs={tabs} onValueChange={onValueChange} />);

    await user.click(screen.getByRole("tab", { name: "Later" }));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("tabpanel").textContent).toBe("Syntax panel");
  });

  it("is controlled by value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const { rerender } = render(
      <StudyTabs tabs={tabs} value="syntax" onValueChange={onValueChange} />,
    );

    await user.click(screen.getByRole("tab", { name: "Example" }));

    expect(onValueChange).toHaveBeenCalledWith("example");
    expect(screen.getByRole("tabpanel").textContent).toBe("Syntax panel");

    rerender(<StudyTabs tabs={tabs} value="example" onValueChange={onValueChange} />);

    expect(screen.getByRole("textbox")).toBeTruthy();
  });

  it("handles invalid values, an empty list and duplicate ids", () => {
    const { container, rerender } = render(<StudyTabs tabs={tabs} defaultValue="nope" />);

    expect(screen.getByRole("tabpanel").textContent).toBe("Syntax panel");
    expect(consoleError).toHaveBeenCalled();

    rerender(<StudyTabs tabs={[]} />);
    expect(container.textContent).toBe("");

    rerender(
      <StudyTabs
        tabs={[
          { id: "a", label: "A", content: "1" },
          { id: "a", label: "B", content: "2" },
        ]}
      />,
    );
    expect(screen.getByText(/Duplicate tab id: a/)).toBeTruthy();
  });

  it("falls back to the first enabled tab", () => {
    render(
      <StudyTabs
        tabs={[
          { id: "off", label: "Off", content: "Off panel", disabled: true },
          { id: "on", label: "On", content: "On panel" },
        ]}
      />,
    );

    expect(screen.getByRole("tabpanel").textContent).toBe("On panel");
  });
});

// ========================================
// StudyExample
// ========================================

describe("StudyExample", () => {
  it("shows all sections in order by default", () => {
    render(
      <StudyExample
        number={2}
        title="Area"
        problem="Find it."
        given="l = 2"
        solution="Multiply."
        answer="10"
      />,
    );

    expect(screen.getByRole("heading", { name: "Example 2: Area" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Example 2: Area" }).textContent).toBe(
      "Example 2: AreaProblemFind it.Givenl = 2SolutionMultiply.Answer10",
    );
  });

  it("hides the solution and answer until revealed", async () => {
    const user = userEvent.setup();

    render(<StudyExample problem="Find it." solution="Multiply." answer="Ten" revealSolution />);

    expect(screen.queryByText("Multiply.")).toBeNull();
    expect(screen.queryByText("Ten")).toBeNull();

    await user.click(screen.getByRole("button", { name: /solution/i }));

    expect(screen.getByText("Multiply.")).toBeTruthy();
    expect(screen.getByText("Ten")).toBeTruthy();
  });
});

// ========================================
// StudyTerm
// ========================================

describe("StudyTerm", () => {
  it("opens from a real button and closes with Escape", async () => {
    const user = userEvent.setup();

    render(
      <p>
        A <StudyTerm term="compiler" definition="Translates source code." /> runs first.
      </p>,
    );

    const trigger = screen.getByRole("button", { name: /compiler/ });

    expect(trigger.tagName).toBe("BUTTON");
    expect(screen.queryByText("Translates source code.")).toBeNull();

    await user.click(trigger);

    expect(await screen.findByText("Translates source code.")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    await user.keyboard("{Escape}");

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

// ========================================
// StudyFigure
// ========================================

describe("StudyFigure", () => {
  it("renders an image with reserved size, lazy loading and a caption", () => {
    render(
      <StudyFigure src="/diagram.png" alt="A diagram" width={400} height={200} number={2} caption="Caption" />,
    );

    const image = screen.getByRole<HTMLImageElement>("img", { name: "A diagram" });

    expect(image.getAttribute("width")).toBe("400");
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(screen.getByRole("figure").textContent).toBe("Figure 2. Caption");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the text alternative when the image fails", () => {
    render(<StudyFigure src="/missing.png" alt="Memory layout" zoomable />);

    fireEvent.error(screen.getByRole("img"));

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Image unavailable")).toBeTruthy();
    expect(screen.getByText("Memory layout")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /view larger/i })).toBeNull();
  });

  it("refuses script addresses", () => {
    render(<StudyFigure src="javascript:alert(1)" alt="Bad" />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Image unavailable")).toBeTruthy();
  });

  it("exposes authored content as one labelled image with a description", () => {
    render(
      <StudyFigure ariaLabel="Flow diagram" description="Input then output.">
        <svg />
      </StudyFigure>,
    );

    const image = screen.getByRole("img", { name: "Flow diagram" });
    const describedBy = image.getAttribute("aria-describedby");

    expect(describedBy && document.getElementById(describedBy)?.textContent).toBe(
      "Input then output.",
    );
  });

  it("opens a larger view and returns focus on Escape", async () => {
    const user = userEvent.setup();

    render(
      <StudyFigure ariaLabel="Flow diagram" number={1} caption="Caption" zoomable>
        <svg />
      </StudyFigure>,
    );

    const trigger = screen.getByRole("button", { name: /view larger/i });

    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", { name: "Figure 1" });

    expect(within(dialog).getByRole("img", { name: "Flow diagram" })).toBeTruthy();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

// ========================================
// StudyVideo
// ========================================

describe("StudyVideo", () => {
  it("uses native controls without autoplay", () => {
    const { container } = render(
      <StudyVideo
        src="/media/clip.webm"
        title="Clip"
        tracks={[{ src: "/media/clip.vtt", srcLang: "en", label: "English", kind: "captions" }]}
      />,
    );

    const video = container.querySelector("video");

    expect(video?.hasAttribute("controls")).toBe(true);
    expect(video?.hasAttribute("autoplay")).toBe(false);
    expect(video?.getAttribute("preload")).toBe("metadata");
    expect(container.querySelector("track")?.getAttribute("srclang")).toBe("en");
  });

  it("shows a fallback when the file cannot be loaded", () => {
    const { container } = render(<StudyVideo src="/media/missing.webm" title="Clip" />);

    fireEvent.error(container.querySelector("video") as HTMLVideoElement);

    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByText("Video unavailable")).toBeTruthy();
  });

  it("loads an embed only after the learner asks for it", async () => {
    const user = userEvent.setup();

    const { container } = render(
      <StudyVideo provider="youtube" videoId="fNk_zzaMoSs" title="Vectors" />,
    );

    expect(container.querySelector("iframe")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Load video from YouTube" }));

    const frame = container.querySelector("iframe");

    expect(frame?.getAttribute("src")).toBe("https://www.youtube-nocookie.com/embed/fNk_zzaMoSs");
    expect(frame?.getAttribute("title")).toBe("Vectors");
  });

  it("rejects ids that are not plain provider ids", () => {
    const { container } = render(
      <StudyVideo provider="youtube" videoId={'x" onload="alert(1)'} title="Bad" />,
    );

    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/not a valid YouTube video id/)).toBeTruthy();
  });

  it("offers the transcript behind a control", async () => {
    const user = userEvent.setup();

    render(<StudyVideo src="/media/clip.webm" title="Clip" transcript="Spoken words." />);

    expect(screen.queryByText("Spoken words.")).toBeNull();

    await user.click(screen.getByRole("button", { name: /transcript/i }));

    expect(screen.getByText("Spoken words.")).toBeTruthy();
  });
});

// ========================================
// StudyChart
// ========================================

describe("StudyChart", () => {
  it("describes the data and offers it as a table", async () => {
    const user = userEvent.setup();

    render(
      <StudyChart
        type="bar"
        ariaLabel="Marks by subject"
        labels={["Maths", "Physics"]}
        series={[{ values: [78, 64] }]}
        yLabel="Marks"
      />,
    );

    const chart = screen.getByRole("img");

    expect(chart.getAttribute("aria-label")).toBe(
      "Marks by subject. Bar chart. 2 categories and 1 series. Values range from 64 to 78.",
    );

    await user.click(screen.getByRole("button", { name: /data table/i }));

    const rows = within(screen.getByRole("table")).getAllByRole("row");

    expect(rows.map((row) => row.textContent)).toEqual(["CategoryMarks", "Maths78", "Physics64"]);
  });

  it("shows a message for an empty dataset", () => {
    render(<StudyChart type="line" ariaLabel="Empty" labels={[]} series={[]} />);

    expect(screen.getByText("No data to display.")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("handles negative, zero, constant and missing values", () => {
    const { container, rerender } = render(
      <StudyChart
        type="bar"
        ariaLabel="Change"
        labels={["a", "b", "c", "d"]}
        series={[{ values: [5, -3, 0, Number.NaN] }]}
        dataTable="expanded"
      />,
    );

    expect(screen.getByRole("img").getAttribute("aria-label")).toContain(
      "Values range from -3 to 5. 1 value is missing or not a number.",
    );
    // One bar per finite value, including the zero-height bar.
    expect(container.querySelectorAll("svg[role='img'] > path")).toHaveLength(3);
    expect(container.innerHTML).not.toContain("NaN");
    expect(within(screen.getByRole("table")).getAllByRole("row")[4].textContent).toBe("d—");

    rerender(
      <StudyChart
        type="line"
        ariaLabel="Flat"
        labels={["a", "b", "c"]}
        series={[{ values: [7, 7, 7] }]}
        dataTable="hidden"
      />,
    );

    expect(container.innerHTML).not.toContain("NaN");
    expect(container.querySelectorAll("polyline")).toHaveLength(1);
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("draws a single point and a legend with one entry per series", () => {
    const { container, rerender } = render(
      <StudyChart type="scatter" ariaLabel="One" series={[{ points: [{ x: 2, y: 3 }] }]} />,
    );

    expect(container.querySelectorAll("svg[role='img'] circle")).toHaveLength(1);
    expect(container.innerHTML).not.toContain("NaN");
    expect(screen.queryByRole("list", { name: "Series" })).toBeNull();

    rerender(
      <StudyChart
        type="line"
        ariaLabel="Two"
        labels={["a", "b"]}
        series={[
          { name: "Week 1", values: [1, 2] },
          { name: "Week 2", values: [2, null] },
        ]}
      />,
    );

    expect(
      within(screen.getByRole("list", { name: "Series" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Week 1", "Week 2"]);
  });

  it("refuses more series than can be told apart", () => {
    render(
      <StudyChart
        type="scatter"
        ariaLabel="Too many"
        series={[1, 2, 3, 4].map((n) => ({ points: [{ x: n, y: n }] }))}
      />,
    );

    expect(screen.getByText(/at most 3 series/)).toBeTruthy();
  });
});
