import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./Button";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "danger" | "warning" | "info";
}

export function ConfirmDialog({ isOpen, title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel, variant = "danger" }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      dialogRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCancel(); }
      if (e.key === "Enter") { e.stopPropagation(); onConfirm(); }

      /* Focus trap */
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onCancel, onConfirm]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: { icon: "text-error", bg: "bg-error/10", border: "border-error/20", btn: "danger" as const },
    warning: { icon: "text-warning", bg: "bg-warning/10", border: "border-warning/20", btn: "secondary" as const },
    info: { icon: "text-primary", bg: "bg-primary/10", border: "border-primary/20", btn: "primary" as const },
  };

  const vs = variantStyles[variant];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="presentation">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        tabIndex={-1}
        className="relative w-full max-w-sm bg-surface border border-border rounded-xl shadow-2xl p-6 focus:outline-none"
      >
        <button onClick={onCancel} className="absolute top-3 right-3 p-1 text-muted hover:text-on-surface transition-colors rounded-md" aria-label="Close dialog">
          <X size={14} />
        </button>
        <div className={`w-10 h-10 rounded-full ${vs.bg} flex items-center justify-center mb-4`}>
          <AlertTriangle size={18} className={vs.icon} />
        </div>
        <h3 id="confirm-title" className="text-sm font-semibold text-on-surface mb-2">{title}</h3>
        <p id="confirm-message" className="text-xs text-muted leading-relaxed mb-6">{message}</p>
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={vs.btn} size="sm" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
