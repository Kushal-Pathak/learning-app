import type { ComponentPropsWithoutRef } from "react";

import { ExternalLink } from "lucide-react";

// The navigation link already preserves native anchor behaviour and supports
// an optional client-side router adapter, so content links build on it.
import { StudyLink as BaseLink } from "@/components/layout/study-link";
import type { Navigate } from "@/components/layout/types";
import { cn } from "@/lib/utils";

import { isSafeUrl, useAuthoringWarning } from "./authoring";

export type StudyLinkProps = ComponentPropsWithoutRef<"a"> & {
  href: string;
  /** Optional client-side router adapter for internal links. */
  navigate?: Navigate;
  /** Show a small icon after links that open in a new tab. */
  showExternalIcon?: boolean;
};

/** Inline link for lesson content. Opens in the same tab unless `target` is set. */
export function StudyLink({
  href,
  children,
  className,
  target,
  rel,
  showExternalIcon = false,
  ...props
}: StudyLinkProps) {
  const safe = isSafeUrl(href, "link");

  useAuthoringWarning(
    "StudyLink",
    safe ? null : `Blocked an unsupported link address: ${String(href)}`,
  );

  if (!safe) {
    return <span className={className}>{children}</span>;
  }

  const newTab = target === "_blank";

  // New tabs must not get access to this page through window.opener.
  const safeRel = newTab
    ? [...new Set([...(rel?.split(/\s+/) ?? []), "noopener", "noreferrer"])]
        .filter(Boolean)
        .join(" ")
    : rel;

  return (
    <BaseLink
      {...props}
      href={href}
      target={target}
      rel={safeRel}
      className={cn("study-link", className)}
    >
      {children}

      {newTab && showExternalIcon && (
        <ExternalLink className="study-link-icon" aria-hidden="true" />
      )}

      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </BaseLink>
  );
}
