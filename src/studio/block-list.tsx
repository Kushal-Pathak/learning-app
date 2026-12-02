import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import {
  blockRegistry,
  isBlockType,
  type BlockType,
  type ContentBlock,
  type JsonObject,
} from "@/content";

import { blockEditors } from "./block-editors";
import { ConfirmDialog } from "./confirm-dialog";
import { createId } from "./create-id";
import type { DocumentAction } from "./document-reducer";

export type BlockListProps = {
  blocks: readonly ContentBlock[];
  dispatch: Dispatch<DocumentAction>;
};

/**
 * Where keyboard focus goes after an add, move or remove: an element in a
 * block's row, or (blockId null) the add buttons. `token` makes a repeated
 * request for the same element run again.
 */
type FocusRequest = { blockId: string | null; selector: string; token: number };

const ANY_BUTTON = "button:not(:disabled)";

const addableTypes = Object.keys(blockEditors).filter(isBlockType);

function findFocusTarget(
  list: HTMLOListElement | null,
  addArea: HTMLDivElement | null,
  request: FocusRequest,
): HTMLElement | null {
  if (request.blockId === null) {
    return addArea?.querySelector<HTMLElement>(ANY_BUTTON) ?? null;
  }

  const row = Array.from(list?.children ?? []).find(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset.blockId === request.blockId,
  );

  return (
    row?.querySelector<HTMLElement>(request.selector) ??
    row?.querySelector<HTMLElement>(ANY_BUTTON) ??
    null
  );
}

function createBlock<Type extends BlockType>(
  type: Type,
  existingIds: readonly string[],
): ContentBlock {
  return { id: createId("blk", existingIds), type, data: blockEditors[type].create() };
}

function blockLabel(block: ContentBlock): string {
  return isBlockType(block.type) ? blockEditors[block.type].label : "Unsupported block";
}

/** Whether removing the block would lose anything worth asking about. */
function hasContent(block: ContentBlock): boolean {
  if (!isBlockType(block.type)) return true;

  return Object.values(block.data).some((value) =>
    typeof value === "string" ? value.trim() !== "" : value !== null,
  );
}

