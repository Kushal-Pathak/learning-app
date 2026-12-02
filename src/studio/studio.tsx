import {
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  Download,
  FilePlus,
  History,
  Moon,
  PenLine,
  Sun,
  TriangleAlert,
  Upload,
} from "lucide-react";

import { PageHeader, useTheme } from "@/components/layout";
import { StudyTabs } from "@/components/learning";
import { ContentRenderer, type ContentDocument } from "@/content";

import { describeCounts } from "./block-editors";
import { BlockTreeEditor } from "./block-list";
import { ConfirmDialog } from "./confirm-dialog";
import {
  createEmptyDocument,
  documentReducer,
  isEmptyDocument,
} from "./document-reducer";
import {
  clearDraft,
  loadBackup,
  loadDraft,
  saveBackup,
  type LoadResult,
} from "./draft-storage";
import {
  downloadText,
  exportFileName,
  readImportFile,
  serializeDocument,
} from "./file-io";
import { useDraftAutosave, type DraftStatus } from "./use-draft-autosave";

// ========================================
// Layout helpers
// ========================================

// Editor and preview sit side by side from the lg breakpoint.
const WIDE = "(min-width: 1024px)";

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

function useIsWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches);
}

function describe(document: ContentDocument): string {
  const title = document.title.trim() || "Untitled document";

  return `“${title}” (${describeCounts(document.blocks)})`;
}

const formatTime = (time: number) =>
  new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// ========================================
// Studio
// ========================================

/** The authoring app: loads the saved draft, or offers recovery if it is unreadable. */
export function Studio() {
  const [theme, setTheme] = useTheme();
  const [boot, setBoot] = useState<LoadResult>(() => loadDraft());

  return (
    <div className="min-h-dvh bg-[var(--study-surface)] font-sans text-[color:var(--study-heading)]">
      <a
        href="#studio-main"
        className="sr-only z-[60] rounded-md bg-[var(--study-surface)] p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to the editor
      </a>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[var(--study-border)] bg-[var(--study-surface)] px-3 md:gap-4 md:px-6">
        <span className="flex min-w-0 items-center gap-2 text-base font-bold tracking-tight">
          <PenLine className="size-5 shrink-0 text-[color:var(--study-accent)]" aria-hidden="true" />
          Studio
        </span>

        <div className="ml-auto flex min-w-0 items-center gap-1">
          <a href="/" className="studio-header-link">
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            Course
          </a>

          <button
            type="button"
            className="studio-icon-button studio-icon-button-plain"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="size-5" aria-hidden="true" />
            ) : (
              <Moon className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main
        id="studio-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1280px] min-w-0 px-4 py-6 md:px-6 md:py-8 lg:px-8"
      >
        <PageHeader
          title="Content studio"
          description="Write study cards and accordions (which can hold cards and other accordions), preview them as learners will see them, and export them as JSON. Your draft is saved in this browser as you type."
        />

        {boot.status === "corrupt" ? (
          <DraftRecovery
            raw={boot.raw}
            message={boot.message}
            onDiscard={() => {
              clearDraft();
              setBoot({ status: "empty" });
            }}
          />
        ) : (
          <Editor boot={boot} />
        )}
      </main>
    </div>
  );
}

// ========================================
// Editor
// ========================================

type Startable = Exclude<LoadResult, { status: "corrupt" }>;

function startFrom(boot: Startable) {
  return boot.status === "ok"
    ? { document: boot.document, savedAt: boot.savedAt, failed: false }
    : { document: createEmptyDocument(), savedAt: null, failed: boot.status === "unavailable" };
}

/** A whole-document replacement waiting for the author's confirmation. */
type PendingReplace =
  | { kind: "new" }
  | { kind: "import"; document: ContentDocument; fileName: string }
  | { kind: "restore"; document: ContentDocument };

