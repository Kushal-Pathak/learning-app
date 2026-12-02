import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Code2, Terminal } from "lucide-react";
import hljs from "highlight.js/lib/common";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  output?: string;
  showOutput?: boolean;
  showLineNumbers?: boolean;
  showCopyButton?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = "text",
  filename,
  output,
  showOutput = true,
  showLineNumbers = true,
  showCopyButton = true,
  className,
}: CodeBlockProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const normalizedCode = code.replace(/\r\n?/g, "\n");

  const highlightedCode = useMemo(() => {
    if (!hljs.getLanguage(language)) {
      return null;
    }

    return hljs.highlight(normalizedCode, {
      language,
      ignoreIllegals: true,
    }).value;
  }, [normalizedCode, language]);

  const lineCount = normalizedCode.split("\n").length;

  const hasOutput = showOutput && output !== undefined;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  useEffect(() => {
    if (copyStatus === "idle") return;

    const timeout = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 2000);

    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  return (
    <div
      className={cn(
        "study-code w-full min-w-0 overflow-hidden",
        "rounded-[10px] border",
        "border-[var(--study-border)]",
        className,
      )}
    >
      {/* Header */}
      <div className="study-code-toolbar flex min-h-[42px] items-center gap-2.5 border-b border-[var(--study-border)] px-3 py-1">
        {language.toLowerCase() === "c" ? (
          <span
            className="study-code-icon text-sm font-bold"
            aria-hidden="true"
          >
            C
          </span>
        ) : (
          <Code2
            className="study-code-icon size-4 shrink-0"
            aria-hidden="true"
          />
        )}

        <span className="min-w-0 truncate font-mono text-xs font-semibold">
          {filename ?? (language === "text" ? "Code" : language)}
        </span>

        {showCopyButton && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="study-code-copy ml-auto h-8 shrink-0 gap-1.5 px-2 text-xs"
            onClick={handleCopy}
            aria-label="Copy source code"
          >
            {copyStatus === "copied" ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}

            {copyStatus === "copied"
              ? "Copied!"
              : copyStatus === "error"
                ? "Copy failed"
                : "Copy"}
          </Button>
        )}

        <span className="sr-only" role="status">
          {copyStatus === "copied"
            ? "Source code copied to clipboard."
            : copyStatus === "error"
              ? "Unable to copy source code."
              : ""}
        </span>
      </div>

      {/* Source code */}
      <div
        className="study-code-editor overflow-x-auto py-3.5"
        tabIndex={0}
        role="region"
        aria-label="Source code"
      >
        <div className="study-code-source flex min-w-max">
          {showLineNumbers && (
            <pre
              aria-hidden="true"
              className="study-code-numbers m-0 shrink-0 select-none text-right"
            >
              {Array.from({ length: lineCount }, (_, index) => index + 1).join(
                "\n",
              )}
            </pre>
          )}

          <pre className={cn("m-0 pr-4", !showLineNumbers && "pl-4")}>
            {highlightedCode !== null ? (
              <code
                className="study-code-content"
                dangerouslySetInnerHTML={{
                  __html: highlightedCode,
                }}
              />
            ) : (
              <code className="study-code-content">{normalizedCode}</code>
            )}
          </pre>
        </div>
      </div>

      {/* Optional output */}
      {hasOutput && (
        <div className="border-t border-[var(--study-border)]">
          <div className="study-code-toolbar flex items-center gap-2 border-b border-[var(--study-border)] px-3.5 py-2.5 text-xs font-semibold">
            <Terminal
              className="study-code-muted size-3.5"
              aria-hidden="true"
            />
            Output
          </div>

          <pre
            className="study-code-output m-0 overflow-x-auto px-4 py-3.5"
            tabIndex={0}
            role="region"
            aria-label="Program output"
          >
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
