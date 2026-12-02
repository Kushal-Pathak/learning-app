import type { ReactNode } from "react";

import { ErrorBoundary } from "@/components/layout";
import { AuthoringError } from "@/components/learning";
import { cn } from "@/lib/utils";

import { blockRegistry, isBlockType, type BlockType } from "./registry";
import type {
  BlockRenderContext,
  ContentBlock,
  ContentDocument,
  HeadingLevel,
} from "./types";

export type ContentRendererProps = {
  document: ContentDocument;
  /** Heading level of each block's title; depends on where the content sits. */
  headingLevel?: HeadingLevel;
  className?: string;
};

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

// A component, so that parsing and rendering a block happen inside its
// error boundary rather than while ContentRenderer itself renders.
function BlockContent({
  block,
  context,
}: {
  block: ContentBlock;
  context: BlockRenderContext;
}) {
  return isBlockType(block.type) ? (
    renderKnownBlock(block.type, block, context)
  ) : (
    <AuthoringError
      component={`"${block.type}" block`}
      message="This app does not support this block type yet."
    />
  );
}

/**
 * Renders a validated content document with the study components. Used by
 * both student pages and the studio preview. A block that this app does not
 * support, or whose data is invalid, shows the local authoring notice; the
 * other blocks still render.
 */
export function ContentRenderer({
  document,
  headingLevel = 3,
  className,
}: ContentRendererProps) {
  if (document.blocks.length === 0) return null;

  const context = { headingLevel };

  return (
    <div className={cn("min-w-0 space-y-6", className)}>
      {document.blocks.map((block) => (
        <div key={block.id} className="min-w-0" data-block-id={block.id}>
          {/* A block that throws affects only itself. The block object
              changes on every edit, so the studio preview retries. */}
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
            <BlockContent block={block} context={context} />
          </ErrorBoundary>
        </div>
      ))}
    </div>
  );
}
