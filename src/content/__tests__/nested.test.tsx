import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContentDemo } from "@/demo/content-demo";

import {
  blockRegistry,
  blockTypes,
  ContentRenderer,
  isBlockType,
  parseDocument,
  type ContentDocument,
} from "..";

// Children are `unknown` so invalid blocks can be written without assertions.
type RawBlock = { id: string; type: string; data: Record<string, unknown>; children?: unknown[] };

const isRawBlock = (value: unknown): value is RawBlock =>
  typeof value === "object" && value !== null && "type" in value && "data" in value;

const card = (id: string, title: string): RawBlock => ({
  id,
  type: "card",
  data: { title, description: `About ${title}` },
});

const accordion = (id: string, question: string, children: unknown[], data = {}): RawBlock => ({
  id,
  type: "accordion",
  data: { question, ...data },
  children,
});

const envelope = (blocks: unknown[]) => ({
  format: "learning-app/content",
  version: 1,
  id: "doc_1",
  title: "Nested",
  blocks,
});

function parsed(input: unknown): ContentDocument {
  const result = parseDocument(input);

  if (!result.ok) throw new Error(result.message);

  return result.document;
}

/** accordion › accordion › … › card, `levels` blocks deep. */
function chain(levels: number, prefix = "a"): RawBlock {
  return levels === 1
    ? card(`${prefix}${levels}`, "Deepest card")
    : accordion(`${prefix}${levels}`, `Level ${levels}`, [chain(levels - 1, prefix)]);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseDocument with nested blocks", () => {
  it("accepts a version 1 document without children, unchanged (backward compatibility)", () => {
    // The flat sample as committed before nesting existed.
    const flat = envelope([card("blk_1", "One"), card("blk_2", "Two"), card("blk_3", "Three")]);

    expect(parsed(flat)).toEqual(flat);
    expect(parsed(JSON.parse(JSON.stringify(parsed(flat))))).toEqual(flat);
  });

  it("accepts nested children and keeps their order", () => {
    const document = parsed(envelope([accordion("a", "Q", [card("b", "B"), accordion("c", "Q2", [card("d", "D")])])]));

    expect(document.blocks[0].children?.map((block) => block.id)).toEqual(["b", "c"]);
    expect(document.blocks[0].children?.[1].children?.[0].id).toBe("d");
  });

  it.each([
    [
      "a duplicate id across levels",
      envelope([card("x", "Top"), accordion("a", "Q", [card("x", "Nested")])]),
      /Block 2 › 1 repeats the id "x"/,
    ],
    [
      "children that are not a list",
      envelope([{ ...accordion("a", "Q", []), children: { 0: card("b", "B") } }]),
      /Block 1 has "children" that is not a list/,
    ],
    [
      "a child that is not a block",
      envelope([{ ...accordion("a", "Q", []), children: [1] }]),
      /Block 1 › 1 is not an object/,
    ],
    [
      "a nested child without a type",
      envelope([accordion("a", "Q", [accordion("b", "Q2", [{ id: "c", data: {} }])])]),
      /Block 1 › 1 › 1 needs a "type"/,
    ],
  ])("rejects %s with its path", (_, input, message) => {
    const result = parseDocument(input);

    expect(result.ok).toBe(false);

    if (!result.ok) expect(result.message).toMatch(message);
  });

  it("does not reject blocks nested deeper than the display limit", () => {
    expect(parseDocument(envelope([chain(7)])).ok).toBe(true);
  });

  it("keeps unknown containers, their children and unknown fields through a round trip", () => {
    const input = envelope([
      { id: "t", type: "tabs", data: { label: "Tabs" }, layout: "wide", children: [card("t1", "Inside unknown")] },
      accordion("a", "Q", [card("b", "B")], { extra: [1] }),
      chain(6, "deep"),
    ]);

    const first = parsed(input);

    expect(first).toEqual(input);
    expect(parsed(JSON.parse(JSON.stringify(first)))).toEqual(first);
  });
});

describe("registry", () => {
  it("lists accordion as a container of registered types only", () => {
    expect(isBlockType("accordion")).toBe(true);
    expect(blockRegistry.accordion.container?.childTypes).toEqual(["card", "accordion"]);
    expect(blockRegistry.card.container).toBeUndefined();

    for (const type of blockTypes) {
      for (const child of blockRegistry[type].container?.childTypes ?? []) {
        expect(blockTypes).toContain(child);
      }
    }
  });
});

