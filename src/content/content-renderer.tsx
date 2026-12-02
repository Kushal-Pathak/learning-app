import type { ReactNode } from "react";

import { ErrorBoundary } from "@/components/layout";
import { AuthoringError } from "@/components/learning";
import { cn } from "@/lib/utils";

import {
  blockRegistry,
  checkPlacement,
  isBlockType,
  type BlockType,
} from "./registry";
import {
  childBlocks,
  type BlockRenderContext,
  type ContentBlock,
  type ContentDocument,
  type HeadingLevel,
} from "./types";

export type ContentRendererProps = {
  document: ContentDocument;
  /** Heading level of top-level block titles; depends on where the content sits. */
  headingLevel?: HeadingLevel;
  className?: string;
};

// Each nesting level steps the headings down, stopping at h6.
const NEXT_HEADING_LEVEL = { 2: 3, 3: 4, 4: 5, 5: 6, 6: 6 } as const;

// Generic over the block type so the parsed data and the render function of
// the same registry entry stay paired without a type assertion.
function renderKnownBlock<Type extends BlockType>(
  type: Type,
  block: ContentBlock,
  context: BlockRenderContext,
): ReactNode {
  const definition = blockRegistry[type];
  const result = definition.parse(block.data);

  return result.ok ? (
    definition.render(result.data, context)
  ) : (
    <AuthoringError component={definition.component} message={result.message} />
  );
}

type BlockTreeProps = {
  blocks: readonly ContentBlock[];
  /** Level of these blocks; the top level is 1. */
  depth: number;
  headingLevel: HeadingLevel;
  /** Type of the container holding these blocks, or null at the top level. */
  parent: BlockType | null;
};

// A component, so that parsing and rendering a block happen inside its
// error boundary rather than while its parent renders.
function BlockContent({
  block,
  depth,
  headingLevel,
  parent,
}: Omit<BlockTreeProps, "blocks"> & { block: ContentBlock }) {
  const placement = checkPlacement(block, depth, parent);

  if (!placement.ok) {
    return <AuthoringError component={placement.component} message={placement.message} />;
  }

  const children = childBlocks(block);

  return renderKnownBlock(placement.type, block, {
    headingLevel,
    childCount: children.length,
    // An element, not a call: each child renders inside its own boundary.
    children: (
      <BlockTree
        blocks={children}
        depth={depth + 1}
        headingLevel={NEXT_HEADING_LEVEL[headingLevel]}
        parent={placement.type}
      />
    ),
  });
}

/** One list of blocks, at any level. Containers render their children with it. */
function BlockTree({ blocks, depth, headingLevel, parent }: BlockTreeProps) {
  return blocks.map((block) => (
    <div key={block.id} className="min-w-0" data-block-id={block.id}>
      {/* A block that throws affects only itself. The block object changes
          on every edit, so the studio preview retries. */}
      <ErrorBoundary
        resetKey={block}
        fallback={
          <AuthoringError
            component={
              isBlockType(block.type)
                ? blockRegistry[block.type].component
                : `"${block.type}" block`
            }
            message="Something went wrong while showing this block."
          />
        }
      >
        <BlockContent block={block} depth={depth} headingLevel={headingLevel} parent={parent} />
      </ErrorBoundary>
    </div>
  ));
}

/**
 * Renders a validated content document with the study components. Used by
 * both student pages and the studio preview. Containers (such as accordions)
 * render their children recursively. A block that this app cannot show where
 * it is (unsupported type, invalid data, not allowed in its container, nested
 * too deeply) shows the local authoring notice; the other blocks still render.
 */
export function ContentRenderer({
  document,
  headingLevel = 3,
  className,
}: ContentRendererProps) {
  if (document.blocks.length === 0) return null;

  return (
    <div className={cn("min-w-0 space-y-6", className)}>
      <BlockTree blocks={document.blocks} depth={1} headingLevel={headingLevel} parent={null} />
    </div>
  );
}
