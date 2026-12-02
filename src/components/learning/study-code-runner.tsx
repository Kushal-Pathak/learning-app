import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { Code2, Play, RotateCcw, Square, Terminal } from "lucide-react";

import { cn } from "@/lib/utils";

// ========================================
// Execution adapter contract
// ========================================

export interface RunRequest {
  language: string;
  source: string;
  stdin: string;
}

export type RunStatus =
  | "success"
  | "compile-error"
  | "runtime-error"
  | "timeout"
  | "error";

export interface RunResult {
  status: RunStatus;
  /** Real standard output of the program. */
  stdout: string;
  /** Real standard error, including compiler messages. */
  stderr: string;
  exitCode?: number | null;
  /** Extra information from the runner, for example a limit that was hit. */
  diagnostics?: string;
}

/**
 * Runs code in an isolated environment and resolves with its real output.
 * The adapter (not this component) is responsible for sandboxing and for
 * time, memory and output limits. It must stop when `signal` is aborted.
 */
export type RunCode = (
  request: RunRequest,
  signal: AbortSignal,
) => Promise<RunResult>;

export interface StudyCodeRunnerProps {
  language: string;
  initialCode: string;
  /** Initial program input. */
  stdin?: string;
  filename?: string;
  /** Execution adapter. Without it the editor works but Run is unavailable. */
  runCode?: RunCode;
  /** Replaces the default explanation shown when no adapter is supplied. */
  unavailableMessage?: ReactNode;
  className?: string;
}

type RunState =
  | { phase: "idle" }
  | { phase: "running" }
  | { phase: "cancelled" }
  | { phase: "failed"; message: string }
  | { phase: "done"; result: RunResult };

const STATUS_TEXT: Record<RunStatus, string> = {
  success: "Program finished",
  "compile-error": "Compilation failed",
  "runtime-error": "Program stopped with an error",
  timeout: "Program was stopped: time limit reached",
  error: "The runner reported an error",
};

// Keeps a runaway program from freezing the page with huge output.
const MAX_OUTPUT_CHARS = 100_000;

function clip(text: string): string {
  return text.length > MAX_OUTPUT_CHARS
    ? `${text.slice(0, MAX_OUTPUT_CHARS)}\n… output truncated`
    : text;
}

