import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { useAuthoringWarning, validateIds } from "./authoring";
import { AuthoringError } from "./shared-parts";

export interface StudyTab {
  id: string;
  /** Non-interactive inline content. */
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface StudyTabsProps {
  tabs: readonly StudyTab[];
  /** Initially selected tab (uncontrolled). */
  defaultValue?: string;
  /** Selected tab (controlled). */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Accessible name for the tab list. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Switches between related pieces of content. Inactive panels stay mounted
 * (hidden), so answers typed or selected inside a panel survive tab changes.
 */
export function StudyTabs({
  tabs,
  defaultValue,
  value,
  onValueChange,
  ariaLabel,
  className,
}: StudyTabsProps) {
  const idProblem = validateIds(
    tabs.map((tab) => tab.id),
    "tab",
  );

  const exists = (id: string | undefined) =>
    id !== undefined && tabs.some((tab) => tab.id === id);

  const requested = value ?? defaultValue;

  useAuthoringWarning(
    "StudyTabs",
    idProblem === null && tabs.length > 0 && requested !== undefined &&
      !exists(requested)
      ? `No tab has the id "${requested}"; showing the first available tab.`
      : null,
  );

  if (tabs.length === 0) return null;

  if (idProblem !== null) {
    return <AuthoringError component="StudyTabs" message={idProblem} />;
  }

  const fallback = (tabs.find((tab) => !tab.disabled) ?? tabs[0]).id;

  // Pass either `value` or `defaultValue`, never both.
  const stateProps =
    value !== undefined
      ? { value: exists(value) ? value : fallback }
      : { defaultValue: exists(defaultValue) ? defaultValue : fallback };

  return (
    <Tabs
      {...stateProps}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange?.(next);
      }}
      className={cn("study-tabs", className)}
    >
      <TabsList
        variant="line"
        aria-label={ariaLabel}
        className="study-tabs-list"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            disabled={tab.disabled}
            className="study-tabs-trigger"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent
          key={tab.id}
          value={tab.id}
          keepMounted
          className="study-tabs-panel study-flow"
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
