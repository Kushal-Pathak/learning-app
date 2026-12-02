import {
  useEffect,
  useId,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";

import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";

import {
  allowedChildTypes,
  blockRegistry,
  checkPlacement,
  childBlocks,
  isBlockType,
  isContainer,
  MAX_BLOCK_DEPTH,
  type BlockType,
  type ContentBlock,
} from "@/content";

import { blockEditors, blockLabel, describeCounts } from "./block-editors";
import { ancestorIds, collectIds, locate, type DataPatch } from "./block-tree";
import { ConfirmDialog } from "./confirm-dialog";
import { createId } from "./create-id";
import type { DocumentAction } from "./document-reducer";

// ========================================
// Focus targets
// ========================================

/**
 * Where keyboard focus goes after an add, move, remove or unwrap: a control in
 * one part of a block's own row (never inside its children), or the add
 * buttons of a list. `token` makes a repeated request run again.
 */
type FocusTarget =
  /** `selectors` are tried in order, then any enabled header button. */
  | { kind: "row"; blockId: string; part: "header" | "body"; selectors: readonly string[] }
  | { kind: "add"; parentId: string | null };

type FocusRequest = FocusTarget & { token: number };

const ANY_BUTTON = "button:not(:disabled)";
const MOVE_BUTTON = "button[data-direction]:not(:disabled)";
const FIELDS = "input, textarea";
const moveButton = (direction: "up" | "down") => `button[data-direction="${direction}"]:not(:disabled)`;

// Imported ids can contain any characters, so rows are matched by comparing
// dataset values rather than by building CSS selectors from them.
function findFocusTarget(root: HTMLElement | null, target: FocusTarget): HTMLElement | null {
  if (root === null) return null;

  if (target.kind === "add") {
    const area = Array.from(root.querySelectorAll<HTMLElement>("[data-add-for]")).find(
      (element) => element.dataset.addFor === (target.parentId ?? ""),
    );

    return area?.querySelector<HTMLElement>(ANY_BUTTON) ?? null;
  }

  const row = Array.from(root.querySelectorAll<HTMLElement>("li[data-block-id]")).find(
    (element) => element.dataset.blockId === target.blockId,
  );

  const part = (name: string) =>
    Array.from(row?.children ?? []).find(
      (child): child is HTMLElement => child instanceof HTMLElement && child.dataset.part === name,
    );

  for (const selector of target.selectors) {
    const match = part(target.part)?.querySelector<HTMLElement>(selector);

    if (match) return match;
  }

  return part("header")?.querySelector<HTMLElement>(ANY_BUTTON) ?? null;
}

// ========================================
// Helpers
// ========================================

function createBlock(type: BlockType, existingIds: readonly string[]): ContentBlock {
  const block: ContentBlock = {
    id: createId("blk", existingIds),
    type,
    data: blockEditors[type].create(),
  };

  return isContainer(type) ? { ...block, children: [] } : block;
}

/**
 * Whether removing the block would lose anything worth asking about: text,
 * other content, or blocks inside it. Booleans and numbers alone do not count.
 */
function hasContent(block: ContentBlock): boolean {
  if (childBlocks(block).length > 0 || !isBlockType(block.type)) return true;

  return Object.values(block.data).some((value) =>
    typeof value === "string" ? value.trim() !== "" : typeof value === "object" && value !== null,
  );
}

/** Short text identifying a collapsed block: its question or title. */
function blockSummary(block: ContentBlock): string {
  const text = block.data.question ?? block.data.title;

  return typeof text === "string" && text.trim() !== "" ? `“${text.trim()}”` : "Untitled";
}

const ROW_HEADINGS = ["h3", "h4", "h5", "h6"] as const;

// ========================================
// Root: owns focus, announcements, the remove dialog and collapsed rows
// ========================================

export type BlockTreeEditorProps = {
  blocks: readonly ContentBlock[];
  dispatch: Dispatch<DocumentAction>;
};

/** What each list and row can ask the root to do. */
type EditorActions = {
  add: (type: BlockType, parentId: string | null, where: string) => void;
  move: (block: ContentBlock, direction: "up" | "down", name: string) => void;
  remove: (block: ContentBlock, name: string) => void;
  change: (id: string, data: DataPatch) => void;
  isCollapsed: (id: string) => boolean;
  toggle: (id: string) => void;
};

/** The editable tree of blocks: nested lists with move, remove and add controls. */
export function BlockTreeEditor({ blocks, dispatch }: BlockTreeEditorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef(0);
  const [announcement, setAnnouncement] = useState("");
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const [pendingRemove, setPendingRemove] = useState<{ block: ContentBlock; name: string } | null>(
    null,
  );
  // Set when the dialog removes or unwraps, so it can focus the right place.
  const dialogFocus = useRef<FocusTarget | null>(null);

  // Runs after the commit that changed the tree, so the lookup sees the new DOM.
  useEffect(() => {
    if (focusRequest !== null) findFocusTarget(rootRef.current, focusRequest)?.focus();
  }, [focusRequest]);

  const requestFocus = (target: FocusTarget): FocusTarget => {
    tokenRef.current += 1;
    setFocusRequest({ ...target, token: tokenRef.current });

    return target;
  };

  /** Focus after a block leaves its list: the next block, else the previous, else the add buttons. */
  const neighbourOf = (block: ContentBlock): FocusTarget => {
    const location = locate(blocks, block.id);

    if (location === undefined) return { kind: "add", parentId: null };

    const { siblings, index, parent } = location;
    const neighbour =
      index + 1 < siblings.length ? siblings[index + 1] : index > 0 ? siblings[index - 1] : undefined;

    return neighbour
      ? { kind: "row", blockId: neighbour.id, part: "header", selectors: [MOVE_BUTTON] }
      : { kind: "add", parentId: parent?.id ?? null };
  };

  const removeNow = (block: ContentBlock, name: string): FocusTarget => {
    const target = neighbourOf(block);

    dispatch({ type: "remove", id: block.id });
    setAnnouncement(`${capitalise(name)} removed.`);

    return requestFocus(target);
  };

  const unwrapNow = (block: ContentBlock, name: string): FocusTarget => {
    const first = childBlocks(block).at(0);
    const target: FocusTarget = first
      ? { kind: "row", blockId: first.id, part: "header", selectors: [MOVE_BUTTON] }
      : neighbourOf(block);

    dispatch({ type: "unwrap", id: block.id });
    setAnnouncement(`${capitalise(name)} removed. Its contents were kept in its place.`);

    return requestFocus(target);
  };

  const actions: EditorActions = {
    add(type, parentId, where) {
      const block = createBlock(type, collectIds(blocks));
      const label = blockEditors[type].label;

      dispatch({ type: "add", parentId, block });
      setAnnouncement(`${label} added${where}.`);

      // The add buttons are only shown in expanded containers, but make sure
      // every container around the new block is open before focusing it.
      if (parentId !== null) {
        const around = new Set([...ancestorIds(blocks, parentId), parentId]);

        setCollapsed((previous) => new Set([...previous].filter((id) => !around.has(id))));
      }

      requestFocus({ kind: "row", blockId: block.id, part: "body", selectors: [FIELDS] });
    },

    move(block, direction, name) {
      const location = locate(blocks, block.id);

      if (location === undefined) return;

      const target = direction === "up" ? location.index - 1 : location.index + 1;

      if (target < 0 || target >= location.siblings.length) return;

      dispatch({ type: "move", id: block.id, direction });
      setAnnouncement(
        `${capitalise(name.replace(/ [\d.]+$/, ""))} moved to position ${target + 1} of ${location.siblings.length}.`,
      );
      requestFocus({
        kind: "row",
        blockId: block.id,
        part: "header",
        // Keep moving in the same direction; at the end of the list, the
        // other direction, so the block can be moved straight back.
        selectors: [moveButton(direction), moveButton(direction === "up" ? "down" : "up")],
      });
    },

    remove(block, name) {
      if (hasContent(block)) {
        dialogFocus.current = null;
        setPendingRemove({ block, name });
      } else {
        removeNow(block, name);
      }
    },

    change: (id, data) => dispatch({ type: "update", id, data }),

    isCollapsed: (id) => collapsed.has(id),

    toggle(id) {
      setCollapsed((previous) => {
        const next = new Set(previous);

        if (!next.delete(id)) next.add(id);

        return next;
      });
    },
  };

  const pending = pendingRemove?.block;
  const nested = pending ? childBlocks(pending) : [];
  const nestedCount = collectIds(nested).length;
  // Lifting children out is offered only for known containers: an unknown
  // block's children might not be allowed where it sits.
  const canKeepContents =
    pending !== undefined && nested.length > 0 && isBlockType(pending.type) && isContainer(pending.type);

  return (
    <div ref={rootRef} className="studio-tree">
      <BlockList
        blocks={blocks}
        parentId={null}
        parentType={null}
        depth={1}
        numberPrefix=""
        containerName={null}
        actions={actions}
      />

      <div className="sr-only" role="status">
        {announcement}
      </div>

      <ConfirmDialog
        open={pendingRemove !== null}
        title={`Remove ${pendingRemove?.name ?? "block"}?`}
        description={
          nested.length > 0 ? (
            <>
              <p>It contains {describeCounts(nested)}.</p>
              {canKeepContents && (
                <p>Keep its contents to remove only the {blockLabel(pending.type).toLowerCase()} and move what is inside it up one level.</p>
              )}
            </>
          ) : (
            <p>Its content will be deleted from the draft.</p>
          )
        }
        confirmLabel={nested.length > 0 ? `Remove all ${nestedCount + 1} blocks` : "Remove"}
        alternateAction={
          canKeepContents
            ? {
                label: "Keep its contents",
                onClick: () => {
                  dialogFocus.current = unwrapNow(pending, pendingRemove?.name ?? "");
                  setPendingRemove(null);
                },
              }
            : undefined
        }
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (pendingRemove) dialogFocus.current = removeNow(pendingRemove.block, pendingRemove.name);

          setPendingRemove(null);
        }}
        // The row that opened the dialog may be gone; focus where the action
        // left things. After cancelling, return to the Remove button.
        finalFocus={() =>
          dialogFocus.current ? (findFocusTarget(rootRef.current, dialogFocus.current) ?? true) : true
        }
      />
    </div>
  );
}

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// ========================================
// One list (any level)
// ========================================

