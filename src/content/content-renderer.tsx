import type { ReactNode } from "react";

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
          {isBlockType(block.type) ? (
            renderKnownBlock(block.type, block, context)
          ) : (
            <AuthoringError
              component={`"${block.type}" block`}
              message="This app does not support this block type yet."
            />
          )}
        </div>
      ))}
    </div>
  );
}
