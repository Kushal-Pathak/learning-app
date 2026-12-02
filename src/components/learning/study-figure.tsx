import { useId, useState, type ReactNode } from "react";

import { ImageOff, Maximize2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { isSafeUrl, useAuthoringWarning } from "./authoring";
import { useHasOverflow } from "./hooks";

interface StudyFigureSharedProps {
  caption?: ReactNode;
  /** Shown as "Figure 1." before the caption. */
  number?: number | string;
  /** Adds a "View larger" button that opens the figure in a dialog. */
  zoomable?: boolean;
  className?: string;
}

export interface StudyFigureImageProps extends StudyFigureSharedProps {
  /** Local or otherwise trusted image address. */
  src: string;
  /** Text alternative. Use an empty string only for decorative images. */
  alt: string;
  /** Intrinsic size in pixels; reserves space before the image loads. */
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  children?: never;
}

export interface StudyFigureContentProps extends StudyFigureSharedProps {
  /** React-rendered visual, for example an inline SVG diagram. */
  children: ReactNode;
  /** Short text alternative; the visual is then exposed as one image. */
  ariaLabel?: string;
  /** Longer text equivalent for screen-reader users. */
  description?: ReactNode;
  src?: never;
}

export type StudyFigureProps = StudyFigureImageProps | StudyFigureContentProps;

/** Image or authored diagram with an optional caption and larger view. */
export function StudyFigure(props: StudyFigureProps) {
  const { caption, number, zoomable = false, className } = props;

  const isImage = typeof props.src === "string";
  const src = isImage ? props.src : undefined;

  const [scrollRef, hasOverflow] = useHasOverflow<HTMLDivElement>();

  const descriptionId = useId();

  // Remember which address failed so a new `src` gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const safeSrc = src === undefined || isSafeUrl(src, "media");

  useAuthoringWarning(
    "StudyFigure",
    safeSrc ? null : `Blocked an unsupported image address: ${String(src)}`,
  );

  const unavailable = isImage && (!safeSrc || failedSrc === src);

  const label =
    number !== undefined && number !== "" ? `Figure ${number}` : "Figure";

  const renderVisual = (enlarged: boolean) => {
    if (isImage) {
      return (
        <img
          src={props.src}
          alt={props.alt}
          width={props.width}
          height={props.height}
          loading={enlarged ? "eager" : (props.loading ?? "lazy")}
          decoding="async"
          onError={() => setFailedSrc(props.src)}
          className={cn(
            "study-figure-image",
            enlarged && "study-figure-image-large",
          )}
        />
      );
    }

    const hasDescription =
      props.description !== undefined && props.description !== null;

    return (
      <>
        <div
          className="study-figure-content"
          role={props.ariaLabel ? "img" : undefined}
          aria-label={props.ariaLabel}
          aria-describedby={
            !enlarged && hasDescription ? descriptionId : undefined
          }
        >
          {props.children}
        </div>

        {!enlarged && hasDescription && (
          <div id={descriptionId} className="sr-only">
            {props.description}
          </div>
        )}
      </>
    );
  };

  return (
    <figure className={cn("study-figure", className)}>
      <div className="study-figure-frame">
        {unavailable ? (
          <div className="study-figure-fallback">
            <ImageOff className="size-5 shrink-0" aria-hidden="true" />

            <div className="min-w-0">
              <strong>Image unavailable</strong>

              {isImage && props.alt && <span>{props.alt}</span>}
            </div>
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="study-figure-scroll"
            tabIndex={hasOverflow ? 0 : undefined}
            role={hasOverflow ? "region" : undefined}
            aria-label={hasOverflow ? `${label} (scrollable)` : undefined}
          >
            {renderVisual(false)}
          </div>
        )}
      </div>

      {(caption || number !== undefined || (zoomable && !unavailable)) && (
        <div className="study-figure-footer">
          {(caption || number !== undefined) && (
            <figcaption className="study-figure-caption">
              {number !== undefined && number !== "" && (
                <span className="study-figure-number">{label}. </span>
              )}

              {caption}
            </figcaption>
          )}

          {zoomable && !unavailable && (
            <Dialog>
              <DialogTrigger className="study-figure-zoom">
                <Maximize2 className="size-3.5 shrink-0" aria-hidden="true" />
                View larger
              </DialogTrigger>

              <DialogContent className="study-figure-dialog">
                <DialogTitle className="study-figure-dialog-title">
                  {label}
                </DialogTitle>

                {caption ? (
                  <DialogDescription
                    render={<div />}
                    className="study-figure-dialog-caption"
                  >
                    {caption}
                  </DialogDescription>
                ) : null}

                {/* Focusable so a keyboard user can scroll a wide visual. */}
                <div
                  className="study-figure-dialog-body"
                  tabIndex={0}
                  role="region"
                  aria-label={`${label}, larger view`}
                >
                  {renderVisual(true)}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}
    </figure>
  );
}