function Editor({ boot }: { boot: Startable }) {
  const [start] = useState(() => startFrom(boot));
  const [content, dispatch] = useReducer(documentReducer, start.document);
  const autosave = useDraftAutosave(
    content,
    { document: start.document, savedAt: start.savedAt },
    start.failed,
  );

  const [pending, setPending] = useState<PendingReplace | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [hasBackup, setHasBackup] = useState(() => loadBackup().status === "ok");
  const fileInput = useRef<HTMLInputElement>(null);
  const wide = useIsWide();

  const exportDocument = () =>
    downloadText(serializeDocument(content), exportFileName(content.title));

  /** Replaces the document, keeping the current one as the backup. */
  const replace = (next: ContentDocument) => {
    if (!isEmptyDocument(content) && saveBackup(content).ok) setHasBackup(true);

    dispatch({ type: "replace", document: next });
    setPending(null);
  };

  const requestReplace = (request: PendingReplace, next: ContentDocument) => {
    if (isEmptyDocument(content)) replace(next);
    else setPending(request);
  };

  const onFileChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    // Clear the input so choosing the same file again still fires a change.
    event.target.value = "";

    if (!file) return;

    const result = await readImportFile(file);

    if (!result.ok) {
      setImportError(`“${file.name}” was not opened. ${result.message}`);
      return;
    }

    setImportError(null);
    requestReplace({ kind: "import", document: result.document, fileName: file.name }, result.document);
  };

  const restorePrevious = () => {
    const backup = loadBackup();

    if (backup.status !== "ok") {
      setHasBackup(false);
      return;
    }

    requestReplace({ kind: "restore", document: backup.document }, backup.document);
  };

  const loadOtherTab = () => {
    const latest = loadDraft();

    if (latest.status !== "ok") {
      // Nothing readable to load (the other tab cleared it): keep this one.
      autosave.overwrite();
      return;
    }

    // Keep this tab's version too, so neither is lost.
    if (saveBackup(content).ok) setHasBackup(true);

    dispatch({ type: "replace", document: latest.document });
    autosave.adopt(latest.document, latest.savedAt);
  };

  const editPane = (
    <section aria-labelledby="studio-edit-title" className="min-w-0">
      <h2 id="studio-edit-title" className={wide ? "studio-pane-title" : "sr-only"}>
        Content
      </h2>

      <BlockTreeEditor blocks={content.blocks} dispatch={dispatch} />
    </section>
  );

  const previewPane = (
    <section aria-labelledby="studio-preview-title" className="min-w-0">
      <h2 id="studio-preview-title" className={wide ? "studio-pane-title" : "sr-only"}>
        Preview
      </h2>

      {content.blocks.length === 0 ? (
        <p className="studio-empty">Nothing to preview yet.</p>
      ) : (
        <ContentRenderer document={content} />
      )}
    </section>
  );

  return (
    <div className="min-w-0 space-y-6">
      <div className="studio-document">
        <div className="studio-field">
          <label htmlFor="studio-document-title" className="studio-label">
            Document title
          </label>

          <input
            id="studio-document-title"
            type="text"
            value={content.title}
            placeholder="For example, Introduction to streams"
            className="studio-input"
            onChange={(event) => dispatch({ type: "rename", title: event.target.value })}
          />
        </div>

        <SaveStatus status={autosave.status} />

        <div className="studio-toolbar">
          <button
            type="button"
            className="studio-button"
            onClick={() => requestReplace({ kind: "new" }, createEmptyDocument())}
          >
            <FilePlus className="size-4" aria-hidden="true" />
            New
          </button>

          <button type="button" className="studio-button" onClick={() => fileInput.current?.click()}>
            <Upload className="size-4" aria-hidden="true" />
            Import
          </button>

          <button type="button" className="studio-button" onClick={exportDocument}>
            <Download className="size-4" aria-hidden="true" />
            Export
          </button>

          {hasBackup && (
            <button type="button" className="studio-button" onClick={restorePrevious}>
              <History className="size-4" aria-hidden="true" />
              Restore previous
            </button>
          )}

          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => void onFileChosen(event)}
          />
        </div>
      </div>

      {autosave.status.kind === "conflict" && (
        <Banner
          title="This draft was changed in another tab."
          actions={
            <>
              <button type="button" className="studio-button" onClick={loadOtherTab}>
                Load the other tab’s version
              </button>
              <button type="button" className="studio-button" onClick={autosave.overwrite}>
                Keep this version
              </button>
            </>
          }
        >
          Autosave is paused here so neither version is overwritten. If you load
          the other version, this one is kept as the previous draft.
        </Banner>
      )}

      {importError !== null && (
        <Banner
          title="Import failed."
          tone="error"
          actions={
            <button type="button" className="studio-button" onClick={() => setImportError(null)}>
              Dismiss
            </button>
          }
        >
          {importError} Your draft has not changed.
        </Banner>
      )}

      {wide ? (
        <div className="studio-columns">
          {editPane}
          {previewPane}
        </div>
      ) : (
        <StudyTabs
          ariaLabel="Studio view"
          defaultValue="edit"
          tabs={[
            { id: "edit", label: "Edit", content: editPane },
            { id: "preview", label: "Preview", content: previewPane },
          ]}
        />
      )}

      <ConfirmDialog
        open={pending !== null}
        {...replaceDialogText(pending, content)}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending === null) return;

          replace(pending.kind === "new" ? createEmptyDocument() : pending.document);
        }}
        secondaryAction={{ label: "Download current draft", onClick: exportDocument }}
      />
    </div>
  );
}

