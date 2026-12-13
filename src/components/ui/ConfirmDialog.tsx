'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { Textarea } from './Textarea';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void | Promise<void>;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonRequiredMessage?: string;
  minReasonLength?: number;
  reasonTooShortMessage?: string;
  loading?: boolean;
}

interface ConfirmDialogContentProps
  extends Omit<ConfirmDialogProps, 'open'> {
  titleId: string;
  descriptionId: string;
}

function ConfirmDialogContent({
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Enter a brief reason',
  reasonRequiredMessage = 'Please provide a reason before continuing.',
  minReasonLength = 1,
  reasonTooShortMessage,
  loading = false,
  titleId,
  descriptionId,
}: ConfirmDialogContentProps) {
  const [reason, setReason] = React.useState('');
  const [reasonError, setReasonError] = React.useState<string | undefined>();
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const cancelButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (requireReason && textareaRef.current) {
      textareaRef.current.focus();
    } else if (cancelButtonRef.current) {
      cancelButtonRef.current.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !loading) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [loading, onClose, requireReason]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();

    if (requireReason) {
      if (!trimmed) {
        setReasonError(reasonRequiredMessage);
        textareaRef.current?.focus();
        return;
      }

      if (minReasonLength > 1 && trimmed.length < minReasonLength) {
        setReasonError(
          reasonTooShortMessage ??
            `Please provide a reason of at least ${minReasonLength} characters.`
        );
        textareaRef.current?.focus();
        return;
      }
    }

    setReasonError(undefined);
    await onConfirm(requireReason ? trimmed : undefined);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151513]/50 p-4 text-left whitespace-normal transition-opacity duration-150"
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="w-full max-w-md rounded-lg border border-border bg-background p-6 text-left whitespace-normal shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="break-words text-base font-semibold tracking-[-0.015em] text-foreground"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="mt-1.5 break-words text-sm leading-5 text-secondary"
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {requireReason ? (
            <Textarea
              ref={textareaRef}
              label={reasonLabel}
              required
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (reasonError) {
                  setReasonError(undefined);
                }
              }}
              placeholder={reasonPlaceholder}
              error={reasonError}
              disabled={loading}
            />
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              ref={cancelButtonRef}
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={variant}
              size="md"
              loading={loading}
            >
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, ...props }: ConfirmDialogProps) {
  const titleId = React.useId();
  const descriptionId = React.useId();

  if (!open) {
    return null;
  }

  return (
    <ConfirmDialogContent
      {...props}
      titleId={titleId}
      descriptionId={descriptionId}
    />
  );
}
