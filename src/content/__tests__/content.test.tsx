import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContentDemo } from "@/demo/content-demo";
import sample from "@/demo/content-sample.json";

import {
  blockRegistry,
  ContentRenderer,
  isBlockType,
  parseDocument,
  type ContentDocument,
} from "..";

const card = (id: string, title: string, description = "Body") => ({
  id,
  type: "card",
  data: { title, description },
});

const envelope = (blocks: unknown[]) => ({
  format: "learning-app/content",
  version: 1,
  id: "doc_1",
  title: "Test",
  blocks,
});

function parsed(input: unknown): ContentDocument {
  const result = parseDocument(input);

  if (!result.ok) throw new Error(result.message);

  return result.document;
}

const deep = (depth: number): unknown =>
  depth === 0 ? "leaf" : { child: deep(depth - 1) };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseDocument", () => {
  it("accepts a valid document", () => {
    const document = parsed(envelope([card("a", "One"), card("b", "Two")]));

    expect(document.blocks.map((block) => block.id)).toEqual(["a", "b"]);
  });

  it("accepts the committed sample file", () => {
    expect(parseDocument(sample).ok).toBe(true);
  });

  const hostile: [string, unknown, RegExp][] = [
    ["null", null, /expected a JSON object/],
    ["a string", "hello", /expected a JSON object/],
    ["an array", [], /expected a JSON object/],
    ["a class instance", new Date(), /expected a JSON object/],
    ["a missing format", { ...envelope([]), format: undefined }, /"format" must be/],
    ["another format", { ...envelope([]), format: "other" }, /"format" must be/],
    ["a version as text", { ...envelope([]), version: "1" }, /whole number/],
    ["a fractional version", { ...envelope([]), version: 1.5 }, /whole number/],
    ["version 0", { ...envelope([]), version: 0 }, /whole number/],
    ["a newer version", { ...envelope([]), version: 2 }, /reads up to version 1/],
    ["a missing id", { ...envelope([]), id: "" }, /non-empty "id"/],
    ["a title that is not text", { ...envelope([]), title: 3 }, /"title" must be text/],
    ["missing blocks", { ...envelope([]), blocks: undefined }, /"blocks" must be a list/],
    ["blocks as an object", { ...envelope([]), blocks: {} }, /"blocks" must be a list/],
    ["a non-JSON value", { ...envelope([]), extra: () => 1 }, /not plain JSON/],
    ["an infinite number", { ...envelope([]), extra: Infinity }, /not plain JSON/],
    ["very deep nesting", { ...envelope([]), extra: deep(200) }, /nested too deeply/],
    ["a block that is not an object", envelope(["card"]), /Block 1 is not an object/],
    ["a block without an id", envelope([{ type: "card", data: {} }]), /Block 1 needs a non-empty "id"/],
    ["duplicate block ids", envelope([card("a", "One"), card("a", "Two")]), /Block 2 repeats the id "a"/],
    ["a block without a type", envelope([{ id: "a", data: {} }]), /Block 1 needs a "type"/],
    ["data that is not an object", envelope([{ id: "a", type: "card", data: [] }]), /Block 1 needs a "data" object/],
  ];

  it.each(hostile)("rejects %s with a message and never throws", (_, input, message) => {
    const result = parseDocument(input);

    expect(result.ok).toBe(false);

    if (!result.ok) expect(result.message).toMatch(message);
  });

  it("keeps unknown fields and unknown block types through a round trip", () => {
    const input = {
      ...envelope([
        { ...card("a", "One"), note: "kept", data: { title: "One", description: "", extra: [1, 2] } },
        { id: "q", type: "quiz", data: { question: "Why?" }, layout: { width: 2 } },
      ]),
      author: { name: "Someone" },
    };

    const first = parsed(input);
    const second = parsed(JSON.parse(JSON.stringify(first)));

    expect(second).toEqual(first);
    expect(second).toEqual(input);
  });
});

describe("isBlockType", () => {
  it("recognises registered types only", () => {
    expect(isBlockType("card")).toBe(true);
    expect(isBlockType("quiz")).toBe(false);
  });

  it("does not treat inherited object properties as block types", () => {
    for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
      expect(isBlockType(name)).toBe(false);
    }
  });
});

describe("ContentRenderer", () => {
  it("renders cards with StudyCard at the requested heading level", () => {
    render(
      <ContentRenderer
        document={parsed(envelope([card("a", "Streams", "Data flows")]))}
        headingLevel={2}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Streams" })).toBeTruthy();
    expect(screen.getByText("Data flows")).toBeTruthy();
  });

  it("defaults to level 3 headings and keeps the document order", () => {
    render(<ContentRenderer document={parsed(envelope([card("a", "First"), card("b", "Second")]))} />);

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(["First", "Second"]);
  });

  it("shows a notice for unsupported and invalid blocks while the rest render", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ContentRenderer
        document={parsed(
          envelope([
            card("a", "Before"),
            { id: "q", type: "quiz", data: {} },
            { id: "bad", type: "card", data: { title: 42, description: "" } },
            card("empty", "  "),
            card("b", "After"),
          ]),
        )}
      />,
    );

    const notes = screen.getAllByRole("note");

    expect(notes).toHaveLength(3);
    expect(within(notes[0]).getByText(/"quiz" block/)).toBeTruthy();
    expect(notes[1].textContent).toMatch(/card title must be text/);
    expect(notes[2].textContent).toMatch(/Add a title/);
    expect(screen.getByRole("heading", { name: "Before" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "After" })).toBeTruthy();
  });

  it("contains a block whose rendering throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(blockRegistry.card, "render").mockImplementation((data) => {
      if (data.title === "Broken") throw new Error("render failed");

      return <p>{data.title}</p>;
    });

    render(<ContentRenderer document={parsed(envelope([card("a", "Broken"), card("b", "Fine")]))} />);

    expect(screen.getByRole("note").textContent).toMatch(/StudyCard content could not be shown/);
    expect(screen.getByText("Fine")).toBeTruthy();
  });

  it("renders descriptions as text, never as markup", () => {
    render(
      <ContentRenderer
        document={parsed(envelope([card("a", "Safe", "<img src=x onerror=alert(1)>")]))}
      />,
    );

    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders nothing for an empty document", () => {
    const { container } = render(<ContentRenderer document={parsed(envelope([]))} />);

    expect(container.innerHTML).toBe("");
  });
});

describe("ContentDemo", () => {
  it("renders the bundled sample without authoring notices", () => {
    render(<ContentDemo />);

    expect(screen.queryAllByRole("note")).toHaveLength(0);
    expect(screen.getByRole("heading", { name: "What is a stream?" })).toBeTruthy();
  });
});