describe("ContentRenderer with nested blocks", () => {
  it("renders an accordion whose cards appear, one heading level down, when opened", async () => {
    const user = userEvent.setup();

    render(<ContentRenderer document={parsed(envelope([accordion("a", "Why streams?", [card("b", "Inside")])]))} />);

    const question = screen.getByRole("heading", { level: 3, name: /Why streams\?/ });

    expect(screen.queryByText("Inside")).toBeNull();

    await user.click(within(question).getByRole("button"));

    expect(screen.getByRole("heading", { level: 4, name: "Inside" })).toBeTruthy();
  });

  it("nests accordions, stepping heading levels down at each level", () => {
    render(
      <ContentRenderer
        document={parsed(
          envelope([
            accordion("a", "Outer", [accordion("b", "Inner", [card("c", "Deep card")], { defaultOpen: true })], {
              defaultOpen: true,
            }),
          ]),
        )}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: /Outer/ })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 4, name: /Inner/ })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Deep card" })).toBeTruthy();
  });

  it("uses the accordion's options", () => {
    render(
      <ContentRenderer
        document={parsed(
          envelope([
            accordion("a", "Need a hint?", [card("b", "Hint")], {
              number: 2,
              showLabel: "Show hint",
              showAnswerLabel: false,
              defaultOpen: true,
            }),
          ]),
        )}
      />,
    );

    expect(screen.getByText("2.")).toBeTruthy();
    expect(screen.getAllByText("Show hint").length).toBeGreaterThan(0);
    expect(screen.queryByText("Answer")).toBeNull();
    expect(screen.getByText("Hint")).toBeTruthy();
  });

  it.each([
    ["an empty question", accordion("a", " ", [card("b", "B")]), /Add a question/],
    ["no contents", accordion("a", "Q", []), /Add content/],
    ["invalid options", accordion("a", "Q", [card("b", "B")], { number: 0 }), /whole number from 1/],
    ["a card with children", { ...card("a", "Card"), children: [card("b", "B")] }, /StudyCard cannot contain other blocks/],
    ["a block nested more than 4 levels deep", chain(5), /nested more than 4 levels deep/],
  ])("shows a notice for %s", (_, block, message) => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ContentRenderer
        document={parsed(envelope([card("before", "Before"), openAll(block), card("after", "After")]))}
      />,
    );

    expect(screen.getAllByRole("note").some((note) => message.test(note.textContent ?? ""))).toBe(true);
    expect(screen.getByRole("heading", { name: "Before" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "After" })).toBeTruthy();
  });

  it("shows a notice for an unsupported child while its siblings render", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ContentRenderer
        document={parsed(
          envelope([
            accordion("a", "Q", [{ id: "q", type: "quiz", data: {} }, card("b", "Sibling")], { defaultOpen: true }),
          ]),
        )}
      />,
    );

    expect(screen.getByRole("note").textContent).toMatch(/"quiz" block/);
    expect(screen.getByRole("heading", { name: "Sibling" })).toBeTruthy();
  });

  it("contains a nested block that throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(blockRegistry.card, "render").mockImplementation((data) => {
      if (data.title === "Broken") throw new Error("render failed");

      return <p>{data.title}</p>;
    });

    render(
      <ContentRenderer
        document={parsed(envelope([accordion("a", "Q", [card("b", "Broken"), card("c", "Fine")], { defaultOpen: true })]))}
      />,
    );

    expect(screen.getByRole("note").textContent).toMatch(/StudyCard content could not be shown/);
    expect(screen.getByText("Fine")).toBeTruthy();
  });
});

describe("ContentDemo", () => {
  it("renders the nested sample without notices, closed and opened", async () => {
    const user = userEvent.setup();

    render(<ContentDemo />);

    expect(screen.queryAllByRole("note")).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: /Why do programs use streams/ }));
    await user.click(screen.getByRole("button", { name: /Need a hint about stderr/ }));

    expect(screen.getByRole("heading", { level: 4, name: "Device independence" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 5, name: "Why a separate error stream?" })).toBeTruthy();
    expect(screen.queryAllByRole("note")).toHaveLength(0);
  });
});

/** Opens every accordion in a raw block tree, so nested notices render. */
function openAll(block: RawBlock): RawBlock {
  return block.type === "accordion"
    ? {
        ...block,
        data: { ...block.data, defaultOpen: true },
        children: block.children?.map((child) => (isRawBlock(child) ? openAll(child) : child)),
      }
    : block;
}