type BlockListProps = {
  blocks: readonly ContentBlock[];
  parentId: string | null;
  parentType: BlockType | null;
  /** Level of these blocks; the top level is 1. */
  depth: number;
  /** Outline number of the container, with a trailing dot ("2."). */
  numberPrefix: string;
  /** Name of the container ("accordion 2"), or null at the top level. */
  containerName: string | null;
  actions: EditorActions;
};

function BlockList({
  blocks,
  parentId,
  parentType,
  depth,
  numberPrefix,
  containerName,
  actions,
}: BlockListProps) {
  // A container is offered only where it could still hold something.
  const addable = allowedChildTypes(parentType).filter((type) =>
    isContainer(type) ? depth < MAX_BLOCK_DEPTH : depth <= MAX_BLOCK_DEPTH,
  );

  return (
    <div className="studio-block-list">
      {blocks.length === 0 ? (
        <p className={containerName === null ? "studio-empty" : "studio-empty studio-empty-nested"}>
          {containerName === null
            ? "No content yet. Add a card or an accordion to start."
            : `Nothing inside yet. The ${blockLabel(parentType ?? "").toLowerCase()} is not shown to learners until it has content.`}
        </p>
      ) : (
        <ol role="list" className="studio-blocks">
          {blocks.map((block, index) => (
            <BlockRow
              key={block.id}
              block={block}
              number={`${numberPrefix}${index + 1}`}
              position={index + 1}
              total={blocks.length}
              depth={depth}
              parentType={parentType}
              actions={actions}
            />
          ))}
        </ol>
      )}

      <div className="studio-add" data-add-for={parentId ?? ""}>
        {addable.map((type) => {
          const label = blockEditors[type].label.toLowerCase();
          const where = containerName === null ? "" : ` inside ${containerName}`;

          return (
            <button
              key={type}
              type="button"
              className="studio-button"
              aria-label={containerName === null ? undefined : `Add ${label}${where}`}
              onClick={() =>
                actions.add(type, parentId, `${where} at position ${blocks.length + 1}`)
              }
            >
              <Plus className="size-4" aria-hidden="true" />
              Add {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ========================================
// One row
// ========================================

type BlockRowProps = {
  block: ContentBlock;
  /** Outline number, for example "2.1". */
  number: string;
  position: number;
  total: number;
  depth: number;
  parentType: BlockType | null;
  actions: EditorActions;
};

function BlockRow({ block, number, position, total, depth, parentType, actions }: BlockRowProps) {
  const idPrefix = useId();
  const placement = checkPlacement(block, depth, parentType);
  const label = blockLabel(block.type);
  const name = `${label.toLowerCase()} ${number}`;
  const Heading = ROW_HEADINGS[Math.min(depth, ROW_HEADINGS.length) - 1];
  const container = placement.ok && isContainer(placement.type);
  const collapsed = container && actions.isCollapsed(block.id);
  const children = childBlocks(block);
  const contentsId = `${idPrefix}-contents`;

  return (
    <li data-block-id={block.id} data-depth={depth} className="studio-block">
      <div className="studio-block-header" data-part="header">
        <Heading className="studio-block-title">
          {label} {number}
          <span className="studio-block-total"> of {total}</span>
        </Heading>

        <div className="studio-block-actions">
          {container && (
            <button
              type="button"
              className="studio-icon-button"
              aria-expanded={!collapsed}
              aria-controls={collapsed ? undefined : contentsId}
              aria-label={`${collapsed ? "Expand" : "Collapse"} ${name}`}
              onClick={() => actions.toggle(block.id)}
            >
              {collapsed ? (
                <ChevronRight className="size-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-4" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            className="studio-icon-button"
            data-direction="up"
            aria-label={`Move ${name} up`}
            disabled={position === 1}
            onClick={() => actions.move(block, "up", name)}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="studio-icon-button"
            data-direction="down"
            aria-label={`Move ${name} down`}
            disabled={position === total}
            onClick={() => actions.move(block, "down", name)}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="studio-icon-button"
            aria-label={`Remove ${name}`}
            onClick={() => actions.remove(block, name)}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {collapsed ? (
        <p className="studio-collapsed-summary" data-part="body">
          {blockSummary(block)} · {describeCounts(children)} inside
        </p>
      ) : (
        <>
          <div className="studio-block-body" data-part="body">
            {placement.ok ? (
              renderEditor(placement.type, block, idPrefix, (data) => actions.change(block.id, data))
            ) : (
              <p className="studio-notice">
                This block can’t be edited here: {placement.message} It is kept
                unchanged and included when you export. You can move or remove it.
              </p>
            )}
          </div>

          {container && placement.ok && (
            <section
              id={contentsId}
              className="studio-children"
              aria-labelledby={`${contentsId}-label`}
              data-part="children"
            >
              {/* Visible, so the nested blocks are not mistaken for part of
                  the form above them. */}
              <p id={`${contentsId}-label`} className="studio-children-label">
                Inside {name}
              </p>

              <BlockList
                blocks={children}
                parentId={block.id}
                parentType={placement.type}
                depth={depth + 1}
                numberPrefix={`${number}.`}
                containerName={name}
                actions={actions}
              />
            </section>
          )}
        </>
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
  onChange: (data: DataPatch) => void,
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
