import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { ArrowLeftRight } from "lucide-react";

import {
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

import { cn } from "@/lib/utils";

export interface StudyTableProps {
  headers: readonly ReactNode[];
  rows: readonly (readonly ReactNode[])[];
  caption?: string;
  className?: string;
  ariaLabel?: string;
}

export function StudyTable({
  headers,
  rows,
  caption,
  className,
  ariaLabel = "Study data table",
}: StudyTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  const captionId = useId();
  const hintId = useId();

  const [hasOverflow, setHasOverflow] = useState(false);

  // Detect whether horizontal scrolling is necessary.
  useEffect(() => {
    const container = scrollRef.current;
    const table = tableRef.current;

    if (!container || !table) return;

    const checkOverflow = () => {
      setHasOverflow(container.scrollWidth > container.clientWidth + 1);
    };

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);

    observer.observe(container);
    observer.observe(table);

    return () => observer.disconnect();
  }, [headers.length]);

  if (headers.length === 0) return null;

  return (
    <figure className={cn("study-table m-0 w-full min-w-0", className)}>
      {/* Table container */}
      <div className="study-table-container overflow-hidden rounded-lg border border-[var(--study-border)]">
        {/* Horizontal scrolling region */}
        <div
          ref={scrollRef}
          className="study-table-scroll w-full overflow-x-auto"
          tabIndex={hasOverflow ? 0 : undefined}
          role="region"
          aria-label={ariaLabel}
          aria-describedby={hasOverflow ? hintId : undefined}
        >
          <table
            ref={tableRef}
            className="study-table-content w-full border-collapse text-left"
            style={{
              minWidth: headers.length * 110,
            }}
            aria-label={ariaLabel}
            aria-describedby={caption ? captionId : undefined}
          >
            {/* Column headings */}
            <TableHeader>
              <TableRow>
                {headers.map((header, index) => (
                  <TableHead key={index} scope="col">
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            {/* Table data */}
            <TableBody>
              {rows.length > 0 ? (
                rows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {headers.map((_, columnIndex) => (
                      <TableCell key={columnIndex}>
                        {row[columnIndex] ?? "—"}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={headers.length}
                    className="study-table-empty"
                  >
                    No data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </table>
        </div>
      </div>

      {/* Responsive scroll indicator */}
      {hasOverflow && (
        <div
          id={hintId}
          className="study-table-hint mt-2 flex items-center gap-1.5 text-xs"
        >
          <ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />

          <span>Swipe or scroll to view more columns</span>
        </div>
      )}

      {/* Optional supplementary information */}
      {caption && (
        <figcaption
          id={captionId}
          className="study-table-caption mt-3 text-xs leading-relaxed"
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