function replaceDialogText(pending: PendingReplace | null, current: ContentDocument) {
  const keep =
    "The current draft is kept in this browser as the previous draft, which Restore previous brings back. To keep a copy elsewhere, download it first.";

  switch (pending?.kind) {
    case "import":
      return {
        title: "Replace the current draft?",
        confirmLabel: "Replace draft",
        description: (
          <>
            <p>
              {pending.fileName} contains {describe(pending.document)}. It will
              replace {describe(current)}.
            </p>
            <p>{keep}</p>
          </>
        ),
      };

    case "restore":
      return {
        title: "Restore the previous draft?",
        confirmLabel: "Restore",
        description: (
          <>
            <p>
              {describe(pending.document)} will replace {describe(current)}.
            </p>
            <p>The current draft becomes the previous one, so you can switch back.</p>
          </>
        ),
      };

    default:
      return {
        title: "Start a new document?",
        confirmLabel: "Start new",
        description: (
          <>
            <p>{describe(current)} will be replaced by an empty document.</p>
            <p>{keep}</p>
          </>
        ),
      };
  }
}

// ========================================
// Status, banners and recovery
// ========================================

function SaveStatus({ status }: { status: DraftStatus }) {
  switch (status.kind) {
    case "saved":
      return (
        <p className="studio-status">
          {status.savedAt === null
            ? "Changes are saved in this browser as you type."
            : `Saved in this browser at ${formatTime(status.savedAt)}.`}
        </p>
      );

    case "pending":
      return <p className="studio-status">Saving…</p>;

    case "failed":
      return (
        <p className="studio-status" data-state="error" role="status">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          Not saved in this browser. Export the document to keep your work.
        </p>
      );

    case "conflict":
      return (
        <p className="studio-status" data-state="error">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          Not saved: the draft changed in another tab.
        </p>
      );
  }
}

function Banner({
  title,
  tone = "info",
  actions,
  children,
}: {
  title: string;
  tone?: "info" | "error";
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="studio-banner" data-tone={tone} role="alert">
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />

      <div className="min-w-0 space-y-3">
        <p>
          <strong>{title}</strong> {children}
        </p>

        <div className="studio-toolbar">{actions}</div>
      </div>
    </div>
  );
}

function DraftRecovery({
  raw,
  message,
  onDiscard,
}: {
  raw: string;
  message: string;
  onDiscard: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <section aria-labelledby="studio-recovery-title" className="studio-recovery">
      <h2 id="studio-recovery-title" className="studio-pane-title">
        The saved draft could not be opened
      </h2>

      <p>{message}</p>

      <p>
        It has not been changed, and autosave is off until you choose. Download
        it to keep a copy, then discard it to start a new document.
      </p>

      <div className="studio-toolbar">
        <button
          type="button"
          className="studio-button"
          onClick={() => downloadText(raw, "studio-draft-recovered.json")}
        >
          <Download className="size-4" aria-hidden="true" />
          Download saved draft
        </button>

        <button
          type="button"
          className="studio-button studio-button-danger"
          onClick={() => setConfirming(true)}
        >
          Discard draft
        </button>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Discard the saved draft?"
        description={<p>It will be deleted from this browser. This cannot be undone.</p>}
        confirmLabel="Discard"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onDiscard();
        }}
      />
    </section>
  );
}