/** Ordered list of blocks with move, remove and add controls. */
export function BlockList({ blocks, dispatch }: BlockListProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef(0);
  const [announcement, setAnnouncement] = useState("");
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const [pendingRemove, setPendingRemove] = useState<ContentBlock | null>(null);
  // Set when the remove dialog is confirmed, so it can focus the neighbour.
  const removalFocus = useRef<FocusRequest | null>(null);

  // Runs after the commit that added, moved or removed the row, so the
  // lookup sees the new DOM order.
  useEffect(() => {
    if (focusRequest === null) return;

    findFocusTarget(listRef.current, addRef.current, focusRequest)?.focus();
  }, [focusRequest]);

  const requestFocus = (blockId: string | null, selector = ANY_BUTTON): FocusRequest => {
    tokenRef.current += 1;

    const request = { blockId, selector, token: tokenRef.current };

    setFocusRequest(request);

    return request;
  };

  const add = (type: BlockType) => {
    const block = createBlock(type, blocks.map((entry) => entry.id));

    dispatch({ type: "add", block });
    setAnnouncement(`${blockEditors[type].label} added at position ${blocks.length + 1}.`);
    requestFocus(block.id, "input, textarea");
  };

  const move = (block: ContentBlock, index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;

    if (target < 0 || target >= blocks.length) return;

    dispatch({ type: "move", id: block.id, direction });
    setAnnouncement(
      `${blockLabel(block)} moved to position ${target + 1} of ${blocks.length}.`,
    );
    requestFocus(block.id, `button[data-direction="${direction}"]:not(:disabled)`);
  };

  const remove = (block: ContentBlock): FocusRequest => {
    const index = blocks.findIndex((entry) => entry.id === block.id);
    // The next block takes the removed one's place; else the previous one.
    const neighbour =
      index + 1 < blocks.length ? blocks[index + 1] : index > 0 ? blocks[index - 1] : undefined;

    dispatch({ type: "remove", id: block.id });
    setAnnouncement(`${blockLabel(block)} ${index + 1} removed.`);

    return requestFocus(neighbour?.id ?? null);
  };

  return (
    <div className="studio-block-list">
      {blocks.length === 0 ? (
        <p className="studio-empty">No cards yet. Add a card to start writing.</p>
      ) : (
        <ol ref={listRef} role="list" className="studio-blocks">
          {blocks.map((block, index) => (
            <BlockRow
              key={block.id}
              block={block}
              position={index + 1}
              total={blocks.length}
              onMove={(direction) => move(block, index, direction)}
              onRemove={() => {
                if (hasContent(block)) {
                  removalFocus.current = null;
                  setPendingRemove(block);
                } else {
                  remove(block);
                }
              }}
              onChange={(data) => dispatch({ type: "update", id: block.id, data })}
            />
          ))}
        </ol>
      )}

      <div ref={addRef} className="studio-add">
        {addableTypes.map((type) => (
          <button
            key={type}
            type="button"
            className="studio-button"
            onClick={() => add(type)}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add {blockEditors[type].label.toLowerCase()}
          </button>
        ))}
      </div>

      <div className="sr-only" role="status">
        {announcement}
      </div>

      <ConfirmDialog
        open={pendingRemove !== null}
        title={`Remove this ${pendingRemove ? blockLabel(pendingRemove).toLowerCase() : "block"}?`}
        description={<p>Its content will be deleted from the draft.</p>}
        confirmLabel="Remove"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (pendingRemove) removalFocus.current = remove(pendingRemove);

          setPendingRemove(null);
        }}
        // After removing, focus the neighbouring block (the row that held
        // focus is gone); after cancelling, return to the Remove button.
        finalFocus={() =>
          removalFocus.current
            ? (findFocusTarget(listRef.current, addRef.current, removalFocus.current) ?? true)
            : true
        }
      />
    </div>
  );
}

type BlockRowProps = {
  block: ContentBlock;
  position: number;
  total: number;
  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
  onChange: (data: JsonObject) => void;
};

function BlockRow({ block, position, total, onMove, onRemove, onChange }: BlockRowProps) {
  const idPrefix = useId();
  const label = blockLabel(block);
  const name = `${label.toLowerCase()} ${position}`;

  return (
    <li data-block-id={block.id} className="studio-block">
      <div className="studio-block-header">
        <h3 className="studio-block-title">
          {label} {position}
          <span className="studio-block-total"> of {total}</span>
        </h3>

        <div className="studio-block-actions">
          <button
            type="button"
            className="studio-icon-button"
            data-direction="up"
            aria-label={`Move ${name} up`}
            disabled={position === 1}
            onClick={() => onMove("up")}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="studio-icon-button"
            data-direction="down"
            aria-label={`Move ${name} down`}
            disabled={position === total}
            onClick={() => onMove("down")}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="studio-icon-button"
            aria-label={`Remove ${name}`}
            onClick={onRemove}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isBlockType(block.type) ? (
        renderEditor(block.type, block, idPrefix, onChange)
      ) : (
        <p className="studio-notice">
          This studio cannot edit or preview blocks of type “{block.type}”. The
          block is kept unchanged and included when you export. You can move or
          remove it.
        </p>
      )}
    </li>
  );
}

// Generic over the block type so the registry's parsed data and the matching
// form stay paired without a type assertion.
function renderEditor<Type extends BlockType>(
  type: Type,
  block: ContentBlock,
  idPrefix: string,
  onChange: (data: JsonObject) => void,
): ReactNode {
  const result = blockRegistry[type].parse(block.data);

  if (!result.ok) {
    return (
      <p className="studio-notice">
        This block’s data cannot be edited here: {result.message} It is kept
        unchanged and included when you export.
      </p>
    );
  }

  const { Form } = blockEditors[type];

  return <Form data={result.data} onChange={onChange} idPrefix={idPrefix} />;
}