/** Editable code with real execution through a host-supplied adapter. */
export function StudyCodeRunner({
  language,
  initialCode,
  stdin: initialStdin = "",
  filename,
  runCode,
  unavailableMessage,
  className,
}: StudyCodeRunnerProps) {
  const baseId = useId();

  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [run, setRun] = useState<RunState>({ phase: "idle" });

  // Every run gets a number; results from an older run are ignored.
  const runNumber = useRef(0);
  const controller = useRef<AbortController | null>(null);

  const cancelCurrent = () => {
    runNumber.current += 1;
    controller.current?.abort();
    controller.current = null;
  };

  // Stop any run that is still in flight when the component goes away.
  useEffect(
    () => () => {
      runNumber.current += 1;
      controller.current?.abort();
    },
    [],
  );

  const available = runCode !== undefined;
  const running = run.phase === "running";

  const handleRun = () => {
    if (!runCode || running) return;

    const current = (runNumber.current += 1);
    const abort = new AbortController();

    controller.current = abort;

    setRun({ phase: "running" });

    // Promise.resolve().then(...) also catches adapters that throw at once.
    Promise.resolve()
      .then(() => runCode({ language, source: code, stdin }, abort.signal))
      .then(
        (result) => {
          if (runNumber.current !== current) return;

          controller.current = null;

          setRun({ phase: "done", result });
        },
        (error: unknown) => {
          if (runNumber.current !== current) return;

          controller.current = null;

          setRun(
            abort.signal.aborted
              ? { phase: "cancelled" }
              : {
                  phase: "failed",
                  message:
                    error instanceof Error ? error.message : "Unknown error.",
                },
          );
        },
      );
  };

  const handleStop = () => {
    if (!running) return;

    cancelCurrent();
    setRun({ phase: "cancelled" });
  };

  const handleReset = () => {
    cancelCurrent();
    setCode(initialCode);
    setStdin(initialStdin);
    setRun({ phase: "idle" });
  };

  const rows = Math.min(24, Math.max(6, code.split("\n").length + 1));

  let statusText = "";

  if (run.phase === "running") statusText = "Running…";
  if (run.phase === "cancelled") statusText = "Run stopped.";
  if (run.phase === "failed") statusText = `Run failed: ${run.message}`;
  if (run.phase === "done") {
    const { status, exitCode } = run.result;

    statusText =
      STATUS_TEXT[status] +
      (typeof exitCode === "number" ? ` (exit code ${exitCode}).` : ".");
  }

  return (
    <div
      className={cn(
        "study-code study-runner w-full min-w-0 overflow-hidden rounded-[10px] border border-[var(--study-border)]",
        className,
      )}
    >
      {/* Header and controls */}
      <div className="study-code-toolbar study-runner-toolbar border-b border-[var(--study-border)]">
        <div className="study-runner-file">
          <Code2 className="study-code-icon size-4 shrink-0" aria-hidden="true" />

          <span className="min-w-0 truncate font-mono text-xs font-semibold">
            {filename ?? language}
          </span>
        </div>

        <div className="study-runner-actions">
          {running ? (
            <button
              type="button"
              className="study-runner-button"
              onClick={handleStop}
            >
              <Square className="size-3.5 shrink-0" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              className="study-runner-button study-runner-run"
              onClick={handleRun}
              disabled={!available}
              aria-describedby={
                available ? undefined : `${baseId}-unavailable`
              }
            >
              <Play className="size-3.5 shrink-0" aria-hidden="true" />
              Run
            </button>
          )}

          <button
            type="button"
            className="study-runner-button"
            onClick={handleReset}
          >
            <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Editor */}
      <textarea
        className="study-code-source study-runner-editor"
        aria-label={`Source code editor (${language})`}
        value={code}
        rows={rows}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        onChange={(event) => setCode(event.target.value)}
      />

      {/* Program input */}
      <div className="study-runner-section border-t border-[var(--study-border)]">
        <label
          htmlFor={`${baseId}-stdin`}
          className="study-code-toolbar study-runner-label border-b border-[var(--study-border)]"
        >
          Input (stdin)
        </label>

        <textarea
          id={`${baseId}-stdin`}
          className="study-code-source study-runner-editor"
          value={stdin}
          rows={2}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          onChange={(event) => setStdin(event.target.value)}
        />
      </div>

      {/* Output */}
      <div className="study-runner-section border-t border-[var(--study-border)]">
        <div className="study-code-toolbar study-runner-label border-b border-[var(--study-border)]">
          <Terminal className="study-code-muted size-3.5" aria-hidden="true" />
          Output
        </div>

        <div className="study-runner-output">
          {!available && (
            <div id={`${baseId}-unavailable`} className="study-runner-notice">
              {unavailableMessage ?? (
                <>
                  <strong>Running code is not available here.</strong> No code
                  execution service is connected, so nothing is run and no
                  output is shown. You can still edit the code, then compile
                  and run it on your own computer.
                </>
              )}
            </div>
          )}

          <div className="study-runner-status" role="status">
            {statusText}
          </div>

          {available && run.phase === "idle" && (
            <div className="study-code-muted">
              Select Run to compile and run this program.
            </div>
          )}

          {run.phase === "done" && (
            <>
              {run.result.stdout !== "" && (
                <pre
                  className="study-runner-stream"
                  tabIndex={0}
                  role="region"
                  aria-label="Program output"
                >
                  {clip(run.result.stdout)}
                </pre>
              )}

              {run.result.stderr !== "" && (
                <>
                  <div className="study-runner-stream-label">
                    Errors (stderr)
                  </div>

                  <pre
                    className="study-runner-stream study-runner-stderr"
                    tabIndex={0}
                    role="region"
                    aria-label="Program errors"
                  >
                    {clip(run.result.stderr)}
                  </pre>
                </>
              )}

              {run.result.stdout === "" && run.result.stderr === "" && (
                <div className="study-code-muted">
                  The program produced no output.
                </div>
              )}

              {run.result.diagnostics && (
                <div className="study-code-muted">
                  {run.result.diagnostics}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
