import { useRef, type ReactNode } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  /** Called when the dialog closes without confirming. */
  onCancel: () => void;
  /** An extra, non-closing action, such as downloading the current draft. */
  secondaryAction?: { label: string; onClick: () => void };
  /** A second way to proceed; the caller closes the dialog, as for confirm. */
  alternateAction?: { label: string; onClick: () => void };
  /** Element to focus after closing; omit to return focus to the opener. */
  finalFocus?: () => HTMLElement | null | boolean;
};

/** Asks before a destructive action. Cancel is the safe default and has focus. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  secondaryAction,
  alternateAction,
  finalFocus,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      {/* Cancel, Escape and the backdrop close it, so the primitive's small
          corner close button (under the 44px target size) is not shown. */}
      <DialogContent
        className="studio-dialog"
        showCloseButton={false}
        initialFocus={cancelRef}
        finalFocus={finalFocus}
      >
        <DialogTitle className="studio-dialog-title">{title}</DialogTitle>

        <DialogDescription render={<div />} className="studio-dialog-description">
          {description}
        </DialogDescription>

        <div className="studio-dialog-actions">
          {secondaryAction && (
            <button
              type="button"
              className="studio-button studio-dialog-secondary"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </button>
          )}

          {alternateAction && (
            <button type="button" className="studio-button" onClick={alternateAction.onClick}>
              {alternateAction.label}
            </button>
          )}

          <DialogClose ref={cancelRef} className="studio-button">
            Cancel
          </DialogClose>

          <button
            type="button"
            className="studio-button studio-button-danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
